import hashlib
import json
import secrets
from collections import Counter
from datetime import timedelta

from django.conf import settings
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth import get_user_model, login
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.db.models import Sum
from django.http import Http404, JsonResponse
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils import timezone
from django.utils.dateparse import parse_date
from django.views.decorators.http import require_http_methods, require_POST

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from core.models import (
    AdminAuthorizedEmail,
    ContactMessage,
    CourseInternshipRequest,
    NewsletterSubscriber,
)
from courses.models import Course, CourseCategory
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory

User = get_user_model()


def _parse_json_body(request):
    if request.content_type and "application/json" in request.content_type:
        try:
            return json.loads(request.body.decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError):
            return {}
    return request.POST.dict()


def _get_object_or_404_safe(model, pk):
    """Fetch by ObjectId or numeric PK without raising 500 on malformed IDs."""
    try:
        return get_object_or_404(model, pk=pk)
    except (ValueError, TypeError, ValidationError):
        raise Http404("Object not found")


def _is_authorized_admin_email(email):
    clean = (email or "").strip().lower()
    if not clean:
        return False
    if AdminAuthorizedEmail.objects.filter(email__iexact=clean, is_active=True).exists():
        return True
    return User.objects.filter(
        email__iexact=clean, is_active=True, is_staff=True
    ).exists()


def _otp_cache_key(email):
    digest = hashlib.sha256(email.encode("utf-8")).hexdigest()
    return f"admin_otp:{digest}"


def _otp_rate_key(email):
    digest = hashlib.sha256(email.encode("utf-8")).hexdigest()
    return f"admin_otp_rate:{digest}"


@require_POST
def admin_request_otp_view(request):
    """Send a 6-digit one-time login code to an authorized administrator email."""
    data = _parse_json_body(request)
    email = (data.get("email") or "").strip().lower()
    if not email or "@" not in email:
        return JsonResponse(
            {"success": False, "error": "Enter a valid administrator email address."},
            status=400,
        )

    rate_key = _otp_rate_key(email)
    attempts = cache.get(rate_key, 0)
    if attempts >= 5:
        return JsonResponse(
            {
                "success": False,
                "error": "Too many code requests. Wait 15 minutes before trying again.",
            },
            status=429,
        )
    cache.set(rate_key, attempts + 1, timeout=900)

    if not _is_authorized_admin_email(email):
        return JsonResponse(
            {
                "success": False,
                "error": "This email is not authorized for admin portal access.",
            },
            status=403,
        )

    code = f"{secrets.randbelow(900000) + 100000}"
    code_hash = hashlib.sha256(f"{email}:{code}".encode("utf-8")).hexdigest()
    cache.set(_otp_cache_key(email), {"hash": code_hash, "tries": 0}, timeout=600)

    try:
        send_mail(
            subject="Your career/hub Admin One-Time Code",
            message=(
                f"Your one-time verification code is: {code}\n\n"
                "This code expires in 10 minutes. Never share it with anyone."
            ),
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@careerhub.io"),
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception:
        if not settings.DEBUG:
            return JsonResponse(
                {
                    "success": False,
                    "error": "Email delivery failed. Contact platform administrator.",
                },
                status=500,
            )

    payload = {
        "success": True,
        "message": "One-time verification code sent to your email.",
    }
    if settings.DEBUG and "console" in str(getattr(settings, "EMAIL_BACKEND", "")).lower():
        payload["dev_code"] = code
    return JsonResponse(payload)


@require_POST
def admin_verify_otp_view(request):
    """Verify the 6-digit OTP and sign the authorized administrator in."""
    data = _parse_json_body(request)
    email = (data.get("email") or "").strip().lower()
    code = (data.get("code") or "").strip()

    if not email or not code:
        return JsonResponse(
            {"success": False, "error": "Email and 6-digit code are required."},
            status=400,
        )

    cached = cache.get(_otp_cache_key(email))
    if not cached:
        return JsonResponse(
            {"success": False, "error": "Code expired or not found. Request a new code."},
            status=400,
        )

    expected_hash = hashlib.sha256(f"{email}:{code}".encode("utf-8")).hexdigest()
    if not secrets.compare_digest(cached.get("hash", ""), expected_hash):
        tries = cached.get("tries", 0) + 1
        if tries >= 5:
            cache.delete(_otp_cache_key(email))
            return JsonResponse(
                {
                    "success": False,
                    "error": "Too many incorrect attempts. Request a new verification code.",
                },
                status=400,
            )
        cached["tries"] = tries
        cache.set(_otp_cache_key(email), cached, timeout=600)
        return JsonResponse(
            {"success": False, "error": "Invalid verification code."},
            status=400,
        )

    cache.delete(_otp_cache_key(email))

    if not _is_authorized_admin_email(email):
        return JsonResponse(
            {"success": False, "error": "Admin access was revoked for this email."},
            status=403,
        )

    user = User.objects.filter(email__iexact=email, is_active=True).first()
    if user is None:
        base_username = email.split("@", 1)[0][:120] or "admin"
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}_{counter}"
            counter += 1
        user = User.objects.create_user(
            username=username,
            email=email,
            is_staff=True,
            is_superuser=False,
        )
        user.set_unusable_password()
        user.save()
    elif not user.is_staff:
        user.is_staff = True
        user.save(update_fields=["is_staff"])

    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    return JsonResponse(
        {"success": True, "redirect_url": f"/{settings.ADMIN_URL}"}
    )


