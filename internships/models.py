from django.core.validators import URLValidator
from django.db import models
from django.db.models import Q
from django.utils import timezone

from companies.models import Company
from core.models import SEOModel, TimeStampedModel
from core.utils import unique_slugify


class InternshipCategory(TimeStampedModel):
    """Classifies internship opportunities."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = "Internship Category"
        verbose_name_plural = "Internship Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.name)
        super().save(*args, **kwargs)


class InternshipQuerySet(models.QuerySet):
    """Reusable queryset filters for internships."""

    def active(self):
        today = timezone.localdate()
        return self.filter(status=Internship.Status.PUBLISHED).filter(
            Q(deadline__isnull=True) | Q(deadline__gte=today)
        )

    def featured(self):
        return self.active().filter(is_featured=True)

    def expired(self):
        today = timezone.localdate()
        return self.filter(
            Q(status=Internship.Status.EXPIRED)
            | Q(status=Internship.Status.PUBLISHED, deadline__lt=today)
        )


class Internship(TimeStampedModel, SEOModel):
    """Stores student and entry-level internship opportunities."""

    class WorkMode(models.TextChoices):
        ON_SITE = "On-site", "On-site"
        REMOTE = "Remote", "Remote"
        HYBRID = "Hybrid", "Hybrid"

    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PUBLISHED = "Published", "Published"
        EXPIRED = "Expired", "Expired"

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="internships",
        help_text="Organization offering the internship",
    )
    category = models.ForeignKey(
        InternshipCategory,
        on_delete=models.PROTECT,
        related_name="internships",
    )

    title = models.CharField(max_length=255, help_text="e.g. Frontend Developer Intern")
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    work_mode = models.CharField(
        max_length=20,
        choices=WorkMode.choices,
        default=WorkMode.REMOTE,
    )
    location = models.CharField(
        max_length=255,
        help_text="e.g. Bangalore, Mumbai, or Remote",
    )

    duration = models.CharField(
        max_length=100,
        help_text="e.g. 3 Months, 6 Months, Immediate",
    )
    stipend = models.CharField(
        max_length=100,
        help_text="e.g. ₹15,000 / month, Unpaid, or Performance-based",
    )
    eligibility = models.CharField(
        max_length=255,
        blank=True,
        help_text="e.g. 2025/2026 Batch, Final year B.Tech/BCA",
    )

    qualification = models.CharField(
        max_length=255,
        blank=True,
        help_text="e.g. Pursuing B.Tech / MCA / Any Degree",
    )
    skills = models.CharField(
        max_length=500,
        help_text="Comma-separated skills (e.g. HTML, CSS, JavaScript, React)",
    )
    description = models.TextField(help_text="Overview of the internship program")
    responsibilities = models.TextField(
        blank=True,
        help_text="What the intern will do day-to-day",
    )
    requirements = models.TextField(
        blank=True,
        help_text="Required skills or personal projects",
    )

    application_url = models.URLField(
        max_length=1000,
        validators=[URLValidator(schemes=("http", "https"))],
        help_text="Direct application link or Google Form",
    )
    deadline = models.DateField(null=True, blank=True)
    posted_date = models.DateField(default=timezone.now)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PUBLISHED,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    view_count = models.PositiveIntegerField(default=0, editable=False)
    application_clicks = models.PositiveIntegerField(default=0, editable=False)

    objects = InternshipQuerySet.as_manager()

    class Meta:
        verbose_name = "Internship"
        verbose_name_plural = "Internships"
        ordering = ["-posted_date", "-created_at"]
        indexes = [
            models.Index(fields=["status", "-posted_date"]),
            models.Index(fields=["status", "deadline"]),
            models.Index(fields=["work_mode"]),
        ]

    def __str__(self):
        return f"{self.title} at {self.company.name}"

    def get_absolute_url(self):
        from django.urls import reverse
        return reverse("internships:internship_detail", kwargs={"slug": self.slug})

    def get_share_post_text(self, absolute_url):
        stipend_part = f" · 💵 {self.stipend}" if self.stipend else ""
        dur_part = f" · ⏱️ {self.duration}" if self.duration else ""
        return (
            f"🌱 Internship: {self.title}\n"
            f"🏢 Company: {self.company.name} ({self.get_work_mode_display()}{stipend_part})\n"
            f"📍 Location: {self.location}{dur_part}\n"
            f"🔗 Details & Application: {absolute_url}"
        )

    def save(self, *args, **kwargs):
        if not self.slug:
            slug_seed = f"{self.title} internship at {self.company.name}"
            self.slug = unique_slugify(self, slug_seed)
        super().save(*args, **kwargs)

    @property
    def is_expired(self):
        if self.deadline:
            return timezone.localdate() > self.deadline
        return False
