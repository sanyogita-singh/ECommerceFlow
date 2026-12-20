from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
from .views import *
from .auth_views import (csrf_token_view,CookieLoginView, CookieRefreshView, logout_view)

urlpatterns =[
    path('register/',register_view),
    path('token/',CookieLoginView.as_view(),name='token_obtain_pair'),
    path('token/refresh/', CookieRefreshView.as_view(),name='token_refresh'),
    path('token/csrf/', csrf_token_view,name='csrf_token'),
    path('token/logout/', logout_view,name='logout'),
    path('products/', ProductListView.as_view(), name='get_products'),
    path('categories/', get_categories, name='get_categories'),
    path('products/<int:pk>', get_product, name='get_product'),
    path('cart/', get_cart, name='get_cart'),
    path('cart/add/', add_cart, name='add_to_cart'),
    path('cart/remove/', remove_cart, name='remove_from_cart'),
    path('cart/update/', update_cart_quantity, name='update_cart'),
    path('orders/create/', create_order, name='create_order'),
    path('products/<int:pk>/reviews/',product_reviews,name='product_reviews'),
]