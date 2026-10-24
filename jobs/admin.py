from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Job, JobCategory


@admin.register(JobCategory)
class JobCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "job_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_job_count=Count("jobs"))

    @admin.display(description="Associated Jobs", ordering="_job_count")
    def job_count(self, obj):
        return format_html("<b>{}</b> jobs", obj._job_count)


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "company_badge",
        "category",
        "job_type",
        "work_mode",
        "experience_level",
        "status_badge",
        "status",
        "is_featured",
        "deadline",
        "posted_date",
    )
    list_editable = ("status", "is_featured")
    list_filter = (
        "status",
        "is_featured",
        "job_type",
        "work_mode",
        "experience_level",
        "category",
        "posted_date",
        "deadline",
    )
    search_fields = (
        "title",
        "company__name",
        "skills",
        "location",
        "qualification",
    )
    autocomplete_fields = ("company",)
    date_hierarchy = "posted_date"
    list_per_page = 25
    fieldsets = (
        (
            "Basic Role Information",
            {
                "fields": (
                    "title",
                    "slug",
                    "company",
                    "category",
                    "job_type",
                    "work_mode",
                    "experience_level",
                )
            },
        ),
        ("Compensation & Location", {"fields": ("salary", "location")}),
        (
            "Requirements & Details",
            {
                "fields": (
                    "qualification",
                    "skills",
                    "description",
                    "responsibilities",
                    "requirements",
                )
            },
        ),
        (
            "Application Schedule & URLs",
            {"fields": ("application_url", "deadline", "posted_date")},
        ),
        ("Publishing & Visibility", {"fields": ("status", "is_featured")}),
        (
            "SEO Meta Settings (Optional)",
            {
                "classes": ("collapse",),
                "fields": ("seo_title", "seo_description"),
                "description": (
                    "Leave blank to use automated default titles and descriptions."
                ),
            },
        ),
    )
    actions = (
        "mark_as_published",
        "mark_as_draft",
        "mark_as_expired",
        "mark_as_featured",
        "unmark_as_featured",
    )

    @admin.display(description="Company", ordering="company__name")
    def company_badge(self, obj):
        if obj.company.is_verified:
            return format_html(
                '<span>{} <span style="color: #0d6efd;" '
                'title="Verified Company">✓</span></span>',
                obj.company.name,
            )
        return obj.company.name

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        badge_styles = {
            Job.Status.PUBLISHED: (
                "background-color: #d1e7dd; color: #0f5132; "
                "border: 1px solid #badbcc;"
            ),
            Job.Status.DRAFT: (
                "background-color: #fff3cd; color: #664d03; "
                "border: 1px solid #ffecb5;"
            ),
            Job.Status.EXPIRED: (
                "background-color: #f8d7da; color: #842029; "
                "border: 1px solid #f5c2c7;"
            ),
        }
        style = badge_styles.get(
            obj.status,
            "background-color: #e2e3e5; color: #41464b;",
        )
        return format_html(
            '<span style="padding: 3px 8px; border-radius: 12px; '
            'font-weight: 600; font-size: 11px; {}">{}</span>',
            style,
            obj.status,
        )

    @admin.action(description="Mark selected jobs as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=Job.Status.PUBLISHED)
        self.message_user(request, f"{updated} job(s) marked as Published.")

    @admin.action(description="Mark selected jobs as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=Job.Status.DRAFT)
        self.message_user(request, f"{updated} job(s) marked as Draft.")

    @admin.action(description="Mark selected jobs as Expired")
    def mark_as_expired(self, request, queryset):
        updated = queryset.update(status=Job.Status.EXPIRED)
        self.message_user(request, f"{updated} job(s) marked as Expired.")

    @admin.action(description="Feature selected jobs on homepage")
    def mark_as_featured(self, request, queryset):
        updated = queryset.update(is_featured=True)
        self.message_user(request, f"{updated} job(s) flagged as Featured.")

    @admin.action(description="Remove selected jobs from featured")
    def unmark_as_featured(self, request, queryset):
        updated = queryset.update(is_featured=False)
        self.message_user(request, f"{updated} job(s) unfeatured.")