def _get_or_create_company(name):
    clean = (name or "").strip() or "Independent Partner"
    obj = Company.objects.filter(name__iexact=clean).first()
    if obj:
        return obj
    return Company.objects.create(name=clean, is_verified=True)


def _get_or_create_category(model_cls, name):
    clean = (name or "").strip() or "General"
    obj = model_cls.objects.filter(name__iexact=clean).first()
    if obj:
        return obj
    return model_cls.objects.create(name=clean)


@staff_member_required
@require_http_methods(["GET"])
def admin_overview_api(request):
    """Return live operational KPIs, monthly request chart series, category bars, and notifications."""
    today = timezone.localdate()
    total_jobs = Job.objects.count()
    active_courses = Course.objects.filter(status=Course.Status.PUBLISHED).count()
    active_internships = Internship.objects.active().count()
    total_downloads = (
        CareerArticle.objects.aggregate(total=Sum("download_count")).get("total") or 0
    )
    pending_requests = CourseInternshipRequest.objects.filter(
        status__in=[
            CourseInternshipRequest.Status.PENDING,
            CourseInternshipRequest.Status.CLARIFICATION_NEEDED,
        ]
    ).count()

    total_requests = CourseInternshipRequest.objects.count()
    approved_requests = CourseInternshipRequest.objects.filter(
        status__in=[
            CourseInternshipRequest.Status.APPROVED,
            CourseInternshipRequest.Status.PUBLISHED,
        ]
    ).count()
    approval_rate = (
        round((approved_requests / total_requests) * 100) if total_requests else 0
    )

    # Trailing 6 months request counts
    month_buckets = []
    for offset in range(5, -1, -1):
        dt = (today.replace(day=1) - timedelta(days=offset * 28)).replace(day=1)
        key = dt.strftime("%Y-%m")
        if not any(b["key"] == key for b in month_buckets):
            month_buckets.append({"key": key, "label": dt.strftime("%b"), "count": 0})
    while len(month_buckets) < 6:
        first_dt = timezone.datetime.strptime(month_buckets[0]["key"] + "-01", "%Y-%m-%d").date()
        prev_dt = (first_dt - timedelta(days=1)).replace(day=1)
        month_buckets.insert(0, {"key": prev_dt.strftime("%Y-%m"), "label": prev_dt.strftime("%b"), "count": 0})
    month_buckets = month_buckets[-6:]

    bucket_map = {b["key"]: b for b in month_buckets}
    start_dt = timezone.datetime.strptime(month_buckets[0]["key"] + "-01", "%Y-%m-%d")
    if timezone.is_aware(timezone.now()):
        start_dt = timezone.make_aware(start_dt, timezone.get_current_timezone())
    for created_at in CourseInternshipRequest.objects.filter(
        created_at__gte=start_dt
    ).values_list("created_at", flat=True):
        if created_at:
            local_dt = (
                timezone.localtime(created_at)
                if timezone.is_aware(created_at)
                else created_at
            )
            m_key = local_dt.strftime("%Y-%m")
            if m_key in bucket_map:
                bucket_map[m_key]["count"] += 1

    req_cat_counts = Counter(
        CourseInternshipRequest.objects.values_list("program_type", flat=True)
    )
    popular_req_cats = [
        {"program_type": k, "count": v}
        for k, v in req_cat_counts.most_common(5)
    ]

    job_cat_counts = Counter(
        cid
        for cid in Job.objects.values_list("category_id", flat=True)
        if cid is not None
    )
    top_job_cat_ids = [cid for cid, _ in job_cat_counts.most_common(6)]
    job_cats_map = JobCategory.objects.in_bulk(top_job_cat_ids)
    jobs_by_cat = [
        {"name": job_cats_map[cid].name, "count": job_cat_counts[cid]}
        for cid in top_job_cat_ids
        if cid in job_cats_map
    ]

    applications_received = (
        (Job.objects.aggregate(total=Sum("application_clicks")).get("total") or 0)
        + (Internship.objects.aggregate(total=Sum("application_clicks")).get("total") or 0)
    )
    newsletter_subscribers = NewsletterSubscriber.objects.count()

    recent_notifications = [
        {
            "id": str(r.pk),
            "tracking_code": r.tracking_code,
            "full_name": r.full_name,
            "title": r.title,
            "request_type": r.request_type,
            "status": r.status,
            "created_at": r.created_at.strftime("%b %d, %Y"),
        }
        for r in CourseInternshipRequest.objects.order_by("-created_at")[:6]
    ]

    return JsonResponse(
        {
            "kpis": {
                "total_jobs": total_jobs,
                "active_courses": active_courses,
                "internships": active_internships,
                "downloads": total_downloads,
                "pending_requests": pending_requests,
            },
            "approval_rate": approval_rate,
            "total_requests": total_requests,
            "approved_requests": approved_requests,
            "monthly_requests": month_buckets,
            "popular_requested_categories": [
                {"name": item["program_type"] or "General", "count": item["count"]}
                for item in popular_req_cats
            ],
            "jobs_by_category": jobs_by_cat,
            "applications_received": applications_received,
            "newsletter_subscribers": newsletter_subscribers,
            "notifications": recent_notifications,
        }
    )


