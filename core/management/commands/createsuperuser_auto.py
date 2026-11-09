import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Automatically creates a superuser from environment variables if none exists."

    def handle(self, *args, **options):
        User = get_user_model()
        if User.objects.filter(is_superuser=True).exists():
            self.stdout.write(
                self.style.SUCCESS("Superuser already exists. Skipping auto-creation.")
            )
            return

        username = os.environ.get("DJANGO_SUPERUSER_USERNAME") or os.environ.get(
            "SUPERUSER_USERNAME"
        )
        password = os.environ.get("DJANGO_SUPERUSER_PASSWORD") or os.environ.get(
            "SUPERUSER_PASSWORD"
        )
        email = os.environ.get("DJANGO_SUPERUSER_EMAIL") or os.environ.get(
            "SUPERUSER_EMAIL", "admin@example.com"
        )

        if not username or not password:
            self.stdout.write(
                "DJANGO_SUPERUSER_USERNAME and DJANGO_SUPERUSER_PASSWORD not set. Skipping."
            )
            return

        User.objects.create_superuser(
            username=username, email=email, password=password
        )
        self.stdout.write(
            self.style.SUCCESS(f"Superuser '{username}' successfully created!")
        )
