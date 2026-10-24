from io import StringIO

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from companies.models import Company
from jobs.models import Job, JobCategory


class JobExpirationTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Oracle", location="Redwood")
        self.category = JobCategory.objects.create(name="Database Engineering")
        today = timezone.localdate()
        job_attributes = {
            "company": self.company,
            "category": self.category,
            "location": "Remote",
            "skills": "SQL",
            "description": "Database engineering role.",
            "application_url": "https://oracle.com/jobs",
        }
        self.active_job = Job.objects.create(
            **job_attributes,
            title="Active Database Admin",
            deadline=today + timezone.timedelta(days=7),
            is_featured=True,
        )
        self.past_deadline_job = Job.objects.create(
            **job_attributes,
            title="Expired SQL Developer",
            deadline=today - timezone.timedelta(days=1),
        )
        self.today_deadline_job = Job.objects.create(
            **job_attributes,
            title="Today SQL Developer",
            deadline=today,
        )
        self.no_deadline_job = Job.objects.create(
            **job_attributes,
            title="Open Deadline SQL Developer",
            deadline=None,
        )
        self.draft_job = Job.objects.create(
            **job_attributes,
            title="Draft SQL Developer",
            deadline=today - timezone.timedelta(days=1),
            status=Job.Status.DRAFT,
        )

    def test_active_and_featured_querysets_filter_by_deadline(self):
        active_jobs = Job.objects.active()

        self.assertIn(self.active_job, active_jobs)
        self.assertIn(self.today_deadline_job, active_jobs)
        self.assertIn(self.no_deadline_job, active_jobs)
        self.assertNotIn(self.past_deadline_job, active_jobs)
        self.assertNotIn(self.draft_job, active_jobs)
        self.assertEqual(list(Job.objects.featured()), [self.active_job])

    def test_expired_queryset_includes_past_published_and_expired_status(self):
        already_expired_job = Job.objects.create(
            company=self.company,
            category=self.category,
            title="Previously Expired",
            location="Remote",
            skills="SQL",
            description="Database engineering role.",
            application_url="https://oracle.com/jobs",
            status=Job.Status.EXPIRED,
        )

        expired_jobs = Job.objects.expired()
        self.assertIn(self.past_deadline_job, expired_jobs)
        self.assertIn(already_expired_job, expired_jobs)
        self.assertNotIn(self.today_deadline_job, expired_jobs)

    def test_expire_jobs_command_updates_only_past_published_jobs(self):
        call_command("expire_jobs", stdout=StringIO())

        self.active_job.refresh_from_db()
        self.past_deadline_job.refresh_from_db()
        self.today_deadline_job.refresh_from_db()
        self.draft_job.refresh_from_db()

        self.assertEqual(self.active_job.status, Job.Status.PUBLISHED)
        self.assertEqual(self.past_deadline_job.status, Job.Status.EXPIRED)
        self.assertEqual(self.today_deadline_job.status, Job.Status.PUBLISHED)
        self.assertEqual(self.draft_job.status, Job.Status.DRAFT)

    def test_dry_run_reports_jobs_without_updating_database(self):
        output = StringIO()
        call_command("expire_jobs", dry_run=True, stdout=output)

        self.past_deadline_job.refresh_from_db()
        self.assertEqual(self.past_deadline_job.status, Job.Status.PUBLISHED)
        self.assertIn("[DRY-RUN] Found 1 job(s)", output.getvalue())
        self.assertIn(self.past_deadline_job.title, output.getvalue())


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
