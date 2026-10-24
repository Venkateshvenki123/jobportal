from django.test import TestCase

from companies.models import Company


class CompanyModelTests(TestCase):
    def test_save_generates_clean_unique_slug(self):
        first_company = Company.objects.create(
            name="Senior Backend Engineer (Python & Django!)"
        )
        second_company = Company.objects.create(
            name="Senior Backend Engineer Python & Django"
        )

        self.assertEqual(
            first_company.slug,
            "senior-backend-engineer-python-django",
        )
        self.assertEqual(
            second_company.slug,
            "senior-backend-engineer-python-django-1",
        )
