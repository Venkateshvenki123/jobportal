import hashlib

from django.core.cache import cache
from django.db.models import Q
from django.contrib import messages
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_POST

from articles.models import CareerArticle
from courses.models import Course
from core.forms import NewsletterSubscriptionForm
from core.models import NewsletterSubscriber
from core.utils import query_debugger
from internships.models import Internship
from jobs.models import Job, JobCategory


NEWSLETTER_RATE_LIMIT = 5
NEWSLETTER_RATE_WINDOW_SECONDS = 3600


def get_client_ip(request):
    """Get the client address reported by the hosting proxy or request socket."""
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded_for:
        client_ip = forwarded_for.split(",", maxsplit=1)[0].strip()
        if client_ip:
            return client_ip
    return request.META.get("REMOTE_ADDR", "").strip()


def _increment_newsletter_attempts(rate_limit_key):
    if cache.add(rate_limit_key, 1, timeout=NEWSLETTER_RATE_WINDOW_SECONDS):
        return 1

    try:
        return cache.incr(rate_limit_key)
    except ValueError:
        # The key can expire between the initial add and increment.
        cache.add(rate_limit_key, 1, timeout=NEWSLETTER_RATE_WINDOW_SECONDS)
        return cache.get(rate_limit_key, 1)


@query_debugger
def home_view(request):
    """Render the homepage with a small, eagerly joined feed from each vertical."""
    active_jobs = Job.objects.active().select_related("company", "category")
    active_internships = Internship.objects.active().select_related(
        "company",
        "category",
    )
    category_icons = {
        "software-development": "💻",
        "software-testing-qa": "🧪",
        "cloud-devops": "☁️",
        "data-analytics": "📊",
        "cybersecurity": "🛡️",
        "technical-support": "🎧",
    }

    featured_jobs = list(active_jobs.featured().order_by("-created_at")[:5])
    latest_jobs = list(active_jobs.order_by("-created_at")[:6])
    featured_internships = list(
        active_internships.featured().order_by("-created_at")[:4]
    )
    latest_internships = list(active_internships.order_by("-created_at")[:6])
    featured_courses = list(
        Course.objects.featured()
        .select_related("category")
        .order_by("-created_at")[:5]
    )
    latest_resources = list(
        CareerArticle.objects.published()
        .select_related("category")
        .order_by("-published_at", "-created_at")[:6]
    )
    categories_qs = list(JobCategory.objects.order_by("name")[:8])
    popular_locations = [
        "Bangalore",
        "Hyderabad",
        "Pune",
        "Mumbai",
        "Chennai",
        "Delhi NCR",
        "Remote",
    ]
    popular_categories = [
        {
            "name": category.name,
            "slug": category.slug,
            "icon": category_icons.get(category.slug, "💼"),
        }
        for category in categories_qs
    ]

    # Merge featured + latest items in-memory to avoid extra DB queries (strictly 7 queries total)
    seen_job_ids = set()
    showcase_jobs = []
    for job in featured_jobs + latest_jobs:
        if job.id not in seen_job_ids:
            seen_job_ids.add(job.id)
            showcase_jobs.append(
                {
                    "id": str(job.pk),
                    "title": job.title,
                    "slug": job.slug,
                    "company": job.company.name,
                    "company_initial": job.company.name[:1].upper() or "C",
                    "category": job.category.name,
                    "location": job.location,
                    "work_mode": job.get_work_mode_display(),
                    "job_type": job.get_job_type_display(),
                    "experience": job.get_experience_level_display(),
                    "salary": job.salary or "Competitive",
                    "is_featured": job.is_featured,
                    "skills": [s.strip() for s in job.skills.split(",") if s.strip()][:4],
                    "url": reverse("jobs:job_detail", args=[job.slug]),
                    "apply_url": reverse("jobs:job_apply", args=[job.slug]),
                }
            )

    seen_internship_ids = set()
    showcase_internships = []
    for internship in featured_internships + latest_internships:
        if internship.id not in seen_internship_ids:
            seen_internship_ids.add(internship.id)
            showcase_internships.append(
                {
                    "id": str(internship.pk),
                    "title": internship.title,
                    "slug": internship.slug,
                    "company": internship.company.name,
                    "category": internship.category.name,
                    "duration": internship.duration,
                    "stipend": internship.stipend,
                    "work_mode": internship.get_work_mode_display(),
                    "location": internship.location,
                    "is_featured": internship.is_featured,
                    "url": reverse("internships:internship_detail", args=[internship.slug]),
                }
            )

    showcase_courses = [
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
            "url": reverse("courses:course_detail", args=[course.slug]),
        }
        for course in featured_courses
    ]

    showcase_resources = [
        {
            "id": str(article.pk),
            "title": article.title,
            "slug": article.slug,
            "category": article.category.name,
            "resource_type": article.get_resource_type_display(),
            "summary": article.summary,
            "reading_time": f"{article.reading_time_minutes} min",
            "has_file": bool(article.attachment),
            "file_type": (
                article.attachment.name.rsplit(".", 1)[-1].upper()
                if article.attachment and "." in article.attachment.name
                else "GUIDE"
            ),
            "file_url": (
                reverse("resources:article_download", args=[article.slug])
                if article.attachment
                else ""
            ),
            "downloads": article.download_count,
            "url": reverse("resources:article_detail", args=[article.slug]),
        }
        for article in latest_resources
    ]

    home_payload = {
        "jobs": showcase_jobs,
        "internships": showcase_internships,
        "courses": showcase_courses,
        "resources": showcase_resources,
        "testimonials": [],
        "categories": popular_categories,
        "locations": popular_locations,
        "urls": {
            "home": reverse("core:home"),
            "jobs": reverse("jobs:job_list"),
            "courses": reverse("courses:course_list"),
            "internships": reverse("internships:internship_list"),
            "resources": reverse("resources:hub"),
            "interview_resources": reverse(
                "resources:section_list", kwargs={"section": "interview"}
            ),
            "resume_resources": reverse(
                "resources:section_list", kwargs={"section": "resume"}
            ),
            "roadmap_resources": reverse(
                "resources:section_list", kwargs={"section": "roadmap"}
            ),
            "request": reverse("core:request_opportunity"),
            "search": reverse("global_search"),
            "newsletter": reverse("core:newsletter_subscribe"),
            "live_stats": reverse("core:live_stats_api"),
            "admin": reverse("admin:index"),
        },
    }

    context = {
        "featured_jobs": featured_jobs,
        "latest_jobs": latest_jobs,
        "featured_internships": featured_internships,
        "latest_internships": latest_internships,
        "featured_courses": featured_courses,
        "latest_resources": latest_resources,
        "popular_locations": popular_locations,
        "popular_categories": popular_categories,
        "home_payload": home_payload,
    }
    return render(request, "pages/home.html", context)


