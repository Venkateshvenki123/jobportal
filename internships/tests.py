from django.test import TestCase
from django.utils import timezone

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
