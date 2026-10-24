from django.shortcuts import render

from articles.models import CareerArticle
from courses.models import Course
from internships.models import Internship
from jobs.models import Job


def home_view(request):
    """Render the homepage with a small, eagerly joined feed from each vertical."""
    active_jobs = Job.objects.active().select_related("company", "category")
    active_internships = Internship.objects.active().select_related(
        "company",
        "category",
    )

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
                "name": "Software Development",
                "slug": "software-development",
                "icon": "💻",
            },
            {
                "name": "Software Testing / QA",
                "slug": "software-testing-qa",
                "icon": "🧪",
            },
            {"name": "Cloud & DevOps", "slug": "cloud-devops", "icon": "☁️"},
            {"name": "Data & Analytics", "slug": "data-analytics", "icon": "📊"},
            {"name": "Cybersecurity", "slug": "cybersecurity", "icon": "🛡️"},
            {"name": "Technical Support", "slug": "technical-support", "icon": "🎧"},
        ],
    }
    return render(request, "pages/home.html", context)
