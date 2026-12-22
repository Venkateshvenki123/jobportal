from collections import Counter

from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from core.admin_share import PublicShareAdminMixin
from .models import CareerArticle, ResourceCategory


@admin.register(ResourceCategory)
class ResourceCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "article_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_changelist_instance(self, request):
        cl = super().get_changelist_instance(request)
        counts = Counter(CareerArticle.objects.values_list("category_id", flat=True))
        for obj in cl.result_list:
            obj._article_count = counts.get(obj.pk, 0)
        return cl

    @admin.display(description="Articles Count")
    def article_count(self, obj):
        count = getattr(obj, "_article_count", None)
        if count is None:
            count = obj.articles.count()
        return format_html(
            '<span style="background: #fdf2f8; color: #be185d; padding: 3px 10px; border-radius: 9999px; font-weight: 700; font-size: 12px; border: 1px solid #fbcfe8;">'
            "<b>{}</b> articles"
            "</span>",
            count,
        )


@admin.register(CareerArticle)
class CareerArticleAdmin(PublicShareAdminMixin, admin.ModelAdmin):
    list_display = (
        "thumbnail_preview",
        "title",
        "type_badge",
        "category",
        "reading_time_badge",
        "status_badge",
        "is_featured",
        "share_preview",
        "published_at",
    )
    list_editable = ("is_featured",)
    list_filter = (
        "status",
        "resource_type",
        "is_featured",
        "category",
        "published_at",
    )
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
                '<img src="{}" style="width: 52px; height: 34px; '
                'object-fit: cover; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border: 1px solid #e2e8f0;" />',
                obj.featured_image.url,
            )
        return format_html(
            '<div style="width: 52px; height: 34px; background: #f1f5f9; border-radius: 6px; '
            'display: flex; align-items: center; justify-content: center; font-size: 16px; border: 1px solid #e2e8f0;">'
            "📰</div>"
        )

    @admin.display(description="Image Preview")
    def thumbnail_large(self, obj):
        if obj.featured_image:
            return format_html(
                '<img src="{}" style="max-width: 350px; max-height: 200px; '
                'border-radius: 8px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" />',
                obj.featured_image.url,
            )
        return "No image uploaded yet."

    @admin.display(description="Type", ordering="resource_type")
    def type_badge(self, obj):
        configs = {
            CareerArticle.ResourceType.INTERVIEW_QUESTIONS: (
                "#f5f3ff",
                "#6d28d9",
                "#ddd6fe",
                "🎯 Interview Prep",
            ),
            CareerArticle.ResourceType.RESUME_GUIDE: (
                "#eff6ff",
                "#1d4ed8",
                "#bfdbfe",
                "📄 Resume Guide",
            ),
            CareerArticle.ResourceType.CAREER_GUIDE: (
                "#ecfdf5",
                "#047857",
                "#a7f3d0",
                "🧭 Career Guide",
            ),
            CareerArticle.ResourceType.SKILL_ROADMAP: (
                "#fdf2f8",
                "#be185d",
                "#fbcfe8",
                "🗺 Skill Roadmap",
            ),
        }
        bg, fg, border, label = configs.get(
            obj.resource_type, ("#f8fafc", "#334155", "#cbd5e1", obj.resource_type)
        )
        return format_html(
            '<span style="background: {}; color: {}; border: 1px solid {}; '
            'padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 11px;">{}</span>',
            bg,
            fg,
            border,
            label,
        )

    @admin.display(description="Read Time", ordering="reading_time_minutes")
    def reading_time_badge(self, obj):
        mins = obj.reading_time_minutes or 1
        return format_html(
            '<span style="color: #64748b; font-size: 11px; font-weight: 600;">⏱ {} min</span>',
            mins,
        )

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        configs = {
            CareerArticle.Status.PUBLISHED: {
                "bg": "#ecfdf5",
                "fg": "#065f46",
                "border": "#a7f3d0",
                "dot": "#10b981",
                "label": "Published",
            },
            CareerArticle.Status.DRAFT: {
                "bg": "#fffbeb",
                "fg": "#92400e",
                "border": "#fde68a",
                "dot": "#f59e0b",
                "label": "Draft",
            },
        }
        cfg = configs.get(
            obj.status,
            {
                "bg": "#f1f5f9",
                "fg": "#475569",
                "border": "#cbd5e1",
                "dot": "#94a3b8",
                "label": obj.status,
            },
        )
        return format_html(
            '<span style="display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; '
            'border-radius: 9999px; font-weight: 700; font-size: 11px; background: {}; color: {}; border: 1px solid {};">'
            '<span style="width: 6px; height: 6px; border-radius: 50%; background: {};"></span>{}'
            "</span>",
            cfg["bg"],
            cfg["fg"],
            cfg["border"],
            cfg["dot"],
            cfg["label"],
        )

    @admin.display(description="Live Preview")
    def preview_button(self, obj):
        url = reverse("resources:article_detail", kwargs={"slug": obj.slug})
        return format_html(
            '<a href="{}" target="_blank" class="admin-preview-btn">'
            '<span>Preview</span><span style="font-size: 12px;">↗</span>'
            "</a>",
            url,
        )

    @admin.action(description="Mark selected articles as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=CareerArticle.Status.PUBLISHED)
        self.message_user(request, f"{updated} article(s) marked as Published.")

    @admin.action(description="Mark selected articles as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=CareerArticle.Status.DRAFT)
        self.message_user(request, f"{updated} article(s) marked as Draft.")
