import json
import re
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse
from PIL import Image

from courses.forms import CourseAdminForm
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


class CourseAdminTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.admin = User.objects.create_superuser(
            username="courseadmin",
            email="courseadmin@example.com",
            password="adminpassword123",
        )
        self.client.force_login(self.admin)
        self.category = CourseCategory.objects.create(name="DevOps & Cloud")

    def _generate_valid_image(self, name="thumb.jpg", format="JPEG"):
        img_io = BytesIO()
        img = Image.new("RGB", (160, 90), color=(50, 100, 150))
        img.save(img_io, format=format)
        return SimpleUploadedFile(name, img_io.getvalue(), content_type=f"image/{format.lower()}")

    def test_course_admin_changelist_renders_200_with_all_levels(self):
        Course.objects.create(
            title="Beginner Course",
            provider="Coursera",
            category=self.category,
            level=Course.DifficultyLevel.BEGINNER,
            duration="5h",
            skills_covered="Docker",
            course_url="https://example.com/c1",
        )
        Course.objects.create(
            title="Intermediate Course",
            provider="Udemy",
            category=self.category,
            level=Course.DifficultyLevel.INTERMEDIATE,
            duration="10h",
            skills_covered="K8s",
            course_url="https://example.com/c2",
        )
        Course.objects.create(
            title="Advanced Course",
            provider="Pluralsight",
            category=self.category,
            level=Course.DifficultyLevel.ADVANCED,
            duration="15h",
            skills_covered="Terraform",
            course_url="https://example.com/c3",
        )
        Course.objects.create(
            title="All Levels Course",
            provider="edX",
            category=self.category,
            level=Course.DifficultyLevel.ALL,
            duration="20h",
            skills_covered="Linux",
            course_url="https://example.com/c4",
        )

        changelist_url = reverse("admin:courses_course_changelist")
        response = self.client.get(changelist_url)
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Beginner Course")
        self.assertContains(response, "Intermediate Course")
        self.assertContains(response, "Advanced Course")
        self.assertContains(response, "All Levels Course")

    def test_course_admin_add_course_successful_upload(self):
        add_url = reverse("admin:courses_course_add")
        image = self._generate_valid_image("cover.png", "PNG")

        post_data = {
            "title": "Complete Microservices with Spring Boot",
            "slug": "complete-microservices-spring-boot",
            "provider": "Udemy",
            "category": self.category.pk,
            "thumbnail": image,
            "course_url": "https://example.com/spring-boot-course",
            "pricing_type": Course.PricingType.PAID,
            "price_text": "$49.99",
            "level": Course.DifficultyLevel.INTERMEDIATE,
            "duration": "18 Hours",
            "certificate_available": "on",
            "skills_covered": "Java, Spring Boot, Microservices, Docker",
            "description": "Learn to design, build, and deploy resilient microservices.",
            "status": Course.Status.PUBLISHED,
        }

        response = self.client.post(add_url, post_data, follow=True)
        self.assertEqual(response.status_code, 200)

        course = Course.objects.filter(slug="complete-microservices-spring-boot").first()
        self.assertIsNotNone(course)
        self.assertEqual(course.title, "Complete Microservices with Spring Boot")
        self.assertTrue(bool(course.thumbnail))

    def test_course_admin_form_file_size_validation(self):
        img_io = BytesIO()
        img = Image.new("RGB", (100, 100))
        img.save(img_io, format="JPEG")
        # Oversized JPEG image > 5MB
        huge_bytes = img_io.getvalue() + (b"X" * (6 * 1024 * 1024))
        huge_file = SimpleUploadedFile(
            "large.jpg",
            huge_bytes,
            content_type="image/jpeg",
        )
        form = CourseAdminForm(
            data={
                "title": "Valid Title",
                "provider": "Udemy",
                "category": self.category.pk,
                "course_url": "https://example.com",
                "duration": "5h",
                "skills_covered": "Cloud",
                "description": "Description",
                "pricing_type": "Free",
                "level": "Beginner",
                "status": "Published",
            },
            files={"thumbnail": huge_file},
        )
        self.assertFalse(form.is_valid())
        self.assertIn("thumbnail", form.errors)
        self.assertTrue(any("exceeds the maximum limit of 5MB" in err for err in form.errors["thumbnail"]))

    def test_course_admin_form_invalid_extension_validation(self):
        img_io = BytesIO()
        img = Image.new("RGB", (50, 50))
        img.save(img_io, format="BMP")
        bmp_file = SimpleUploadedFile(
            "test_image.bmp",
            img_io.getvalue(),
            content_type="image/bmp",
        )
        form = CourseAdminForm(
            data={
                "title": "Valid Title",
                "provider": "Udemy",
                "category": self.category.pk,
                "course_url": "https://example.com",
                "duration": "5h",
                "skills_covered": "Cloud",
                "description": "Description",
                "pricing_type": "Free",
                "level": "Beginner",
                "status": "Published",
            },
            files={"thumbnail": bmp_file},
        )
        self.assertFalse(form.is_valid())
        self.assertIn("thumbnail", form.errors)
        self.assertTrue(any("Unsupported image format" in err for err in form.errors["thumbnail"]))

    def test_ai_thumbnail_generation_api(self):
        api_url = reverse("courses:generate_ai_thumbnail")
        response = self.client.post(
            api_url,
            json.dumps({
                "title": "AWS Solutions Architect Professional",
                "provider": "AWS Skill Builder",
                "category_id": self.category.pk,
            }),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data.get("success"))
        self.assertIn("thumbnail_path", data)
        self.assertIn("thumbnail_url", data)

    def test_course_creation_with_ai_thumbnail(self):
        from courses.ai_thumbnail import generate_and_save_course_thumbnail
        gen = generate_and_save_course_thumbnail("Kubernetes Cloud Native", "Coursera", "DevOps")
        self.assertTrue(gen["success"])

        add_url = reverse("admin:courses_course_add")
        post_data = {
            "title": "Kubernetes Cloud Native",
            "slug": "kubernetes-cloud-native",
            "provider": "Coursera",
            "category": self.category.pk,
            "ai_generated_thumbnail_path": gen["thumbnail_path"],
            "course_url": "https://coursera.org/k8s",
            "pricing_type": Course.PricingType.FREE,
            "price_text": "Free",
            "level": Course.DifficultyLevel.ADVANCED,
            "duration": "24 Hours",
            "certificate_available": "on",
            "skills_covered": "Kubernetes, Helm, Microservices",
            "description": "Master production-grade Kubernetes.",
            "status": Course.Status.PUBLISHED,
        }
        response = self.client.post(add_url, post_data, follow=True)
        self.assertEqual(response.status_code, 200)

        course = Course.objects.filter(slug="kubernetes-cloud-native").first()
        self.assertIsNotNone(course)
        self.assertEqual(course.thumbnail.name, gen["thumbnail_path"])
        self.assertIn("courses/thumbnails/ai_thumb_", course.thumbnail.name)

    def test_logout_view_get_and_post_destroys_session(self):
        # 1. Test GET request to admin logout
        logout_url = reverse("admin_safe_logout")
        response = self.client.get(logout_url)
        self.assertEqual(response.status_code, 302)
        self.assertNotIn("_auth_user_id", self.client.session)

        # 2. Log back in and test POST request to admin logout
        self.client.force_login(self.admin)
        response = self.client.post(logout_url)
        self.assertEqual(response.status_code, 302)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_change_form_renders_navigation_and_ai_studio(self):
        add_url = reverse("admin:courses_course_add")
        response = self.client.get(add_url)
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Back to Courses")
        self.assertContains(response, "Cancel")
        self.assertContains(response, "AI Course Logo &amp; Thumbnail Studio")
        self.assertContains(response, "Generate AI Thumbnail")


