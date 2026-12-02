from django.contrib import admin

from .models import ContactMessage, Poem, Service, Work


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "order")
    list_editable = ("order",)


@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "featured", "published_on")
    list_filter = ("kind", "featured")
    search_fields = ("title", "description")


@admin.register(Poem)
class PoemAdmin(admin.ModelAdmin):
    list_display = ("title", "published", "published_on")
    list_filter = ("published",)
    list_editable = ("published",)
    search_fields = ("title", "body")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "service", "created_at", "handled")
    list_filter = ("handled", "created_at")
    list_editable = ("handled",)
    search_fields = ("name", "email", "phone", "message")
    readonly_fields = ("created_at",)
