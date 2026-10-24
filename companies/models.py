from django.core.validators import URLValidator
from django.db import models

from core.models import TimeStampedModel
from core.utils import unique_slugify


class Company(TimeStampedModel):
    """Stores reusable company information to prevent duplicate data entry."""

    name = models.CharField(
        max_length=255,
        unique=True,
        help_text="Official name of the company (e.g., Microsoft)",
    )
    slug = models.SlugField(
        max_length=255,
        unique=True,
        blank=True,
        help_text="URL-friendly identifier. Auto-generated on save.",
    )
    logo = models.ImageField(
        upload_to="companies/logos/",
        blank=True,
        null=True,
        help_text="Upload a high-resolution PNG or JPG logo.",
    )
    website = models.URLField(
        max_length=500,
        blank=True,
        validators=[URLValidator(schemes=("http", "https"))],
        help_text="Official website URL (e.g., https://www.microsoft.com)",
    )
    location = models.CharField(
        max_length=255,
        blank=True,
        help_text="Headquarters location (e.g., Redmond, WA or Bangalore, India)",
    )
    about = models.TextField(
        blank=True,
        help_text="Brief company overview/about section",
    )
    is_verified = models.BooleanField(
        default=False,
        help_text="Tick this if the company profile has been verified as authentic.",
    )

    class Meta:
        verbose_name = "Company"
        verbose_name_plural = "Companies"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slugify(self, self.name)
        super().save(*args, **kwargs)