def _serialize_course(c):
    return {
        "id": str(c.pk),
        "title": c.title,
        "slug": c.slug,
        "provider": c.provider,
        "category": c.category.name if c.category else "General",
        "level": c.level,
        "duration": c.duration,
        "pricing_type": c.pricing_type,
        "price_text": c.price_text,
        "certificate_available": c.certificate_available,
        "description": c.description,
        "skills_covered": c.skills_covered,
        "course_url": c.course_url,
        "status": c.status,
        "is_featured": c.is_featured,
        "modules": list(c.modules or []),
        "modules_count": len(c.modules or []),
        "url": reverse("courses:course_detail", args=[c.slug]),
    }


@staff_member_required
@require_http_methods(["GET", "POST"])
def admin_courses_api(request):
    if request.method == "GET":
        courses = Course.objects.select_related("category").order_by("-created_at")
        categories = list(CourseCategory.objects.values_list("name", flat=True))
        return JsonResponse(
            {
                "items": [_serialize_course(c) for c in courses],
                "categories": categories,
            }
        )

    data = _parse_json_body(request)
    title = (data.get("title") or "").strip()
    if not title:
        return JsonResponse({"success": False, "error": "Course title is required."}, status=400)

    cat_obj = _get_or_create_category(CourseCategory, data.get("category") or "Technical Course")
    modules = data.get("modules") if isinstance(data.get("modules"), list) else []
    pricing_type = data.get("pricing_type") or Course.PricingType.FREE
    course = Course.objects.create(
        title=title,
        provider=(data.get("provider") or "career/hub").strip(),
        category=cat_obj,
        pricing_type=pricing_type,
        price_text=(data.get("price_text") or ("Free" if pricing_type == Course.PricingType.FREE else "Paid")).strip(),
        level=data.get("level") or Course.DifficultyLevel.BEGINNER,
        duration=(data.get("duration") or "6 Weeks").strip(),
        certificate_available=bool(data.get("certificate_available", True)),
        description=(data.get("description") or f"Practical curriculum covering {title}.").strip(),
        skills_covered=(data.get("skills_covered") or "Fundamentals, Projects").strip(),
        course_url=(data.get("course_url") or "https://careerhub.io/courses/").strip(),
        status=data.get("status") or Course.Status.PUBLISHED,
        is_featured=bool(data.get("is_featured", False)),
        modules=modules,
    )
    return JsonResponse({"success": True, "item": _serialize_course(course)}, status=201)


