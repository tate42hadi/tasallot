from django.shortcuts import render
from rest_framework import exceptions, generics, status
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, SimpleRateThrottle
from rest_framework.views import APIView
from .authentication import SignedTokenAuthentication
from .models import ClassItem, BestStudent, ContactMessage, CourseCard, Feedback, PageHero, SiteMedia, Teacher
from .serializers import (
    BestStudentSerializer,
    ClassItemSerializer,
    ContactMessageSerializer,
    CourseCardSerializer,
    FeedbackCreateSerializer,
    FeedbackSerializer,
    PageHeroSerializer,
    SiteMediaSerializer,
    TeacherSerializer,
)

class ClassItemListView(generics.ListAPIView):
    queryset = ClassItem.objects.all().order_by('-start_date')
    serializer_class = ClassItemSerializer


class CourseCardListView(generics.ListAPIView):
    serializer_class = CourseCardSerializer
    pagination_class = None

    def get_queryset(self):
        return CourseCard.objects.filter(is_active=True).select_related('teacher').order_by('order', 'id')


class PageHeroListView(generics.ListAPIView):

    queryset = PageHero.objects.all()
    serializer_class = PageHeroSerializer
    pagination_class = None


class TeacherListView(generics.ListAPIView):

    queryset = Teacher.objects.all()
    serializer_class = TeacherSerializer
    pagination_class = None


class SiteMediaListView(generics.ListAPIView):

    serializer_class = SiteMediaSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = SiteMedia.objects.filter(is_active=True).order_by('section', 'order', 'id')
        section = self.request.query_params.get('section')
        return queryset.filter(section=section) if section else queryset


class BestStudentListView(generics.ListAPIView):
    queryset = BestStudent.objects.all()
    serializer_class = BestStudentSerializer
    pagination_class = None


class ContactRateThrottle(AnonRateThrottle):
    scope = 'contact'
    rate = '10/hour'


class ContactMessageCreateView(generics.CreateAPIView):

    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ContactRateThrottle]

    def create(self, request, *args, **kwargs):
        if request.data.get('website'):
            return Response({'detail': 'ok'}, status=status.HTTP_201_CREATED)
        return super().create(request, *args, **kwargs)


class LenientSignedTokenAuthentication(SignedTokenAuthentication):

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except exceptions.AuthenticationFailed:
            return None


class IsSuperUser(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_superuser)


class FeedbackRateThrottle(SimpleRateThrottle):

    scope = 'feedback'
    rate = '10/min'

    def allow_request(self, request, view):
        if request.method != 'POST':
            return True
        return super().allow_request(request, view)

    def get_cache_key(self, request, view):
        return self.cache_format % {'scope': self.scope, 'ident': self.get_ident(request)}


class FeedbackView(APIView):

    authentication_classes = [LenientSignedTokenAuthentication]
    throttle_classes = [FeedbackRateThrottle]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [AllowAny()]
        return [IsSuperUser()]

    def get(self, request):
        queryset = Feedback.objects.select_related('user')
        return Response({
            'unread_count': queryset.filter(is_read=False).count(),
            'count': queryset.count(),
            'results': FeedbackSerializer(queryset[:200], many=True).data,
        })

    def post(self, request):
        if request.data.get('website'):
            return Response({'detail': 'ok'}, status=status.HTTP_201_CREATED)

        serializer = FeedbackCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user.is_authenticated else None
        name = serializer.validated_data.get('name') or (user.get_username() if user else '')
        serializer.save(user=user, name=name)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class FeedbackMarkReadView(APIView):

    authentication_classes = [LenientSignedTokenAuthentication]
    permission_classes = [IsSuperUser]

    def patch(self, request):
        queryset = Feedback.objects.filter(is_read=False)
        ids = request.data.get('ids')
        if isinstance(ids, list):
            queryset = queryset.filter(pk__in=[i for i in ids if isinstance(i, int) and not isinstance(i, bool)])
        updated = queryset.update(is_read=True)
        return Response({'updated': updated, 'unread_count': Feedback.objects.filter(is_read=False).count()})
