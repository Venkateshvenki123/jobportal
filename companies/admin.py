from collections import Counter

from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .models import Company


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = (
        "logo_preview",
        "name_display",
        "location",
        "positions_count",
        "verification_badge",
        "website_button",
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

    def get_changelist_instance(self, request):
        cl = super().get_changelist_instance(request)
        from jobs.models import Job
        from internships.models import Internship

        job_counts = Counter(Job.objects.values_list("company_id", flat=True))
        intern_counts = Counter(Internship.objects.values_list("company_id", flat=True))
        for obj in cl.result_list:
            obj._job_count = job_counts.get(obj.pk, 0)
            obj._internship_count = intern_counts.get(obj.pk, 0)
        return cl

    @admin.display(description="Logo")
    def logo_preview(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" style="width: 42px; height: 42px; '
                'object-fit: contain; border-radius: 6px; border: 1px solid #e2e8f0; background: #ffffff; padding: 2px;" />',
                obj.logo.url,
            )
        return format_html(
            '<div style="width: 42px; height: 42px; border-radius: 6px; background: #f1f5f9; '
            'display: flex; align-items: center; justify-content: center; font-size: 18px; border: 1px solid #e2e8f0;">'
            "🏢</div>"
        )

    @admin.display(description="Company", ordering="name")
    def name_display(self, obj):
        verified_mark = ""
        if obj.is_verified:
            verified_mark = '<span style="color: #2563eb; margin-left: 4px;" title="Verified Employer">✓</span>'
        return format_html(
            '<div class="admin-cell-title">{}{}</div>'
            '<div class="admin-cell-meta">slug: {}</div>',
            obj.name,
            format_html(verified_mark),
            obj.slug,
        )

    @admin.display(description="Active Roles")
    def positions_count(self, obj):
        jobs = getattr(obj, "_job_count", None)
        if jobs is None:
            jobs = obj.jobs.count()
        internships = getattr(obj, "_internship_count", None)
        if internships is None:
            internships = obj.internships.count()
        job_url = f"{reverse('admin:jobs_job_changelist')}?company__id__exact={obj.pk}"
        return format_html(
            '<a href="{}" style="text-decoration: none;">'
            '<span style="background: #eef2ff; color: #4338ca; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700;">'
            "💼 {} jobs / 🎓 {} intern"
            "</span>"
            "</a>",
            job_url,
            jobs,
            internships,
        )

    @admin.display(description="Verification", ordering="is_verified")
    def verification_badge(self, obj):
        if obj.is_verified:
            return format_html(
                '<span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; '
                'padding: 3px 9px; border-radius: 9999px; font-weight: 700; font-size: 11px;">'
                "✓ Verified</span>"
            )
        return format_html(
            '<span style="background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; '
            'padding: 3px 9px; border-radius: 9999px; font-weight: 600; font-size: 11px;">'
            "Unverified</span>"
        )

    @admin.display(description="Website")
    def website_button(self, obj):
        if obj.website:
            return format_html(
                '<a href="{}" target="_blank" rel="noopener noreferrer" class="admin-preview-btn">'
                '<span>Visit Site</span><span style="font-size: 12px;">↗</span>'
                "</a>",
                obj.website,
            )
        return format_html('<span style="color: #94a3b8; font-size: 12px;">—</span>')

    @admin.display(description="Current Logo Preview")
    def logo_display(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" style="max-width: 180px; max-height: 120px; '
                'object-fit: contain; border: 1px solid #e2e8f0; padding: 8px; '
                'border-radius: 8px; background: #ffffff;" />',
                obj.logo.url,
            )
        return "No logo uploaded yet."
