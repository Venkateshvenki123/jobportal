from django.test import TestCase

from companies.models import Company
from core.utils import unique_slugify


class SlugifyUtilityTests(TestCase):
    def test_basic_slug_generation(self):
        company = Company(name="Acme Corporation")

        self.assertEqual(
            unique_slugify(company, company.name),
            "acme-corporation",
        )

    def test_special_characters_are_removed(self):
        company = Company(name="C++ & Python / Django Labs! @2026")

        self.assertEqual(
            unique_slugify(company, company.name),
            "c-python-django-labs-2026",
        )

    def test_collision_resolution(self):
        first_company = Company.objects.create(name="Stripe")
        second_company = Company.objects.create(name="Stripe!")

        self.assertEqual(first_company.slug, "stripe")
        self.assertEqual(second_company.slug, "stripe-1")
        self.assertEqual(
            unique_slugify(Company(name="Stripe!!"), "Stripe!!"),
            "stripe-2",
        )
