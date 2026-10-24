from django.db import models

from core.utils import unique_slugify


class TimeStampedModel(models.Model):
    """
    An abstract base class model that provides self-updating
    'created_at' and 'updated_at' fields.
    """

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when the record was created",
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when the record was last modified",
    )

    class Meta:
        abstract = True


class SEOModel(models.Model):
    """An abstract base class that provides standard SEO metadata fields."""

    seo_title = models.CharField(
        max_length=70,
        blank=True,
        help_text="Optimal length: 50-60 characters for search engines.",
    )
    seo_description = models.CharField(
        max_length=160,
        blank=True,
        help_text="Optimal length: 150-160 characters for search snippet previews.",
    )

    class Meta:
        abstract = True


class NewsletterSubscriber(TimeStampedModel):
    """Stores an email address submitted through the newsletter signup form."""

    email = models.EmailField(unique=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Newsletter Subscriber"
        verbose_name_plural = "Newsletter Subscribers"

    def __str__(self):
        return self.email
