from django.core.management.base import BaseCommand
from django.utils import timezone

from jobs.models import Job


class Command(BaseCommand):
    help = "Scans published jobs and expires those past their deadline."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Preview expiration without updating the database.",
        )

    def handle(self, *args, **options):
        today = timezone.localdate()
        dry_run = options["dry_run"]

        self.stdout.write(f"Scanning for jobs past deadline as of {today}...")
        expired_jobs = Job.objects.filter(
            status=Job.Status.PUBLISHED,
            deadline__lt=today,
        )
        total_found = expired_jobs.count()

        if not total_found:
            self.stdout.write(
                self.style.SUCCESS("Zero expired jobs found. Database is clean.")
            )
            return

        if dry_run:
            self.stdout.write(
                self.style.WARNING(
                    f"[DRY-RUN] Found {total_found} job(s) eligible for expiration. "
                    "No changes written."
                )
            )
            for job in expired_jobs.only("title", "deadline"):
                self.stdout.write(
                    f" - Would expire: {job.title} (Deadline: {job.deadline})"
                )
            return

        updated_count = expired_jobs.update(status=Job.Status.EXPIRED)
        self.stdout.write(
            self.style.SUCCESS(f"Successfully expired {updated_count} job(s).")
        )
