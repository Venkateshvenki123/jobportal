from django import forms
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserCreationForm
from django.utils.html import format_html

from core.models import CourseInternshipRequest, NewsletterSubscriber

User = get_user_model()


class CustomUserCreationForm(UserCreationForm):
    is_staff = forms.BooleanField(
        label="Staff status",
        required=False,
        initial=True,
        help_text="Designates whether the user can log into this admin site.",
    )
    is_superuser = forms.BooleanField(
        label="Superuser status",
        required=False,
        initial=True,
        help_text="Designates that this user has all permissions without explicitly assigning them.",
    )

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "email", "is_staff", "is_superuser")

    def save(self, commit=True):
        user = super().save(commit=False)
        user.is_staff = self.cleaned_data.get("is_staff", False)
        user.is_superuser = self.cleaned_data.get("is_superuser", False)
        if commit:
            user.save()
        return user


try:
    admin.site.unregister(User)
except admin.sites.NotRegistered:
    pass


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    add_form = CustomUserCreationForm
    list_display = (
        "username",
        "email",
        "role_badge",
        "active_badge",
        "is_staff",
        "is_superuser",
        "date_joined",
    )
    list_filter = ("is_superuser", "is_staff", "is_active", "groups")
    actions = ["make_superuser", "revoke_superuser", "make_staff"]

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "email",
                    "password1",
                    "password2",
                    "is_staff",
                    "is_superuser",
                ),
            },
        ),
    )

    @admin.display(description="Access Role")
    def role_badge(self, obj):
        if obj.is_superuser:
            return format_html(
                '<span style="background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; '
                'padding: 3px 9px; border-radius: 9999px; font-weight: 700; font-size: 11px;">'
                "👑 Superuser</span>"
            )
        if obj.is_staff:
            return format_html(
                '<span style="background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; '
                'padding: 3px 9px; border-radius: 9999px; font-weight: 700; font-size: 11px;">'
                "🛡 Staff</span>"
            )
        return format_html(
            '<span style="background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; '
            'padding: 3px 9px; border-radius: 9999px; font-weight: 600; font-size: 11px;">'
            "👤 Member</span>"
        )

    @admin.display(description="Status", ordering="is_active")
    def active_badge(self, obj):
        if obj.is_active:
            return format_html(
                '<span style="display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; '
                'border-radius: 9999px; font-weight: 700; font-size: 11px; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;">'
                '<span style="width: 6px; height: 6px; border-radius: 50%; background: #10b981;"></span>Active'
                "</span>"
            )
        return format_html(
            '<span style="display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; '
            'border-radius: 9999px; font-weight: 700; font-size: 11px; background: #fef2f2; color: #991b1b; border: 1px solid #fecaca;">'
            '<span style="width: 6px; height: 6px; border-radius: 50%; background: #ef4444;"></span>Inactive'
            "</span>"
        )

    @admin.action(description="Promote selected users to Superuser")
    def make_superuser(self, request, queryset):
        updated = queryset.update(is_superuser=True, is_staff=True)
        self.message_user(
            request, f"{updated} user(s) successfully promoted to Superuser."
        )

    @admin.action(description="Demote selected users from Superuser")
    def revoke_superuser(self, request, queryset):
        updated = queryset.update(is_superuser=False)
        self.message_user(request, f"{updated} user(s) demoted from Superuser.")

    @admin.action(description="Grant Staff status to selected users")
    def make_staff(self, request, queryset):
        updated = queryset.update(is_staff=True)
        self.message_user(request, f"{updated} user(s) granted Staff status.")


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email_display", "created_at")
    search_fields = ("email",)
    ordering = ("-created_at",)

    @admin.display(description="Email Address", ordering="email")
    def email_display(self, obj):
        return format_html(
            '<span class="admin-cell-email" style="display: inline-flex; align-items: center; gap: 6px;">'
            "📬 {}"
            "</span>",
            obj.email,
        )


