from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Internship, InternshipCategory


@admin.register(InternshipCategory)
class InternshipCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "internship_count", "created_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            _internship_count=Count("internships")
        )

    @admin.display(description="Active Count", ordering="_internship_count")
    def internship_count(self, obj):
        return format_html("<b>{}</b> internships", obj._internship_count)


@admin.register(Internship)
class InternshipAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "company_badge",
        "category",
        "duration",
        "stipend",
        "work_mode",
        "status_badge",
        "is_featured",
        "deadline",
    )
    list_editable = ("is_featured",)
    list_filter = ("status", "is_featured", "work_mode", "category", "posted_date")
    search_fields = ("title", "company__name", "skills", "location", "eligibility")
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

    @admin.display(description="Company", ordering="company__name")
    def company_badge(self, obj):
        if obj.company.is_verified:
            return format_html(
                '<span>{} <span style="color: #0d6efd;" '
                'title="Verified Company">✓</span></span>',
                obj.company.name,
            )
        return obj.company.name

    @admin.display(description="Status")
    def status_badge(self, obj):
        badge_styles = {
            Internship.Status.PUBLISHED: (
                "background-color: #d1e7dd; color: #0f5132; "
                "border: 1px solid #badbcc;"
            ),
            Internship.Status.DRAFT: (
                "background-color: #fff3cd; color: #664d03; "
                "border: 1px solid #ffecb5;"
            ),
            Internship.Status.EXPIRED: (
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

    @admin.action(description="Mark selected internships as Published")
    def mark_as_published(self, request, queryset):
        updated = queryset.update(status=Internship.Status.PUBLISHED)
        self.message_user(request, f"{updated} internship(s) marked as Published.")

    @admin.action(description="Mark selected internships as Draft")
    def mark_as_draft(self, request, queryset):
        updated = queryset.update(status=Internship.Status.DRAFT)
        self.message_user(request, f"{updated} internship(s) marked as Draft.")

    @admin.action(description="Mark selected internships as Expired")
    def mark_as_expired(self, request, queryset):
        updated = queryset.update(status=Internship.Status.EXPIRED)
        self.message_user(request, f"{updated} internship(s) marked as Expired.")
