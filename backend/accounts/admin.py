from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("title", "sku", "category", "collection", "price", "total_stock", "published", "position")
    list_filter = ("collection", "category", "published")
    list_editable = ("price", "published", "position")
    search_fields = ("title", "sku", "color")
    prepopulated_fields = {"slug": ("title",)}

    @admin.display(description="Units in stock")
    def total_stock(self, product):
        return product.stock_s + product.stock_m + product.stock_l + product.stock_xl


admin.site.site_header = "Anni Clothing Operations"
admin.site.site_title = "Anni Clothing Admin"
