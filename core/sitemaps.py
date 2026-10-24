from django.contrib.sitemaps import Sitemap
from django.urls import reverse

from articles.models import CareerArticle
from courses.models import Course
from internships.models import Internship
from jobs.models import Job


class StaticPagesSitemap(Sitemap):
    priority = 0.8
    changefreq = "weekly"

    def items(self):
        return (
            "core:home",
            "jobs:job_list",
            "internships:internship_list",
            "courses:course_list",
            "resources:hub",
        )

    def location(self, item):
        return reverse(item)


class PublishedContentSitemap(Sitemap):
    priority = 0.7
    changefreq = "weekly"

    def lastmod(self, item):
        return item.updated_at


class JobSitemap(PublishedContentSitemap):
    def items(self):
        return Job.objects.active()

    def location(self, item):
        return reverse("jobs:job_detail", kwargs={"slug": item.slug})


class InternshipSitemap(PublishedContentSitemap):
    def items(self):
        return Internship.objects.active()

    def location(self, item):
        return reverse("internships:internship_detail", kwargs={"slug": item.slug})


class CourseSitemap(PublishedContentSitemap):
    def items(self):
        return Course.objects.active()

    def location(self, item):
        return reverse("courses:course_detail", kwargs={"slug": item.slug})


class ResourceSitemap(PublishedContentSitemap):
    def items(self):
        return CareerArticle.objects.published()

    def location(self, item):
        return reverse("resources:article_detail", kwargs={"slug": item.slug})


sitemaps = {
    "static": StaticPagesSitemap,
    "jobs": JobSitemap,
    "internships": InternshipSitemap,
    "courses": CourseSitemap,
    "resources": ResourceSitemap,
}
