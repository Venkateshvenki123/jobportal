from xml.etree import ElementTree

from django.conf import settings
from django.test import TestCase
from django.test import override_settings
from django.urls import reverse

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from courses.models import Course, CourseCategory
from core.utils import unique_slugify
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory


class SlugifyUtilityTests(TestCase):
    def test_basic_slug_generation(self):
        company = Company(name="Acme Corporation")

        self.assertEqual(
            unique_slugify(company, company.name),
            "acme-corporation",
        )

    def test_special_characters_are_removed(self):
        company = Company(name="C++ & Python / Django Labs! @2026")

        self.assertEqual(
            unique_slugify(company, company.name),
            "c-python-django-labs-2026",
        )

    def test_collision_resolution(self):
        first_company = Company.objects.create(name="Stripe")
        second_company = Company.objects.create(name="Stripe!")

        self.assertEqual(first_company.slug, "stripe")
        self.assertEqual(second_company.slug, "stripe-1")
        self.assertEqual(
            unique_slugify(Company(name="Stripe!!"), "Stripe!!"),
            "stripe-2",
        )


class SEOEndpointTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Sitemap Company")
        self.job_category = JobCategory.objects.create(name="Sitemap Jobs")
        self.internship_category = InternshipCategory.objects.create(
            name="Sitemap Internships"
        )
        self.course_category = CourseCategory.objects.create(name="Sitemap Courses")
        self.resource_category = ResourceCategory.objects.create(
            name="Sitemap Resources"
        )

    def test_robots_txt_has_plain_text_directives_and_sitemap_url(self):
        response = self.client.get(reverse("robots_txt"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "text/plain")
        body = response.content.decode()
        self.assertIn("Disallow: /admin/", body)
        self.assertIn(f"Disallow: /{settings.ADMIN_URL}", body)
        self.assertIn(
            f"Sitemap: http://testserver{reverse('sitemap')}",
            body,
        )

    @override_settings(ADMIN_URL="private-admin-console/")
    def test_robots_txt_tracks_configured_private_admin_path(self):
        response = self.client.get(reverse("robots_txt"))

        self.assertContains(response, "Disallow: /private-admin-console/")

    def test_homepage_resource_footer_links_resolve_to_existing_sections(self):
        response = self.client.get(reverse("core:home"))

        self.assertContains(
            response,
            reverse("resources:section_list", kwargs={"section": "interview"}),
        )
        self.assertContains(
            response,
            reverse("resources:section_list", kwargs={"section": "resume"}),
        )
        self.assertContains(
            response,
            reverse("resources:section_list", kwargs={"section": "roadmap"}),
        )

    def test_sitemap_is_valid_xml_and_includes_only_public_content(self):
        job = Job.objects.create(
            company=self.company,
            category=self.job_category,
            title="Published Sitemap Job",
            location="Remote",
            skills="Django",
            description="Published job.",
            application_url="https://example.com/jobs/public",
        )
        Job.objects.create(
            company=self.company,
            category=self.job_category,
            title="Draft Sitemap Job",
            location="Remote",
            skills="Django",
            description="Draft job.",
            application_url="https://example.com/jobs/draft",
            status=Job.Status.DRAFT,
        )
        internship = Internship.objects.create(
            company=self.company,
            category=self.internship_category,
            title="Published Sitemap Internship",
            location="Remote",
            duration="3 months",
            stipend="Unpaid",
            skills="Django",
            description="Published internship.",
            application_url="https://example.com/internships/public",
        )
        course = Course.objects.create(
            title="Published Sitemap Course",
            provider="Sitemap Academy",
            category=self.course_category,
            duration="3 hours",
            description="Published course.",
            skills_covered="Django",
            course_url="https://example.com/courses/public",
        )
        article = CareerArticle.objects.create(
            title="Published Sitemap Resource",
            category=self.resource_category,
            summary="A published resource.",
            content="Resource content.",
        )

        response = self.client.get(reverse("sitemap"))

        self.assertEqual(response.status_code, 200)
        self.assertIn("xml", response["Content-Type"])
        root = ElementTree.fromstring(response.content)
        namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locations = {
            entry.findtext("sm:loc", namespaces=namespace)
            for entry in root.findall("sm:url", namespace)
        }
        self.assertIn(f"http://testserver{reverse('core:home')}", locations)
        self.assertIn(
            f"http://testserver{reverse('jobs:job_detail', args=[job.slug])}",
            locations,
        )
        self.assertIn(
            "http://testserver"
            + reverse("internships:internship_detail", args=[internship.slug]),
            locations,
        )
        self.assertIn(
            "http://testserver"
            + reverse("courses:course_detail", args=[course.slug]),
            locations,
        )
        self.assertIn(
            "http://testserver"
            + reverse("resources:article_detail", args=[article.slug]),
            locations,
        )
        self.assertNotIn("Draft Sitemap Job", response.content.decode())

    def test_about_and_contact_pages_render_cleanly(self):
        about_resp = self.client.get(reverse("core:about"))
        self.assertEqual(about_resp.status_code, 200)
        self.assertContains(about_resp, "About career/hub")

        contact_resp = self.client.get(reverse("core:contact"))
        self.assertEqual(contact_resp.status_code, 200)
        self.assertContains(contact_resp, "Get in touch")


from django.contrib.auth import get_user_model
from django.core.management import call_command
from io import StringIO
import os


class SuperuserCreationTests(TestCase):
    def setUp(self):
        self.User = get_user_model()

    def test_setup_view_accessible_when_no_superuser(self):
        self.assertFalse(self.User.objects.filter(is_superuser=True).exists())
        response = self.client.get(reverse("core:create_initial_superuser"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Create Superuser")

    def test_setup_view_creates_superuser_and_logs_in(self):
        response = self.client.post(
            reverse("core:create_initial_superuser"),
            {
                "username": "newadmin",
                "email": "newadmin@example.com",
                "password": "ComplexPassword123!",
                "password_confirm": "ComplexPassword123!",
            },
        )
        self.assertEqual(response.status_code, 302)
        user = self.User.objects.get(username="newadmin")
        self.assertTrue(user.is_superuser)
        self.assertTrue(user.is_staff)

    def test_setup_view_locked_when_superuser_already_exists(self):
        self.User.objects.create_superuser("existingadmin", "a@a.com", "Password123!")
        response = self.client.get(reverse("core:create_initial_superuser"))
        self.assertEqual(response.status_code, 302)

    def test_createsuperuser_auto_command(self):
        out = StringIO()
        os.environ["DJANGO_SUPERUSER_USERNAME"] = "autoadmin"
        os.environ["DJANGO_SUPERUSER_PASSWORD"] = "AutoPass123!"
        try:
            call_command("createsuperuser_auto", stdout=out)
            self.assertTrue(
                self.User.objects.filter(
                    username="autoadmin", is_superuser=True
                ).exists()
            )
        finally:
            os.environ.pop("DJANGO_SUPERUSER_USERNAME", None)
            os.environ.pop("DJANGO_SUPERUSER_PASSWORD", None)
