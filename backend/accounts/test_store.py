import re

from django.contrib.auth import get_user_model
from django.core import mail
from django.test import Client, TestCase

from .models import Product


class StoreTests(TestCase):
    def test_catalog_only_lists_published_items(self):
        defaults = {"category": "T-shirts", "color": "Black", "price": 1199}
        Product.objects.create(slug="live", sku="LIVE", title="Live", published=True, stock_m=2, **defaults)
        Product.objects.create(slug="draft", sku="DRAFT", title="Draft", **defaults)
        response = self.client.get("/api/accounts/catalog/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()["products"]], ["live"])
        self.assertEqual(response.json()["products"][0]["stock"]["M"], 2)
        self.assertEqual(response.json()["products"][0]["collection"], "all")

    def test_customer_can_register_and_sign_in_but_cannot_access_admin(self):
        client = Client(enforce_csrf_checks=True)
        client.get("/api/accounts/session/")
        csrf = client.cookies["csrftoken"].value
        credentials = {
            "username": "hoodui-shopper",
            "email": "shopper@example.com",
            "first_name": "Store",
            "last_name": "Customer",
            "password": "Test-Browser-Account-456!",
            "confirm_password": "Test-Browser-Account-456!",
        }
        response = client.post("/api/accounts/register/", credentials, content_type="application/json", HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(client.post("/api/accounts/session/login/", credentials, content_type="application/json").status_code, 403)
        response = client.post("/api/accounts/session/login/", credentials, content_type="application/json", HTTP_X_CSRFTOKEN=csrf)
        self.assertEqual(response.status_code, 202)
        self.assertIsNone(client.get("/api/accounts/session/").json()["user"])
        self.assertEqual(mail.outbox[-1].to, [credentials["email"]])
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        invalid_code = "000000" if code != "000000" else "000001"
        verify_url = "/api/accounts/session/verify/"
        self.assertEqual(client.post(verify_url, {"code": invalid_code}, content_type="application/json", HTTP_X_CSRFTOKEN=csrf).status_code, 400)
        self.assertIsNone(client.get("/api/accounts/session/").json()["user"])
        self.assertEqual(client.post(verify_url, {"code": code}, content_type="application/json", HTTP_X_CSRFTOKEN=csrf).status_code, 200)
        self.assertEqual(client.get("/api/accounts/session/").json()["user"]["username"], credentials["username"])
        csrf = client.cookies["csrftoken"].value
        profile = {"first_name": "New", "last_name": "Name"}
        url = "/api/accounts/session/profile/"
        self.assertEqual(client.post(url, profile, content_type="application/json").status_code, 403)
        self.assertEqual(client.post(url, profile, content_type="application/json", HTTP_X_CSRFTOKEN=csrf).status_code, 200)
        self.assertEqual(client.get("/api/accounts/session/").json()["user"]["first_name"], "New")
        self.assertRedirects(client.get("/admin/accounts/product/"), "/admin/login/?next=/admin/accounts/product/")
        self.assertEqual(client.post("/api/accounts/session/logout/", HTTP_X_CSRFTOKEN=client.cookies["csrftoken"].value).status_code, 200)
        self.assertIsNone(client.get("/api/accounts/session/").json()["user"])
        self.assertEqual(client.post(verify_url, {"code": code}, content_type="application/json", HTTP_X_CSRFTOKEN=client.cookies["csrftoken"].value).status_code, 400)
        self.assertEqual(client.post(url, profile, content_type="application/json", HTTP_X_CSRFTOKEN=client.cookies["csrftoken"].value).status_code, 401)

    def test_admin_can_open_product_management(self):
        staff = get_user_model().objects.create_superuser(username="store-admin", password="Test-Store-Admin-123!")
        self.client.force_login(staff)
        self.assertEqual(self.client.get("/admin/accounts/product/").status_code, 200)
