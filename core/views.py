from django.db.models import Q
from django.contrib import messages
from django.shortcuts import redirect, render
from django.views.decorators.http import require_POST

from articles.models import CareerArticle
from courses.models import Course
from core.forms import NewsletterSubscriptionForm
from core.models import NewsletterSubscriber
from core.utils import query_debugger
from internships.models import Internship
from jobs.models import Job, JobCategory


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

    context = {
        "featured_jobs": active_jobs.featured().order_by("-created_at")[:4],
        "latest_jobs": active_jobs.order_by("-created_at")[:6],
        "featured_internships": active_internships.featured().order_by(
            "-created_at"
        )[:3],
        "latest_internships": active_internships.order_by("-created_at")[:6],
        "featured_courses": Course.objects.featured()
        .select_related("category")
        .order_by("-created_at")[:4],
        "latest_resources": CareerArticle.objects.published()
        .select_related("category")
        .order_by("-published_at", "-created_at")[:4],
        "popular_locations": [
            "Bangalore",
            "Hyderabad",
            "Pune",
            "Mumbai",
            "Chennai",
            "Delhi NCR",
            "Remote",
        ],
        "popular_categories": [
            {
                "name": category.name,
                "slug": category.slug,
                "icon": category_icons.get(category.slug, "💼"),
            }
            for category in JobCategory.objects.order_by("name")[:8]
        ],
    }
    return render(request, "pages/home.html", context)


@require_POST
def newsletter_subscribe(request):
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