@staff_member_required
@require_http_methods(["PATCH", "DELETE"])
def admin_course_detail_api(request, pk):
    course = _get_object_or_404_safe(Course, pk)
    if request.method == "DELETE":
        course.delete()
        return JsonResponse({"success": True})

    data = _parse_json_body(request)
    for field in (
        "title",
        "provider",
        "pricing_type",
        "price_text",
        "level",
        "duration",
        "description",
        "skills_covered",
        "course_url",
        "status",
    ):
        if field in data and data[field] is not None:
            setattr(course, field, str(data[field]).strip())
    if "category" in data and data["category"]:
        course.category = _get_or_create_category(CourseCategory, data["category"])
    if "certificate_available" in data:
        course.certificate_available = bool(data["certificate_available"])
    if "is_featured" in data:
        course.is_featured = bool(data["is_featured"])
    if "modules" in data and isinstance(data["modules"], list):
        course.modules = data["modules"]
    course.save()
    return JsonResponse({"success": True, "item": _serialize_course(course)})


def _serialize_job(j):
    status_display = "Closed" if j.status == Job.Status.EXPIRED else j.status
    return {
        "id": str(j.pk),
        "title": j.title,
        "slug": j.slug,
        "company": j.company.name if j.company else "",
        "category": j.category.name if j.category else "",
        "work_mode": j.work_mode,
        "job_type": j.job_type,
        "experience_level": j.experience_level,
        "location": j.location,
        "salary": j.salary,
        "skills": j.skills,
        "description": j.description,
        "responsibilities": j.responsibilities,
        "requirements": j.requirements,
        "application_url": j.application_url,
        "deadline": j.deadline.isoformat() if j.deadline else "",
        "posted_date": j.posted_date.strftime("%b %d, %Y") if j.posted_date else j.created_at.strftime("%b %d, %Y"),
        "status": status_display,
        "is_featured": j.is_featured,
        "url": reverse("jobs:job_detail", args=[j.slug]),
    }


@staff_member_required
@require_http_methods(["GET", "POST"])
def admin_jobs_api(request):
    if request.method == "GET":
        jobs = Job.objects.select_related("company", "category").order_by("-created_at")
        return JsonResponse(
            {
                "items": [_serialize_job(j) for j in jobs],
                "categories": list(JobCategory.objects.values_list("name", flat=True)),
                "companies": list(Company.objects.values_list("name", flat=True)),
            }
        )

    data = _parse_json_body(request)
    title = (data.get("title") or "").strip()
    if not title:
        return JsonResponse({"success": False, "error": "Job title is required."}, status=400)

    company = _get_or_create_company(data.get("company"))
    category = _get_or_create_category(JobCategory, data.get("category") or "Software Development")
    raw_status = (data.get("status") or Job.Status.PUBLISHED).strip()
    status_val = Job.Status.EXPIRED if raw_status in {"Closed", "Expired"} else raw_status

    job = Job.objects.create(
        company=company,
        category=category,
        title=title,
        job_type=data.get("job_type") or Job.JobType.FULL_TIME,
        work_mode=data.get("work_mode") or Job.WorkMode.REMOTE,
        experience_level=data.get("experience_level") or Job.ExperienceLevel.ENTRY,
        location=(data.get("location") or "Remote").strip(),
        salary=(data.get("salary") or "Competitive").strip(),
        skills=(data.get("skills") or "Python, SQL").strip(),
        description=(data.get("description") or f"Exciting opportunity as {title}.").strip(),
        responsibilities=(data.get("responsibilities") or "").strip(),
        requirements=(data.get("requirements") or "").strip(),
        application_url=(data.get("application_url") or "https://example.com/apply").strip(),
        deadline=parse_date(data.get("deadline") or "") if data.get("deadline") else None,
        status=status_val,
        is_featured=bool(data.get("is_featured", False)),
    )
    return JsonResponse({"success": True, "item": _serialize_job(job)}, status=201)


