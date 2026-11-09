from django import forms
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserCreationForm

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
        "is_staff",
        "is_superuser",
        "is_active",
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
    list_display = ("email", "created_at")
    search_fields = ("email",)
    ordering = ("-created_at",)
