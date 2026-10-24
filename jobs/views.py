from django.shortcuts import get_object_or_404, redirect, render
from django.core.paginator import Paginator
from django.db.models import F, Q
from django.utils.html import strip_tags

from core.utils import is_safe_http_url, query_debugger
from companies.models import Company
from jobs.models import Job, JobCategory


@query_debugger
def job_list_view(request):
    """Search and filter published jobs that have not passed their deadline."""
    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()
    work_mode = request.GET.get("work_mode", "").strip()
    job_type = request.GET.get("job_type", "").strip()
    experience = request.GET.get("experience", request.GET.get("exp", "")).strip()
    location = request.GET.get("location", "").strip()
    is_featured = request.GET.get("featured", "").strip().lower()

    queryset = (
        Job.objects.active()
        .with_company()
        .select_related("category")
        .order_by("-created_at", "-pk")
    )

    if query:
        queryset = queryset.filter(
            Q(title__icontains=query)
            | Q(skills__icontains=query)
            | Q(company__name__icontains=query)
            | Q(description__icontains=query)
        )

    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)

    work_mode_values = {
        value.casefold().replace("-", " "): value
        for value, _label in Job.WorkMode.choices
    }
    normalized_work_mode = work_mode.casefold().replace("-", " ")
    if normalized_work_mode in work_mode_values:
        queryset = queryset.filter(work_mode=work_mode_values[normalized_work_mode])

    job_type_values = {
        value.casefold().replace("-", " "): value
        for value, _label in Job.JobType.choices
    }
    normalized_job_type = job_type.casefold().replace("-", " ")
    if normalized_job_type in job_type_values:
        queryset = queryset.filter(job_type=job_type_values[normalized_job_type])

    if experience.lower() in {"fresher", "entry"}:
        queryset = queryset.filter(
            experience_level__in=[
                Job.ExperienceLevel.FRESHER,
                Job.ExperienceLevel.ENTRY,
            ]
        )
    elif experience.lower() in {"experienced", "mid", "senior"}:
        queryset = queryset.filter(
            experience_level__in=[
                Job.ExperienceLevel.MID,
                Job.ExperienceLevel.SENIOR,
            ]
        )
    else:
        experience_values = {
            value.casefold(): value
            for value, _label in Job.ExperienceLevel.choices
        }
        normalized_experience = experience.casefold()
        if normalized_experience in experience_values:
            queryset = queryset.filter(
                experience_level=experience_values[normalized_experience]
            )

    if location:
        queryset = queryset.filter(location__icontains=location)

    if is_featured in {"true", "1", "yes"}:
        queryset = queryset.filter(is_featured=True)

    paginator = Paginator(queryset, 10)
    jobs_page = paginator.get_page(request.GET.get("page"))

    context = {
        "jobs": jobs_page,
        "categories": JobCategory.objects.order_by("name"),
        "total_count": paginator.count,
        "work_modes": Job.WorkMode.choices,
        "job_types": Job.JobType.choices,
        "search_query": query,
        "selected_category": category_slug,
        "selected_work_mode": work_mode,
        "selected_job_type": job_type,
        "selected_experience": experience,
        "selected_location": location,
        "selected_featured": is_featured,
    }
    return render(request, "jobs/job_list.html", context)


@query_debugger
def job_detail_view(request, slug):
    """Render published and expired job details, preserving expired URLs."""
    job = get_object_or_404(
        Job.objects.exclude(status=Job.Status.DRAFT)
        .with_company()
        .select_related("category"),
        slug=slug,
    )

    Job.objects.filter(pk=job.pk).update(view_count=F("view_count") + 1)
    job.refresh_from_db(fields=["view_count"])

    is_expired = job.status == Job.Status.EXPIRED or job.is_expired
    similar_jobs = (
        Job.objects.active()
        .filter(category=job.category)
        .exclude(pk=job.pk)
        .with_company()
        .select_related("category")
        .order_by("-created_at")[:3]
    )
    skills_list = [skill.strip() for skill in job.skills.split(",") if skill.strip()]

    job_schema = None
    if job.status == Job.Status.PUBLISHED and not is_expired:
        employment_types = {
            Job.JobType.FULL_TIME: "FULL_TIME",
            Job.JobType.PART_TIME: "PART_TIME",
            Job.JobType.CONTRACT: "CONTRACTOR",
            Job.JobType.INTERNSHIP: "INTERN",
        }
        organization = {
            "@type": "Organization",
            "name": job.company.name,
        }
        if job.company.website:
            organization["sameAs"] = job.company.website
        if job.company.logo:
            organization["logo"] = request.build_absolute_uri(job.company.logo.url)

        job_schema = {
            "@context": "https://schema.org",
            "@type": "JobPosting",
            "title": job.title,
            "description": strip_tags(job.description),
            "datePosted": job.posted_date.isoformat(),
            "employmentType": employment_types.get(job.job_type, "OTHER"),
            "hiringOrganization": organization,
            "jobLocation": {
                "@type": "Place",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": job.location,
                },
            },
        }
        if job.deadline:
            job_schema["validThrough"] = (
                f"{job.deadline.isoformat()}T23:59:59"
            )
        if job.work_mode == Job.WorkMode.REMOTE:
            job_schema["jobLocationType"] = "TELECOMMUTE"
            job_schema["applicantLocationRequirements"] = {
                "@type": "Country",
                "name": "India",
            }

    return render(
        request,
        "jobs/job_detail.html",
        {
            "job": job,
            "is_expired": is_expired,
            "similar_jobs": similar_jobs,
            "skills_list": skills_list,
            "job_schema": job_schema,
            "company_logo_url": (
                request.build_absolute_uri(job.company.logo.url)
                if job.company.logo
                else ""
            ),
        },
    )


def job_apply_redirect(request, slug):
    """Count valid application clicks and redirect to the employer's URL."""
    job = get_object_or_404(
        Job.objects.only("pk", "slug", "status", "deadline", "application_url"),
        slug=slug,
    )
    if (
        job.status != Job.Status.PUBLISHED
        or job.is_expired
        or not is_safe_http_url(job.application_url)
    ):
        return redirect("jobs:job_detail", slug=slug)

    Job.objects.filter(pk=job.pk).update(
        application_clicks=F("application_clicks") + 1
    )
    return redirect(job.application_url)