@staff_member_required
@require_http_methods(["PATCH", "DELETE"])
def admin_job_detail_api(request, pk):
    job = _get_object_or_404_safe(Job, pk)
    if request.method == "DELETE":
        job.delete()
        return JsonResponse({"success": True})

    data = _parse_json_body(request)
    if "company" in data and data["company"]:
        job.company = _get_or_create_company(data["company"])
    if "category" in data and data["category"]:
        job.category = _get_or_create_category(JobCategory, data["category"])
    for field in (
        "title",
        "job_type",
        "work_mode",
        "experience_level",
        "location",
        "salary",
        "skills",
        "description",
        "responsibilities",
        "requirements",
        "application_url",
    ):
        if field in data and data[field] is not None:
            setattr(job, field, str(data[field]).strip())
    if "deadline" in data:
        job.deadline = parse_date(data["deadline"]) if data["deadline"] else None
    if "status" in data and data["status"]:
        raw_status = str(data["status"]).strip()
        job.status = Job.Status.EXPIRED if raw_status in {"Closed", "Expired"} else raw_status
    if "is_featured" in data:
        job.is_featured = bool(data["is_featured"])
    job.save()
    return JsonResponse({"success": True, "item": _serialize_job(job)})


def _serialize_internship(i):
    today = timezone.localdate()
    if i.status == Internship.Status.DRAFT:
        display_status = "Draft"
    elif i.status == Internship.Status.EXPIRED or (i.deadline and i.deadline < today):
        display_status = "Closed"
    elif i.deadline and (i.deadline - today).days <= 7:
        display_status = "Closing Soon"
    else:
        display_status = "Open"

    return {
        "id": str(i.pk),
        "title": i.title,
        "slug": i.slug,
        "company": i.company.name if i.company else "",
        "category": i.category.name if i.category else "",
        "work_mode": i.work_mode,
        "location": i.location,
        "duration": i.duration,
        "stipend": i.stipend,
        "eligibility": i.eligibility,
        "skills": i.skills,
        "description": i.description,
        "application_url": i.application_url,
        "deadline": i.deadline.strftime("%b %d, %Y") if i.deadline else "Rolling",
        "deadline_iso": i.deadline.isoformat() if i.deadline else "",
        "status": display_status,
        "is_featured": i.is_featured,
        "url": reverse("internships:internship_detail", args=[i.slug]),
    }


