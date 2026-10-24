import json
import re

from django.core.exceptions import ValidationError
from django.test import TestCase
from django.urls import reverse

from courses.models import Course, CourseCategory


class CourseModelTests(TestCase):
    def setUp(self):
        self.category = CourseCategory.objects.create(name="Cloud & DevOps")
        self.course_attributes = {
            "title": "AWS Certified Cloud Practitioner Essentials",
            "provider": "AWS Skill Builder",
            "category": self.category,
            "duration": "6 Hours",
            "description": "Learn cloud fundamentals.",
            "skills_covered": "AWS, Cloud Computing, IAM, EC2, S3",
            "course_url": "https://explore.skillbuilder.aws",
        }

    def test_category_and_course_generate_slugs(self):
        course = Course.objects.create(**self.course_attributes)

        self.assertEqual(self.category.slug, "cloud-devops")
        self.assertEqual(
            course.slug,
            "aws-certified-cloud-practitioner-essentials-by-aws-skill-builder",
        )
        self.assertEqual(
            str(course),
            "AWS Certified Cloud Practitioner Essentials (AWS Skill Builder)",
        )

    def test_free_price_text_is_consistent_and_paid_price_is_preserved(self):
        free_course = Course.objects.create(
            **self.course_attributes,
            price_text="",
        )
        paid_course = Course.objects.create(
            **{**self.course_attributes, "title": "Paid Cloud Course"},
            pricing_type=Course.PricingType.PAID,
            price_text="$49/month",
        )

        self.assertEqual(free_course.price_text, "Free")
        self.assertEqual(paid_course.price_text, "$49/month")

    def test_course_url_rejects_non_http_protocols(self):
        course = Course(
            **{**self.course_attributes, "course_url": "javascript:alert(1)"}
        )

        with self.assertRaises(ValidationError):
            course.full_clean()

    def test_queryset_filters_only_published_courses(self):
        published_free = Course.objects.create(**self.course_attributes)
        featured_paid = Course.objects.create(
            **{**self.course_attributes, "title": "Advanced Cloud"},
            pricing_type=Course.PricingType.PAID,
            price_text="$99",
            is_featured=True,
        )
        draft_free = Course.objects.create(
            **{**self.course_attributes, "title": "Draft Course"},
            status=Course.Status.DRAFT,
        )

        self.assertEqual(list(Course.objects.active()), [featured_paid, published_free])
        self.assertEqual(list(Course.objects.free()), [published_free])
        self.assertEqual(list(Course.objects.paid()), [featured_paid])
        self.assertEqual(list(Course.objects.featured()), [featured_paid])
        self.assertNotIn(draft_free, Course.objects.active())


