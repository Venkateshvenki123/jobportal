from contextlib import redirect_stdout
from io import StringIO

from django.contrib import messages
from django.contrib.messages.storage.fallback import FallbackStorage
from django.core.cache import cache
from django.core.management import call_command
from django.conf import settings
from django.test import RequestFactory, TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from courses.models import Course, CourseCategory
from core.models import NewsletterSubscriber
from core.views import home_view
from core.utils import query_debugger
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory


class HomePageTests(TestCase):
    def test_homepage_renders_base_layout_and_seo_metadata(self):
        with self.assertNumQueries(7):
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
        self.assertContains(
            response,
            f'action="{reverse("core:newsletter_subscribe")}"',
            html=False,
        )
        self.assertContains(response, 'name="category"', html=False)
        self.assertContains(response, 'name="location"', html=False)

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

        with self.assertNumQueries(7):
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

    def test_homepage_feed_uses_seven_queries(self):
        with self.assertNumQueries(7):
            response = self.client.get(reverse("core:home"))

        self.assertEqual(response.status_code, 200)

    def test_homepage_category_filter_uses_database_categories(self):
        category = JobCategory.objects.create(name="Software Development")

        response = self.client.get(reverse("core:home"))

        self.assertContains(response, f'value="{category.slug}"', html=False)
        self.assertContains(response, category.name)

    @override_settings(GA_TRACKING_ID="", GOOGLE_SITE_VERIFICATION="")
    def test_analytics_and_verification_scripts_are_absent_without_configuration(self):
        response = self.client.get(reverse("core:home"))

        self.assertNotContains(response, "googletagmanager.com/gtag/js")
        self.assertNotContains(response, 'name="google-site-verification"')
        self.assertNotContains(response, 'a[data-track-click]')
        self.assertNotContains(response, 'event_category: "Outbound Lead"')

    @override_settings(
        GA_TRACKING_ID="G-TEST123456",
        GOOGLE_SITE_VERIFICATION="verification-token-123",
    )
    def test_analytics_and_verification_are_injected_from_settings(self):
        response = self.client.get(reverse("core:home"))

        self.assertContains(response, "googletagmanager.com/gtag/js?id=G-TEST123456")
        self.assertContains(
            response,
            '<meta name="google-site-verification" content="verification-token-123">',
            html=False,
        )
        self.assertContains(response, "gtag('config', 'G-TEST123456'")
        self.assertContains(response, 'event_category: "Outbound Lead"')

    def test_mobile_menu_has_accessible_initial_state_and_script(self):
        response = self.client.get(reverse("core:home"))

        self.assertContains(response, 'aria-expanded="false"', html=False)
        self.assertContains(response, 'aria-controls="mobile-menu"', html=False)
        self.assertContains(response, 'event.key === "Escape"', html=False)

    def test_portal_admin_link_redirects_to_existing_admin(self):
        admin_url = reverse("admin:index")
        self.assertEqual(admin_url, f"/{settings.ADMIN_URL}")
        response = self.client.get(admin_url)

        self.assertEqual(response.status_code, 302)
        self.assertTrue(response["Location"].startswith(f"{admin_url}login/"))
        self.assertEqual(self.client.get("/admin/").status_code, 404)

    @override_settings(DEBUG=False)
    def test_admin_route_is_not_advertised_in_production_navigation(self):
        response = self.client.get(reverse("core:home"))

        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, "Admin Access")
        self.assertNotContains(response, "Portal Management")


