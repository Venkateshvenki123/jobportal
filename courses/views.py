import json
import re
from decimal import Decimal, InvalidOperation

from django.contrib.admin.views.decorators import staff_member_required
from django.core.paginator import Paginator
from django.db.models import F, Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils.html import strip_tags
from django.views.decorators.http import require_POST

from core.utils import is_safe_http_url
from .ai_thumbnail import generate_and_save_course_thumbnail
from .models import Course, CourseCategory


def course_list_view(request):
    """Search and filter published courses by price, level, and certification."""
    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()
    price_type = request.GET.get("price_type", "").strip().casefold()
    level = request.GET.get("level", "").strip().casefold()
    certificate = request.GET.get("certificate", "").strip().lower()
    featured = request.GET.get("featured", "").strip().lower()

    queryset = (
        Course.objects.active()
        .select_related("category")
        .order_by("-created_at", "-pk")
    )
    if query:
        queryset = queryset.filter(
            Q(title__icontains=query)
            | Q(skills_covered__icontains=query)
            | Q(provider__icontains=query)
            | Q(description__icontains=query)
        )
    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)

    price_types = {
        value.casefold(): value for value, _label in Course.PricingType.choices
    }
    if price_type in price_types:
        queryset = queryset.filter(pricing_type=price_types[price_type])

    levels = {
        value.casefold(): value for value, _label in Course.DifficultyLevel.choices
    }
    if level in levels:
        queryset = queryset.filter(level=levels[level])
    if certificate in {"true", "1", "yes"}:
        queryset = queryset.filter(certificate_available=True)
    if featured in {"true", "1", "yes"}:
        queryset = queryset.filter(is_featured=True)

    paginator = Paginator(queryset, 9)
    courses_page = paginator.get_page(request.GET.get("page"))
    page_courses = list(courses_page.object_list)
    categories_list = list(CourseCategory.objects.order_by("name"))

    def _page_url(page_num):
        params = request.GET.copy()
        params["page"] = page_num
        return f"?{params.urlencode()}"

    has_active_filters = any(
        [query, category_slug, price_type, level, certificate, featured]
    )

    serialized_courses = [
        {
            "id": str(course.pk),
            "title": course.title,
            "slug": course.slug,
            "provider": course.provider,
            "category": course.category.name,
            "duration": course.duration,
            "level": course.get_level_display(),
            "pricing": course.price_text or course.get_pricing_type_display(),
            "is_free": course.pricing_type == Course.PricingType.FREE,
            "certificate_available": course.certificate_available,
            "description": strip_tags(course.description)[:320],
            "skills": [s.strip() for s in course.skills_covered.split(",") if s.strip()][:6],
            "url": reverse("courses:course_detail", args=[course.slug]),
            "enroll_url": reverse("courses:course_enroll", args=[course.slug]),
        }
        for course in page_courses
    ]

    courses_payload = {
        "courses": serialized_courses,
        "search_query": query,
        "has_active_filters": has_active_filters,
        "pagination": {
            "number": courses_page.number,
            "num_pages": paginator.num_pages,
            "prev_url": _page_url(courses_page.previous_page_number())
            if courses_page.has_previous()
            else None,
            "next_url": _page_url(courses_page.next_page_number())
            if courses_page.has_next()
            else None,
        },
        "urls": {
            "home": reverse("core:home"),
            "jobs": reverse("jobs:job_list"),
            "courses": reverse("courses:course_list"),
            "internships": reverse("internships:internship_list"),
            "resources": reverse("resources:hub"),
            "about": reverse("core:about"),
            "contact": reverse("core:contact"),
            "search": reverse("global_search"),
        },
    }

    return render(
        request,
        "courses/course_list.html",
        {
            "courses": courses_page,
            "categories": categories_list,
            "total_count": paginator.count,
            "levels": Course.DifficultyLevel.choices,
            "search_query": query,
            "selected_category": category_slug,
            "selected_price_type": price_type,
            "selected_level": level,
            "selected_certificate": certificate,
            "selected_featured": featured,
            "is_certificate_checked": certificate in {"true", "1", "yes"},
            "is_featured_checked": featured in {"true", "1", "yes"},
            "courses_payload": courses_payload,
        },
    )


def _numeric_course_price(course):
    """Return a numeric price for structured data when the stored price has one."""
    match = re.search(r"\d[\d,]*(?:\.\d{1,2})?", course.price_text)
    if not match:
        return None
    try:
        return str(Decimal(match.group().replace(",", "")))
    except InvalidOperation:
        return None


