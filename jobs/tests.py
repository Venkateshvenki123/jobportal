import json
import re
from io import StringIO

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.template import Context, Template
from django.test import TestCase
from django.test import RequestFactory
from django.urls import reverse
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

    def test_application_url_rejects_non_http_protocols(self):
        job = Job(**{**self.job_attributes, "application_url": "javascript:alert(1)"})

        with self.assertRaises(ValidationError):
            job.full_clean()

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


class JobListViewTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Acme Technologies")
        self.category = JobCategory.objects.create(name="Software Development")
        self.job_attributes = {
            "company": self.company,
            "category": self.category,
            "location": "Bangalore",
            "skills": "Python, Django",
            "description": "Build Python services.",
            "application_url": "https://example.com/apply",
        }

    def create_job(self, title, **overrides):
        attributes = {
            **self.job_attributes,
            "title": title,
            **overrides,
        }
        return Job.objects.create(**attributes)

    def test_jobs_directory_filters_search_facets_and_inactive_jobs(self):
        matching_job = self.create_job(
            "Backend Engineer",
            work_mode=Job.WorkMode.REMOTE,
            job_type=Job.JobType.FULL_TIME,
            experience_level=Job.ExperienceLevel.ENTRY,
            is_featured=True,
        )
        self.create_job(
            "Other City Engineer",
            location="Pune",
            work_mode=Job.WorkMode.REMOTE,
            experience_level=Job.ExperienceLevel.ENTRY,
        )
        self.create_job(
            "On-site Engineer",
            work_mode=Job.WorkMode.ON_SITE,
            experience_level=Job.ExperienceLevel.SENIOR,
        )
        expired_job = self.create_job(
            "Expired Backend Engineer",
            deadline=timezone.localdate() - timezone.timedelta(days=1),
        )
        draft_job = self.create_job(
            "Draft Backend Engineer",
            status=Job.Status.DRAFT,
        )

        response = self.client.get(
            reverse("jobs:job_list"),
            {
                "q": "Python",
                "category": self.category.slug,
                "work_mode": Job.WorkMode.REMOTE,
                "job_type": Job.JobType.FULL_TIME,
                "experience": "fresher",
                "location": "Bangalore",
                "featured": "true",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(list(response.context["jobs"].object_list), [matching_job])
        self.assertEqual(response.context["total_count"], 1)
        self.assertNotContains(response, expired_job.title)
        self.assertNotContains(response, draft_job.title)
        self.assertContains(response, 'selected', html=False)

    def test_keyword_search_checks_title_company_description_and_skills(self):
        matches = [
            self.create_job("Python Platform Engineer"),
            self.create_job("Infrastructure Engineer", skills="Python"),
            self.create_job("Site Reliability Engineer", description="Python systems"),
        ]
        company_match = Company.objects.create(name="Python Systems")
        self.create_job("Cloud Engineer", company=company_match, skills="AWS")

        response = self.client.get(reverse("jobs:job_list"), {"q": "Python"})

        self.assertEqual(response.context["total_count"], 4)
        self.assertEqual(
            set(response.context["jobs"].object_list),
            set(matches + [Job.objects.get(company=company_match)]),
        )

    def test_pagination_preserves_filters_and_invalid_page_is_safe(self):
        for index in range(12):
            self.create_job(f"Python Engineer {index}", work_mode=Job.WorkMode.REMOTE)

        response = self.client.get(
            reverse("jobs:job_list"),
            {"q": "Python", "work_mode": Job.WorkMode.REMOTE, "page": "2"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["jobs"].number, 2)
        self.assertEqual(len(response.context["jobs"].object_list), 2)
        self.assertContains(response, "q=Python&amp;work_mode=Remote&amp;page=1")

        invalid_page = self.client.get(
            reverse("jobs:job_list"),
            {"q": "Python", "page": "not-a-page"},
        )
        self.assertEqual(invalid_page.status_code, 200)
        self.assertEqual(invalid_page.context["jobs"].number, 1)

    def test_empty_result_set_renders_without_pagination_error(self):
        response = self.client.get(
            reverse("jobs:job_list"),
            {"q": "no matching job"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_count"], 0)
        self.assertContains(response, "No matching jobs found")

    def test_jobs_directory_query_count_does_not_grow_with_company_count(self):
        for index in range(12):
            company = Company.objects.create(name=f"Directory Company {index}")
            self.create_job(
                f"Directory Engineer {index}",
                company=company,
            )

        with self.assertNumQueries(3):
            response = self.client.get(reverse("jobs:job_list"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.context["jobs"]), 10)

    def test_legacy_case_insensitive_filter_values_are_accepted(self):
        remote_fresher = self.create_job(
            "Remote Fresher Engineer",
            work_mode=Job.WorkMode.REMOTE,
            experience_level=Job.ExperienceLevel.FRESHER,
            job_type=Job.JobType.FULL_TIME,
        )

        response = self.client.get(
            reverse("jobs:job_list"),
            {
                "work_mode": "remote",
                "job_type": "full-time",
                "exp": "FRESHER",
            },
        )

        self.assertEqual(list(response.context["jobs"].object_list), [remote_fresher])

    def test_url_replace_tag_keeps_other_query_values(self):
        request = RequestFactory().get(
            "/jobs/?q=Python&work_mode=Remote&page=3"
        )
        template = Template("{% load portal_tags %}{% url_replace page=4 %}")

        query_string = template.render(Context({"request": request}))

        self.assertEqual(query_string, "q=Python&amp;work_mode=Remote&amp;page=4")


class JobDetailViewTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(
            name="Detail Page Company",
            website="https://company.example",
            is_verified=True,
        )
        self.category = JobCategory.objects.create(name="Detail Page Category")
        self.job = Job.objects.create(
            company=self.company,
            category=self.category,
            title="Senior Platform Engineer",
            location="Bangalore, India",
            work_mode=Job.WorkMode.REMOTE,
            job_type=Job.JobType.FULL_TIME,
            experience_level=Job.ExperienceLevel.SENIOR,
            salary="₹20,00,000 per year",
            skills="Python, Django, PostgreSQL",
            description="Build <strong>reliable</strong> platform services.",
            responsibilities="Own service reliability.",
            requirements="Strong Python experience.",
            qualification="B.Tech",
            application_url="https://company.example/apply",
            deadline=timezone.localdate() + timezone.timedelta(days=14),
        )

    def test_detail_page_increments_views_and_renders_safe_jobposting_schema(self):
        response = self.client.get(
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Senior Platform Engineer")
        self.assertContains(response, "Python")
        self.assertContains(response, "Apply on Company Website")
        self.job.refresh_from_db()
        self.assertEqual(self.job.view_count, 1)

        schema_script = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            response.content.decode(),
            re.DOTALL,
        )
        self.assertIsNotNone(schema_script)
        schema = json.loads(schema_script.group(1))
        self.assertEqual(schema["@type"], "JobPosting")
        self.assertEqual(schema["title"], self.job.title)
        self.assertEqual(schema["hiringOrganization"]["name"], self.company.name)
        self.assertEqual(schema["employmentType"], "FULL_TIME")
        self.assertEqual(schema["jobLocationType"], "TELECOMMUTE")
        self.assertIn("validThrough", schema)
        self.assertNotIn("baseSalary", schema)
        self.assertContains(response, 'data-track-click="job_apply_click"', html=False)
        self.assertContains(
            response,
            f'data-target-name="{self.job.title} ({self.company.name})"',
            html=False,
        )
        self.assertContains(
            response,
            f'data-destination-url="{self.job.application_url}"',
            html=False,
        )

    def test_job_queryset_company_helper_joins_company(self):
        with self.assertNumQueries(1):
            result = Job.objects.with_company().get(pk=self.job.pk)
            company_name = result.company.name

        self.assertEqual(company_name, self.company.name)

    def test_performance_indexes_cover_common_job_filters(self):
        index_names = {index.name for index in Job._meta.indexes}

        self.assertIn("job_st_deadline_created_idx", index_names)
        self.assertIn("job_st_feat_created_idx", index_names)
        self.assertIn("job_cat_st_created_idx", index_names)
        self.assertIn("job_status_mode_deadline_idx", index_names)

    def test_expired_job_keeps_detail_page_and_disables_applications(self):
        self.job.deadline = timezone.localdate() - timezone.timedelta(days=1)
        self.job.save()

        response = self.client.get(
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "This position has expired")
        self.assertContains(response, "Application Closed")
        self.assertNotContains(response, "Apply on Company Website")
        self.assertIsNone(response.context["job_schema"])

    def test_draft_jobs_are_not_publicly_accessible(self):
        self.job.status = Job.Status.DRAFT
        self.job.save()

        response = self.client.get(
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug})
        )

        self.assertEqual(response.status_code, 404)

    def test_apply_redirect_counts_valid_click_and_rejects_expired_job(self):
        apply_url = reverse("jobs:job_apply", kwargs={"slug": self.job.slug})
        response = self.client.get(apply_url)

        self.assertRedirects(
            response,
            "https://company.example/apply",
            fetch_redirect_response=False,
        )
        self.job.refresh_from_db()
        self.assertEqual(self.job.application_clicks, 1)

        self.job.deadline = timezone.localdate() - timezone.timedelta(days=1)
        self.job.save()
        response = self.client.get(apply_url)

        self.assertRedirects(
            response,
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug}),
            fetch_redirect_response=False,
        )
        self.job.refresh_from_db()
        self.assertEqual(self.job.application_clicks, 1)

    def test_apply_redirect_rejects_non_published_job(self):
        self.job.status = Job.Status.DRAFT
        self.job.save()
        response = self.client.get(
            reverse("jobs:job_apply", kwargs={"slug": self.job.slug})
        )

        self.assertRedirects(
            response,
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug}),
            fetch_redirect_response=False,
        )
        self.job.refresh_from_db()
        self.assertEqual(self.job.application_clicks, 0)

    def test_apply_redirect_rejects_unsafe_stored_protocol(self):
        Job.objects.filter(pk=self.job.pk).update(
            application_url="javascript:alert(1)"
        )

        response = self.client.get(
            reverse("jobs:job_apply", kwargs={"slug": self.job.slug})
        )

        self.assertRedirects(
            response,
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug}),
            fetch_redirect_response=False,
        )
        self.job.refresh_from_db()
        self.assertEqual(self.job.application_clicks, 0)

    def test_detail_page_lists_only_similar_active_jobs(self):
        similar = Job.objects.create(
            company=self.company,
            category=self.category,
            title="Platform Reliability Engineer",
            location="Remote",
            skills="Python",
            description="Keep systems reliable.",
            application_url="https://company.example/similar",
        )
        Job.objects.create(
            company=self.company,
            category=self.category,
            title="Expired Platform Engineer",
            location="Remote",
            skills="Python",
            description="Expired role.",
            application_url="https://company.example/expired",
            deadline=timezone.localdate() - timezone.timedelta(days=1),
        )

        response = self.client.get(
            reverse("jobs:job_detail", kwargs={"slug": self.job.slug})
        )

        self.assertEqual(list(response.context["similar_jobs"]), [similar])
