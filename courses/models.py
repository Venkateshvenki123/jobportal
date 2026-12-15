from django.db import models
from django.core.validators import URLValidator

from core.models import SEOModel, TimeStampedModel
from core.utils import unique_slugify


class CourseCategory(TimeStampedModel):
    """Classifies educational content such as cloud, DevOps, and programming."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = "Course Category"
        verbose_name_plural = "Course Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.name)
        super().save(*args, **kwargs)


class CourseQuerySet(models.QuerySet):
    """Quick filters for published courses."""

    def active(self):
        return self.filter(status=Course.Status.PUBLISHED)

    def featured(self):
        return self.active().filter(is_featured=True)

    def free(self):
        return self.active().filter(pricing_type=Course.PricingType.FREE)

    def paid(self):
        return self.active().filter(pricing_type=Course.PricingType.PAID)


class Course(TimeStampedModel, SEOModel):
    """Course listing with direct or affiliate enrollment links."""

    class PricingType(models.TextChoices):
        FREE = "Free", "100% Free"
        PAID = "Paid", "Paid"

    class DifficultyLevel(models.TextChoices):
        ALL = "All Levels", "All Levels"
        BEGINNER = "Beginner", "Beginner"
        INTERMEDIATE = "Intermediate", "Intermediate"
        ADVANCED = "Advanced", "Advanced"

    Level = DifficultyLevel  # Backward compatibility alias for enum reference

    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PUBLISHED = "Published", "Published"
        ARCHIVED = "Archived", "Archived"

    title = models.CharField(
        max_length=255,
        help_text="e.g. Complete Python & Django Bootcamp",
    )
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    provider = models.CharField(
        max_length=150,
        help_text="e.g. Coursera, Udemy, AWS Skill Builder, YouTube",
    )
    category = models.ForeignKey(
        CourseCategory,
        on_delete=models.PROTECT,
        related_name="courses",
    )

    thumbnail = models.ImageField(
        upload_to="courses/thumbnails/",
        blank=True,
        null=True,
        help_text="Course cover banner image (16:9 recommended)",
    )

    pricing_type = models.CharField(
        max_length=10,
        choices=PricingType.choices,
        default=PricingType.FREE,
    )
    price_text = models.CharField(
        max_length=100,
        blank=True,
        default="Free",
        help_text="e.g. Free, ₹499, $19.99, or $49/month",
    )
    level = models.CharField(
        max_length=20,
        choices=DifficultyLevel.choices,
        default=DifficultyLevel.BEGINNER,
    )
    duration = models.CharField(
        max_length=100,
        help_text="e.g. 12 Hours, 6 Weeks, 40+ Lessons",
    )
    certificate_available = models.BooleanField(
        default=True,
        help_text="Does completion grant a verifiable certificate?",
    )

    description = models.TextField(
        help_text="Comprehensive course summary and what students learn",
    )
    skills_covered = models.CharField(
        max_length=500,
        help_text="Comma-separated topics (e.g. Python, SQL, REST APIs, Git)",
    )
    course_url = models.URLField(
        max_length=1000,
        validators=[URLValidator(schemes=("http", "https"))],
        help_text="Direct enrollment URL or affiliate tracking link",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PUBLISHED,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    modules = models.JSONField(
        default=list,
        blank=True,
        help_text="Structured curriculum modules for the course syllabus",
    )
    view_count = models.PositiveIntegerField(default=0, editable=False)
    enrollment_clicks = models.PositiveIntegerField(default=0, editable=False)

    objects = CourseQuerySet.as_manager()

    class Meta:
        verbose_name = "Course"
        verbose_name_plural = "Courses"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "pricing_type"]),
            models.Index(fields=["level"]),
        ]

    def __str__(self):
        return f"{self.title} ({self.provider})"

    def get_absolute_url(self):
        from django.urls import reverse
        return reverse("courses:course_detail", kwargs={"slug": self.slug})

    def get_share_post_text(self, absolute_url):
        price = "100% Free" if self.pricing_type == self.PricingType.FREE else (self.price_text or "Paid")
        cert = "Verifiable Certificate Included" if self.certificate_available else "Self-Paced"
        return (
            f"🎓 {self.title}\n"
            f"🏢 Provider: {self.provider} ({price})\n"
            f"📊 Level: {self.get_level_display()} · ⏱️ Duration: {self.duration} · 📜 {cert}\n"
            f"🔗 Enroll / View Details: {absolute_url}"
        )

    def save(self, *args, **kwargs):
        if not self.slug:
            slug_seed = f"{self.title} by {self.provider}"
            self.slug = unique_slugify(self, slug_seed)

        if self.pricing_type == self.PricingType.FREE and not self.price_text:
            self.price_text = "Free"

        super().save(*args, **kwargs)
