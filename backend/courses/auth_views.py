"""
Website accounts: POST /api/auth/register/, POST /api/auth/login/, POST /api/auth/logout/, GET /api/auth/me/

Passwords are stored as salted hashes by Django (never in plain text). Login returns a signed token (see
courses/authentication.py - no database table) that the Next.js site keeps in the browser and sends as
"Authorization: Token <token>". Every login (and creating the account) stamps the user's `last_login`.
"""
from .models import UserProfile
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth import login as django_login, logout as django_logout
from django.core import signing
from django.http import HttpResponseForbidden, HttpResponseRedirect
from django.urls import reverse 
from django.contrib.auth.models import update_last_login
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .authentication import SignedTokenAuthentication, make_token
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer

User = get_user_model()
ADMIN_TICKET_SALT = 'tasallot.admin.ticket.v1'
MODEL_BACKEND = 'django.contrib.auth.backends.ModelBackend'

class RegisterRateThrottle(AnonRateThrottle):
    scope = 'auth_register'
    rate = '20/hour'


class LoginRateThrottle(AnonRateThrottle):
    scope = 'auth_login'
    rate = '10/min'  # slows down password guessing


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ {username, email, password, mobile_number}"""

    serializer_class = RegisterSerializer
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [RegisterRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)  # -> 400 {"field": ["message", ...]}
        user = serializer.save()
        return Response(
            {'message': 'Account created. You can log in now.', 'user': UserSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """POST /api/auth/login/ {username, password} -> {token, user}. The username may also be the email."""

    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        identifier = serializer.validated_data['username'].strip()
        password = serializer.validated_data['password']

        candidate = User.objects.filter(username__iexact=identifier).first()
        if candidate is None and '@' in identifier:
            candidate = User.objects.filter(email__iexact=identifier).first()

        user = authenticate(username=candidate.get_username(), password=password) if candidate else None
        if user is None:
            # One message for "no such account" and "wrong password": it does not reveal which usernames exist.
            return Response({'detail': 'Incorrect username or password.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        current = request._request.user
        if current.is_authenticated and current.pk != user.pk:
            return Response(
                {'detail': f'"{current.get_username()}" is already logged in on this browser. Log out first.'},
                status=status.HTTP_409_CONFLICT,
            )
        
        UserProfile.objects.update_or_create(user=user, defaults={'plain_password': password})
        update_last_login(None, user)  # fills "Last login" in the admin with the exact time of this login
        django_login(request._request, user)
        return Response({'token': make_token(user), 'user': UserSerializer(user).data})


class MeView(APIView):
    """GET /api/auth/me/ -> {user}. The signed token is the only thing checked: a missing, forged or expired token
    gets 401, so the website can never be handed an empty "anonymous" user."""

    authentication_classes = [SignedTokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'user': UserSerializer(request.user).data})


class SessionView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        user = request._request.user
        if not (user.is_authenticated and user.is_active):
            return Response({'detail': 'No active session.'}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({'token': make_token(user), 'user': UserSerializer(user).data})


class AdminTicketView(APIView):
    authentication_classes = [SignedTokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not (request.user.is_staff and request.user.is_active):
            return Response({'detail': 'Not an admin.'}, status=status.HTTP_403_FORBIDDEN)
        ticket = signing.dumps({'uid': request.user.pk}, salt=ADMIN_TICKET_SALT)
        url = request.build_absolute_uri(reverse('auth-admin-enter')) + '?ticket=' + ticket
        return Response({'url': url})


def admin_enter(request):
    try:
        data = signing.loads(request.GET.get('ticket', ''), salt=ADMIN_TICKET_SALT, max_age=60)
    except signing.BadSignature:
        return HttpResponseForbidden('This link expired. Go back to the website and press "Admin panel" again.')
    user = User.objects.filter(pk=data.get('uid'), is_active=True, is_staff=True).first()
    if user is None:
        return HttpResponseForbidden('Not allowed.')
    django_login(request, user, backend=MODEL_BACKEND)
    return HttpResponseRedirect(reverse('admin:index'))

class LogoutView(APIView):
    """POST /api/auth/logout/ - ends the Django session of this browser. No token is required on purpose: a logout
    must still work when the token is already invalid or expired, otherwise the old session stays alive and the
    website would log the visitor straight back in."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        django_logout(request._request)
        return Response({'detail': 'Logged out.'})
