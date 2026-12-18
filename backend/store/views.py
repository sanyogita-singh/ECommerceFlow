from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .filters import ProductFilter
from .pagination import ProductPagination
from .models import Product, Cart, CartItem, Category, Order, OrderItem
from .serializers import ProductSerializer,CategorySerializer, CartSerializer, CartItemSerializer, RegisterSerializer, UserSerializer

# Create your views here.

class ProductListView(generics.ListAPIView):
    queryset=Product.objects.select_related('category').order_by('-created_at','-id')
    serializer_class=ProductSerializer
    permission_classes=[AllowAny]
    filter_backends=[DjangoFilterBackend,filters.SearchFilter,filters.OrderingFilter]
    filterset_class=ProductFilter
    search_fields=['name','description','category__name']
    ordering_fields = ['price','name','created_at','id']
    ordering = ['-created_at', '-id']
    pagination_class=ProductPagination


@api_view(['GET'])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(product, many=False)
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)
    
@api_view(['GET'])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_cart(request):
    product_id=request.data.get('product_id')
    product = Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity += 1
        item.save()
    return Response({'message': 'Product added to cart', 'cart': CartSerializer(cart).data})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_cart(request):
    item_id=request.data.get('item_id')
    CartItem.objects.filter(id=item_id).delete()
    return Response({'message': 'Item removed from cart'})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    item_id=request.data.get('item_id')
    quantity=request.data.get('quantity')
    if item_id is None or quantity is None:
        return Response({'error': 'Item ID and quantity are required'}, status=400)
    try:
        item=CartItem.objects.get(id=item_id)
        if int(quantity) < 1:
            item.delete()
            return Response({'message': 'Item removed from cart'})
        item.quantity = int(quantity)
        item.save()
        serializer = CartItemSerializer(item)
        return Response(serializer.data)
    except CartItem.DoesNotExist:
        return Response({'error': 'Item not found'}, status=404)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        data=request.data
        name=data.get('name')
        address=data.get('address')
        phone=data.get('phone')
        payment_method=data.get('payment_method','COD')

        #validate phone number
        if not phone.isdigit() or len(phone) != 10:
            return Response({'error': 'Invalid phone number'}, status=400)

        #get cart for the user
        cart,created=Cart.objects.get_or_create(user=request.user)
        if not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=400)

        total=sum(item.product.price * item.quantity for item in cart.items.all())

        order=Order.objects.create(user=request.user,total_amount=total)
        for item in cart.items.all():
            OrderItem.objects.create(order=order,product=item.product,quantity=item.quantity, price=item.product.price)

        #clear cart
        cart.items.all().delete()
        return Response({'message': 'Order created successfully','order_id': order.id}, status=201)
    except Exception as e:
        return Response({'error': str(e)}, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer=RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user=serializer.save()
        return Response({'message': 'User registered successfully','user':UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        

