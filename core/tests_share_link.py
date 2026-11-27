from django.contrib.auth import get_user_model
from django.test import RequestFactory, TestCase
from django.urls import reverse

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from core.admin_share import PublicShareAdminMixin
from courses.admin import CourseAdmin
from courses.models import Course, CourseCategory
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory

User = get_user_model()


class PublicShareLinkTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.superuser = User.objects.create_superuser(
            username="admin_tester",
            email="admin@careerportal.io",
            password="SecureAdminPassword2026!",
        )

        cls.company = Company.objects.create(
            name="Google",
            website="https://careers.google.com",
            location="Mountain View, CA",
        )
        cls.job_category = JobCategory.objects.create(name="Software Engineering")
        cls.internship_category = InternshipCategory.objects.create(
            name="Engineering Internships"
        )
        cls.course_category = CourseCategory.objects.create(name="Cloud Computing")
        cls.resource_category = ResourceCategory.objects.create(name="Interview Preparation")

        cls.job = Job.objects.create(
            company=cls.company,
            category=cls.job_category,
            title="Senior Site Reliability Engineer",
            work_mode=Job.WorkMode.REMOTE,
            salary="$160,000 - $190,000",
            location="Remote, US",
            application_url="https://careers.google.com/jobs/123",
            description="Leading resilient infrastructure systems.",
            skills="Kubernetes, Go, Python, Terraform",
            status=Job.Status.PUBLISHED,
        )

        cls.draft_job = Job.objects.create(
            company=cls.company,
            category=cls.job_category,
            title="Draft Engineering Lead",
            work_mode=Job.WorkMode.ON_SITE,
            location="New York, NY",
            application_url="https://careers.google.com/jobs/draft",
            description="Draft role description.",
            skills="Python, Management",
            status=Job.Status.DRAFT,
        )

        cls.course = Course.objects.create(
            category=cls.course_category,
            title="Docker & Kubernetes Mastery",
            provider="Cloud Academy",
            pricing_type=Course.PricingType.FREE,
            price_text="Free",
            level=Course.DifficultyLevel.INTERMEDIATE,
            duration="8 Weeks",
            certificate_available=True,
            course_url="https://cloudacademy.com/course/docker-k8s",
            description="Hands-on container orchestration mastery.",
            skills_covered="Docker, Kubernetes, CI/CD",
            status=Course.Status.PUBLISHED,
        )

        cls.internship = Internship.objects.create(
            company=cls.company,
            category=cls.internship_category,
            title="Cloud Platforms Intern",
            work_mode=Internship.WorkMode.HYBRID,
            location="Sunnyvale, CA",
            duration="3 Months",
            stipend="$45 / hr",
            application_url="https://careers.google.com/interns/456",
            description="Work on cutting edge container engines.",
            skills="Python, Linux, Docker",
            status=Internship.Status.PUBLISHED,
        )

        cls.article = CareerArticle.objects.create(
            category=cls.resource_category,
            title="System Design Interview Blueprint 2026",
            resource_type=CareerArticle.ResourceType.CAREER_GUIDE,
            summary="A comprehensive roadmap for mastering distributed systems interviews.",
            content="Detailed content about caching, sharding, load balancing, and CAP theorem.",
            status=CareerArticle.Status.PUBLISHED,
        )

    def setUp(self):
        self.factory = RequestFactory()
        self.client.force_login(self.superuser)

    # 1. Models: get_absolute_url & get_share_post_text
    def test_course_get_absolute_url_and_share_post(self):
        url = self.course.get_absolute_url()
        expected = reverse("courses:course_detail", kwargs={"slug": self.course.slug})
        self.assertEqual(url, expected)

        post_text = self.course.get_share_post_text("https://careerportal.io" + url)
        self.assertIn(self.course.title, post_text)
        self.assertIn("Cloud Academy", post_text)
        self.assertIn("100% Free", post_text)
        self.assertIn("https://careerportal.io" + url, post_text)

    def test_job_get_absolute_url_and_share_post(self):
        url = self.job.get_absolute_url()
        expected = reverse("jobs:job_detail", kwargs={"slug": self.job.slug})
        self.assertEqual(url, expected)

        post_text = self.job.get_share_post_text("https://careerportal.io" + url)
        self.assertIn(self.job.title, post_text)
        self.assertIn("Google", post_text)
        self.assertIn("Remote", post_text)
        self.assertIn("https://careerportal.io" + url, post_text)

    def test_internship_get_absolute_url_and_share_post(self):
        url = self.internship.get_absolute_url()
        expected = reverse("internships:internship_detail", kwargs={"slug": self.internship.slug})
        self.assertEqual(url, expected)

        post_text = self.internship.get_share_post_text("https://careerportal.io" + url)
        self.assertIn(self.internship.title, post_text)
        self.assertIn("Google", post_text)
        self.assertIn("$45 / hr", post_text)
        self.assertIn("https://careerportal.io" + url, post_text)

    def test_article_get_absolute_url_and_share_post(self):
        url = self.article.get_absolute_url()
        expected = reverse("resources:article_detail", kwargs={"slug": self.article.slug})
        self.assertEqual(url, expected)

        post_text = self.article.get_share_post_text("https://careerportal.io" + url)
        self.assertIn(self.article.title, post_text)
        self.assertIn("Interview Preparation", post_text)
        self.assertIn("https://careerportal.io" + url, post_text)

    # 2. PublicShareAdminMixin Unit Tests
    def test_share_preview_cell_for_published_item(self):
        mixin = PublicShareAdminMixin()
        cell_html = mixin.share_preview(self.job)

        self.assertIn("saas-share-cell", cell_html)
        self.assertIn("share-open-btn", cell_html)
        self.assertIn("admin-share-copy-btn", cell_html)
        self.assertIn("share-live-dot live", cell_html)
        self.assertIn(self.job.get_absolute_url(), cell_html)

    def test_share_preview_cell_for_draft_item(self):
        mixin = PublicShareAdminMixin()
        cell_html = mixin.share_preview(self.draft_job)

        self.assertIn("saas-share-cell", cell_html)
        self.assertIn("share-live-dot draft", cell_html)
        self.assertIn("Draft or Inactive", cell_html)

    def test_get_public_share_data_structure(self):
        request = self.factory.get("/portal-admin/jobs/job/")
        mixin = PublicShareAdminMixin()
        data = mixin.get_public_share_data(request, self.job)

        self.assertIsNotNone(data)
        self.assertTrue(data["is_live"])
        self.assertEqual(data["status_text"], "Live Public Link")
        self.assertTrue(data["url"].startswith("http"))
        self.assertIn(self.job.slug, data["url"])
        self.assertIn(self.job.title, data["share_post"])

    # 3. Django Admin View Integration Tests
    def test_admin_changelist_pages_render_share_preview(self):
        # Courses changelist
        courses_resp = self.client.get(reverse("admin:courses_course_changelist"))
        self.assertEqual(courses_resp.status_code, 200)
        self.assertContains(courses_resp, "saas-share-cell")

        # Jobs changelist
        jobs_resp = self.client.get(reverse("admin:jobs_job_changelist"))
        self.assertEqual(jobs_resp.status_code, 200)
        self.assertContains(jobs_resp, "saas-share-cell")

        # Internships changelist
        internships_resp = self.client.get(reverse("admin:internships_internship_changelist"))
        self.assertEqual(internships_resp.status_code, 200)
        self.assertContains(internships_resp, "saas-share-cell")

        # Articles changelist
        articles_resp = self.client.get(reverse("admin:articles_careerarticle_changelist"))
        self.assertEqual(articles_resp.status_code, 200)
        self.assertContains(articles_resp, "saas-share-cell")

    def test_admin_changeform_renders_public_share_box(self):
        # Edit Course form
        edit_url = reverse("admin:courses_course_change", args=[self.course.pk])
        resp = self.client.get(edit_url)
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "saas-public-share-box")
        self.assertContains(resp, "Public Share Link Ready")
        self.assertContains(resp, "btn-copy-share-url")
        self.assertContains(resp, "btn-copy-share-post")
        self.assertContains(resp, "Live Public Link")

        # Edit Job form
        job_edit_url = reverse("admin:jobs_job_change", args=[self.job.pk])
        job_resp = self.client.get(job_edit_url)
        self.assertEqual(job_resp.status_code, 200)
        self.assertContains(job_resp, "saas-public-share-box")
        self.assertContains(job_resp, "Public Share Link Ready")

    def test_post_save_injects_feedback_banner(self):
        edit_url = reverse("admin:courses_course_change", args=[self.course.pk])
        post_data = {
            "title": "Docker & Kubernetes Mastery Updated",
            "slug": self.course.slug,
            "provider": self.course.provider,
            "category": self.course.category.pk,
            "course_url": self.course.course_url,
            "level": self.course.level,
            "duration": self.course.duration,
            "skills_covered": self.course.skills_covered,
            "description": self.course.description,
            "pricing_type": self.course.pricing_type,
            "price_text": self.course.price_text,
            "status": self.course.status,
            "_continue": "Save and continue editing",
        }
        resp = self.client.post(edit_url, post_data, follow=True)
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Public share link ready:")
        self.assertContains(resp, "toast-copy-btn")

    # 4. Public Detail Pages Open Graph Meta Tag Validation
    def test_course_detail_open_graph_meta_tags(self):
        resp = self.client.get(self.course.get_absolute_url())
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'property="og:title"')
        self.assertContains(resp, 'property="og:image"')
        self.assertContains(resp, 'property="og:url"')
        self.assertContains(resp, "Cloud Academy")

    def test_job_detail_open_graph_meta_tags(self):
        resp = self.client.get(self.job.get_absolute_url())
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'property="og:title"')
        self.assertContains(resp, 'property="og:image"')
        self.assertContains(resp, 'property="og:url"')
        self.assertContains(resp, self.job.title)

    def test_internship_detail_open_graph_meta_tags(self):
        resp = self.client.get(self.internship.get_absolute_url())
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'property="og:title"')
        self.assertContains(resp, 'property="og:image"')
        self.assertContains(resp, 'property="og:url"')
        self.assertContains(resp, self.internship.title)

    def test_article_detail_open_graph_meta_tags(self):
        resp = self.client.get(self.article.get_absolute_url())
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'property="og:title"')
        self.assertContains(resp, 'property="og:image"')
        self.assertContains(resp, 'property="og:url"')
        self.assertContains(resp, self.article.title)