class CourseViewTests(TestCase):
    def setUp(self):
        self.category = CourseCategory.objects.create(name="Python Development")
        self.attributes = {
            "provider": "Open Learning",
            "category": self.category,
            "duration": "8 Weeks",
            "description": 'Learn Python safely. <script>alert("x")</script>',
            "skills_covered": "Python, Django, REST APIs",
            "course_url": "https://example.com/python-course",
        }
        self.course = Course.objects.create(
            **self.attributes,
            title="Python for Beginners",
            pricing_type=Course.PricingType.FREE,
            level=Course.DifficultyLevel.BEGINNER,
            certificate_available=True,
            is_featured=True,
        )

    def create_course(self, **overrides):
        attributes = {
            **self.attributes,
            "title": "Another Python Course",
            **overrides,
        }
        return Course.objects.create(**attributes)

    def test_listing_filters_search_price_level_category_and_certificate(self):
        matching = self.create_course(
            title="Django Certification Course",
            pricing_type=Course.PricingType.FREE,
            level=Course.DifficultyLevel.BEGINNER,
            certificate_available=True,
            is_featured=True,
        )
        self.create_course(
            title="Paid Django Course",
            pricing_type=Course.PricingType.PAID,
            price_text="₹499",
            level=Course.DifficultyLevel.BEGINNER,
            certificate_available=True,
            is_featured=True,
        )
        self.create_course(
            title="Draft Django Course",
            status=Course.Status.DRAFT,
        )

        response = self.client.get(
            reverse("courses:course_list"),
            {
                "q": "certification",
                "price_type": "free",
                "level": "beginner",
                "category": self.category.slug,
                "certificate": "true",
                "featured": "true",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_count"], 1)
        self.assertEqual(list(response.context["courses"]), [matching])
        self.assertContains(response, "Verified Tech Courses")

    def test_listing_paginates_nine_courses_and_preserves_filters(self):
        for number in range(9):
            self.create_course(title=f"Python Course {number}")

        response = self.client.get(
            reverse("courses:course_list"),
            {"price_type": "free", "page": "1"},
        )

        self.assertEqual(len(response.context["courses"]), 9)
        self.assertContains(response, "page=2")

    def test_detail_counts_views_and_renders_course_schema_safely(self):
        response = self.client.get(
            reverse("courses:course_detail", kwargs={"slug": self.course.slug})
        )

        self.assertEqual(response.status_code, 200)
        self.course.refresh_from_db()
        self.assertEqual(self.course.view_count, 1)
        schema_match = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            response.content.decode(),
            re.DOTALL,
        )
        self.assertIsNotNone(schema_match)
        schema = json.loads(schema_match.group(1))
        self.assertEqual(schema["@type"], "Course")
        self.assertEqual(schema["name"], self.course.title)
        self.assertEqual(schema["educationalLevel"], "Beginner")
        self.assertEqual(schema["offers"]["price"], "0")
        self.assertNotIn("<script>", schema["description"])
        self.assertContains(
            response,
            'data-track-click="course_affiliate_click"',
            html=False,
        )
        self.assertContains(
            response,
            f'data-destination-url="{self.course.course_url}"',
            html=False,
        )

    def test_paid_course_schema_uses_numeric_price_when_available(self):
        paid_course = self.create_course(
            title="Paid Cloud Course",
            pricing_type=Course.PricingType.PAID,
            price_text="₹1,299",
        )

        response = self.client.get(
            reverse("courses:course_detail", kwargs={"slug": paid_course.slug})
        )
        schema_match = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            response.content.decode(),
            re.DOTALL,
        )
        schema = json.loads(schema_match.group(1))
        self.assertEqual(schema["offers"]["price"], "1299")
        self.assertEqual(schema["offers"]["priceCurrency"], "INR")

    def test_draft_course_is_not_public(self):
        draft = self.create_course(
            title="Draft Course",
            status=Course.Status.DRAFT,
        )

        response = self.client.get(
            reverse("courses:course_detail", kwargs={"slug": draft.slug})
        )
        self.assertEqual(response.status_code, 404)

    def test_enrollment_redirect_counts_click_and_hides_drafts(self):
        response = self.client.get(
            reverse("courses:course_enroll", kwargs={"slug": self.course.slug})
        )

        self.assertRedirects(
            response,
            self.course.course_url,
            fetch_redirect_response=False,
        )
        self.course.refresh_from_db()
        self.assertEqual(self.course.enrollment_clicks, 1)

        draft = self.create_course(title="Draft Course", status=Course.Status.DRAFT)
        response = self.client.get(
            reverse("courses:course_enroll", kwargs={"slug": draft.slug})
        )
        self.assertEqual(response.status_code, 404)

    def test_enrollment_redirect_rejects_unsafe_stored_protocol(self):
        Course.objects.filter(pk=self.course.pk).update(
            course_url="javascript:alert(1)"
        )

        response = self.client.get(
            reverse("courses:course_enroll", kwargs={"slug": self.course.slug})
        )

        self.assertRedirects(
            response,
            reverse("courses:course_detail", kwargs={"slug": self.course.slug}),
            fetch_redirect_response=False,
        )
        self.course.refresh_from_db()
        self.assertEqual(self.course.enrollment_clicks, 0)

    def test_detail_recommends_only_other_published_courses_in_category(self):
        related = self.create_course(title="Related Django Course")
        self.create_course(
            title="Other Category Course",
            category=CourseCategory.objects.create(name="Cloud Engineering"),
        )
        self.create_course(
            title="Archived Django Course",
            status=Course.Status.ARCHIVED,
        )

        response = self.client.get(
            reverse("courses:course_detail", kwargs={"slug": self.course.slug})
        )
        self.assertEqual(list(response.context["related_courses"]), [related])