@staff_member_required
@require_http_methods(["GET", "POST"])
def admin_internships_api(request):
    if request.method == "GET":
        items = Internship.objects.select_related("company", "category").order_by("-created_at")
        return JsonResponse(
            {
                "items": [_serialize_internship(i) for i in items],
                "categories": list(InternshipCategory.objects.values_list("name", flat=True)),
                "companies": list(Company.objects.values_list("name", flat=True)),
            }
        )

    data = _parse_json_body(request)
    title = (data.get("title") or "").strip()
    if not title:
        return JsonResponse({"success": False, "error": "Internship title is required."}, status=400)

    company = _get_or_create_company(data.get("company"))
    category = _get_or_create_category(
        InternshipCategory, data.get("category") or "Internship Opportunity"
    )
    raw_status = (data.get("status") or "Open").strip()
    status_val = (
        Internship.Status.DRAFT
        if raw_status == "Draft"
        else Internship.Status.EXPIRED
        if raw_status in {"Closed", "Expired"}
        else Internship.Status.PUBLISHED
    )
    deadline = parse_date(data.get("deadline_iso") or data.get("deadline") or "") if (data.get("deadline_iso") or data.get("deadline")) else None
    if raw_status == "Closing Soon" and deadline is None:
        deadline = timezone.localdate() + timedelta(days=3)

    item = Internship.objects.create(
        company=company,
        category=category,
        title=title,
        work_mode=data.get("work_mode") or Internship.WorkMode.REMOTE,
        location=(data.get("location") or "Remote").strip(),
        duration=(data.get("duration") or "3 Months").strip(),
        stipend=(data.get("stipend") or "Competitive").strip(),
        eligibility=(data.get("eligibility") or "Students & recent graduates").strip(),
        skills=(data.get("skills") or "Engineering, Product").strip(),
        description=(data.get("description") or f"Structured internship track for {title}.").strip(),
        application_url=(data.get("application_url") or "https://example.com/internship").strip(),
        deadline=deadline,
        status=status_val,
        is_featured=bool(data.get("is_featured", False)),
    )
    return JsonResponse({"success": True, "item": _serialize_internship(item)}, status=201)


@staff_member_required
@require_http_methods(["PATCH", "DELETE"])
def admin_internship_detail_api(request, pk):
    item = _get_object_or_404_safe(Internship, pk)
    if request.method == "DELETE":
        item.delete()
        return JsonResponse({"success": True})

    data = _parse_json_body(request)
    if "company" in data and data["company"]:
        item.company = _get_or_create_company(data["company"])
    if "category" in data and data["category"]:
        item.category = _get_or_create_category(InternshipCategory, data["category"])
    for field in (
        "title",
        "work_mode",
        "location",
        "duration",
        "stipend",
        "eligibility",
        "skills",
        "description",
        "application_url",
    ):
        if field in data and data[field] is not None:
            setattr(item, field, str(data[field]).strip())
    if "deadline_iso" in data or "deadline" in data:
        raw_d = data.get("deadline_iso") or data.get("deadline") or ""
        item.deadline = parse_date(raw_d) if raw_d else None
    if "status" in data and data["status"]:
        raw_status = str(data["status"]).strip()
        if raw_status == "Draft":
            item.status = Internship.Status.DRAFT
        elif raw_status in {"Closed", "Expired"}:
            item.status = Internship.Status.EXPIRED
        else:
            item.status = Internship.Status.PUBLISHED
            if raw_status == "Closing Soon" and (
                not item.deadline or (item.deadline - timezone.localdate()).days > 7
            ):
                item.deadline = timezone.localdate() + timedelta(days=3)
    if "is_featured" in data:
        item.is_featured = bool(data["is_featured"])
    item.save()
    return JsonResponse({"success": True, "item": _serialize_internship(item)})


def _serialize_resource(a):
    file_name = a.attachment.name.rsplit("/", 1)[-1] if a.attachment else ""
    return {
        "id": str(a.pk),
        "title": a.title,
        "slug": a.slug,
        "resource_type": a.resource_type,
        "category": a.category.name if a.category else "General",
        "summary": a.summary,
        "content": a.content,
        "has_file": bool(a.attachment),
        "file_name": file_name,
        "file_url": reverse("resources:article_download", args=[a.slug]) if a.attachment else "",
        "downloads": a.download_count,
        "status": a.status,
        "url": reverse("resources:article_detail", args=[a.slug]),
    }


@staff_member_required
@require_http_methods(["GET", "POST"])
def admin_resources_api(request):
    if request.method == "GET":
        items = CareerArticle.objects.select_related("category").order_by("-published_at", "-created_at")
        return JsonResponse(
            {
                "items": [_serialize_resource(a) for a in items],
                "categories": list(ResourceCategory.objects.values_list("name", flat=True)),
            }
        )

    data = _parse_json_body(request)
    title = (data.get("title") or "").strip()
    if not title:
        return JsonResponse({"success": False, "error": "Resource title is required."}, status=400)

    cat_obj = _get_or_create_category(ResourceCategory, data.get("category") or "Career Guidance")
    uploaded = request.FILES.get("attachment")
    article = CareerArticle.objects.create(
        title=title,
        resource_type=data.get("resource_type") or CareerArticle.ResourceType.CAREER_GUIDE,
        category=cat_obj,
        summary=(data.get("summary") or f"Curated career resource: {title}").strip(),
        content=(data.get("content") or f"<p>{title}</p>").strip(),
        status=data.get("status") or CareerArticle.Status.PUBLISHED,
        attachment=uploaded,
    )
    return JsonResponse({"success": True, "item": _serialize_resource(article)}, status=201)


