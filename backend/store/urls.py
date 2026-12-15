from django.urls import path
from store.views import *

urlpatterns =[
    path('products', get_products, name='get_products'),
    path('categories', get_categories, name='get_categories'),
    path('products/<int:pk>', get_product, name='get_product'),
    path('cart/', get_cart, name='get_cart'),
    path('cart/add/', add_cart, name='add_to_cart'),
    path('cart/remove/', remove_cart, name='remove_from_cart'),
]