def course_detail_view(request, slug):
    """Render a published course and its structured educational metadata."""
    course = get_object_or_404(
        Course.objects.active().select_related("category"),
        slug=slug,
    )
    Course.objects.filter(pk=course.pk).update(view_count=F("view_count") + 1)
    course.refresh_from_db(fields=["view_count"])

    related_courses = (
        Course.objects.active()
        .filter(category=course.category)
        .exclude(pk=course.pk)
        .select_related("category")
        .order_by("-created_at")[:3]
    )
    skills_list = [
        skill.strip() for skill in course.skills_covered.split(",") if skill.strip()
    ]
    course_schema = {
        "@context": "https://schema.org",
        "@type": "Course",
        "name": course.title,
        "description": strip_tags(course.description),
        "provider": {
            "@type": "Organization",
            "name": course.provider,
            "sameAs": course.course_url,
        },
        "educationalLevel": course.level,
        "offers": {
            "@type": "Offer",
            "category": (
                "Free"
                if course.pricing_type == Course.PricingType.FREE
                else "Paid"
            ),
        },
    }
    if course.pricing_type == Course.PricingType.FREE:
        course_schema["offers"]["price"] = "0"
        course_schema["offers"]["priceCurrency"] = "INR"
    else:
        price = _numeric_course_price(course)
        if price is not None:
            course_schema["offers"]["price"] = price
            if "₹" in course.price_text or "INR" in course.price_text.upper():
                course_schema["offers"]["priceCurrency"] = "INR"
            elif "$" in course.price_text or "USD" in course.price_text.upper():
                course_schema["offers"]["priceCurrency"] = "USD"
            elif "€" in course.price_text or "EUR" in course.price_text.upper():
                course_schema["offers"]["priceCurrency"] = "EUR"

    course_thumbnail_url = (
        request.build_absolute_uri(course.thumbnail.url)
        if course.thumbnail
        else ""
    )

    related_list = list(related_courses)
    course_detail_payload = {
        "course": {
            "id": str(course.pk),
            "title": course.title,
            "slug": course.slug,
            "provider": course.provider,
            "category": course.category.name,
            "category_url": f"{reverse('courses:course_list')}?category={course.category.slug}",
            "duration": course.duration,
            "level": course.get_level_display(),
            "pricing": course.price_text or course.get_pricing_type_display(),
            "is_free": course.pricing_type == Course.PricingType.FREE,
            "certificate_available": course.certificate_available,
            "thumbnail": course_thumbnail_url,
            "description": strip_tags(course.description),
            "skills": skills_list,
            "views": course.view_count,
            "enroll_url": reverse("courses:course_enroll", args=[course.slug]),
            "course_url": course.course_url,
            "url": reverse("courses:course_detail", args=[course.slug]),
        },
        "related_courses": [
            {
                "id": str(rel.pk),
                "title": rel.title,
                "provider": rel.provider,
                "pricing": "100% FREE" if rel.pricing_type == Course.PricingType.FREE else rel.price_text,
                "duration": rel.duration,
                "url": reverse("courses:course_detail", args=[rel.slug]),
            }
            for rel in related_list
        ],
        "urls": {
            "home": reverse("core:home"),
            "jobs": reverse("jobs:job_list"),
            "courses": reverse("courses:course_list"),
            "internships": reverse("internships:internship_list"),
            "resources": reverse("resources:hub"),
            "about": reverse("core:about"),
            "contact": reverse("core:contact"),
            "request": reverse("core:request_opportunity"),
            "search": reverse("global_search"),
        },
    }

    return render(
        request,
        "courses/course_detail.html",
        {
            "course": course,
            "related_courses": related_list,
            "skills_list": skills_list,
            "course_schema": course_schema,
            "course_thumbnail_url": course_thumbnail_url,
            "course_detail_payload": course_detail_payload,
        },
    )


def course_enroll_redirect(request, slug):
    """Record enrollment clicks and redirect to the course's configured URL."""
    course = get_object_or_404(
        Course.objects.only("pk", "slug", "status", "course_url"),
        slug=slug,
        status=Course.Status.PUBLISHED,
    )
    if not is_safe_http_url(course.course_url):
        return redirect("courses:course_detail", slug=slug)

    Course.objects.filter(pk=course.pk).update(
        enrollment_clicks=F("enrollment_clicks") + 1
    )
    return redirect(course.course_url)


@staff_member_required
@require_POST
def generate_ai_thumbnail_view(request):
    """
    Admin endpoint to generate or regenerate an AI course logo/thumbnail.
    Parses title, provider, and category to synthesize a professional 16:9 banner.
    """
    try:
        if request.content_type == "application/json":
            data = json.loads(request.body.decode("utf-8") or "{}")
        else:
            data = request.POST

        title = str(data.get("title") or "").strip()
        provider = str(data.get("provider") or "").strip()
        category_id = str(data.get("category_id") or "").strip()
        category_name = str(data.get("category_name") or "").strip()

        if not category_name and category_id:
            try:
                category_name = CourseCategory.objects.get(pk=category_id).name
            except Exception:
                pass

        if not title:
            return JsonResponse(
                {"success": False, "message": "Please enter a Course Title first before generating an AI thumbnail."},
                status=400,
            )

        result = generate_and_save_course_thumbnail(
            title=title,
            provider=provider,
            category_name=category_name,
        )
        status_code = 200 if result.get("success") else 500
        return JsonResponse(result, status=status_code)
    except Exception as exc:
        return JsonResponse(
            {"success": False, "message": f"Server error generating thumbnail: {exc}"},
            status=500,
        )

