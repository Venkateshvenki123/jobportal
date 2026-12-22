from collections import Counter

from django.contrib import admin
from django.urls import reverse
from django.utils import timezone
from django.utils.html import format_html

from core.admin_share import PublicShareAdminMixin
from .models import Internship, InternshipCategory


@admin.register(InternshipCategory)
class InternshipCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "internship_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_changelist_instance(self, request):
        cl = super().get_changelist_instance(request)
        counts = Counter(Internship.objects.values_list("category_id", flat=True))
        for obj in cl.result_list:
            obj._internship_count = counts.get(obj.pk, 0)
        return cl

    @admin.display(description="Active Count")
    def internship_count(self, obj):
        count = getattr(obj, "_internship_count", None)
        if count is None:
            count = obj.internships.count()
        return format_html(
            '<span style="background: #ecfdf5; color: #047857; padding: 3px 10px; border-radius: 9999px; font-weight: 700; font-size: 12px; border: 1px solid #a7f3d0;">'
            "<b>{}</b> internships"
            "</span>",
            count,
        )


@admin.register(Internship)
class InternshipAdmin(PublicShareAdminMixin, admin.ModelAdmin):
    list_display = (
        "title",
        "company_badge",
        "category",
        "duration",
        "stipend_badge",
        "work_mode_badge",
        "status_badge",
        "is_featured",
        "share_preview",
        "deadline_badge",
    )
    list_editable = ("is_featured",)
    list_filter = (
        "status",
        "is_featured",
        "work_mode",
        "category",
        "posted_date",
        "deadline",
    )
    search_fields = (
        "title",
        "company__name",
        "skills",
        "location",
        "eligibility",
    )
    autocomplete_fields = ("company",)
    date_hierarchy = "posted_date"
    list_per_page = 25
    fieldsets = (
        (
            "Internship Overview",
            {
                "fields": (
                    "title",
                    "slug",
                    "company",
                    "category",
                    "work_mode",
                    "location",
                )
            },
        ),
        (
            "Duration, Stipend & Eligibility",
            {"fields": ("duration", "stipend", "eligibility", "qualification")},
        ),
        (
            "Requirements & Details",
            {
                "fields": (
                    "skills",
                    "description",
                    "responsibilities",
                    "requirements",
                )
            },
        ),
        (
            "Application & Deadlines",
            {"fields": ("application_url", "deadline", "posted_date")},
        ),
        ("Publishing Controls", {"fields": ("status", "is_featured")}),
        (
            "SEO Meta Settings (Optional)",
            {
                "classes": ("collapse",),
                "fields": ("seo_title", "seo_description"),
            },
        ),
    )
    actions = ("mark_as_published", "mark_as_draft", "mark_as_expired")

    def get_changeform_initial_data(self, request):
        initial = super().get_changeform_initial_data(request)
        req_id = request.GET.get("req_id")
        if req_id:
            try:
                from core.models import CourseInternshipRequest
                req_obj = CourseInternshipRequest.objects.get(pk=req_id)
                initial.setdefault("title", req_obj.title)
                initial.setdefault("skills", req_obj.technology_domain)
                initial.setdefault("status", Internship.Status.PUBLISHED)
                if req_obj.learning_mode == CourseInternshipRequest.LearningMode.ONLINE:
                    initial.setdefault("work_mode", Internship.WorkMode.REMOTE)
                if req_obj.additional_requirements:
                    initial.setdefault(
                        "description",
                        f"Requested Internship program for {req_obj.full_name}:\n{req_obj.additional_requirements}",
                    )
            except Exception:
                pass
        title = request.GET.get("title")
        if title:
            initial.setdefault("title", title)
        return initial

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        req_id = request.GET.get("req_id")
        if req_id and not change:
            try:
                from core.models import CourseInternshipRequest
                CourseInternshipRequest.objects.filter(pk=req_id).update(
                    status=CourseInternshipRequest.Status.PUBLISHED,
                    published_internship=obj,
                )
            except Exception:
                pass

    @admin.display(description="Company", ordering="company__name")
    def company_badge(self, obj):
        logo_html = ""
        if obj.company.logo:
            logo_html = format_html(
                '<img src="{}" style="width: 22px; height: 22px; object-fit: contain; '
                'border-radius: 4px; border: 1px solid #e2e8f0; vertical-align: middle; margin-right: 6px;" />',
                obj.company.logo.url,
            )
        verified_html = ""
        if obj.company.is_verified:
            verified_html = format_html(
                '<span style="color: #2563eb; font-weight: bold; margin-left: 4px;" title="Verified Employer">✓</span>'
            )
        return format_html(
            '<span style="display: inline-flex; align-items: center; font-weight: 600;">{}{}{}</span>',
            logo_html,
            obj.company.name,
            verified_html,
        )

    @admin.display(description="Mode", ordering="work_mode")
    def work_mode_badge(self, obj):
        mode_configs = {
            Internship.WorkMode.REMOTE: ("#eff6ff", "#1e40af", "#bfdbfe", "🌐 Remote"),
            Internship.WorkMode.HYBRID: ("#f5f3ff", "#5b21b6", "#ddd6fe", "🏢 Hybrid"),
            Internship.WorkMode.ON_SITE: ("#f1f5f9", "#334155", "#cbd5e1", "📍 On-site"),
        }
        bg, fg, border, label = mode_configs.get(
            obj.work_mode, ("#f1f5f9", "#334155", "#cbd5e1", obj.work_mode)
        )
        return format_html(
            '<span style="background: {}; color: {}; border: 1px solid {}; '
            'padding: 3px 8px; border-radius: 6px; font-weight: 600; font-size: 11px;">{}</span>',
            bg,
            fg,
            border,
            label,
        )

    @admin.display(description="Stipend", ordering="stipend")
    def stipend_badge(self, obj):
        if obj.stipend:
            return format_html(
                '<span style="color: #047857; font-weight: 700; font-size: 11px; '
                'background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 7px; border-radius: 4px;">{}</span>',
                obj.stipend,
            )
        return format_html(
            '<span style="color: #94a3b8; font-size: 11px;">Unpaid / Perks</span>'
        )

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        configs = {
            Internship.Status.PUBLISHED: {
                "bg": "#ecfdf5",
                "fg": "#065f46",
                "border": "#a7f3d0",
                "dot": "#10b981",
                "label": "Published",
            },
            Internship.Status.DRAFT: {
                "bg": "#fffbeb",
                "fg": "#92400e",
                "border": "#fde68a",
                "dot": "#f59e0b",
                "label": "Draft",
            },
            Internship.Status.EXPIRED: {
                "bg": "#fef2f2",
                "fg": "#991b1b",
                "border": "#fecaca",
                "dot": "#ef4444",
                "label": "Expired",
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
        url = reverse("internships:internship_detail", kwargs={"slug": obj.slug})
        return format_html(
            '<a href="{}" target="_blank" class="admin-preview-btn">'
            '<span>Preview</span><span style="font-size: 12px;">↗</span>'
            "</a>",
            url,
        )

    @admin.display(description="Deadline", ordering="deadline")
    def deadline_badge(self, obj):
        if not obj.deadline:
            return format_html(
                '<span class="admin-cell-muted">Rolling</span>'
            )
        today = timezone.localdate()
        if obj.deadline < today:
            return format_html(
                '<span style="color: #dc2626; font-weight: 700; font-size: 11px;">⚠️ Passed ({})</span>',
                obj.deadline.strftime("%b %d, %Y"),
            )
        days_left = (obj.deadline - today).days
        if days_left <= 3:
            return format_html(
                '<span style="color: #d97706; font-weight: 700; font-size: 11px;">⏳ {}d left ({})</span>',
                days_left,
                obj.deadline.strftime("%b %d"),
            )
        return format_html(
            '<span class="admin-cell-date">{}</span>',
            obj.deadline.strftime("%b %d, %Y"),
        )

    @admin.action(description="Mark selected internships as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=Internship.Status.PUBLISHED)
        self.message_user(
            request, f"{updated} internship(s) marked as Published."
        )

    @admin.action(description="Mark selected internships as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=Internship.Status.DRAFT)
        self.message_user(request, f"{updated} internship(s) marked as Draft.")

    @admin.action(description="Mark selected internships as Expired")
    def mark_as_expired(self, request, queryset):
        updated = queryset.update(status=Internship.Status.EXPIRED)
        self.message_user(
            request, f"{updated} internship(s) marked as Expired."
        )
