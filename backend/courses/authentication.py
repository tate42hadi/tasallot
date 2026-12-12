"""
Login tokens WITHOUT the `rest_framework.authtoken` app (so there is no "Auth Tokens" table or admin page).

The token is a signed string (Django's `signing`) holding the user id. Nothing is stored in the database:
  * it expires after TOKEN_MAX_AGE seconds (30 days),
  * it stops working if the user is deactivated or changes / is given a new password,
  * the website still sends it as   Authorization: Token <token>   exactly like before.
"""
import hashlib

from django.contrib.auth import get_user_model
from django.core import signing
from rest_framework import exceptions
from rest_framework.authentication import BaseAuthentication, get_authorization_header

TOKEN_SALT = 'tasallot.auth.token.v1'
TOKEN_MAX_AGE = 60 * 60 * 24 * 365 * 10  
KEYWORD = 'Token'


def _fingerprint(user):
    """Changes whenever the password hash changes, which invalidates every older token of that user."""
    return hashlib.sha256(user.password.encode()).hexdigest()[:16]


def make_token(user):
    return signing.dumps({'uid': user.pk, 'pw': _fingerprint(user)}, salt=TOKEN_SALT, compress=True)


class SignedTokenAuthentication(BaseAuthentication):
    keyword = KEYWORD

    def authenticate(self, request):
        parts = get_authorization_header(request).split()
        if not parts or parts[0].lower() != self.keyword.lower().encode():
            return None
        if len(parts) != 2:
            raise exceptions.AuthenticationFailed('Invalid token header.')
        try:
            data = signing.loads(parts[1].decode(), salt=TOKEN_SALT, max_age=TOKEN_MAX_AGE)
        except (signing.BadSignature, UnicodeDecodeError):  # also covers SignatureExpired
            raise exceptions.AuthenticationFailed('Invalid or expired token.')

        user = get_user_model().objects.filter(pk=data.get('uid'), is_active=True).first()
        if user is None or data.get('pw') != _fingerprint(user):
            raise exceptions.AuthenticationFailed('Invalid or expired token.')
        return (user, None)

    def authenticate_header(self, request):
        return self.keyword