@require_POST
def newsletter_subscribe(request):
    client_ip = get_client_ip(request)
    ip_digest = hashlib.sha256(client_ip.encode("utf-8")).hexdigest()
    rate_limit_key = f"newsletter:rate:{ip_digest}"
    attempts = cache.get(rate_limit_key, 0)
    if attempts >= NEWSLETTER_RATE_LIMIT:
        messages.error(
            request,
            "Too many subscription attempts from your network. "
            "Please wait an hour before trying again.",
        )
        return redirect("core:home")

    _increment_newsletter_attempts(rate_limit_key)
    form = NewsletterSubscriptionForm(request.POST)
    if not form.is_valid():
        messages.error(request, "Enter a valid email address to subscribe.")
        return redirect("core:home")

    _subscriber, created = NewsletterSubscriber.objects.get_or_create(
        email=form.cleaned_data["email"]
    )
    if created:
        messages.success(request, "Thanks for subscribing to career updates!")
    else:
        messages.info(request, "This email is already subscribed.")
    return redirect("core:home")


@query_debugger
def global_search_view(request):
    """Search active jobs and internships plus published learning resources."""
    query = request.GET.get("q", "").strip()
    active_tab = request.GET.get("tab", "all").strip().lower()
    valid_tabs = {"all", "jobs", "internships", "courses", "guides"}
    if active_tab not in valid_tabs:
        active_tab = "all"

    job_results = []
    internship_results = []
    course_results = []
    resource_results = []
    counts = {"jobs": 0, "internships": 0, "courses": 0, "guides": 0}

    if query:
        job_queryset = Job.objects.active().filter(
            Q(title__icontains=query)
            | Q(skills__icontains=query)
            | Q(company__name__icontains=query)
            | Q(location__icontains=query)
            | Q(description__icontains=query)
        ).select_related("company", "category")
        internship_queryset = Internship.objects.active().filter(
            Q(title__icontains=query)
            | Q(skills__icontains=query)
            | Q(company__name__icontains=query)
            | Q(location__icontains=query)
            | Q(eligibility__icontains=query)
            | Q(description__icontains=query)
        ).select_related("company", "category")
        course_queryset = Course.objects.active().filter(
            Q(title__icontains=query)
            | Q(skills_covered__icontains=query)
            | Q(provider__icontains=query)
            | Q(description__icontains=query)
        ).select_related("category")
        resource_queryset = CareerArticle.objects.published().filter(
            Q(title__icontains=query)
            | Q(content__icontains=query)
            | Q(summary__icontains=query)
            | Q(seo_description__icontains=query)
        ).select_related("category")

        counts = {
            "jobs": job_queryset.count(),
            "internships": internship_queryset.count(),
            "courses": course_queryset.count(),
            "guides": resource_queryset.count(),
        }
        if active_tab in {"all", "jobs"}:
            job_results = list(job_queryset.order_by("-created_at")[:6])
        if active_tab in {"all", "internships"}:
            internship_results = list(
                internship_queryset.order_by("-posted_date", "-created_at")[:6]
            )
        if active_tab in {"all", "courses"}:
            course_results = list(course_queryset.order_by("-created_at")[:6])
        if active_tab in {"all", "guides"}:
            resource_results = list(
                resource_queryset.order_by("-published_at", "-created_at")[:6]
            )

    return render(
        request,
        "pages/search_results.html",
        {
            "query": query,
            "active_tab": active_tab,
            "jobs": job_results,
            "internships": internship_results,
            "courses": course_results,
            "resources": resource_results,
            "counts": counts,
            "total_results": sum(counts.values()),
        },
    )


