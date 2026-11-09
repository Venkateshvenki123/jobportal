import json

from django import template
from django.contrib.auth import get_user_model
from django.utils.safestring import mark_safe


register = template.Library()


@register.simple_tag(takes_context=True)
def url_replace(context, **kwargs):
    """Preserve current query parameters while changing selected values."""
    query_dict = context["request"].GET.copy()
    for key, value in kwargs.items():
        if value is not None and value != "":
            query_dict[key] = str(value)
        else:
            query_dict.pop(key, None)
    return query_dict.urlencode()


@register.simple_tag
def json_ld(value):
    """Render JSON-LD while escaping HTML-sensitive characters in data."""
    payload = json.dumps(value, ensure_ascii=False)
    payload = (
        payload.replace("&", r"\u0026")
        .replace("<", r"\u003C")
        .replace(">", r"\u003E")
    )
    return mark_safe(f'<script type="application/ld+json">{payload}</script>')


@register.simple_tag
def no_superuser_exists():
    """Check if any superuser exists without running queries on unrelated pages."""
    User = get_user_model()
    try:
        return not User.objects.filter(is_superuser=True).exists()
    except Exception:
        return False


@register.simple_tag
def get_admin_dashboard_stats():
    """Retrieve operational statistics for the custom admin dashboard."""
    stats = {
        "jobs": 0,
        "active_jobs": 0,
        "internships": 0,
        "courses": 0,
        "companies": 0,
        "articles": 0,
        "subscribers": 0,
        "users": 0,
    }
    try:
        from jobs.models import Job
        from internships.models import Internship
        from courses.models import Course
        from companies.models import Company
        from articles.models import CareerArticle
        from core.models import NewsletterSubscriber

        stats["jobs"] = Job.objects.count()
        stats["active_jobs"] = Job.objects.filter(status=Job.Status.PUBLISHED).count()
        stats["internships"] = Internship.objects.count()
        stats["courses"] = Course.objects.count()
        stats["companies"] = Company.objects.count()
        stats["articles"] = CareerArticle.objects.count()
        stats["subscribers"] = NewsletterSubscriber.objects.count()
        User = get_user_model()
        stats["users"] = User.objects.count()
    except Exception:
        pass
    return stats
