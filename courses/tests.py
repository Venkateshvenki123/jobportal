from django.test import TestCase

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