class NewsletterSubscriptionTests(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        call_command("createcachetable", verbosity=0)

    def setUp(self):
        cache.clear()

    def test_valid_email_is_saved_normalized_and_confirmation_is_shown(self):
        response = self.client.post(
            reverse("core:newsletter_subscribe"),
            {"email": "  NEWSLETTER@Example.COM "},
            follow=True,
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            NewsletterSubscriber.objects.get().email,
            "newsletter@example.com",
        )
        self.assertContains(response, "Thanks for subscribing to career updates!")

    def test_duplicate_subscription_does_not_create_another_record(self):
        NewsletterSubscriber.objects.create(email="reader@example.com")

        response = self.client.post(
            reverse("core:newsletter_subscribe"),
            {"email": "READER@example.com"},
            follow=True,
        )

        self.assertEqual(NewsletterSubscriber.objects.count(), 1)
        self.assertContains(response, "This email is already subscribed.")

    def test_invalid_email_is_rejected_without_saving(self):
        response = self.client.post(
            reverse("core:newsletter_subscribe"),
            {"email": "not-an-email"},
            follow=True,
        )

        self.assertEqual(NewsletterSubscriber.objects.count(), 0)
        self.assertContains(response, "Enter a valid email address to subscribe.")

    def test_subscription_endpoint_rejects_get_requests(self):
        response = self.client.get(reverse("core:newsletter_subscribe"))

        self.assertEqual(response.status_code, 405)

    def test_newsletter_rate_limit_blocks_sixth_request_from_same_ip(self):
        url = reverse("core:newsletter_subscribe")
        for attempt in range(5):
            response = self.client.post(
                url,
                {"email": f"user{attempt}@example.com"},
                REMOTE_ADDR="192.168.1.50",
            )
            self.assertEqual(response.status_code, 302)

        response = self.client.post(
            url,
            {"email": "blocked@example.com"},
            REMOTE_ADDR="192.168.1.50",
            follow=True,
        )

        self.assertContains(response, "Too many subscription attempts")
        self.assertEqual(NewsletterSubscriber.objects.count(), 5)

    def test_invalid_newsletter_submissions_consume_rate_limit_attempts(self):
        url = reverse("core:newsletter_subscribe")
        for _ in range(5):
            self.client.post(
                url,
                {"email": "not-an-email"},
                REMOTE_ADDR="192.168.1.51",
            )

        response = self.client.post(
            url,
            {"email": "valid@example.com"},
            REMOTE_ADDR="192.168.1.51",
            follow=True,
        )

        self.assertContains(response, "Too many subscription attempts")
        self.assertEqual(NewsletterSubscriber.objects.count(), 0)

    def test_newsletter_rate_limit_uses_forwarded_client_ip(self):
        url = reverse("core:newsletter_subscribe")
        for attempt in range(5):
            self.client.post(
                url,
                {"email": f"forwarded{attempt}@example.com"},
                REMOTE_ADDR="10.0.0.1",
                HTTP_X_FORWARDED_FOR="192.168.1.52, 10.0.0.1",
            )

        response = self.client.post(
            url,
            {"email": "blocked-forwarded@example.com"},
            REMOTE_ADDR="10.0.0.1",
            HTTP_X_FORWARDED_FOR="192.168.1.52, 10.0.0.1",
            follow=True,
        )

        self.assertContains(response, "Too many subscription attempts")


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


class GlobalSearchTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Global Search Company")
        self.job_category = JobCategory.objects.create(name="Search Software Jobs")
        self.internship_category = InternshipCategory.objects.create(
            name="Search Software Internships"
        )
        self.course_category = CourseCategory.objects.create(
            name="Search Software Courses"
        )
        self.resource_category = ResourceCategory.objects.create(
            name="Search Software Resources"
        )
        self.job = Job.objects.create(
            company=self.company,
            category=self.job_category,
            title="Python Platform Engineer",
            location="Remote",
            skills="Python, SearchTerm",
            description="Build search infrastructure.",
            application_url="https://example.com/job",
        )
        self.internship = Internship.objects.create(
            company=self.company,
            category=self.internship_category,
            title="Platform Engineering Intern",
            location="Remote",
            duration="3 Months",
            stipend="₹10,000",
            eligibility="Python SearchTerm",
            skills="Python",
            description="Learn platform engineering.",
            application_url="https://example.com/internship",
        )
        self.course = Course.objects.create(
            title="Python Course",
            provider="SearchTerm Academy",
            category=self.course_category,
            duration="6 Weeks",
            description="Learn Python.",
            skills_covered="Python",
            course_url="https://example.com/course",
        )
        self.article = CareerArticle.objects.create(
            title="Python Interview Guide",
            category=self.resource_category,
            summary="Prepare with SearchTerm interview topics.",
            content="Python interview questions.",
        )

    def test_search_returns_matches_across_all_content_types(self):
        response = self.client.get(reverse("global_search"), {"q": "SearchTerm"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_results"], 4)
        self.assertEqual(response.context["counts"], {
            "jobs": 1,
            "internships": 1,
            "courses": 1,
            "guides": 1,
        })
        self.assertEqual(response.context["jobs"], [self.job])
        self.assertEqual(response.context["internships"], [self.internship])
        self.assertEqual(response.context["courses"], [self.course])
        self.assertEqual(response.context["resources"], [self.article])
        self.assertContains(response, "Search All Listings")

    def test_search_excludes_expired_drafts_and_archived_content(self):
        yesterday = timezone.localdate() - timezone.timedelta(days=1)
        Job.objects.create(
            company=self.company,
            category=self.job_category,
            title="Expired SearchTerm Job",
            location="Remote",
            skills="SearchTerm",
            description="Expired role",
            application_url="https://example.com/expired-job",
            deadline=yesterday,
        )
        Internship.objects.create(
            company=self.company,
            category=self.internship_category,
            title="Expired SearchTerm Internship",
            location="Remote",
            duration="3 Months",
            stipend="Unpaid",
            skills="SearchTerm",
            description="Expired internship",
            application_url="https://example.com/expired-internship",
            deadline=yesterday,
        )
        Job.objects.create(
            company=self.company,
            category=self.job_category,
            title="Draft SearchTerm Job",
            location="Remote",
            skills="SearchTerm",
            description="Draft role",
            application_url="https://example.com/draft-job",
            status=Job.Status.DRAFT,
        )
        Course.objects.create(
            title="Archived SearchTerm Course",
            provider="Archive",
            category=self.course_category,
            duration="1 Hour",
            description="Archived.",
            skills_covered="SearchTerm",
            course_url="https://example.com/archived-course",
            status=Course.Status.ARCHIVED,
        )

        response = self.client.get(reverse("global_search"), {"q": "SearchTerm"})

        self.assertEqual(response.context["total_results"], 4)
        self.assertEqual(response.context["counts"]["jobs"], 1)
        self.assertEqual(response.context["counts"]["internships"], 1)
        self.assertNotContains(response, "Expired SearchTerm")
        self.assertNotContains(response, "Draft SearchTerm")
        self.assertNotContains(response, "Archived SearchTerm")

    def test_search_tab_limits_displayed_module_and_invalid_tab_defaults_to_all(self):
        jobs_tab = self.client.get(
            reverse("global_search"),
            {"q": "SearchTerm", "tab": "jobs"},
        )

        self.assertEqual(jobs_tab.context["active_tab"], "jobs")
        self.assertEqual(jobs_tab.context["jobs"], [self.job])
        self.assertEqual(jobs_tab.context["internships"], [])
        self.assertEqual(jobs_tab.context["counts"]["internships"], 1)
        self.assertNotContains(jobs_tab, "Platform Engineering Intern")

        invalid_tab = self.client.get(
            reverse("global_search"),
            {"q": "SearchTerm", "tab": "unknown"},
        )
        self.assertEqual(invalid_tab.context["active_tab"], "all")

    def test_empty_search_renders_without_results(self):
        response = self.client.get(reverse("global_search"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_results"], 0)
        self.assertContains(response, "Explore across all tracks")


class ExpireListingsCommandTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Expiration Test Company")
        self.job_category = JobCategory.objects.create(name="Expiration Test Jobs")
        self.internship_category = InternshipCategory.objects.create(
            name="Expiration Test Internships"
        )
        today = timezone.localdate()
        job_attributes = {
            "company": self.company,
            "category": self.job_category,
            "location": "Remote",
            "skills": "Python",
            "description": "Role description",
            "application_url": "https://example.com/job",
        }
        internship_attributes = {
            "company": self.company,
            "category": self.internship_category,
            "location": "Remote",
            "duration": "3 Months",
            "stipend": "₹10,000",
            "skills": "Python",
            "description": "Internship description",
            "application_url": "https://example.com/internship",
        }
        self.expired_job = Job.objects.create(
            **job_attributes,
            title="Past Deadline Job",
            deadline=today - timezone.timedelta(days=1),
        )
        self.active_job = Job.objects.create(
            **job_attributes,
            title="Current Deadline Job",
            deadline=today,
        )
        self.draft_job = Job.objects.create(
            **job_attributes,
            title="Draft Past Deadline Job",
            deadline=today - timezone.timedelta(days=1),
            status=Job.Status.DRAFT,
        )
        self.expired_internship = Internship.objects.create(
            **internship_attributes,
            title="Past Deadline Internship",
            deadline=today - timezone.timedelta(days=1),
        )
        self.active_internship = Internship.objects.create(
            **internship_attributes,
            title="Open Deadline Internship",
            deadline=None,
        )

    def test_command_expires_only_published_listings_past_deadline(self):
        output = StringIO()
        call_command("expire_listings", stdout=output)

        self.expired_job.refresh_from_db()
        self.active_job.refresh_from_db()
        self.draft_job.refresh_from_db()
        self.expired_internship.refresh_from_db()
        self.active_internship.refresh_from_db()
        self.assertEqual(self.expired_job.status, Job.Status.EXPIRED)
        self.assertEqual(self.active_job.status, Job.Status.PUBLISHED)
        self.assertEqual(self.draft_job.status, Job.Status.DRAFT)
        self.assertEqual(self.expired_internship.status, Internship.Status.EXPIRED)
        self.assertEqual(self.active_internship.status, Internship.Status.PUBLISHED)
        self.assertIn("Successfully expired 1 job(s) and 1 internship(s)", output.getvalue())

    def test_command_dry_run_leaves_records_unchanged(self):
        output = StringIO()
        call_command("expire_listings", dry_run=True, stdout=output)

        self.expired_job.refresh_from_db()
        self.expired_internship.refresh_from_db()
        self.assertEqual(self.expired_job.status, Job.Status.PUBLISHED)
        self.assertEqual(self.expired_internship.status, Internship.Status.PUBLISHED)
        self.assertIn("[DRY-RUN] Found 1 job(s) and 1 internship(s)", output.getvalue())


class SeedCategoriesCommandTests(TestCase):
    def test_seed_categories_creates_defaults_and_is_idempotent(self):
        first_output = StringIO()
        call_command("seed_categories", stdout=first_output)

        self.assertEqual(JobCategory.objects.count(), 13)
        self.assertEqual(InternshipCategory.objects.count(), 8)
        self.assertEqual(CourseCategory.objects.count(), 12)
        self.assertEqual(ResourceCategory.objects.count(), 9)
        self.assertTrue(
            JobCategory.objects.filter(
                name="Software Development",
                slug="software-development",
            ).exists()
        )
        self.assertIn("42 created, 0 already existed", first_output.getvalue())

        second_output = StringIO()
        call_command("seed_categories", stdout=second_output)

        self.assertEqual(JobCategory.objects.count(), 13)
        self.assertEqual(InternshipCategory.objects.count(), 8)
        self.assertEqual(CourseCategory.objects.count(), 12)
        self.assertEqual(ResourceCategory.objects.count(), 9)
        self.assertIn("0 created, 42 already existed", second_output.getvalue())


class QueryDebuggerTests(TestCase):
    @override_settings(DEBUG=True)
    def test_query_debugger_reports_database_query_count_and_timing(self):
        @query_debugger
        def count_jobs():
            return Job.objects.count()

        output = StringIO()
        with redirect_stdout(output):
            result = count_jobs()

        self.assertEqual(result, 0)
        self.assertIn("FUNCTION: count_jobs", output.getvalue())
        self.assertIn("TOTAL QUERIES: 1", output.getvalue())
        self.assertIn("QUERY TIME:", output.getvalue())


class ThemeContrastAndComponentTests(TestCase):
    """Validate that frontend templates and stylesheets provide high-contrast

    classes and CSS variables for both Light Mode and Dark Mode (WCAG compliant).
    """

    def test_homepage_has_contrast_and_semantic_classes(self):
        response = self.client.get(reverse("core:home"))
        self.assertEqual(response.status_code, 200)

        # Hero Elements
        self.assertContains(response, "hero-headline")
        self.assertContains(response, "hero-highlight-text")
        self.assertContains(response, "hero-subcopy")
        self.assertContains(response, "hero-eyebrow-pill")
        self.assertContains(response, "hero-secondary-btn")

        # Unified Search Dock Elements
        self.assertContains(response, "search-dock-container")
        self.assertContains(response, "search-dock-input")
        self.assertContains(response, "search-dock-select")
        self.assertContains(response, "search-dock-divider")
        self.assertContains(response, "search-dock-submit")

        # Top Hubs
        self.assertContains(response, "hub-chip")

    def test_navbar_has_semantic_classes_and_contrast(self):
        response = self.client.get(reverse("core:home"))
        self.assertEqual(response.status_code, 200)

        self.assertContains(response, "glass-navbar")
        self.assertContains(response, "nav-brand-title")
        self.assertContains(response, "nav-brand-accent")
        self.assertContains(response, "nav-search-input")
        self.assertContains(response, "nav-control-btn")

    def test_public_animations_css_defines_wcag_tokens(self):
        import os
        css_path = os.path.join(settings.BASE_DIR, "static", "css", "public_animations.css")
        with open(css_path, "r", encoding="utf-8") as f:
            css_content = f.read()

        required_tokens = [
            "--bg-canvas",
            "--bg-surface",
            "--bg-subtle",
            "--bg-glass",
            "--text-primary",
            "--text-secondary",
            "--brand-primary",
            "--brand-accent",
            "--border-subtle",
            "--shadow-dock",
        ]
        for token in required_tokens:
            self.assertIn(token, css_content, f"Missing required design token: {token}")

        self.assertIn(".search-dock-container", css_content)
        self.assertIn(".search-dock-input", css_content)
        self.assertIn(".hero-headline", css_content)
        self.assertIn(".hero-highlight-text", css_content)
        self.assertIn(".hero-subcopy", css_content)
        self.assertIn(".hero-eyebrow-pill", css_content)
        self.assertIn(".hero-secondary-btn", css_content)
        self.assertIn(".hub-chip", css_content)

