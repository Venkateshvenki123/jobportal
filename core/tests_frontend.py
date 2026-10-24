from django.contrib import messages
from django.contrib.messages.storage.fallback import FallbackStorage
from django.test import RequestFactory, TestCase
from django.urls import reverse
from django.utils import timezone

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from courses.models import Course, CourseCategory
from core.views import home_view
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory


class HomePageTests(TestCase):
    def test_homepage_renders_base_layout_and_seo_metadata(self):
        response = self.client.get(reverse("core:home"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "<title>CareerPortal | Verified Tech Jobs", html=False)
        self.assertContains(response, 'name="description"', html=False)
        self.assertContains(response, 'rel="canonical"', html=False)
        self.assertContains(response, 'property="og:title"', html=False)
        self.assertContains(response, 'id="mobile-menu-btn"', html=False)
        self.assertContains(response, 'href="/portal-admin/"', html=False)
        self.assertContains(response, "CareerPortal. All rights reserved.")
        self.assertContains(response, 'action="/jobs/"', html=False)

    def test_homepage_shows_published_vertical_feeds_and_excludes_inactive(self):
        company = Company.objects.create(name="Home Page Company")
        job_category = JobCategory.objects.create(name="Software Development")
        internship_category = InternshipCategory.objects.create(
            name="Frontend Development"
        )
        course_category = CourseCategory.objects.create(name="Cloud Computing")
        resource_category = ResourceCategory.objects.create(name="Career Guidance")

        Job.objects.create(
            company=company,
            category=job_category,
            title="Featured Backend Engineer",
            location="Remote",
            skills="Python, Django",
            description="Build backend services.",
            application_url="https://example.com/jobs/featured",
            salary="$100,000",
            is_featured=True,
        )
        Job.objects.create(
            company=company,
            category=job_category,
            title="Expired Backend Engineer",
            location="Remote",
            skills="Python",
            description="An expired role.",
            application_url="https://example.com/jobs/expired",
            deadline=timezone.localdate() - timezone.timedelta(days=1),
        )
        Internship.objects.create(
            company=company,
            category=internship_category,
            title="Featured Frontend Internship",
            location="Remote",
            duration="3 Months",
            stipend="$1,000/month",
            skills="HTML, CSS",
            description="Learn frontend development.",
            application_url="https://example.com/internships/featured",
            is_featured=True,
        )
        Course.objects.create(
            title="Featured Cloud Course",
            provider="Cloud Academy",
            category=course_category,
            duration="6 Hours",
            description="Introduction to cloud computing.",
            skills_covered="Cloud, Networking",
            course_url="https://example.com/courses/cloud",
            is_featured=True,
        )
        CareerArticle.objects.create(
            title="Career Growth Guide",
            category=resource_category,
            summary="A guide to growing your career.",
            content="Useful career advice.",
        )
        CareerArticle.objects.create(
            title="Unpublished Interview Guide",
            category=resource_category,
            summary="Not ready to publish.",
            content="Draft interview advice.",
            status=CareerArticle.Status.DRAFT,
        )

        response = self.client.get(reverse("core:home"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Featured Backend Engineer")
        self.assertContains(response, "Featured Frontend Internship")
        self.assertContains(response, "Featured Cloud Course")
        self.assertContains(response, "Career Growth Guide")
        self.assertNotContains(response, "Expired Backend Engineer")
        self.assertNotContains(response, "Unpublished Interview Guide")
        self.assertContains(response, "Featured Jobs")
        self.assertContains(response, "Featured Internships")
        self.assertContains(response, "Top Hubs:")
        self.assertContains(response, "Explore by Category")

    def test_homepage_feed_uses_six_queries(self):
        with self.assertNumQueries(6):
            response = self.client.get(reverse("core:home"))

        self.assertEqual(response.status_code, 200)

    def test_mobile_menu_has_accessible_initial_state_and_script(self):
        response = self.client.get(reverse("core:home"))

        self.assertContains(response, 'aria-expanded="false"', html=False)
        self.assertContains(response, 'aria-controls="mobile-menu"', html=False)
        self.assertContains(response, 'event.key === "Escape"', html=False)

    def test_portal_admin_link_redirects_to_existing_admin(self):
        response = self.client.get("/portal-admin/")

        self.assertRedirects(response, "/admin/", fetch_redirect_response=False)
        admin_response = self.client.get("/admin/")
        self.assertEqual(admin_response.status_code, 302)
        self.assertTrue(admin_response["Location"].startswith("/admin/login/"))


class MessagesComponentTests(TestCase):
    def test_message_alert_is_rendered_and_dismissible(self):
        request = RequestFactory().get("/")
        request.session = {}
        request._messages = FallbackStorage(request)
        messages.success(request, "Job published!")

        response = home_view(request)

        self.assertContains(response, "Job published!")
        self.assertContains(response, 'data-dismiss-toast', html=False)
        self.assertContains(response, 'role="alert"', html=False)