from django.conf import settings
from django.contrib.auth import get_user_model, login
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django import forms


class InitialSuperuserForm(forms.Form):
    username = forms.CharField(
        max_length=150,
        widget=forms.TextInput(
            attrs={
                "class": "form-control",
                "placeholder": "e.g. admin",
                "autofocus": "autofocus",
            }
        ),
        help_text="Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only.",
    )
    email = forms.EmailField(
        required=False,
        widget=forms.EmailInput(
            attrs={
                "class": "form-control",
                "placeholder": "admin@example.com",
            }
        ),
    )
    password = forms.CharField(
        widget=forms.PasswordInput(
            attrs={
                "class": "form-control",
                "placeholder": "Enter strong password",
            }
        ),
    )
    password_confirm = forms.CharField(
        label="Confirm Password",
        widget=forms.PasswordInput(
            attrs={
                "class": "form-control",
                "placeholder": "Re-enter password",
            }
        ),
    )

    def clean_username(self):
        username = self.cleaned_data["username"].strip()
        User = get_user_model()
        if User.objects.filter(username=username).exists():
            raise forms.ValidationError("This username is already taken.")
        return username

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        password_confirm = cleaned_data.get("password_confirm")
        if password and password_confirm and password != password_confirm:
            self.add_error("password_confirm", "Passwords do not match.")
        if password:
            try:
                validate_password(password)
            except ValidationError as e:
                for error in e.messages:
                    self.add_error("password", error)
        return cleaned_data


def create_initial_superuser(request):
    User = get_user_model()
    admin_path = getattr(settings, "ADMIN_URL", "admin/").strip("/")
    admin_url = f"/{admin_path}/"

    # Strict security barrier: if a superuser already exists, disallow access completely!
    if User.objects.filter(is_superuser=True).exists():
        messages.error(
            request,
            "A superuser account already exists. For security reasons, initial setup is disabled.",
        )
        return redirect(admin_url)

    if request.method == "POST":
        form = InitialSuperuserForm(request.POST)
        if form.is_valid():
            username = form.cleaned_data["username"]
            email = form.cleaned_data.get("email", "")
            password = form.cleaned_data["password"]
            user = User.objects.create_superuser(
                username=username, email=email, password=password
            )
            login(
                request,
                user,
                backend="django.contrib.auth.backends.ModelBackend",
            )
            messages.success(
                request,
                f"Superuser '{username}' successfully created! Welcome to the Admin Dashboard.",
            )
            return redirect(admin_url)
    else:
        form = InitialSuperuserForm()

    return render(
        request,
        "pages/setup_superuser.html",
        {
            "form": form,
            "admin_url": admin_url,
        },
    )


def admin_logout_view(request):
    """
    Robust logout handler accepting both GET and POST requests.
    Safely terminates authentication session and redirects to admin login.
    """
    from django.contrib.auth import logout as auth_logout
    from django.urls import reverse

    if request.user.is_authenticated:
        auth_logout(request)
        messages.success(request, "You have been successfully logged out of the Admin Panel.")

    return redirect(f"{reverse('admin:login')}?logged_out=1")


