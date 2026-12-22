import logging
from collections import Counter

from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .forms import CourseAdminForm
from .models import Course, CourseCategory
from core.admin_share import PublicShareAdminMixin

logger = logging.getLogger(__name__)


@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "course_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_changelist_instance(self, request):
        cl = super().get_changelist_instance(request)
        counts = Counter(Course.objects.values_list("category_id", flat=True))
        for obj in cl.result_list:
            obj._course_count = counts.get(obj.pk, 0)
        return cl

    @admin.display(description="Courses Count")
    def course_count(self, obj):
        count = getattr(obj, "_course_count", None)
        if count is None:
            count = obj.courses.count()
        return format_html(
            '<span style="background: #eff6ff; color: #1d4ed8; padding: 3px 10px; border-radius: 9999px; font-weight: 700; font-size: 12px; border: 1px solid #bfdbfe;">'
            "<b>{}</b> courses"
            "</span>",
            count,
        )


@admin.register(Course)
class CourseAdmin(PublicShareAdminMixin, admin.ModelAdmin):
    form = CourseAdminForm
    list_display = (
        "thumbnail_preview",
        "title",
        "provider",
        "category",
        "pricing_badge",
        "level_badge",
        "certificate_badge",
        "status_badge",
        "is_featured",
        "share_preview",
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
    prepopulated_fields = {"slug": ("title",)}
    list_per_page = 25
    readonly_fields = ("thumbnail_preview_large",)
    fieldsets = (
        (
            "Course Overview",
            {
                "fields": (
                    "title",
                    "slug",
                    "provider",
                    "category",
                    "course_url",
                )
            },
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
    actions = ("mark_as_published", "mark_as_draft", "mark_as_archived")

    def get_changeform_initial_data(self, request):
        initial = super().get_changeform_initial_data(request)
        req_id = request.GET.get("req_id")
        if req_id:
            try:
                from core.models import CourseInternshipRequest
                req_obj = CourseInternshipRequest.objects.get(pk=req_id)
                initial.setdefault("title", req_obj.title)
                initial.setdefault("skills_covered", req_obj.technology_domain)
                initial.setdefault("pricing_type", Course.PricingType.FREE)
                initial.setdefault("status", Course.Status.PUBLISHED)
                if req_obj.additional_requirements:
                    initial.setdefault(
                        "description",
                        f"Community requested curriculum for {req_obj.full_name}:\n{req_obj.additional_requirements}",
                    )
            except Exception:
                pass
        title = request.GET.get("title")
        if title:
            initial.setdefault("title", title)
        return initial

    def save_model(self, request, obj, form, change):
        try:
            super().save_model(request, obj, form, change)
            req_id = request.GET.get("req_id")
            if req_id and not change:
                try:
                    from core.models import CourseInternshipRequest
                    CourseInternshipRequest.objects.filter(pk=req_id).update(
                        status=CourseInternshipRequest.Status.PUBLISHED,
                        published_course=obj,
                    )
                except Exception:
                    pass
        except Exception as exc:
            logger.exception("Failed to save Course (%s) in Admin: %s", obj, exc)
            raise

    @admin.display(description="Thumbnail")
    def thumbnail_preview(self, obj):
        if obj.thumbnail:
            try:
                return format_html(
                    '<img src="{}" style="width: 52px; height: 34px; '
                    'object-fit: cover; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border: 1px solid var(--glass-border-subtle, #e2e8f0);" />',
                    obj.thumbnail.url,
                )
            except Exception:
                pass
        return format_html(
            '<div style="width: 52px; height: 34px; background: rgba(255,255,255,0.06); border-radius: 6px; '
            'display: flex; align-items: center; justify-content: center; font-size: 16px; border: 1px solid var(--glass-border-subtle, #e2e8f0);">'
            "📚</div>"
        )

    @admin.display(description="Preview Image")
    def thumbnail_preview_large(self, obj):
        if obj.thumbnail:
            try:
                return format_html(
                    '<img src="{}" style="max-width: 320px; max-height: 190px; '
                    'border-radius: 8px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid var(--glass-border-subtle, #e2e8f0);" />',
                    obj.thumbnail.url,
                )
            except Exception:
                return "Image preview unavailable."
        return "No image uploaded yet."

    @admin.display(description="Pricing", ordering="pricing_type")
    def pricing_badge(self, obj):
        if obj.pricing_type == Course.PricingType.FREE:
            return format_html(
                '<span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; '
                'padding: 3px 9px; border-radius: 9999px; font-weight: 700; font-size: 11px;">'
                "🎁 FREE</span>"
            )
        price_sub = f" ({obj.price_text})" if obj.price_text else ""
        return format_html(
            '<span style="background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; '
            'padding: 3px 9px; border-radius: 9999px; font-weight: 700; font-size: 11px;">'
            "💳 PAID{}</span>",
            price_sub,
        )

    @admin.display(description="Level", ordering="level")
    def level_badge(self, obj):
        colors = {
            Course.DifficultyLevel.BEGINNER: ("#ecfdf5", "#065f46", "#a7f3d0"),
            Course.DifficultyLevel.INTERMEDIATE: ("#eff6ff", "#1e40af", "#bfdbfe"),
            Course.DifficultyLevel.ADVANCED: ("#f5f3ff", "#5b21b6", "#ddd6fe"),
            Course.DifficultyLevel.ALL: ("#f8fafc", "#334155", "#cbd5e1"),
        }
        bg, fg, border = colors.get(
            obj.level, ("#f8fafc", "#334155", "#cbd5e1")
        )
        return format_html(
            '<span style="background: {}; color: {}; border: 1px solid {}; '
            'padding: 2px 7px; border-radius: 4px; font-weight: 600; font-size: 11px;">{}</span>',
            bg,
            fg,
            border,
            obj.get_level_display(),
        )

    @admin.display(description="Certificate", ordering="certificate_available")
    def certificate_badge(self, obj):
        if obj.certificate_available:
            return format_html(
                '<span style="background: #fef3c7; color: #92400e; border: 1px solid #fde68a; '
                'padding: 2px 7px; border-radius: 4px; font-weight: 700; font-size: 11px;">🎓 Yes</span>'
            )
        return format_html('<span style="color: #94a3b8; font-size: 12px;">—</span>')

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        configs = {
            Course.Status.PUBLISHED: {
                "bg": "#ecfdf5",
                "fg": "#065f46",
                "border": "#a7f3d0",
                "dot": "#10b981",
                "label": "Published",
            },
            Course.Status.DRAFT: {
                "bg": "#fffbeb",
                "fg": "#92400e",
                "border": "#fde68a",
                "dot": "#f59e0b",
                "label": "Draft",
            },
            Course.Status.ARCHIVED: {
                "bg": "#f1f5f9",
                "fg": "#475569",
                "border": "#cbd5e1",
                "dot": "#94a3b8",
                "label": "Archived",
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
        if not obj.slug:
            return "—"
        try:
            url = reverse("courses:course_detail", kwargs={"slug": obj.slug})
            return format_html(
                '<a href="{}" target="_blank" class="admin-preview-btn">'
                '<span>Preview</span><span style="font-size: 12px;">↗</span>'
                "</a>",
                url,
            )
        except Exception:
            return "—"

    @admin.action(description="Mark selected courses as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=Course.Status.PUBLISHED)
        self.message_user(request, f"{updated} course(s) marked as Published.")

    @admin.action(description="Mark selected courses as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=Course.Status.DRAFT)
        self.message_user(request, f"{updated} course(s) marked as Draft.")

    @admin.action(description="Mark selected courses as Archived")
    def mark_as_archived(self, request, queryset):
        updated = queryset.update(status=Course.Status.ARCHIVED)
        self.message_user(request, f"{updated} course(s) archived.")
