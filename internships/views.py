from django.core.paginator import Paginator
from django.db.models import F, Q
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.html import strip_tags

from core.utils import is_safe_http_url
from .models import Internship, InternshipCategory


def internship_list_view(request):
    """Search and filter published internships that have not passed deadline."""
    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()
    work_mode = request.GET.get("work_mode", "").strip()
    location = request.GET.get("location", "").strip()
    duration = request.GET.get("duration", "").strip()
    featured = request.GET.get("featured", "").strip().lower()

    queryset = (
        Internship.objects.active()
        .select_related("company", "category")
        .order_by("-posted_date", "-created_at", "-pk")
    )
    if query:
        queryset = queryset.filter(
            Q(title__icontains=query)
            | Q(skills__icontains=query)
            | Q(company__name__icontains=query)
            | Q(eligibility__icontains=query)
            | Q(qualification__icontains=query)
            | Q(description__icontains=query)
        )
    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)

    work_mode_values = {
        value.casefold().replace("-", " "): value
        for value, _label in Internship.WorkMode.choices
    }
    normalized_work_mode = work_mode.casefold().replace("-", " ")
    if normalized_work_mode in work_mode_values:
        queryset = queryset.filter(work_mode=work_mode_values[normalized_work_mode])
    if location:
        queryset = queryset.filter(location__icontains=location)
    if duration:
        queryset = queryset.filter(duration__icontains=duration)
    if featured in {"true", "1", "yes"}:
        queryset = queryset.filter(is_featured=True)

    paginator = Paginator(queryset, 10)
    internships_page = paginator.get_page(request.GET.get("page"))
    page_internships = list(internships_page.object_list)
    categories_list = list(InternshipCategory.objects.order_by("name"))
    today = timezone.localdate()

    def _page_url(page_num):
        params = request.GET.copy()
        params["page"] = page_num
        return f"?{params.urlencode()}"

    has_active_filters = any(
        [query, category_slug, work_mode, location, duration, featured]
    )

    def _status_badge(item):
        if item.deadline and (item.deadline - today).days <= 7:
            return "CLOSING SOON"
        if item.work_mode == Internship.WorkMode.REMOTE:
            return "REMOTE"
        if item.is_featured:
            return "FEATURED"
        return "OPEN"

    serialized_internships = [
        {
            "id": str(item.pk),
            "title": item.title,
            "slug": item.slug,
            "company": item.company.name,
            "category": item.category.name,
            "status_badge": _status_badge(item),
            "duration": item.duration,
            "work_mode": item.get_work_mode_display(),
            "stipend": item.stipend,
            "location": item.location,
            "eligibility": item.eligibility or item.qualification or "Open to students and fresh graduates",
            "description": strip_tags(item.description)[:320],
            "skills": [s.strip() for s in item.skills.split(",") if s.strip()][:6],
            "deadline": item.deadline.strftime("%B %d").replace(" 0", " ")
            if item.deadline
            else "Rolling",
            "url": reverse("internships:internship_detail", args=[item.slug]),
            "apply_url": reverse("internships:internship_apply", args=[item.slug]),
            "application_url": item.application_url,
        }
        for item in page_internships
    ]

    internships_payload = {
        "internships": serialized_internships,
        "search_query": query,
        "has_active_filters": has_active_filters,
        "pagination": {
            "number": internships_page.number,
            "num_pages": paginator.num_pages,
            "prev_url": _page_url(internships_page.previous_page_number())
            if internships_page.has_previous()
            else None,
            "next_url": _page_url(internships_page.next_page_number())
            if internships_page.has_next()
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
        "internships/internship_list.html",
        {
            "internships": internships_page,
            "categories": categories_list,
            "total_count": paginator.count,
            "work_modes": Internship.WorkMode.choices,
            "search_query": query,
            "selected_category": category_slug,
            "selected_work_mode": work_mode,
            "selected_location": location,
            "selected_duration": duration,
            "selected_featured": featured,
            "is_featured_checked": featured in {"true", "1", "yes"},
            "internships_payload": internships_payload,
        },
    )


def internship_detail_view(request, slug):
    """Render a public internship page and atomically record its page view."""
    internship = get_object_or_404(
        Internship.objects.exclude(status=Internship.Status.DRAFT).select_related(
            "company",
            "category",
        ),
        slug=slug,
    )
    Internship.objects.filter(pk=internship.pk).update(
        view_count=F("view_count") + 1
    )
    internship.refresh_from_db(fields=["view_count"])

    is_expired = (
        internship.status == Internship.Status.EXPIRED or internship.is_expired
    )
    similar_internships = (
        Internship.objects.active()
        .filter(category=internship.category)
        .exclude(pk=internship.pk)
        .select_related("company", "category")
        .order_by("-posted_date", "-created_at")[:3]
    )
    skills_list = [
        skill.strip() for skill in internship.skills.split(",") if skill.strip()
    ]

    internship_schema = None
    if internship.status == Internship.Status.PUBLISHED and not is_expired:
        organization = {"@type": "Organization", "name": internship.company.name}
        if internship.company.website:
            organization["sameAs"] = internship.company.website
        if internship.company.logo:
            organization["logo"] = request.build_absolute_uri(
                internship.company.logo.url
            )

        internship_schema = {
            "@context": "https://schema.org",
            "@type": "JobPosting",
            "title": internship.title,
            "description": strip_tags(internship.description),
            "datePosted": internship.posted_date.isoformat(),
            "employmentType": "INTERN",
            "hiringOrganization": organization,
            "jobLocation": {
                "@type": "Place",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": internship.location,
                    "addressCountry": "IN",
                },
            },
        }
        if internship.deadline:
            internship_schema["validThrough"] = (
                f"{internship.deadline.isoformat()}T23:59:59"
            )
        if internship.work_mode == Internship.WorkMode.REMOTE:
            internship_schema["jobLocationType"] = "TELECOMMUTE"
            internship_schema["applicantLocationRequirements"] = {
                "@type": "Country",
                "name": "India",
            }

    similar_list = list(similar_internships)
    internship_detail_payload = {
        "internship": {
            "id": str(internship.pk),
            "title": internship.title,
            "slug": internship.slug,
            "company": internship.company.name,
            "company_initial": internship.company.name[:1].upper() or "I",
            "company_location": internship.company.location or internship.location,
            "company_about": internship.company.about or "Verified employer partner offering early-career programs.",
            "company_website": internship.company.website,
            "category": internship.category.name,
            "category_url": f"{reverse('internships:internship_list')}?category={internship.category.slug}",
            "duration": internship.duration,
            "work_mode": internship.get_work_mode_display(),
            "stipend": internship.stipend,
            "location": internship.location,
            "eligibility": internship.eligibility or internship.qualification or "Open to students and recent graduates.",
            "description": strip_tags(internship.description),
            "responsibilities": [
                l.lstrip("-*• ").strip()
                for l in strip_tags(internship.responsibilities or "").splitlines()
                if l.strip()
            ],
            "skills": skills_list,
            "deadline": internship.deadline.strftime("%b %d, %Y") if internship.deadline else "Open until filled",
            "posted_date": internship.posted_date.strftime("%b %d, %Y") if internship.posted_date else "",
            "views": internship.view_count,
            "is_featured": internship.is_featured,
            "is_expired": is_expired,
            "apply_url": reverse("internships:internship_apply", args=[internship.slug]),
            "application_url": internship.application_url,
            "url": reverse("internships:internship_detail", args=[internship.slug]),
        },
        "similar_internships": [
            {
                "id": str(sim.pk),
                "title": sim.title,
                "company": sim.company.name,
                "stipend": sim.stipend,
                "duration": sim.duration,
                "url": reverse("internships:internship_detail", args=[sim.slug]),
            }
            for sim in similar_list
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
        "internships/internship_detail.html",
        {
            "internship": internship,
            "is_expired": is_expired,
            "similar_internships": similar_list,
            "skills_list": skills_list,
            "internship_schema": internship_schema,
            "internship_detail_payload": internship_detail_payload,
            "company_logo_url": (
                request.build_absolute_uri(internship.company.logo.url)
                if internship.company.logo
                else ""
            ),
        },
    )


def internship_apply_redirect(request, slug):
    """Count valid application clicks before redirecting to the saved URL."""
    internship = get_object_or_404(
        Internship.objects.only(
            "pk", "slug", "status", "deadline", "application_url"
        ),
        slug=slug,
    )
    if (
        internship.status != Internship.Status.PUBLISHED
        or internship.is_expired
        or not is_safe_http_url(internship.application_url)
    ):
        return redirect("internships:internship_detail", slug=slug)

    Internship.objects.filter(pk=internship.pk).update(
        application_clicks=F("application_clicks") + 1
    )
    return redirect(internship.application_url)
