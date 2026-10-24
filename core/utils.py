import itertools

from django.utils.text import slugify


def unique_slugify(instance, text, slug_field_name="slug"):
    """
    Generate a unique slug for a model instance.

    If ``python-developer`` exists, generate ``python-developer-1``,
    ``python-developer-2``, and so on.
    """
    base_slug = slugify(text) or "item"
    model_class = instance.__class__
    max_length = model_class._meta.get_field(slug_field_name).max_length
    if max_length:
        base_slug = base_slug[:max_length]
    slug = base_slug

    for counter in itertools.count(1):
        queryset = model_class.objects.filter(**{slug_field_name: slug})
        if instance.pk:
            queryset = queryset.exclude(pk=instance.pk)

        if not queryset.exists():
            return slug

        suffix = f"-{counter}"
        slug_base = base_slug
        if max_length:
            slug_base = slug_base[: max_length - len(suffix)]
        slug = f"{slug_base}{suffix}"