def request_opportunity_view(request):
    """
    Renders the dedicated "Request a Free Course or Internship" page and processes
    user submissions for free technical courses, non-technical tracks, and internship programs.
    """
    from django.http import JsonResponse
    from django.urls import reverse
    from core.forms import CourseInternshipRequestForm

    initial_data = {}
    req_type = request.GET.get("type", "").strip().capitalize()
    if req_type in ["Course", "Internship"]:
        initial_data["request_type"] = req_type

    is_ajax = (
        request.headers.get("X-Requested-With") == "XMLHttpRequest"
        or "application/json" in request.headers.get("Accept", "")
    )

    if request.method == "POST":
        form = CourseInternshipRequestForm(request.POST)
        if form.is_valid():
            req_obj = form.save()
            if is_ajax:
                return JsonResponse(
                    {
                        "success": True,
                        "tracking_code": req_obj.tracking_code,
                        "email": req_obj.email,
                        "title": req_obj.title,
                        "request_type": req_obj.request_type,
                        "status": req_obj.status,
                    }
                )
            messages.success(
                request,
                "Your request has been submitted successfully. Our team will review your request and try to make it available on our website.",
            )
            return redirect(
                f"{reverse('core:request_opportunity')}?submitted=1&code={req_obj.tracking_code}"
            )
        else:
            if is_ajax:
                return JsonResponse(
                    {
                        "success": False,
                        "errors": form.errors,
                    },
                    status=400,
                )
            messages.error(
                request,
                "Please correct the errors in the form before submitting.",
            )
    else:
        form = CourseInternshipRequestForm(initial=initial_data)

    categories_list = [
        {"title": "Free Online Courses", "desc": "100% free curriculum with high-quality hands-on projects and tutorials.", "icon": "🎓"},
        {"title": "Technical Courses", "desc": "Python, Java, Cloud, DevOps, AI/ML, Full-Stack, and System Architecture.", "icon": "💻"},
        {"title": "Non-Technical Courses", "desc": "Product Management, Agile, UI/UX Design, and Technical Leadership.", "icon": "🧭"},
        {"title": "Internship Opportunities", "desc": "Entry-level & student internships at verified technology employers.", "icon": "💼"},
        {"title": "Internship Programs with Certificates", "desc": "Structured programs featuring verified certificates of completion.", "icon": "📜"},
        {"title": "Job-Oriented Training", "desc": "Practical interview preparation and production-grade project portfolios.", "icon": "🚀"},
        {"title": "Skill Development Programs", "desc": "Intensive skill-building pathways to bridge academic knowledge and industry needs.", "icon": "⚡"},
        {"title": "Industry-Based Training", "desc": "Real-world engineering challenges guided by seasoned industry practitioners.", "icon": "🏭"},
    ]

    request_payload = {
        "initial_type": req_type if req_type in ["Course", "Internship"] else "Course",
        "submitted": request.GET.get("submitted") == "1",
        "tracking_code": request.GET.get("code", "").strip(),
        "urls": {
            "home": reverse("core:home"),
            "jobs": reverse("jobs:job_list"),
            "courses": reverse("courses:course_list"),
            "internships": reverse("internships:internship_list"),
            "resources": reverse("resources:hub"),
            "about": reverse("core:about"),
            "contact": reverse("core:contact"),
            "request": reverse("core:request_opportunity"),
            "track": reverse("core:track_request"),
            "search": reverse("global_search"),
        },
    }

    return render(
        request,
        "pages/request_opportunity.html",
        {
            "form": form,
            "categories_list": categories_list,
            "submitted": request.GET.get("submitted") == "1",
            "tracking_code": request.GET.get("code", "").strip(),
            "request_payload": request_payload,
        },
    )


