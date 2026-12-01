from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from core.forms import CourseInternshipRequestForm
from core.models import CourseInternshipRequest
from courses.models import Course, CourseCategory
from internships.models import Internship, InternshipCategory
from companies.models import Company


class CourseInternshipRequestTests(TestCase):
    def setUp(self):
        self.User = get_user_model()
        self.admin_user = self.User.objects.create_superuser(
            username="admin_requester",
            email="admin@example.com",
            password="testpassword123!",
        )

    def test_model_creation_and_defaults(self):
        req = CourseInternshipRequest.objects.create(
            full_name="Jane Doe",
            email="jane@example.com",
            phone="1234567890",
            request_type=CourseInternshipRequest.RequestType.COURSE,
            title="Complete Rust Programming",
            technology_domain="Rust",
            learning_mode=CourseInternshipRequest.LearningMode.ONLINE,
        )
        self.assertEqual(req.status, CourseInternshipRequest.Status.PENDING)
        self.assertIn("Complete Rust Programming", str(req))
        self.assertIn("Jane Doe", str(req))

    def test_form_validation_and_honeypot(self):
        # Valid form
        form = CourseInternshipRequestForm(data={
            "full_name": "Alice Smith",
            "email": "alice@example.com",
            "phone": "555-1234",
            "request_type": "Course",
            "program_type": "Technical Course",
            "title": "FastAPI Masterclass",
            "technology_domain": "Python",
            "learning_mode": "Online",
            "additional_requirements": "Async workflows and Docker",
        })
        self.assertTrue(form.is_valid())
        req_obj = form.save()
        self.assertEqual(req_obj.title, "FastAPI Masterclass")

        # Honeypot filled (spam)
        spam_form = CourseInternshipRequestForm(data={
            "full_name": "Spam Bot",
            "email": "bot@example.com",
            "request_type": "Course",
            "title": "Buy Cheap Meds",
            "technology_domain": "Spam",
            "learning_mode": "Online",
            "website": "http://spamsite.com",
        })
        self.assertFalse(spam_form.is_valid())
        self.assertIn("Spam detected.", str(spam_form.errors))

    def test_request_opportunity_view_get(self):
        url = reverse("core:request_opportunity")
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Request a Free Course or Internship")
        self.assertContains(response, "Opportunity Request Form")
        self.assertContains(response, "Free Online Courses")
        self.assertContains(response, "Technical Courses")
        self.assertContains(response, "Internship Opportunities")

    def test_request_opportunity_view_post_success(self):
        url = reverse("core:request_opportunity")
        post_data = {
            "full_name": "Marcus Vance",
            "email": "marcus@example.com",
            "phone": "+1-555-0199",
            "request_type": "Internship",
            "program_type": "Internship Opportunity",
            "title": "DevOps & Cloud Infrastructure Internship",
            "technology_domain": "Kubernetes, AWS, Terraform",
            "learning_mode": "Online",
            "additional_requirements": "Hands-on multi-cluster setup",
        }
        response = self.client.post(url, post_data, follow=True)
        self.assertEqual(response.status_code, 200)
        self.assertContains(
            response,
            "Your request has been submitted successfully. Our team will review your request and try to make it available on our website.",
        )
        self.assertTrue(
            CourseInternshipRequest.objects.filter(email="marcus@example.com").exists()
        )
        created_req = CourseInternshipRequest.objects.get(email="marcus@example.com")
        self.assertEqual(created_req.title, "DevOps & Cloud Infrastructure Internship")
        self.assertTrue(created_req.tracking_code.startswith("REQ-"))

    def test_ajax_request_submission_and_track_request_lookup_and_reply(self):
        ajax_resp = self.client.post(
            reverse("core:request_opportunity"),
            {
                "full_name": "Elena Rostova",
                "email": "elena@example.com",
                "request_type": "Course",
                "program_type": "Technical Course",
                "title": "Advanced React & Next.js Bootcamp",
                "skill_level": "Intermediate",
                "learning_mode": "Remote",
                "preferred_duration": "6 weeks",
                "additional_requirements": "App Router and TypeScript",
            },
            HTTP_X_REQUESTED_WITH="XMLHttpRequest",
        )
        self.assertEqual(ajax_resp.status_code, 200)
        payload = ajax_resp.json()
        self.assertTrue(payload["success"])
        code = payload["tracking_code"]
        self.assertTrue(code.startswith("REQ-"))

        track_resp = self.client.get(
            reverse("core:track_request"),
            {"code": code, "email": "ELENA@example.com"},
        )
        self.assertEqual(track_resp.status_code, 200)
        self.assertContains(track_resp, "Advanced React &amp; Next.js Bootcamp")

        reply_resp = self.client.post(
            reverse("core:track_request"),
            {
                "code": code,
                "email": "elena@example.com",
                "user_reply": "Prefer evening sessions",
            },
            HTTP_X_REQUESTED_WITH="XMLHttpRequest",
        )
        self.assertEqual(reply_resp.status_code, 200)
        self.assertTrue(reply_resp.json()["reply_saved"])
        req_obj = CourseInternshipRequest.objects.get(tracking_code=code)
        self.assertEqual(req_obj.user_reply, "Prefer evening sessions")

    def test_admin_dashboard_shows_request_metrics(self):
        CourseInternshipRequest.objects.create(
            full_name="Sarah Chen",
            email="sarah@example.com",
            request_type=CourseInternshipRequest.RequestType.COURSE,
            title="Advanced Microservices Architecture",
            technology_domain="Go, Docker",
            status=CourseInternshipRequest.Status.PENDING,
        )
        self.client.force_login(self.admin_user)
        admin_index = reverse("admin:index")
        response = self.client.get(admin_index, HTTP_HOST="localhost")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Free Course &amp; Internship Requests")
        self.assertContains(response, "Advanced Microservices Architecture")
        self.assertContains(response, "Sarah Chen")

    def test_admin_changelist_filter_panel_removed(self):
        """Verify that the clunky admin filter panel is completely removed from change list views."""
        self.client.force_login(self.admin_user)
        changelist_urls = [
            reverse("admin:core_courseinternshiprequest_changelist"),
            reverse("admin:courses_course_changelist"),
            reverse("admin:jobs_job_changelist"),
        ]
        for url in changelist_urls:
            response = self.client.get(url, HTTP_HOST="localhost")
            self.assertEqual(response.status_code, 200)
            self.assertNotContains(response, 'id="changelist-filter"')
            self.assertNotContains(response, 'changelist-filter-header')
            self.assertContains(response, 'id="changelist"')
