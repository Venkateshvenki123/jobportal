from django.core.exceptions import ValidationError
from django.db.models.deletion import ProtectedError
from django.test import TestCase

from companies.models import Company
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory


class CompanyModelTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(
            name="Netflix",
            website="https://jobs.netflix.com",
            location="Los Gatos, CA",
        )

    def test_string_representation(self):
        self.assertEqual(str(self.company), "Netflix")

    def test_auto_slug_generation_on_save(self):
        self.assertEqual(self.company.slug, "netflix")

    def test_verified_default_is_false(self):
        self.assertFalse(self.company.is_verified)

    def test_company_website_rejects_non_http_protocols(self):
        self.company.website = "javascript:alert(1)"

        with self.assertRaises(ValidationError):
            self.company.full_clean()

    def test_company_with_jobs_and_internships_cannot_be_deleted(self):
        job_category = JobCategory.objects.create(name="Company Protection Jobs")
        internship_category = InternshipCategory.objects.create(
            name="Company Protection Internships"
        )
        Job.objects.create(
            company=self.company,
            category=job_category,
            title="Protected Company Job",
            location="Remote",
            skills="Python",
            description="A job linked to the company.",
            application_url="https://example.com/jobs/protected",
        )
        Internship.objects.create(
            company=self.company,
            category=internship_category,
            title="Protected Company Internship",
            location="Remote",
            duration="3 months",
            stipend="Unpaid",
            skills="Python",
            description="An internship linked to the company.",
            application_url="https://example.com/internships/protected",
        )

        with self.assertRaises(ProtectedError):
            self.company.delete()
