from django.http import JsonResponse
from django.views.decorators.http import require_GET

from .models import Product


@require_GET
def catalog(request):
    products = [
        {
            "id": product.slug,
            "title": product.title,
            "type": product.category,
            "collection": product.collection,
            "price": product.price,
            "color": product.color,
            "image": product.image,
            "badge": product.badge,
            "stock": {
                "S": product.stock_s,
                "M": product.stock_m,
                "L": product.stock_l,
                "XL": product.stock_xl,
            },
        }
        for product in Product.objects.filter(published=True)
    ]
    return JsonResponse({"products": products})
