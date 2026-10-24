from django.core.management.base import BaseCommand
from django.db import transaction

from articles.models import ResourceCategory
from courses.models import CourseCategory
from internships.models import InternshipCategory
from jobs.models import JobCategory


CATEGORIES = (
    (
        "Job",
        JobCategory,
        (
            "Software Development",
            "Software Testing / QA",
            "Data / Analytics",
            "Cloud / DevOps",
            "Cybersecurity",
            "Technical Support",
            "Customer Support",
            "Business Analyst",
            "HR / Recruitment",
            "Non-IT Jobs",
            "Fresher Jobs",
            "Experienced Jobs",
            "Remote Jobs",
        ),
    ),
    (
        "Internship",
        InternshipCategory,
        (
            "Software Development",
            "Testing / QA",
            "Data / Analytics",
            "Cloud / DevOps",
            "Cybersecurity",
            "Web Development",
            "AI / ML",
            "Non-Tech",
        ),
    ),
    (
        "Course",
        CourseCategory,
        (
            "Free Courses",
            "Paid Courses",
            "IT Courses",
            "Programming",
            "Testing / QA",
            "Data Analytics",
            "Data Science",
            "Cloud",
            "DevOps",
            "Cybersecurity",
            "Career Development",
            "Certifications",
        ),
    ),
    (
        "Resource",
        ResourceCategory,
        (
            "HR Interview Questions",
            "Technical Support Questions",
            "QA / Testing Questions",
            "Developer Questions",
            "Data Analyst Questions",
            "Cloud & DevOps Questions",
            "Resume Tips & ATS Guides",
            "Fresher Career Guides",
            "Skill Roadmaps",
        ),
    ),
)


class Command(BaseCommand):
    help = "Create default categories for jobs, internships, courses, and resources."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Seeding default categories..."))
        totals = {"created": 0, "existing": 0}

        for label, model, names in CATEGORIES:
            created_count = 0
            for name in names:
                _category, created = model.objects.get_or_create(name=name)
                created_count += int(created)
            existing_count = len(names) - created_count
            totals["created"] += created_count
            totals["existing"] += existing_count
            self.stdout.write(
                f"{label} categories: {created_count} created, "
                f"{existing_count} already existed."
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Category seeding complete: {totals['created']} created, "
                f"{totals['existing']} already existed."
            )
        )