@admin.register(CourseInternshipRequest)
class CourseInternshipRequestAdmin(admin.ModelAdmin):
    list_display = (
        "tracking_code",
        "title_display",
        "user_contact_display",
        "request_type_badge",
        "technology_domain",
        "learning_mode",
        "status_badge",
        "quick_actions",
        "created_at",
    )
    list_filter = (
        "status",
        "request_type",
        "program_type",
        "learning_mode",
        "created_at",
    )
    search_fields = (
        "tracking_code",
        "title",
        "full_name",
        "email",
        "phone",
        "technology_domain",
        "additional_requirements",
        "admin_notes",
    )
    list_per_page = 20
    readonly_fields = ("tracking_code", "created_at", "updated_at", "opportunity_publish_helper")
    fieldsets = (
        (
            "User Details & Request Type",
            {
                "fields": (
                    "tracking_code",
                    "full_name",
                    "email",
                    "phone",
                    "request_type",
                    "program_type",
                    "status",
                )
            },
        ),
        (
            "Curriculum & Technical Requirements",
            {
                "fields": (
                    "title",
                    "technology_domain",
                    "skill_level",
                    "learning_mode",
                    "preferred_duration",
                    "target_date",
                    "additional_requirements",
                    "user_reply",
                )
            },
        ),
        (
            "Administrative Management & Direct Sourcing",
            {
                "fields": (
                    "opportunity_publish_helper",
                    "admin_notes",
                    "published_course",
                    "published_internship",
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )
    actions = [
        "mark_approved",
        "mark_rejected",
        "mark_published",
        "mark_pending",
    ]

    @admin.display(description="Opportunity Requested", ordering="title")
    def title_display(self, obj):
        return format_html(
            '<div>'
            '<strong style="color: var(--saas-text-title, #0f172a); font-size: 13px;">{}</strong>'
            '<div style="font-size: 11px; color: var(--saas-text-muted, #64748b);">{}</div>'
            '</div>',
            obj.title,
            obj.program_type or obj.get_request_type_display(),
        )

    @admin.display(description="Requester Contact", ordering="full_name")
    def user_contact_display(self, obj):
        phone_txt = f" &bull; 📞 {obj.phone}" if obj.phone else ""
        return format_html(
            '<div>'
            '<span style="font-weight: 700; color: var(--saas-text-title, #0f172a);">{}</span>'
            '<div style="font-size: 11px; color: var(--saas-text-muted, #64748b);">'
            '✉️ {}{}'
            '</div>'
            '</div>',
            obj.full_name,
            obj.email,
            phone_txt,
        )

    @admin.display(description="Type", ordering="request_type")
    def request_type_badge(self, obj):
        if obj.request_type == CourseInternshipRequest.RequestType.COURSE:
            return format_html(
                '<span class="saas-pill pill-indigo" style="font-size: 11px; font-weight: 700;">'
                '🎓 Course'
                '</span>'
            )
        return format_html(
            '<span class="saas-pill pill-emerald" style="font-size: 11px; font-weight: 700;">'
            '💼 Internship'
            '</span>'
        )

    @admin.display(description="Status", ordering="status")
    def status_badge(self, obj):
        colors = {
            "Pending": ("#fffbeb", "#b45309", "#fde68a"),
            "Approved": ("#eff6ff", "#1d4ed8", "#bfdbfe"),
            "Published": ("#ecfdf5", "#047857", "#a7f3d0"),
            "Rejected": ("#fef2f2", "#b91c1c", "#fecaca"),
        }
        bg, fg, border = colors.get(obj.status, ("#f8fafc", "#475569", "#e2e8f0"))
        return format_html(
            f'<span style="display: inline-flex; align-items: center; gap: 5px; padding: 2px 10px; '
            f'border-radius: 9999px; font-weight: 700; font-size: 11px; background: {bg}; color: {fg}; border: 1px solid {border};">'
            f'● {obj.get_status_display()}'
            '</span>'
        )

    @admin.display(description="Action / Sourcing")
    def quick_actions(self, obj):
        from urllib.parse import quote
        from django.urls import reverse
        if obj.request_type == CourseInternshipRequest.RequestType.COURSE:
            course_add_url = reverse("admin:courses_course_add") + f"?title={quote(obj.title)}&req_id={obj.pk}"
            return format_html(
                '<a href="{}" class="button" style="padding: 4px 10px; font-size: 11px; font-weight: 700; background: #4f46e5; color: #fff; border-radius: 6px; text-decoration: none;">'
                '+ Create Course'
                '</a>',
                course_add_url,
            )
        else:
            intern_add_url = reverse("admin:internships_internship_add") + f"?title={quote(obj.title)}&req_id={obj.pk}"
            return format_html(
                '<a href="{}" class="button" style="padding: 4px 10px; font-size: 11px; font-weight: 700; background: #059669; color: #fff; border-radius: 6px; text-decoration: none;">'
                '+ Create Internship'
                '</a>',
                intern_add_url,
            )

    @admin.display(description="Direct Opportunity Creation Helper")
    def opportunity_publish_helper(self, obj):
        from urllib.parse import quote
        from django.urls import reverse
        if not obj or not obj.pk:
            return "Save request first to generate opportunity launcher links."
        
        course_add_url = reverse("admin:courses_course_add") + f"?title={quote(obj.title)}&req_id={obj.pk}"
        intern_add_url = reverse("admin:internships_internship_add") + f"?title={quote(obj.title)}&req_id={obj.pk}"
        
        return format_html(
            '<div style="background: var(--saas-bg-subtle, #f8fafc); border: 1px solid var(--saas-border, #e2e8f0); border-radius: 12px; padding: 14px; margin: 8px 0;">'
            '<div style="font-weight: 800; font-size: 13px; color: var(--saas-text-title, #0f172a); margin-bottom: 6px;">🎯 Publish to Live Website</div>'
            '<div style="font-size: 12px; color: var(--saas-text-muted, #64748b); margin-bottom: 12px;">'
            'Click below to launch the pre-populated opportunity creation form. When saved, the new course or internship will automatically appear in public listings.'
            '</div>'
            '<div style="display: flex; gap: 10px; flex-wrap: wrap;">'
            '<a href="{}" target="_blank" class="button" style="padding: 8px 14px; font-weight: 800; background: #4f46e5; color: #fff; border-radius: 8px; text-decoration: none;">'
            '🚀 Create & Publish as Course ↗'
            '</a>'
            '<a href="{}" target="_blank" class="button" style="padding: 8px 14px; font-weight: 800; background: #059669; color: #fff; border-radius: 8px; text-decoration: none;">'
            '💼 Create & Publish as Internship ↗'
            '</a>'
            '</div>'
            '</div>',
            course_add_url,
            intern_add_url,
        )

    @admin.action(description="Approve selected requests")
    def mark_approved(self, request, queryset):
        count = queryset.update(status=CourseInternshipRequest.Status.APPROVED)
        self.message_user(request, f"{count} request(s) marked as Approved.")

    @admin.action(description="Reject selected requests")
    def mark_rejected(self, request, queryset):
        count = queryset.update(status=CourseInternshipRequest.Status.REJECTED)
        self.message_user(request, f"{count} request(s) marked as Rejected.")

    @admin.action(description="Mark selected requests as Published")
    def mark_published(self, request, queryset):
        count = queryset.update(status=CourseInternshipRequest.Status.PUBLISHED)
        self.message_user(request, f"{count} request(s) marked as Published.")

    @admin.action(description="Reset selected requests to Pending")
    def mark_pending(self, request, queryset):
        count = queryset.update(status=CourseInternshipRequest.Status.PENDING)
        self.message_user(request, f"{count} request(s) reset to Pending Review.")