@staff_member_required
@require_http_methods(["POST", "PATCH", "DELETE"])
def admin_resource_detail_api(request, pk):
    article = _get_object_or_404_safe(CareerArticle, pk)
    if request.method == "DELETE":
        article.delete()
        return JsonResponse({"success": True})

    data = _parse_json_body(request)
    for field in ("title", "resource_type", "summary", "content", "status"):
        if field in data and data[field] is not None:
            setattr(article, field, str(data[field]).strip())
    if "category" in data and data["category"]:
        article.category = _get_or_create_category(ResourceCategory, data["category"])
    if request.FILES.get("attachment"):
        article.attachment = request.FILES["attachment"]
    article.save()
    return JsonResponse({"success": True, "item": _serialize_resource(article)})


def _serialize_request(r):
    return {
        "id": str(r.pk),
        "tracking_code": r.tracking_code,
        "full_name": r.full_name,
        "email": r.email,
        "request_type": r.request_type,
        "program_type": r.program_type,
        "title": r.title,
        "technology_domain": r.technology_domain,
        "skill_level": r.skill_level,
        "learning_mode": r.learning_mode,
        "preferred_duration": r.preferred_duration,
        "target_date": r.target_date.isoformat() if r.target_date else "",
        "additional_requirements": r.additional_requirements,
        "status": "Denied" if r.status == CourseInternshipRequest.Status.REJECTED else r.status,
        "raw_status": r.status,
        "admin_notes": r.admin_notes,
        "rejection_reason": r.rejection_reason,
        "user_reply": r.user_reply,
        "comments": list(r.comments or []),
        "has_user_reply": bool(r.user_reply),
        "created_at": r.created_at.strftime("%b %d, %Y"),
    }


@staff_member_required
@require_http_methods(["GET"])
def admin_requests_api(request):
    reqs = CourseInternshipRequest.objects.order_by("-created_at")
    return JsonResponse({"items": [_serialize_request(r) for r in reqs]})


@staff_member_required
@require_POST
def admin_request_action_api(request, pk):
    req_obj = _get_object_or_404_safe(CourseInternshipRequest, pk)
    data = _parse_json_body(request)
    action = (data.get("action") or "").strip().lower()
    comment = (data.get("comment") or "").strip()
    now_str = timezone.now().strftime("%b %d, %Y %H:%M")

    if action == "approve":
        req_obj.status = CourseInternshipRequest.Status.APPROVED
        if comment:
            req_obj.admin_notes = comment
            thread = list(req_obj.comments or [])
            thread.append({"author": "admin", "text": comment, "timestamp": now_str})
            req_obj.comments = thread
        req_obj.save()
        return JsonResponse({"success": True, "item": _serialize_request(req_obj)})

    if action == "clarify":
        if not comment:
            return JsonResponse(
                {"success": False, "error": "Enter a clarifying question before sending."},
                status=400,
            )
        req_obj.status = CourseInternshipRequest.Status.CLARIFICATION_NEEDED
        req_obj.admin_notes = comment
        thread = list(req_obj.comments or [])
        thread.append({"author": "admin", "text": comment, "timestamp": now_str})
        req_obj.comments = thread
        req_obj.save()
        return JsonResponse({"success": True, "item": _serialize_request(req_obj)})

    if action == "deny":
        reason = (data.get("reason") or comment).strip()
        if not reason:
            return JsonResponse(
                {"success": False, "error": "A denial reason is required."},
                status=400,
            )
        req_obj.status = CourseInternshipRequest.Status.REJECTED
        req_obj.rejection_reason = reason
        req_obj.admin_notes = reason
        thread = list(req_obj.comments or [])
        thread.append({"author": "admin", "text": f"Denied: {reason}", "timestamp": now_str})
        req_obj.comments = thread
        req_obj.save()
        return JsonResponse({"success": True, "item": _serialize_request(req_obj)})

    return JsonResponse({"success": False, "error": "Unknown review action."}, status=400)


