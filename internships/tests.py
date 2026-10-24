import json
import re

from django.core.exceptions import ValidationError
from django.test import TestCase
from django.utils import timezone
from django.urls import reverse

from companies.models import Company
from internships.models import Internship, InternshipCategory


class InternshipModelTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Microsoft")
        self.category = InternshipCategory.objects.create(name="Web Development")
        self.internship_attributes = {
            "company": self.company,
            "category": self.category,
            "title": "React & Django Intern",
            "location": "Remote",
            "duration": "6 Months",
            "stipend": "₹25,000 / Month",
            "eligibility": "2025/2026 Batch Students",
            "skills": "React, Django",
            "description": "Build web applications.",
            "application_url": "https://careers.microsoft.com",
        }

    def test_category_and_internship_generate_slugs(self):
        internship = Internship.objects.create(**self.internship_attributes)

        self.assertEqual(self.category.slug, "web-development")
        self.assertEqual(
            internship.slug,
            "react-django-intern-internship-at-microsoft",
        )
        self.assertEqual(str(internship), "React & Django Intern at Microsoft")

    def test_active_featured_and_expired_querysets(self):
        today = timezone.localdate()
        active = Internship.objects.create(
            **self.internship_attributes,
            deadline=today,
            is_featured=True,
        )
        past_deadline = Internship.objects.create(
            **{**self.internship_attributes, "title": "Past Deadline Intern"},
            deadline=today - timezone.timedelta(days=1),
        )
        draft = Internship.objects.create(
            **{**self.internship_attributes, "title": "Draft Intern"},
            status=Internship.Status.DRAFT,
        )
        expired_status = Internship.objects.create(
            **{**self.internship_attributes, "title": "Expired Intern"},
            status=Internship.Status.EXPIRED,
        )

        self.assertIn(active, Internship.objects.active())
        self.assertNotIn(past_deadline, Internship.objects.active())
        self.assertNotIn(draft, Internship.objects.active())
        self.assertEqual(list(Internship.objects.featured()), [active])
        self.assertIn(past_deadline, Internship.objects.expired())
        self.assertIn(expired_status, Internship.objects.expired())
        self.assertNotIn(draft, Internship.objects.expired())

    def test_is_expired_uses_local_date_and_handles_missing_deadline(self):
        internship = Internship(**self.internship_attributes)
        self.assertFalse(internship.is_expired)

        internship.deadline = timezone.localdate()
        self.assertFalse(internship.is_expired)

        internship.deadline = timezone.localdate() - timezone.timedelta(days=1)
        self.assertTrue(internship.is_expired)

    def test_application_url_rejects_non_http_protocols(self):
        internship = Internship(
            **{
                **self.internship_attributes,
                "application_url": "javascript:alert(1)",
            }
        )

        with self.assertRaises(ValidationError):
            internship.full_clean()


class InternshipViewTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Atlassian")
        self.category = InternshipCategory.objects.create(name="Software Development")
        self.today = timezone.localdate()
        self.attributes = {
            "company": self.company,
            "category": self.category,
            "location": "Bangalore",
            "duration": "3 Months",
            "stipend": "₹20,000 per month",
            "eligibility": "Final year B.Tech and MCA students",
            "skills": "Python, Django",
            "description": 'Build services with Python. <script>alert("x")</script>',
            "application_url": "https://example.com/apply",
        }
        self.internship = Internship.objects.create(
            **self.attributes,
            title="Python Developer Intern",
            work_mode=Internship.WorkMode.REMOTE,
            deadline=self.today + timezone.timedelta(days=10),
            is_featured=True,
        )

    def create_internship(self, **overrides):
        values = {
            **self.attributes,
            "title": "Another Developer Internship",
            **overrides,
        }
        return Internship.objects.create(**values)

    def test_listing_filters_keywords_and_includes_no_deadline_active_items(self):
        matching = self.create_internship(
            title="Django QA Internship",
            deadline=None,
            eligibility="BCA graduates",
            is_featured=True,
        )
        self.create_internship(
            title="Expired Python Internship",
            deadline=self.today - timezone.timedelta(days=1),
        )
        self.create_internship(
            title="Draft Python Internship",
            status=Internship.Status.DRAFT,
        )

        response = self.client.get(
            reverse("internships:internship_list"),
            {
                "q": "BCA",
                "category": self.category.slug,
                "work_mode": "remote",
                "location": "bangalore",
                "duration": "3 months",
                "featured": "true",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_count"], 1)
        self.assertEqual(list(response.context["internships"]), [matching])
        self.assertContains(response, "Verified Technical Internships")

    def test_detail_page_counts_views_and_renders_intern_schema_safely(self):
        response = self.client.get(
            reverse(
                "internships:internship_detail",
                kwargs={"slug": self.internship.slug},
            )
        )

        self.assertEqual(response.status_code, 200)
        self.internship.refresh_from_db()
        self.assertEqual(self.internship.view_count, 1)
        schema_match = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            response.content.decode(),
            re.DOTALL,
        )
        self.assertIsNotNone(schema_match)
        schema = json.loads(schema_match.group(1))
        self.assertEqual(schema["employmentType"], "INTERN")
        self.assertEqual(schema["title"], self.internship.title)
        self.assertNotIn("<script>", schema["description"])
        self.assertContains(response, "Stipend:")
        self.assertContains(
            response,
            'data-track-click="internship_apply_click"',
            html=False,
        )
        self.assertContains(
            response,
            f'data-destination-url="{self.internship.application_url}"',
            html=False,
        )

    def test_expired_detail_remains_available_without_apply_link_or_schema(self):
        expired = self.create_internship(
            title="Expired Django Internship",
            deadline=self.today - timezone.timedelta(days=1),
        )

        response = self.client.get(
            reverse("internships:internship_detail", kwargs={"slug": expired.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "This internship has expired")
        self.assertContains(response, "Application Closed")
        self.assertNotContains(response, 'type="application/ld+json"')

    def test_draft_detail_is_not_public(self):
        draft = self.create_internship(
            title="Private Draft Internship",
            status=Internship.Status.DRAFT,
        )

        response = self.client.get(
            reverse("internships:internship_detail", kwargs={"slug": draft.slug})
        )

        self.assertEqual(response.status_code, 404)

    def test_application_redirect_counts_only_valid_active_clicks(self):
        response = self.client.get(
            reverse(
                "internships:internship_apply",
                kwargs={"slug": self.internship.slug},
            )
        )

        self.assertRedirects(response, self.internship.application_url, fetch_redirect_response=False)
        self.internship.refresh_from_db()
        self.assertEqual(self.internship.application_clicks, 1)

    def test_application_redirect_rejects_unsafe_stored_protocol(self):
        Internship.objects.filter(pk=self.internship.pk).update(
            application_url="javascript:alert(1)"
        )

        response = self.client.get(
            reverse(
                "internships:internship_apply",
                kwargs={"slug": self.internship.slug},
            )
        )

        self.assertRedirects(
            response,
            reverse(
                "internships:internship_detail",
                kwargs={"slug": self.internship.slug},
            ),
            fetch_redirect_response=False,
        )
        self.internship.refresh_from_db()
        self.assertEqual(self.internship.application_clicks, 0)

        expired = self.create_internship(
            title="Expired Apply Internship",
            deadline=self.today - timezone.timedelta(days=1),
        )
        response = self.client.get(
            reverse("internships:internship_apply", kwargs={"slug": expired.slug})
        )
        self.assertRedirects(
            response,
            reverse("internships:internship_detail", kwargs={"slug": expired.slug}),
            fetch_redirect_response=False,
        )
        expired.refresh_from_db()
        self.assertEqual(expired.application_clicks, 0)

    def test_detail_recommends_only_other_active_internships_in_category(self):
        similar = self.create_internship(title="Similar Active Internship")
        self.create_internship(
            title="Different Category Internship",
            category=InternshipCategory.objects.create(name="Cloud Engineering"),
        )
        self.create_internship(
            title="Expired Similar Internship",
            deadline=self.today - timezone.timedelta(days=1),
        )

        response = self.client.get(
            reverse(
                "internships:internship_detail",
                kwargs={"slug": self.internship.slug},
            )
        )

        self.assertEqual(list(response.context["similar_internships"]), [similar])
