from django import forms
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserCreationForm
from django.utils.html import format_html

from core.models import NewsletterSubscriber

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
            '<span style="font-weight: 600; color: #1e293b; display: inline-flex; align-items: center; gap: 6px;">'
            "📬 {}"
            "</span>",
            obj.email,
        )