@staff_member_required
@require_http_methods(["GET"])
def admin_subscribers_api(request):
    subscribers = [
        {"id": str(s.pk), "email": s.email, "created_at": s.created_at.strftime("%b %d, %Y")}
        for s in NewsletterSubscriber.objects.order_by("-created_at")
    ]
    messages_list = [
        {
            "id": str(m.pk),
            "name": m.name,
            "email": m.email,
            "subject": m.subject,
            "message": m.message,
            "is_read": m.is_read,
            "created_at": m.created_at.strftime("%b %d, %Y"),
        }
        for m in ContactMessage.objects.order_by("-created_at")
    ]
    accounts = [
        {
            "id": str(u.pk),
            "username": u.username,
            "email": u.email,
            "is_superuser": u.is_superuser,
            "is_staff": u.is_staff,
            "date_joined": u.date_joined.strftime("%b %d, %Y"),
        }
        for u in User.objects.order_by("-date_joined")
    ]
    return JsonResponse(
        {
            "subscribers": subscribers,
            "contact_messages": messages_list,
            "accounts": accounts,
        }
    )


@staff_member_required
@require_http_methods(["DELETE"])
def admin_subscriber_detail_api(request, pk):
    sub = _get_object_or_404_safe(NewsletterSubscriber, pk)
    sub.delete()
    return JsonResponse({"success": True})


@staff_member_required
@require_http_methods(["GET", "POST"])
def admin_settings_admins_api(request):
    if request.method == "GET":
        auth_emails = [
            {
                "id": str(a.pk),
                "email": a.email,
                "added_by": a.added_by or "System",
                "created_at": a.created_at.strftime("%b %d, %Y"),
                "kind": "authorized",
            }
            for a in AdminAuthorizedEmail.objects.filter(is_active=True).order_by("email")
        ]
        known = {a["email"].lower() for a in auth_emails}
        for u in User.objects.filter(is_staff=True, is_active=True):
            if u.email and u.email.lower() not in known:
                auth_emails.append(
                    {
                        "id": f"user-{u.pk}",
                        "user_id": str(u.pk),
                        "email": u.email.lower(),
                        "added_by": "Superuser" if u.is_superuser else "Staff",
                        "created_at": u.date_joined.strftime("%b %d, %Y"),
                        "kind": "staff_user",
                    }
                )
        return JsonResponse(
            {
                "items": auth_emails,
                "login_path": f"/{settings.ADMIN_URL}login/",
            }
        )

    data = _parse_json_body(request)
    email = (data.get("email") or "").strip().lower()
    if not email or "@" not in email:
        return JsonResponse(
            {"success": False, "error": "Enter a valid email address."}, status=400
        )
    obj, created = AdminAuthorizedEmail.objects.get_or_create(
        email=email,
        defaults={
            "added_by": request.user.username or request.user.email or "Admin",
            "is_active": True,
        },
    )
    if not created and not obj.is_active:
        obj.is_active = True
        obj.save(update_fields=["is_active"])
    return JsonResponse(
        {
            "success": True,
            "item": {
                "id": str(obj.pk),
                "email": obj.email,
                "added_by": obj.added_by or "Admin",
                "created_at": obj.created_at.strftime("%b %d, %Y"),
                "kind": "authorized",
            },
        },
        status=201,
    )


@staff_member_required
@require_http_methods(["DELETE"])
def admin_settings_admin_detail_api(request, pk):
    obj = _get_object_or_404_safe(AdminAuthorizedEmail, pk)
    if request.user.email and obj.email.lower() == request.user.email.lower():
        return JsonResponse(
            {"success": False, "error": "You cannot remove your own active admin email."},
            status=400,
        )
    obj.delete()
    return JsonResponse({"success": True})