def track_request_view(request):
    """Look up an existing course/internship request by tracking code + email and submit a follow-up reply."""
    from django.http import JsonResponse
    from django.urls import reverse
    from core.models import CourseInternshipRequest

    code = (request.POST.get("code") or request.GET.get("code") or "").strip().upper()
    email = (request.POST.get("email") or request.GET.get("email") or "").strip().lower()
    reply_text = (request.POST.get("user_reply") or "").strip()

    is_ajax = (
        request.headers.get("X-Requested-With") == "XMLHttpRequest"
        or "application/json" in request.headers.get("Accept", "")
    )

    found_obj = None
    lookup_error = ""
    reply_saved = False

    if code and email:
        found_obj = (
            CourseInternshipRequest.objects.select_related(
                "published_course", "published_internship"
            )
            .filter(tracking_code__iexact=code, email__iexact=email)
            .first()
        )
        if not found_obj:
            lookup_error = "No request found matching that tracking code and email address."
        elif request.method == "POST" and reply_text:
            from django.utils import timezone

            found_obj.user_reply = reply_text
            thread = list(found_obj.comments or [])
            thread.append(
                {
                    "author": "user",
                    "text": reply_text,
                    "timestamp": timezone.now().strftime("%b %d, %Y %H:%M"),
                }
            )
            found_obj.comments = thread
            found_obj.save(update_fields=["user_reply", "comments", "updated_at"])
            reply_saved = True

    serialized_record = None
    if found_obj:
        published_url = None
        if found_obj.published_course:
            published_url = reverse(
                "courses:course_detail", args=[found_obj.published_course.slug]
            )
        elif found_obj.published_internship:
            published_url = reverse(
                "internships:internship_detail",
                args=[found_obj.published_internship.slug],
            )
        serialized_record = {
            "tracking_code": found_obj.tracking_code,
            "title": found_obj.title,
            "request_type": found_obj.request_type,
            "category": found_obj.program_type or found_obj.technology_domain,
            "status": found_obj.status,
            "status_display": found_obj.get_status_display(),
            "admin_notes": found_obj.admin_notes,
            "rejection_reason": found_obj.rejection_reason,
            "user_reply": found_obj.user_reply,
            "comments": list(found_obj.comments or []),
            "published_url": published_url,
            "created_at": found_obj.created_at.strftime("%b %d, %Y"),
        }

    if is_ajax:
        return JsonResponse(
            {
                "found": bool(serialized_record),
                "record": serialized_record,
                "error": lookup_error,
                "reply_saved": reply_saved,
            },
            status=200 if serialized_record or not (code and email) else 404,
        )

    track_payload = {
        "initial_code": code,
        "initial_email": email,
        "record": serialized_record,
        "error": lookup_error,
        "reply_saved": reply_saved,
        "urls": {
            "home": reverse("core:home"),
            "jobs": reverse("jobs:job_list"),
            "courses": reverse("courses:course_list"),
            "internships": reverse("internships:internship_list"),
            "resources": reverse("resources:hub"),
            "about": reverse("core:about"),
            "contact": reverse("core:contact"),
            "request": reverse("core:request_opportunity"),
            "track": reverse("core:track_request"),
            "search": reverse("global_search"),
        },
    }

    return render(
        request,
        "pages/track_request.html",
        {
            "track_payload": track_payload,
            "record": found_obj,
            "lookup_error": lookup_error,
        },
    )


def live_stats_api_view(request):
    """Return exact live database totals for public counters without increasing SSR query count."""
    from django.http import JsonResponse

    return JsonResponse(
        {
            "jobs": Job.objects.active().count(),
            "courses": Course.objects.active().count(),
            "internships": Internship.objects.active().count(),
            "resources": CareerArticle.objects.published().count(),
            "learners": NewsletterSubscriber.objects.count(),
        }
    )


def about_view(request):
    """Render the minimalist About Pathwise editorial page."""
    return render(request, "pages/about.html")


def contact_view(request):
    """Render the minimalist Get in touch editorial page and save real messages."""
    from django.http import JsonResponse
    from core.models import ContactMessage

    if request.method == "POST":
        name = (request.POST.get("name") or request.POST.get("full_name") or "").strip()
        email = (request.POST.get("email") or "").strip()
        subject = (request.POST.get("subject") or "").strip()
        message_text = (request.POST.get("message") or "").strip()
        is_ajax = (
            request.headers.get("X-Requested-With") == "XMLHttpRequest"
            or "application/json" in request.headers.get("Accept", "")
        )
        if name and email and message_text:
            ContactMessage.objects.create(
                name=name,
                email=email,
                subject=subject,
                message=message_text,
            )
            if is_ajax:
                return JsonResponse({"success": True})
            messages.success(request, "Message received. Our team will get back to you soon.")
            return redirect("core:contact")
        if is_ajax:
            return JsonResponse({"success": False, "error": "Please complete all required fields."}, status=400)
        messages.error(request, "Please provide your name, email, and message.")

    return render(request, "pages/contact.html")


