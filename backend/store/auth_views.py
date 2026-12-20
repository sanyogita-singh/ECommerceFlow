from django.conf import settings
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import (csrf_protect,ensure_csrf_cookie)
from django.views.decorators.http import (require_GET,require_POST)
from django.views.decorators.cache import never_cache
from rest_framework.response import Response
from rest_framework_simplejwt.views import (TokenObtainPairView,TokenRefreshView)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import (TokenError,InvalidToken)
from rest_framework_simplejwt.settings import api_settings

@require_GET
@ensure_csrf_cookie
@never_cache
def csrf_token_view(request):
    return JsonResponse({
        'csrfToken':get_token(request)
    })

@method_decorator(csrf_protect, name='dispatch')
class CookieLoginView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(
            request, *args, **kwargs
        )
        refresh_token = response.data.pop('refresh')
        response.set_cookie(
            key='refresh_token',
            value=refresh_token,
            httponly=True,
            secure=not settings.DEBUG,
            samesite='Strict',
            path='/api/token/',
            max_age=int(
                api_settings.REFRESH_TOKEN_LIFETIME
                .total_seconds()
            )
        )
        response['Cache-Control'] = 'no-store'
        return response

@method_decorator(csrf_protect, name='dispatch')
class CookieRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get(
            'refresh_token'
        )
        if not refresh_token:
            return Response(
                {'detail': 'No active session'},
                status=401
            )
        serializer = self.get_serializer(
            data={'refresh': refresh_token}
        )
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as error:
            raise InvalidToken(str(error))
        response = Response({
            'access': serializer.validated_data['access']
        })

        response['Cache-Control'] = 'no-store'
        return response

@require_POST
@csrf_protect
@never_cache
def logout_view(request):
    refresh_token=request.COOKIES.get('refresh_token')
    if refresh_token:
        try:
            token=RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            pass

    response=JsonResponse({
        'message':'Logged out successfully'
    })
    response.delete_cookie(
        'refresh_token',
        path='/api/token/',
        samesite='Strict'
    )
    return response