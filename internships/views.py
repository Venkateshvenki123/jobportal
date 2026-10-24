from django.core.paginator import Paginator
from django.db.models import F, Q
from django.shortcuts import get_object_or_404, redirect, render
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

    return render(
        request,
        "internships/internship_list.html",
        {
            "internships": internships_page,
            "categories": InternshipCategory.objects.order_by("name"),
            "total_count": paginator.count,
            "work_modes": Internship.WorkMode.choices,
            "search_query": query,
            "selected_category": category_slug,
            "selected_work_mode": work_mode,
            "selected_location": location,
            "selected_duration": duration,
            "selected_featured": featured,
            "is_featured_checked": featured in {"true", "1", "yes"},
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

    return render(
        request,
        "internships/internship_detail.html",
        {
            "internship": internship,
            "is_expired": is_expired,
            "similar_internships": similar_internships,
            "skills_list": skills_list,
            "internship_schema": internship_schema,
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
