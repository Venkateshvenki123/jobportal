from django.core.validators import URLValidator
from django.db import models
from django.db.models import Q
from django.utils import timezone

from companies.models import Company
from core.models import SEOModel, TimeStampedModel
from core.utils import unique_slugify


class JobQuerySet(models.QuerySet):
    """Reusable query filters for job listings."""

    def active(self):
        today = timezone.localdate()
        return self.filter(status=Job.Status.PUBLISHED).filter(
            Q(deadline__isnull=True) | Q(deadline__gte=today)
        )

    def featured(self):
        return self.active().filter(is_featured=True)

    def with_company(self):
        """Join the company relation for listing and detail displays."""
        return self.select_related("company")

    def expired(self):
        today = timezone.localdate()
        return self.filter(
            Q(status=Job.Status.EXPIRED)
            | Q(status=Job.Status.PUBLISHED, deadline__lt=today)
        )


class JobCategory(TimeStampedModel):
    """Categorizes job postings, such as software development or testing."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(
        blank=True,
        help_text="Short description for SEO and category pages",
    )

    class Meta:
        verbose_name = "Job Category"
        verbose_name_plural = "Job Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.name)
        super().save(*args, **kwargs)


class Job(TimeStampedModel, SEOModel):
    """The primary job listing entity."""

    class JobType(models.TextChoices):
        FULL_TIME = "Full Time", "Full Time"
        PART_TIME = "Part Time", "Part Time"
        CONTRACT = "Contract", "Contract"
        INTERNSHIP = "Internship", "Internship"

    class WorkMode(models.TextChoices):
        ON_SITE = "On-site", "On-site"
        REMOTE = "Remote", "Remote"
        HYBRID = "Hybrid", "Hybrid"

    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PUBLISHED = "Published", "Published"
        EXPIRED = "Expired", "Expired"

    class ExperienceLevel(models.TextChoices):
        FRESHER = "Fresher", "Fresher (0 Years)"
        ENTRY = "0-2 Years", "0-2 Years"
        MID = "3-5 Years", "3-5 Years"
        SENIOR = "5+ Years", "5+ Years"
        ANY = "Any Experience", "Any Experience"

    objects = JobQuerySet.as_manager()

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="jobs",
        help_text="Select hiring organization",
    )
    category = models.ForeignKey(
        JobCategory,
        on_delete=models.PROTECT,
        related_name="jobs",
        help_text="Primary job classification",
    )

    title = models.CharField(max_length=255, help_text="e.g. Senior Python Developer")
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    job_type = models.CharField(
        max_length=20,
        choices=JobType.choices,
        default=JobType.FULL_TIME,
    )
    work_mode = models.CharField(
        max_length=20,
        choices=WorkMode.choices,
        default=WorkMode.ON_SITE,
    )
    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.FRESHER,
    )

    salary = models.CharField(
        max_length=100,
        blank=True,
        help_text=(
            "e.g. ₹6,00,000 - ₹10,00,000 P.A. or $90,000 - $120,000 "
            "(Leave blank if undisclosed)"
        ),
    )
    location = models.CharField(
        max_length=255,
        help_text="e.g. Bangalore, Hyderabad, or Worldwide",
    )

    qualification = models.CharField(
        max_length=255,
        blank=True,
        help_text="e.g. B.Tech / B.E / BCA / MCA / Any Graduate",
    )
    skills = models.CharField(
        max_length=500,
        help_text="Comma-separated skills (e.g. Python, Django, PostgreSQL, Docker)",
    )

    description = models.TextField(help_text="Complete overview of the role")
    responsibilities = models.TextField(
        blank=True,
        help_text="Key responsibilities and daily tasks",
    )
    requirements = models.TextField(
        blank=True,
        help_text="Required technical background, tools, and traits",
    )

    application_url = models.URLField(
        max_length=1000,
        validators=[URLValidator(schemes=("http", "https"))],
        help_text="Direct link to company application page",
    )
    deadline = models.DateField(
        null=True,
        blank=True,
        help_text="Application closing date",
    )
    posted_date = models.DateField(
        default=timezone.now,
        help_text="Official publication date",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PUBLISHED,
        db_index=True,
    )
    is_featured = models.BooleanField(
        default=False,
        db_index=True,
        help_text="Feature this post at the top of the homepage and listings",
    )
    view_count = models.PositiveIntegerField(default=0, editable=False)
    application_clicks = models.PositiveIntegerField(default=0, editable=False)

    class Meta:
        verbose_name = "Job"
        verbose_name_plural = "Jobs"
        ordering = ["-posted_date", "-created_at"]
        indexes = [
            models.Index(fields=["status", "-posted_date"]),
            models.Index(fields=["status", "deadline"]),
            models.Index(fields=["work_mode"]),
            models.Index(fields=["experience_level"]),
            models.Index(
                fields=["status", "deadline", "-created_at"],
                name="job_st_deadline_created_idx",
            ),
            models.Index(
                fields=["status", "is_featured", "-created_at"],
                name="job_st_feat_created_idx",
            ),
            models.Index(
                fields=["category", "status", "-created_at"],
                name="job_cat_st_created_idx",
            ),
            models.Index(
                fields=["status", "work_mode", "deadline"],
                name="job_status_mode_deadline_idx",
            ),
        ]

    def __str__(self):
        return f"{self.title} at {self.company.name}"

    def get_absolute_url(self):
        from django.urls import reverse
        return reverse("jobs:job_detail", kwargs={"slug": self.slug})

    def get_share_post_text(self, absolute_url):
        salary_part = f" · 💰 {self.salary}" if self.salary else ""
        exp = f" · 🎯 {self.get_experience_level_display()}" if self.experience_level else ""
        return (
            f"💼 Hiring: {self.title}\n"
            f"🏢 Company: {self.company.name} ({self.get_work_mode_display()}{salary_part})\n"
            f"📍 Location: {self.location}{exp}\n"
            f"🔗 Apply Directly: {absolute_url}"
        )

    def save(self, *args, **kwargs):
        if not self.slug:
            slug_seed = f"{self.title} at {self.company.name}"
            self.slug = unique_slugify(self, slug_seed)
        super().save(*args, **kwargs)

    @property
    def is_expired(self):
        """Return whether the application deadline has passed."""
        if self.deadline:
            return timezone.now().date() > self.deadline
        return False
