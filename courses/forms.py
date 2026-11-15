from django import forms
from django.core.exceptions import ValidationError
from PIL import Image

from .models import Course, CourseCategory

MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_THUMBNAIL_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg")


class CourseAdminForm(forms.ModelForm):
    """Admin form for Course with validation, helpful placeholders, and file guards."""

    ai_generated_thumbnail_path = forms.CharField(
        required=False,
        widget=forms.HiddenInput(attrs={"id": "id_ai_generated_thumbnail_path"}),
    )

    class Meta:
        model = Course
        fields = "__all__"
        widgets = {
            "title": forms.TextInput(
                attrs={
                    "placeholder": "e.g. Complete Python & Django Bootcamp 2026",
                    "class": "vTextField",
                }
            ),
            "slug": forms.TextInput(
                attrs={
                    "placeholder": "Auto-generated from title or custom slug",
                    "class": "vTextField",
                }
            ),
            "provider": forms.TextInput(
                attrs={
                    "placeholder": "e.g. Coursera, Udemy, AWS Skill Builder, edX",
                    "class": "vTextField",
                }
            ),
            "duration": forms.TextInput(
                attrs={
                    "placeholder": "e.g. 12 Hours, 6 Weeks, 40+ Lessons",
                    "class": "vTextField",
                }
            ),
            "price_text": forms.TextInput(
                attrs={
                    "placeholder": "e.g. Free, ₹499, $19.99, or $49/month",
                    "class": "vTextField",
                }
            ),
            "skills_covered": forms.TextInput(
                attrs={
                    "placeholder": "e.g. Python, SQL, REST APIs, Git, Docker",
                    "class": "vTextField",
                }
            ),
            "course_url": forms.URLInput(
                attrs={
                    "placeholder": "https://example.com/course-enrollment",
                    "class": "vURLField",
                }
            ),
            "description": forms.Textarea(
                attrs={
                    "rows": 6,
                    "placeholder": "Comprehensive course overview, syllabus, learning outcomes, and requirements...",
                    "class": "vLargeTextField",
                }
            ),
            "seo_title": forms.TextInput(
                attrs={
                    "placeholder": "Optional SEO Title (defaults to course title)",
                    "class": "vTextField",
                }
            ),
            "seo_description": forms.Textarea(
                attrs={
                    "rows": 3,
                    "placeholder": "Brief meta description for search engine previews...",
                    "class": "vLargeTextField",
                }
            ),
        }

    def clean_thumbnail(self):
        thumbnail = self.cleaned_data.get("thumbnail")
        if not thumbnail or not hasattr(thumbnail, "size"):
            return thumbnail

        # File size guard
        if thumbnail.size > MAX_THUMBNAIL_SIZE:
            size_mb = thumbnail.size / (1024 * 1024)
            raise ValidationError(
                f"Thumbnail file size ({size_mb:.1f}MB) exceeds the maximum limit of 5MB."
            )

        # File extension guard
        filename = thumbnail.name.lower()
        if not filename.endswith(ALLOWED_THUMBNAIL_EXTENSIONS):
            allowed_list = ", ".join(ALLOWED_THUMBNAIL_EXTENSIONS)
            raise ValidationError(
                f"Unsupported image format '{thumbnail.name}'. Allowed formats: {allowed_list}"
            )

        # Integrity verification via Pillow (skip SVG text files)
        if not filename.endswith(".svg"):
            try:
                # Open and verify image structure
                img = Image.open(thumbnail)
                img.verify()
                # Reset pointer after verification for Django storage saving
                if hasattr(thumbnail, "seek"):
                    thumbnail.seek(0)
            except Exception as exc:
                raise ValidationError(
                    f"The uploaded image could not be verified: {exc}. Please upload a valid image file."
                )

        return thumbnail

    def clean_skills_covered(self):
        skills = self.cleaned_data.get("skills_covered", "")
        # Clean up stray commas or multiple spaces
        if skills:
            cleaned = [s.strip() for s in skills.split(",") if s.strip()]
            return ", ".join(cleaned)
        return skills

    def clean(self):
        cleaned_data = super().clean()
        pricing_type = cleaned_data.get("pricing_type")
        price_text = cleaned_data.get("price_text")

        if pricing_type == Course.PricingType.FREE and not price_text:
            cleaned_data["price_text"] = "Free"

        return cleaned_data

    def save(self, commit=True):
        course = super().save(commit=False)
        ai_path = self.cleaned_data.get("ai_generated_thumbnail_path")
        # Custom uploaded file always takes priority over AI thumbnail
        if not self.cleaned_data.get("thumbnail") and ai_path:
            course.thumbnail.name = ai_path
        if commit:
            course.save()
            self.save_m2m()
        return course

