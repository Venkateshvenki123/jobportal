from django.contrib import admin
from django.utils.html import format_html

from .models import Company


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = (
        "logo_preview",
        "name",
        "location",
        "website_link",
        "is_verified",
        "created_at",
    )
    list_filter = ("is_verified", "created_at")
    search_fields = ("name", "location", "about")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("logo_display", "created_at", "updated_at")

    fieldsets = (
        ("Basic Information", {"fields": ("name", "slug", "is_verified")}),
        (
            "Branding & Media",
            {"fields": ("logo", "logo_display", "website", "location")},
        ),
        ("About", {"fields": ("about",)}),
        (
            "Timestamps",
            {
                "fields": ("created_at", "updated_at"),
                "classes": ("collapse",),
            },
        ),
    )

    @admin.display(description="Logo")
    def logo_preview(self, obj):
        """Thumbnail displayed in the listing table."""
        if obj.logo:
            return format_html(
                '<img src="{}" style="width: 40px; height: 40px; '
                'object-fit: contain; border-radius: 4px; border: 1px solid #ddd;" />',
                obj.logo.url,
            )
        return format_html('<span style="color: #999;">No Logo</span>')

    @admin.display(description="Current Logo")
    def logo_display(self, obj):
        """Larger preview shown in the edit form."""
        if obj.logo:
            return format_html(
                '<img src="{}" style="max-width: 150px; max-height: 150px; '
                'object-fit: contain; border: 1px solid #eee; padding: 5px; '
                'border-radius: 6px;" />',
                obj.logo.url,
            )
        return "No logo uploaded yet."

    @admin.display(description="Website")
    def website_link(self, obj):
        """Clickable link in the admin table."""
        if obj.website:
            return format_html(
                '<a href="{}" target="_blank" rel="noopener noreferrer">Visit ↗</a>',
                obj.website,
            )
        return "-"
