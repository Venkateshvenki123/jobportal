import itertools

from django.utils.text import slugify


def unique_slugify(instance, text, slug_field_name="slug"):
    """
    Generate a unique slug for a model instance.

    If ``python-developer`` exists, generate ``python-developer-1``,
    ``python-developer-2``, and so on.
    """
    base_slug = slugify(text) or "item"
    slug = base_slug
    model_class = instance.__class__

    for counter in itertools.count(1):
        queryset = model_class.objects.filter(**{slug_field_name: slug})
        if instance.pk:
            queryset = queryset.exclude(pk=instance.pk)

        if not queryset.exists():
            return slug

        slug = f"{base_slug}-{counter}"
