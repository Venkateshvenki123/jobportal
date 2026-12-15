import json
from io import StringIO

from django.conf import settings
from django.core import mail
from django.core.management import call_command
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse

from core.models import (
    AdminAuthorizedEmail,
    CourseInternshipRequest,
    NewsletterSubscriber,
)
from courses.models import Course, CourseCategory

User = get_user_model()


class LivePublicStatsAndAdminPortalTests(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        call_command("createcachetable", verbosity=0)

    def setUp(self):
        self.admin_prefix = f"/{settings.ADMIN_URL}"
        self.superuser = User.objects.create_superuser(
            username="portal_ops",
            email="ops@careerhub.io",
            password="StrongAdminPassword!123",
        )

    def test_live_stats_api_returns_real_zero_counts_when_empty(self):
        resp = self.client.get(reverse("core:live_stats_api"))
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["jobs"], 0)
        self.assertEqual(data["courses"], 0)
        self.assertEqual(data["internships"], 0)
        self.assertEqual(data["resources"], 0)
        self.assertEqual(data["learners"], 0)

    def test_live_stats_api_reflects_published_records(self):
        cat = CourseCategory.objects.create(name="AI Engineering")
        Course.objects.create(
            title="Live AI Foundations",
            provider="career/hub",
            category=cat,
            duration="4 Weeks",
            description="Learn applied AI.",
            skills_covered="Python, LLMs",
            course_url="https://example.com/ai",
            status=Course.Status.PUBLISHED,
        )
        NewsletterSubscriber.objects.create(email="learner@example.com")

        data = self.client.get(reverse("core:live_stats_api")).json()
        self.assertEqual(data["courses"], 1)
        self.assertEqual(data["learners"], 1)

    @override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
    def test_authorized_admin_one_time_email_code_login(self):
        AdminAuthorizedEmail.objects.create(email="lead@careerhub.io")

        # Unauthorized email rejected
        bad_resp = self.client.post(
            f"{self.admin_prefix}api/auth/request-otp/",
            data=json.dumps({"email": "stranger@example.com"}),
            content_type="application/json",
        )
        self.assertEqual(bad_resp.status_code, 403)

        # Authorized email receives 6-digit OTP and authenticates
        otp_resp = self.client.post(
            f"{self.admin_prefix}api/auth/request-otp/",
            data=json.dumps({"email": "lead@careerhub.io"}),
            content_type="application/json",
        )
        self.assertEqual(otp_resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)

        # Extract 6-digit code from email body
        import re

        match = re.search(r"\b(\d{6})\b", mail.outbox[0].body)
        self.assertIsNotNone(match)
        code = match.group(1)

        verify_resp = self.client.post(
            f"{self.admin_prefix}api/auth/verify-otp/",
            data=json.dumps({"email": "lead@careerhub.io", "code": code}),
            content_type="application/json",
        )
        self.assertEqual(verify_resp.status_code, 200)
        self.assertTrue(verify_resp.json()["success"])

        # Authenticated session can now access Admin Overview API
        ov_resp = self.client.get(f"{self.admin_prefix}api/overview/")
        self.assertEqual(ov_resp.status_code, 200)
        self.assertIn("kpis", ov_resp.json())

    def test_admin_crud_and_request_clarification_workflow_syncs_to_tracker(self):
        # Unauthenticated blocked
        self.assertNotEqual(
            self.client.get(f"{self.admin_prefix}api/courses/").status_code, 200
        )

        self.client.force_login(self.superuser)

        # Create Course with Curriculum Modules via Admin API
        create_course = self.client.post(
            f"{self.admin_prefix}api/courses/",
            data=json.dumps(
                {
                    "title": "API Built Course",
                    "category": "Systems",
                    "modules": [{"title": "Intro", "duration": "1 Week", "lessons": ["Overview"]}],
                    "status": "Published",
                }
            ),
            content_type="application/json",
        )
        self.assertEqual(create_course.status_code, 201)
        self.assertEqual(create_course.json()["item"]["modules_count"], 1)

        # Request workflow: Pending -> Clarification Needed -> User Reply -> Approved
        req_obj = CourseInternshipRequest.objects.create(
            full_name="Samira Khan",
            email="samira@example.com",
            request_type=CourseInternshipRequest.RequestType.COURSE,
            title="Kubernetes Operators",
        )
        clarify_resp = self.client.post(
            f"{self.admin_prefix}api/requests/{req_obj.id}/action/",
            data=json.dumps(
                {"action": "clarify", "comment": "Do you prefer Go or Python SDK focus?"}
            ),
            content_type="application/json",
        )
        self.assertEqual(clarify_resp.status_code, 200)
        self.assertEqual(clarify_resp.json()["item"]["status"], "Clarification Needed")

        # Verify public tracker sees Admin clarification question
        tracker_resp = self.client.get(
            f"{reverse('core:track_request')}?code={req_obj.tracking_code}&email=samira@example.com",
            HTTP_ACCEPT="application/json",
            HTTP_X_REQUESTED_WITH="XMLHttpRequest",
        )
        self.assertEqual(tracker_resp.status_code, 200)
        rec = tracker_resp.json()["record"]
        self.assertEqual(rec["status"], "Clarification Needed")
        self.assertTrue(len(rec["comments"]) >= 1)

        # Deny requires reason
        bad_deny = self.client.post(
            f"{self.admin_prefix}api/requests/{req_obj.id}/action/",
            data=json.dumps({"action": "deny", "reason": ""}),
            content_type="application/json",
        )
        self.assertEqual(bad_deny.status_code, 400)
