from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Category, Product, CartItem, Cart, Review

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    average_rating=serializers.FloatField(read_only=True,allow_null=True,default=None)
    review_count=serializers.IntegerField(read_only=True,default=0)
    class Meta:
        model = Product
        fields = '__all__'

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.ImageField(source='product.image', read_only=True)
    subtotal = serializers.DecimalField(max_digits=14,decimal_places=2,read_only=True,coerce_to_string=True
)
    class Meta:
        model = CartItem
        fields = "__all__"
        

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(
        max_digits=20,
        decimal_places=2,
        read_only=True,
        coerce_to_string=True
    )

    class Meta:
        model = Cart
        fields = "__all__"

class CartItemIdSerializer(serializers.Serializer):
    item_id=serializers.IntegerField(min_value=1)

class CartQuantitySerializer(CartItemIdSerializer):
    quantity=serializers.IntegerField(min_value=0,max_value=99)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
         model = User
         fields = ['id','username','email']

class RegisterSerializer(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True)
    password2=serializers.CharField(write_only=True)

    class Meta:
        model=User
        fields=['username', 'email', 'password', 'password2']

    def validate(self,data):
        if data['password']!=data['password2']:
            raise serializers.ValidationError("Passwords do not match.")
        return data

    def create(self, validate_data):
        username=validate_data['username']
        email=validate_data['email']
        password=validate_data['password']
        user=User.objects.create_user(username=username, email=email, password=password)
        return user

class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )
    rating = serializers.IntegerField(
        min_value=1,
        max_value=5
    )
    comment = serializers.CharField(
        max_length=1000,
        required=False,
        allow_blank=True
    )
    class Meta:
        model = Review
        fields = [
            'id',
            'username',
            'rating',
            'comment',
            'created_at',
            'updated_at'
        ]

class CartAddSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(
        min_value=1
    )
    quantity = serializers.IntegerField(
        min_value=1,
        max_value=99,
        default=1
    ) 
