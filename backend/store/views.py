from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAdminUser
from rest_framework import generics, filters
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Avg,Count,F, Prefetch
from django.db import transaction
from .filters import ProductFilter
from .pagination import ProductPagination
from django.conf import settings
from django.http import FileResponse, Http404
from django.views.decorators.http import require_safe
from django.views.decorators.cache import never_cache
from .models import Product, Cart, CartItem, Category, Order, OrderItem, Review
from .serializers import ProductSerializer,CategorySerializer, CartSerializer, CartItemSerializer, RegisterSerializer, UserSerializer, CartItemIdSerializer, CartQuantitySerializer, ReviewSerializer, CartAddSerializer, CheckoutSerializer

# Create your views here.

class ProductListView(generics.ListAPIView):
    queryset=Product.objects.select_related('category').order_by('-created_at','-id').annotate(average_rating=Avg('reviews__rating'),review_count=Count('reviews'))
    serializer_class=ProductSerializer
    permission_classes=[AllowAny]
    filter_backends=[DjangoFilterBackend,filters.SearchFilter,filters.OrderingFilter]
    filterset_class=ProductFilter
    search_fields=['name','description','category__name']
    ordering_fields = ['price','name','created_at','id']
    ordering = ['-created_at', '-id']
    pagination_class=ProductPagination


@api_view(['GET'])
@permission_classes([AllowAny])
def get_product(request, pk):
    queryset=Product.objects.select_related('category').order_by('-created_at','-id').annotate(average_rating=Avg('reviews__rating'),review_count=Count('reviews'))
    product = get_object_or_404(queryset,id=pk)
    serializer = ProductSerializer(product, context={'request':request})
    return Response(serializer.data)
   
    
@api_view(['GET'])
@permission_classes([AllowAny])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)


def locked_cart(user):
    cart, created = Cart.objects.get_or_create(user=user)
    return Cart.objects.select_for_update().get(pk=cart.pk)

def serialize_cart(cart, request):
    cart = Cart.objects.prefetch_related(
        Prefetch(
            'items',
            queryset=CartItem.objects.select_related('product').order_by('id')
        )
    ).get(pk=cart.pk)
    return CartSerializer(cart,context={'request': request}).data

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    return Response(serialize_cart(cart,request))

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_cart(request):
    serializer = CartAddSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    product_id = serializer.validated_data['product_id']
    quantity = serializer.validated_data['quantity']
    product = get_object_or_404(Product,id=product_id)
    with transaction.atomic():
        cart = locked_cart(request.user)
        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={
                'quantity': quantity
            }
        )
        if not created:
            new_quantity = item.quantity + quantity
            if new_quantity > 99:
                return Response(
                    {
                        'detail': (
                            'You can add a maximum of '
                            '99 units of this product.'
                        )
                    },
                    status=400
                )
            item.quantity = new_quantity
            item.save(update_fields=['quantity'])

        return Response({
            'message': 'Product added to cart',
            'cart': serialize_cart(cart, request)
        })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_cart(request):
    serializer=CartItemIdSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    item_id=serializer.validated_data['item_id']
    item=get_object_or_404(CartItem,id=item_id,cart__user=request.user)
    with transaction.atomic():
        cart = locked_cart(request.user)
        item = get_object_or_404(CartItem,id=item_id,cart=cart)
        item.delete()
        return Response({
            'message': 'Item removed successfully',
            'cart': serialize_cart(cart, request)
        })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    serializer=CartQuantitySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    item_id=serializer.validated_data['item_id']
    quantity=serializer.validated_data['quantity']
    with transaction.atomic():
        cart = locked_cart(request.user)
        item = get_object_or_404(CartItem,id=item_id,cart=cart)
        if quantity == 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save(update_fields=['quantity'])
        return Response({
            'message': 'Cart updated successfully',
            'cart': serialize_cart(cart, request)
        })
    

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    serializer = CheckoutSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    with transaction.atomic():
        cart = locked_cart(request.user)
        items = list(cart.items.select_related("product"))

        if not items:
            return Response({"error": "Cart is empty."},status=400)

        total = sum(
            item.product.price * item.quantity
            for item in items
        )
        order = Order.objects.create(
            user=request.user,
            total_amount=total,
            customer_name=serializer.validated_data["name"],
            address=serializer.validated_data["address"],
            phone=serializer.validated_data["phone"],
            payment_method=serializer.validated_data["payment_method"]
        )

        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )
            for item in items
        ])
        cart.items.all().delete()

    return Response({
        "message": "Order created successfully",
        "order_id": order.id,
        "payment_method": serializer.validated_data[
            "payment_method"
        ]
    }, status=201)
    

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer=RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user=serializer.save()
        return Response({'message': 'User registered successfully','user':UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
def review_payload(product, request):
    reviews = Review.objects.filter(
        product=product
    ).select_related('user').order_by(
        '-updated_at', '-id'
    )
    summary = reviews.aggregate(
        average_rating=Avg('rating'),
        review_count=Count('id')
    )
    distribution = dict(
        reviews.order_by()
        .values_list('rating')
        .annotate(total=Count('id'))
    )
    my_review = None
    if request.user.is_authenticated:
        my_review = reviews.filter(
            user=request.user
        ).first()
    return {
        **summary,
        'distribution': distribution,
        'reviews': ReviewSerializer(
            reviews[:20],
            many=True
        ).data,
        'my_review': ReviewSerializer(my_review).data
        if my_review else None
    }


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def product_reviews(request, pk):
    product = get_object_or_404(
        Product,
        id=pk
    )
    if request.method == 'GET':
        return Response(
            review_payload(product, request)
        )
    if request.method == 'PUT':
        serializer = ReviewSerializer(
            data=request.data
        )
        serializer.is_valid(
            raise_exception=True
        )
        Review.objects.update_or_create(
            product=product,
            user=request.user,
            defaults={
                'rating': serializer.validated_data['rating'],
                'comment': serializer.validated_data.get(
                    'comment', ''
                )
            }
        )
    if request.method == 'DELETE':
        Review.objects.filter(
            product=product,
            user=request.user
        ).delete()
    return Response(
        review_payload(product, request)
    )

@require_safe
@never_cache
def frontend(request):
    index_file = settings.FRONTEND_DIST / "index.html"
    if not index_file.exists():
        raise Http404("Frontend build not available")
    return FileResponse(
        open(index_file, "rb"),
        content_type="text/html"
    )