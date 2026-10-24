import itertools
import time
from functools import wraps

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import URLValidator
from django.db import connection
from django.utils.text import slugify


HTTP_URL_VALIDATOR = URLValidator(schemes=("http", "https"))


def is_safe_http_url(value):
    """Return whether a stored URL uses the allowed HTTP(S) protocols."""
    try:
        HTTP_URL_VALIDATOR(value)
    except ValidationError:
        return False
    return True


def query_debugger(func):
    """Print per-call SQL query count and timings in development only."""

    @wraps(func)
    def inner_func(*args, **kwargs):
        if not settings.DEBUG:
            return func(*args, **kwargs)

        query_stats = {"count": 0, "duration": 0.0}

        def track_query(execute, sql, params, many, context):
            started_at = time.perf_counter()
            try:
                return execute(sql, params, many, context)
            finally:
                query_stats["count"] += 1
                query_stats["duration"] += time.perf_counter() - started_at

        started_at = time.perf_counter()
        try:
            with connection.execute_wrapper(track_query):
                return func(*args, **kwargs)
        finally:
            elapsed = time.perf_counter() - started_at
            print(
                f"\n{'=' * 50}\n"
                f"FUNCTION: {func.__name__}\n"
                f"TOTAL QUERIES: {query_stats['count']}\n"
                f"QUERY TIME: {query_stats['duration']:.4f} seconds\n"
                f"EXECUTION TIME: {elapsed:.4f} seconds\n"
                f"{'=' * 50}\n"
            )

    return inner_func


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
