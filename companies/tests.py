from django.test import TestCase

from companies.models import Company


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
