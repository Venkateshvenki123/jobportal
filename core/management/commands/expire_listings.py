from django.core.management.base import BaseCommand
from django.utils import timezone

from internships.models import Internship
from jobs.models import Job


class Command(BaseCommand):
    help = "Expire published jobs and internships whose deadlines have passed."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Report listings eligible for expiration without changing them.",
        )

    def handle(self, *args, **options):
        today = timezone.localdate()
        dry_run = options["dry_run"]
        self.stdout.write(
            self.style.NOTICE(f"Running listing expiration sweep for: {today}")
        )

        expired_jobs = Job.objects.filter(
            status=Job.Status.PUBLISHED,
            deadline__lt=today,
        )
        expired_internships = Internship.objects.filter(
            status=Internship.Status.PUBLISHED,
            deadline__lt=today,
        )
        jobs_count = expired_jobs.count()
        internships_count = expired_internships.count()

        if dry_run:
            self.stdout.write(
                self.style.WARNING(
                    f"[DRY-RUN] Found {jobs_count} job(s) and "
                    f"{internships_count} internship(s) eligible for expiration. "
                    "No changes written."
                )
            )
            return

        updated_jobs = expired_jobs.update(status=Job.Status.EXPIRED)
        updated_internships = expired_internships.update(
            status=Internship.Status.EXPIRED
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully expired {updated_jobs} job(s) and "
                f"{updated_internships} internship(s)."
            )
        )
