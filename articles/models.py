from django.db import models
from django.utils import timezone

import math

from core.models import SEOModel, TimeStampedModel
from core.utils import unique_slugify


class ResourceCategory(TimeStampedModel):
    """Topic taxonomy for career resources."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = "Resource Category"
        verbose_name_plural = "Resource Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.name)
        super().save(*args, **kwargs)


class CareerArticleQuerySet(models.QuerySet):
    """Reusable filters for published career resources."""

    def published(self):
        return self.filter(status=CareerArticle.Status.PUBLISHED)

    def featured(self):
        return self.published().filter(is_featured=True)

    def interview_questions(self):
        return self.published().filter(
            resource_type=CareerArticle.ResourceType.INTERVIEW_QUESTIONS
        )

    def resume_guides(self):
        return self.published().filter(
            resource_type=CareerArticle.ResourceType.RESUME_GUIDE
        )

    def career_guides(self):
        return self.published().filter(
            resource_type=CareerArticle.ResourceType.CAREER_GUIDE
        )

    def skill_roadmaps(self):
        return self.published().filter(
            resource_type=CareerArticle.ResourceType.SKILL_ROADMAP
        )


class CareerArticle(TimeStampedModel, SEOModel):
    """Long-form career resource with an automatically estimated reading time."""

    class ResourceType(models.TextChoices):
        INTERVIEW_QUESTIONS = "Interview Questions", "Interview Questions"
        RESUME_GUIDE = "Resume Guide", "Resume Guide"
        CAREER_GUIDE = "Career Guide", "Career Guide"
        SKILL_ROADMAP = "Skill Roadmap", "Skill Roadmap"

    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PUBLISHED = "Published", "Published"
        ARCHIVED = "Archived", "Archived"

    title = models.CharField(
        max_length=255,
        help_text="e.g. Top 30 Java Interview Questions for Freshers",
    )
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    resource_type = models.CharField(
        max_length=30,
        choices=ResourceType.choices,
        default=ResourceType.CAREER_GUIDE,
        db_index=True,
    )
    category = models.ForeignKey(
        ResourceCategory,
        on_delete=models.PROTECT,
        related_name="articles",
    )

    featured_image = models.ImageField(
        upload_to="articles/banners/",
        blank=True,
        null=True,
        help_text="Header cover banner (1200x630px recommended for social shares)",
    )

    summary = models.TextField(
        max_length=500,
        help_text="Short lead summary displayed on cards and search results.",
    )
    content = models.TextField(help_text="Main article body. Supports HTML formatting.")
    reading_time_minutes = models.PositiveIntegerField(
        default=1,
        help_text="Auto-calculated reading duration based on word count.",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PUBLISHED,
        db_index=True,
    )
    attachment = models.FileField(
        upload_to="articles/files/",
        blank=True,
        null=True,
        help_text="Downloadable file (PDF, DOCX, XLSX, ZIP)",
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    view_count = models.PositiveIntegerField(default=0, editable=False)
    download_count = models.PositiveIntegerField(default=0, editable=False)
    published_at = models.DateTimeField(default=timezone.now)

    objects = CareerArticleQuerySet.as_manager()

    class Meta:
        verbose_name = "Career Article / Resource"
        verbose_name_plural = "Career Articles & Resources"
        ordering = ["-published_at", "-created_at"]
        indexes = [
            models.Index(fields=["status", "resource_type", "-published_at"]),
        ]

    def __str__(self):
        return f"[{self.resource_type}] {self.title}"

    def get_absolute_url(self):
        from django.urls import reverse
        return reverse("resources:article_detail", kwargs={"slug": self.slug})

    def get_share_post_text(self, absolute_url):
        mins = self.reading_time_minutes or 1
        cat_name = self.category.name if self.category else ""
        cat_part = f" · 📂 {cat_name}" if cat_name else ""
        return (
            f"📖 Career Resource: {self.title}\n"
            f"🏷️ Type: {self.get_resource_type_display()}{cat_part} · ⏱️ {mins} min read\n"
            f"🔗 Read full guide: {absolute_url}"
        )

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.title)

        word_count = len(self.content.split())
        self.reading_time_minutes = max(1, math.ceil(word_count / 200))
        super().save(*args, **kwargs)
