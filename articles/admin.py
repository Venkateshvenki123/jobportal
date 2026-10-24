from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import CareerArticle, ResourceCategory


@admin.register(ResourceCategory)
class ResourceCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "article_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_article_count=Count("articles"))

    @admin.display(description="Articles Count", ordering="_article_count")
    def article_count(self, obj):
        return format_html("<b>{}</b> articles", obj._article_count)


@admin.register(CareerArticle)
class CareerArticleAdmin(admin.ModelAdmin):
    list_display = (
        "thumbnail_preview",
        "title",
        "type_badge",
        "category",
        "reading_time_display",
        "status_badge",
        "is_featured",
        "published_at",
    )
    list_editable = ("is_featured",)
    list_filter = ("status", "resource_type", "is_featured", "category", "published_at")
    search_fields = ("title", "summary", "content")
    date_hierarchy = "published_at"
    list_per_page = 25
    readonly_fields = ("reading_time_minutes", "thumbnail_large")
    fieldsets = (
        (
            "Article Specifications",
            {
                "fields": (
                    "title",
                    "slug",
                    "resource_type",
                    "category",
                    "summary",
                )
            },
        ),
        ("Visual Media", {"fields": ("featured_image", "thumbnail_large")}),
        ("Article Body", {"fields": ("content", "reading_time_minutes")}),
        (
            "Publishing Controls",
            {"fields": ("status", "is_featured", "published_at")},
        ),
        (
            "SEO Meta Settings (Optional)",
            {
                "classes": ("collapse",),
                "fields": ("seo_title", "seo_description"),
            },
        ),
    )
    actions = ("mark_as_published", "mark_as_draft")

    @admin.display(description="Cover")
    def thumbnail_preview(self, obj):
        if obj.featured_image:
            return format_html(
                '<img src="{}" style="width: 50px; height: 35px; '
                'object-fit: cover; border-radius: 4px;" />',
                obj.featured_image.url,
            )
        return format_html('<span style="color: #999;">No Image</span>')

    @admin.display(description="Image Preview")
    def thumbnail_large(self, obj):
        if obj.featured_image:
            return format_html(
                '<img src="{}" style="max-width: 350px; max-height: 200px; '
                'border-radius: 6px; object-fit: cover;" />',
                obj.featured_image.url,
            )
        return "No image uploaded yet."

    @admin.display(description="Type")
    def type_badge(self, obj):
        color_map = {
            CareerArticle.ResourceType.INTERVIEW_QUESTIONS: "#6f42c1",
            CareerArticle.ResourceType.RESUME_GUIDE: "#0d6efd",
            CareerArticle.ResourceType.CAREER_GUIDE: "#198754",
            CareerArticle.ResourceType.SKILL_ROADMAP: "#d63384",
        }
        color = color_map.get(obj.resource_type, "#495057")
        return format_html(
            '<span style="background-color: {}; color: #fff; padding: 2px 8px; '
            'border-radius: 10px; font-weight: 600; font-size: 11px;">{}</span>',
            color,
            obj.resource_type,
        )

    @admin.display(description="Read Time", ordering="reading_time_minutes")
    def reading_time_display(self, obj):
        return f"{obj.reading_time_minutes} min read"

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        color = (
            "#198754"
            if obj.status == CareerArticle.Status.PUBLISHED
            else "#ffc107"
            if obj.status == CareerArticle.Status.DRAFT
            else "#6c757d"
        )
        return format_html(
            '<span style="color: {}; font-weight: bold;">● {}</span>',
            color,
            obj.status,
        )

    @admin.action(description="Mark selected articles as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=CareerArticle.Status.PUBLISHED)
        self.message_user(request, f"{updated} article(s) marked as Published.")

    @admin.action(description="Mark selected articles as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=CareerArticle.Status.DRAFT)
        self.message_user(request, f"{updated} article(s) marked as Draft.")
