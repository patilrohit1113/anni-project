import uuid

from django.conf import settings
from django.db import models


class Product(models.Model):
    class Collection(models.TextChoices):
        ALL = "all", "All collections"
        MEN = "men", "Men"
        WOMEN = "women", "Women"
        BOYS = "boys", "Boys"
        GIRLS = "girls", "Girls"

    slug = models.SlugField(primary_key=True)
    sku = models.CharField(max_length=60, unique=True)
    title = models.CharField(max_length=120)
    category = models.CharField(max_length=40)
    collection = models.CharField(max_length=8, choices=Collection.choices, default=Collection.ALL)
    color = models.CharField(max_length=60)
    price = models.PositiveIntegerField(help_text="Price in whole Indian rupees.")
    image = models.URLField(blank=True)
    badge = models.CharField(max_length=24, blank=True)
    stock_s = models.PositiveIntegerField(default=0)
    stock_m = models.PositiveIntegerField(default=0)
    stock_l = models.PositiveIntegerField(default=0)
    stock_xl = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("position", "slug")

    def __str__(self):
        return self.title


class LoginChallenge(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    digest = models.CharField(max_length=64)
    expires_at = models.DateTimeField(db_index=True)
    attempts = models.PositiveSmallIntegerField(default=0)
