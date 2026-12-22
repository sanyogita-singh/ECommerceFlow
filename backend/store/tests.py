from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken
from .models import Category, Product, CartItem

User = get_user_model()

class StoreAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            password="ExampleTestPass@123"
        )

        self.category = Category.objects.create(
            name="Electronics",
            slug="electronics"
        )

        self.product = Product.objects.create(
            name="Headphones",
            price=1500,
            category=self.category
        )

    # Test 1: Public products API
    def test_product_list(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)

    # Test 2: Public categories API
    def test_categories(self):
        response = self.client.get("/api/categories/")

        self.assertEqual(response.status_code, 200)

    # Test 3: Unauthorized cart access
    def test_unauthorized_cart(self):
        response = self.client.get("/api/cart/")

        self.assertEqual(response.status_code, 401)

    # Test 4: Authorized cart access
    def test_authorized_cart(self):
        token = AccessToken.for_user(self.user)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )
        response = self.client.get("/api/cart/")

        self.assertEqual(response.status_code, 200)

    # Test 5: Add product to cart
    def test_add_to_cart(self):
        token = AccessToken.for_user(self.user)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )

        response = self.client.post(
            "/api/cart/add/",
            {
                "product_id": self.product.id,
                "quantity": 2
            },
            format="json"
        )
        self.assertIn(response.status_code, [200, 201])

        item = CartItem.objects.get(
            product=self.product,
            cart__user=self.user
        )

        self.assertEqual(item.quantity, 2)

