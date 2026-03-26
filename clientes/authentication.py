from allauth.headless.contrib.rest_framework.authentication import (
    XSessionTokenAuthentication,
)


class SessionTokenAuthentication(XSessionTokenAuthentication):
    def authenticate_header(self, request):
        return 'Token realm="api"'
