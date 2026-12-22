from django.shortcuts import get_object_or_404, redirect, render
from django.core.paginator import Paginator
from django.db.models import F, Q
from django.urls import reverse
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
    page_jobs = list(jobs_page.object_list)
    categories_list = list(JobCategory.objects.order_by("name"))

    def _page_url(page_num):
        params = request.GET.copy()
        params["page"] = page_num
        return f"?{params.urlencode()}"

    has_active_filters = any(
        [
            query,
            category_slug,
            work_mode,
            job_type,
            experience,
            location,
            is_featured,
        ]
    )

    def _lines(raw_text):
        return [
            line.lstrip("-*• ").strip()
            for line in strip_tags(raw_text or "").splitlines()
            if line.strip()
        ]

    serialized_jobs = [
        {
            "id": str(job.pk),
            "title": job.title,
            "slug": job.slug,
            "company": job.company.name,
            "company_subtitle": job.category.name,
            "company_initial": job.company.name[:1].upper() or "C",
            "company_logo": job.company.logo.url if job.company.logo else "",
            "is_verified": job.company.is_verified,
            "category": job.category.name,
            "work_mode": job.get_work_mode_display(),
            "job_type": job.get_job_type_display(),
            "experience": job.get_experience_level_display(),
            "location": job.location,
            "salary": job.salary or "Not Disclosed",
            "deadline": job.deadline.strftime("%b %d, %Y") if job.deadline else "Rolling",
            "posted_date": job.posted_date.strftime("%b %d, %Y") if job.posted_date else "",
            "qualification": job.qualification,
            "skills": [s.strip() for s in job.skills.split(",") if s.strip()][:8],
            "description": strip_tags(job.description),
            "responsibilities": _lines(job.responsibilities),
            "requirements": _lines(job.requirements),
            "status_badge": "FEATURED" if job.is_featured else "OPEN",
            "footer_note": "DIRECT EMPLOYER PIPELINE · ZERO CONSULTANCY FEES",
            "is_featured": job.is_featured,
            "url": reverse("jobs:job_detail", args=[job.slug]),
            "apply_url": reverse("jobs:job_apply", args=[job.slug]),
            "application_url": job.application_url,
        }
        for job in page_jobs
    ]

    jobs_payload = {
        "jobs": serialized_jobs,
        "search_query": query,
        "has_active_filters": has_active_filters,
        "pagination": {
            "number": jobs_page.number,
            "num_pages": paginator.num_pages,
            "prev_url": _page_url(jobs_page.previous_page_number())
            if jobs_page.has_previous()
            else None,
            "next_url": _page_url(jobs_page.next_page_number())
            if jobs_page.has_next()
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

    context = {
        "jobs": jobs_page,
        "categories": categories_list,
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
        "jobs_payload": jobs_payload,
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

    def _split_lines(raw_text):
        return [
            line.lstrip("-*• ").strip()
            for line in strip_tags(raw_text or "").splitlines()
            if line.strip()
        ]

    similar_list = list(similar_jobs)
    job_detail_payload = {
        "job": {
            "id": str(job.pk),
            "title": job.title,
            "slug": job.slug,
            "company": job.company.name,
            "company_initial": job.company.name[:1].upper() or "C",
            "company_logo": job.company.logo.url if job.company.logo else "",
            "company_description": (
                getattr(job.company, "description", "")
                or getattr(job.company, "about", "")
                or "Verified employer partner hiring directly through official pipelines."
            ),
            "company_website": job.company.website,
            "is_verified": job.company.is_verified,
            "category": job.category.name,
            "category_url": f"{reverse('jobs:job_list')}?category={job.category.slug}",
            "work_mode": job.get_work_mode_display(),
            "job_type": job.get_job_type_display(),
            "experience": job.get_experience_level_display(),
            "location": job.location,
            "salary": job.salary or "Not Disclosed",
            "qualification": job.qualification,
            "skills": skills_list,
            "description": strip_tags(job.description),
            "responsibilities": _split_lines(job.responsibilities),
            "requirements": _split_lines(job.requirements),
            "deadline": job.deadline.strftime("%b %d, %Y") if job.deadline else "Rolling",
            "posted_date": job.posted_date.strftime("%b %d, %Y") if job.posted_date else "",
            "views": job.view_count,
            "is_featured": job.is_featured,
            "is_expired": is_expired,
            "apply_url": reverse("jobs:job_apply", args=[job.slug]),
            "application_url": job.application_url,
            "url": reverse("jobs:job_detail", args=[job.slug]),
        },
        "similar_jobs": [
            {
                "id": str(sim.pk),
                "title": sim.title,
                "company": sim.company.name,
                "location": sim.location,
                "salary": sim.salary or sim.get_job_type_display(),
                "work_mode": sim.get_work_mode_display(),
                "url": reverse("jobs:job_detail", args=[sim.slug]),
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
        "jobs/job_detail.html",
        {
            "job": job,
            "is_expired": is_expired,
            "similar_jobs": similar_list,
            "skills_list": skills_list,
            "job_schema": job_schema,
            "job_detail_payload": job_detail_payload,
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
