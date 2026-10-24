from django.test import TestCase
from django.utils import timezone

from companies.models import Company
from jobs.models import Job, JobCategory


class JobModelTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Microsoft")
        self.category = JobCategory.objects.create(name="Software Development")
        self.job_attributes = {
            "company": self.company,
            "category": self.category,
            "title": "Software Engineer - Cloud Services",
            "location": "Hyderabad, India",
            "skills": "Python, Azure, Docker",
            "description": "Design next-generation cloud infrastructure.",
            "application_url": "https://careers.microsoft.com",
        }

    def test_save_generates_seo_slug_and_string_representation(self):
        job = Job.objects.create(**self.job_attributes)

        self.assertEqual(
            job.slug,
            "software-engineer-cloud-services-at-microsoft",
        )
        self.assertEqual(
            str(job),
            "Software Engineer - Cloud Services at Microsoft",
        )

    def test_duplicate_slug_is_made_unique(self):
        first_job = Job.objects.create(**self.job_attributes)
        second_job = Job.objects.create(
            **{**self.job_attributes, "title": "Software Engineer Cloud Services"}
        )

        self.assertEqual(first_job.slug, "software-engineer-cloud-services-at-microsoft")
        self.assertEqual(
            second_job.slug,
            "software-engineer-cloud-services-at-microsoft-1",
        )

    def test_slug_and_collision_suffix_respect_maximum_length(self):
        long_title = "A" * 255
        long_company = Company.objects.create(name="B" * 255)
        attributes = {
            **self.job_attributes,
            "company": long_company,
            "title": long_title,
        }
        first_job = Job.objects.create(
            **attributes
        )
        second_job = Job.objects.create(**attributes)

        self.assertEqual(len(first_job.slug), Job._meta.get_field("slug").max_length)
        self.assertEqual(
            len(second_job.slug),
            Job._meta.get_field("slug").max_length,
        )
        self.assertTrue(second_job.slug.endswith("-1"))

    def test_expiration_is_based_on_deadline(self):
        job = Job(**self.job_attributes)
        self.assertFalse(job.is_expired)

        job.deadline = timezone.now().date()
        self.assertFalse(job.is_expired)

        job.deadline = timezone.now().date() - timezone.timedelta(days=1)
        self.assertTrue(job.is_expired)
