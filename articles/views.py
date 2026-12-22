from django.core.paginator import Paginator
from django.db.models import F, Q
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404, render
from django.urls import reverse
from django.utils.html import strip_tags

from .models import CareerArticle, ResourceCategory


SECTION_TYPES = {
    "interview": CareerArticle.ResourceType.INTERVIEW_QUESTIONS,
    "resume": CareerArticle.ResourceType.RESUME_GUIDE,
    "guide": CareerArticle.ResourceType.CAREER_GUIDE,
    "roadmap": CareerArticle.ResourceType.SKILL_ROADMAP,
}

SECTION_TITLES = {
    "interview": "Technical & HR Interview Question Banks",
    "resume": "ATS Resume Building & Cover Letter Guides",
    "guide": "Career Transition & Job Search Playbooks",
    "roadmap": "Step-by-Step Technical Skill Roadmaps",
}


def resource_hub_view(request):
    """Organize the latest published resources into four career pillars."""
    articles = list(
        CareerArticle.objects.published()
        .select_related("category")
        .order_by("-published_at", "-created_at")
    )
    interview_questions = [
        a for a in articles if a.resource_type == CareerArticle.ResourceType.INTERVIEW_QUESTIONS
    ][:4]
    resume_guides = [
        a for a in articles if a.resource_type == CareerArticle.ResourceType.RESUME_GUIDE
    ][:4]
    career_guides = [
        a for a in articles if a.resource_type == CareerArticle.ResourceType.CAREER_GUIDE
    ][:4]
    roadmaps = [
        a for a in articles if a.resource_type == CareerArticle.ResourceType.SKILL_ROADMAP
    ][:4]
    featured_articles = [a for a in articles if a.is_featured][:3]

    serialized_resources = [
        {
            "id": str(a.pk),
            "title": a.title,
            "slug": a.slug,
            "resource_type": a.get_resource_type_display(),
            "category": a.category.name if a.category else "Career Resource",
            "summary": a.summary,
            "reading_time": f"{a.reading_time_minutes} min",
            "has_file": bool(a.attachment),
            "file_name": a.attachment.name.rsplit("/", 1)[-1] if a.attachment else "",
            "file_type": (
                a.attachment.name.rsplit(".", 1)[-1].upper()
                if a.attachment and "." in a.attachment.name
                else "GUIDE"
            ),
            "download_url": (
                reverse("resources:article_download", args=[a.slug])
                if a.attachment
                else ""
            ),
            "downloads": a.download_count,
            "url": reverse("resources:article_detail", args=[a.slug]),
        }
        for a in articles
    ]

    resources_payload = {
        "resources": serialized_resources,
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

    context = {
        "interview_questions": interview_questions,
        "resume_guides": resume_guides,
        "career_guides": career_guides,
        "roadmaps": roadmaps,
        "featured_articles": featured_articles,
        "resources_payload": resources_payload,
    }
    return render(request, "resources/hub.html", context)


def resource_download_view(request, slug):
    """Stream attached resource files safely while tracking download counts."""
    article = get_object_or_404(CareerArticle.objects.published(), slug=slug)
    if not article.attachment:
        raise Http404("No downloadable file attached to this resource.")
    try:
        file_handle = article.attachment.open("rb")
    except OSError:
        raise Http404("Resource file could not be opened.")
    CareerArticle.objects.filter(pk=article.pk).update(
        download_count=F("download_count") + 1
    )
    filename = article.attachment.name.rsplit("/", 1)[-1]
    return FileResponse(file_handle, as_attachment=True, filename=filename)


def resource_section_view(request, section):
    """List published articles in a resource pillar with search and pagination."""
    resource_type = SECTION_TYPES.get(section)
    if resource_type is None:
        section = "guide"
        resource_type = SECTION_TYPES[section]

    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()
    queryset = (
        CareerArticle.objects.published()
        .filter(resource_type=resource_type)
        .select_related("category")
    )
    if query:
        queryset = queryset.filter(
            Q(title__icontains=query)
            | Q(content__icontains=query)
            | Q(summary__icontains=query)
            | Q(seo_description__icontains=query)
        )
    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)

    paginator = Paginator(queryset, 8)
    articles_page = paginator.get_page(request.GET.get("page"))
    return render(
        request,
        "resources/section_list.html",
        {
            "section": section,
            "section_title": SECTION_TITLES[section],
            "articles": articles_page,
            "categories": ResourceCategory.objects.order_by("name"),
            "total_count": paginator.count,
            "search_query": query,
            "selected_category": category_slug,
        },
    )


def resource_detail_view(request, slug):
    """Render a published resource with reading metadata and TechArticle JSON-LD."""
    article = get_object_or_404(
        CareerArticle.objects.published().select_related("category"),
        slug=slug,
    )
    CareerArticle.objects.filter(pk=article.pk).update(
        view_count=F("view_count") + 1
    )
    article.refresh_from_db(fields=["view_count"])

    related_articles = (
        CareerArticle.objects.published()
        .filter(resource_type=article.resource_type)
        .exclude(pk=article.pk)
        .select_related("category")[:3]
    )
    section_slug = next(
        key for key, resource_type in SECTION_TYPES.items()
        if resource_type == article.resource_type
    )
    article_schema = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": article.title,
        "description": strip_tags(article.seo_description or article.summary),
        "datePublished": article.published_at.isoformat(),
        "dateModified": article.updated_at.isoformat(),
        "author": {
            "@type": "Organization",
            "name": "CareerPortal Editorial Team",
        },
        "publisher": {"@type": "Organization", "name": "CareerPortal"},
        "mainEntityOfPage": request.build_absolute_uri(),
    }
    if article.featured_image:
        article_schema["image"] = request.build_absolute_uri(
            article.featured_image.url
        )
    featured_image_url = (
        request.build_absolute_uri(article.featured_image.url)
        if article.featured_image
        else ""
    )
    related_list = list(related_articles)
    article_detail_payload = {
        "article": {
            "id": str(article.pk),
            "title": article.title,
            "slug": article.slug,
            "resource_type": article.get_resource_type_display(),
            "section_url": reverse("resources:section_list", kwargs={"section": section_slug}),
            "category": article.category.name if article.category else "Tech Career",
            "summary": article.summary,
            "content": strip_tags(article.content),
            "reading_time": f"{article.reading_time_minutes} min read",
            "updated_at": article.updated_at.strftime("%b %d, %Y"),
            "featured_image": featured_image_url,
            "absolute_url": request.build_absolute_uri(),
        },
        "related_articles": [
            {
                "id": str(rel.pk),
                "title": rel.title,
                "summary": rel.summary,
                "reading_time": f"{rel.reading_time_minutes} min read",
                "url": reverse("resources:article_detail", args=[rel.slug]),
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
        "resources/article_detail.html",
        {
            "article": article,
            "related_articles": related_list,
            "article_schema": article_schema,
            "section_slug": section_slug,
            "featured_image_url": featured_image_url,
            "article_detail_payload": article_detail_payload,
        },
    )
