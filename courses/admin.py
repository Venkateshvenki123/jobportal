from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Course, CourseCategory


@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "course_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_course_count=Count("courses"))

    @admin.display(description="Courses Count", ordering="_course_count")
    def course_count(self, obj):
        return format_html("<b>{}</b> courses", obj._course_count)


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "thumbnail_preview",
        "title",
        "provider",
        "category",
        "pricing_badge",
        "price_text",
        "level",
        "certificate_available",
        "status_badge",
        "is_featured",
    )
    list_editable = ("is_featured",)
    list_filter = (
        "status",
        "pricing_type",
        "is_featured",
        "level",
        "certificate_available",
        "category",
    )
    search_fields = ("title", "provider", "skills_covered", "description")
    list_per_page = 25
    readonly_fields = ("thumbnail_preview_large",)
    fieldsets = (
        (
            "Course Overview",
            {"fields": ("title", "slug", "provider", "category", "course_url")},
        ),
        ("Visuals", {"fields": ("thumbnail", "thumbnail_preview_large")}),
        (
            "Curriculum & Details",
            {
                "fields": (
                    "level",
                    "duration",
                    "certificate_available",
                    "skills_covered",
                    "description",
                )
            },
        ),
        ("Pricing Configuration", {"fields": ("pricing_type", "price_text")}),
        ("Publishing Controls", {"fields": ("status", "is_featured")}),
        (
            "SEO Meta Settings (Optional)",
            {
                "classes": ("collapse",),
                "fields": ("seo_title", "seo_description"),
            },
        ),
    )
    actions = ("mark_as_published", "mark_as_archived")

    @admin.display(description="Thumbnail")
    def thumbnail_preview(self, obj):
        if obj.thumbnail:
            return format_html(
                '<img src="{}" style="width: 55px; height: 35px; '
                'object-fit: cover; border-radius: 4px;" />',
                obj.thumbnail.url,
            )
        return format_html('<span style="color: #999;">No Image</span>')

    @admin.display(description="Preview")
    def thumbnail_preview_large(self, obj):
        if obj.thumbnail:
            return format_html(
                '<img src="{}" style="max-width: 300px; max-height: 180px; '
                'border-radius: 8px; object-fit: cover;" />',
                obj.thumbnail.url,
            )
        return "No image uploaded yet."

    @admin.display(description="Pricing")
    def pricing_badge(self, obj):
        if obj.pricing_type == Course.PricingType.FREE:
            return format_html(
                '<span style="background-color: #d1e7dd; color: #0f5132; '
                'padding: 2px 8px; border-radius: 10px; font-weight: bold; '
                'font-size: 11px;">FREE</span>'
            )
        return format_html(
            '<span style="background-color: #cfe2ff; color: #084298; '
            'padding: 2px 8px; border-radius: 10px; font-weight: bold; '
            'font-size: 11px;">PAID</span>'
        )

    @admin.display(description="Status")
    def status_badge(self, obj):
        colors = {
            Course.Status.PUBLISHED: "#198754",
            Course.Status.DRAFT: "#ffc107",
            Course.Status.ARCHIVED: "#6c757d",
        }
        color = colors.get(obj.status, "#333")
        return format_html(
            '<span style="color: {}; font-weight: bold;">● {}</span>',
            color,
            obj.status,
        )

    @admin.action(description="Mark selected courses as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=Course.Status.PUBLISHED)
        self.message_user(request, f"{updated} course(s) marked as Published.")

    @admin.action(description="Mark selected courses as Archived")
    def mark_as_archived(self, request, queryset):
        updated = queryset.update(status=Course.Status.ARCHIVED)
        self.message_user(request, f"{updated} course(s) archived.")
