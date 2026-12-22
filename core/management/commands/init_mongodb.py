"""Initialize MongoDB Atlas connection, schema migrations, indexes, and optional seed data."""

from django.conf import settings
from django.core.management import BaseCommand, call_command
from django.core.management.base import CommandError
from django.db import connections


INDEX_SPECS = {
    "django_cache": [
        {"keys": [("key", 1)], "unique": True, "name": "idx_cache_key_unique"},
        {
            "keys": [("expires_at", 1)],
            "expireAfterSeconds": 0,
            "name": "idx_cache_expires_ttl",
        },
    ],
    "django_session": [
        {"keys": [("expire_date", 1)], "name": "idx_session_expire_date"},
    ],
    "jobs_job": [
        {"keys": [("slug", 1)], "unique": True, "name": "idx_job_slug_unique"},
        {"keys": [("status", 1), ("posted_date", -1)], "name": "idx_job_status_posted"},
        {"keys": [("is_featured", -1), ("created_at", -1)], "name": "idx_job_featured"},
        {"keys": [("category_id", 1)], "name": "idx_job_category"},
        {"keys": [("company_id", 1)], "name": "idx_job_company"},
    ],
    "internships_internship": [
        {"keys": [("slug", 1)], "unique": True, "name": "idx_internship_slug_unique"},
        {"keys": [("status", 1), ("deadline", 1)], "name": "idx_internship_status_deadline"},
        {"keys": [("category_id", 1)], "name": "idx_internship_category"},
        {"keys": [("company_id", 1)], "name": "idx_internship_company"},
    ],
    "courses_course": [
        {"keys": [("slug", 1)], "unique": True, "name": "idx_course_slug_unique"},
        {"keys": [("status", 1), ("created_at", -1)], "name": "idx_course_status_created"},
        {"keys": [("category_id", 1)], "name": "idx_course_category"},
    ],
    "articles_careerarticle": [
        {"keys": [("slug", 1)], "unique": True, "name": "idx_article_slug_unique"},
        {"keys": [("status", 1), ("published_at", -1)], "name": "idx_article_status_pub"},
        {"keys": [("category_id", 1)], "name": "idx_article_category"},
    ],
    "core_courseinternshiprequest": [
        {"keys": [("tracking_code", 1)], "unique": True, "name": "idx_req_tracking_unique"},
        {"keys": [("email", 1), ("tracking_code", 1)], "name": "idx_req_email_code"},
        {"keys": [("status", 1), ("created_at", -1)], "name": "idx_req_status_created"},
    ],
    "core_newslettersubscriber": [
        {"keys": [("email", 1)], "unique": True, "name": "idx_subscriber_email_unique"},
    ],
    "core_adminauthorizedemail": [
        {"keys": [("email", 1)], "unique": True, "name": "idx_admin_email_unique"},
    ],
}


def ensure_collection_indexes(db):
    """Create missing MongoDB indexes idempotently without colliding on existing index names."""
    created = []
    for coll_name, specs in INDEX_SPECS.items():
        coll = db[coll_name]
        existing_key_sets = {
            tuple(meta.get("key", []))
            for meta in coll.index_information().values()
        }
        for spec in specs:
            keys = list(spec["keys"])
            if tuple(keys) in existing_key_sets:
                continue
            kwargs = {k: v for k, v in spec.items() if k != "keys"}
            coll.create_index(keys, **kwargs)
            created.append(f"{coll_name}.{kwargs.get('name', 'idx')}")
    return created


class Command(BaseCommand):
    help = "Verify MongoDB Atlas connectivity, apply migrations, and ensure required indexes."

    def add_arguments(self, parser):
        parser.add_argument(
            "--skip-migrate",
            action="store_true",
            help="Skip running Django migrate before creating custom indexes.",
        )
        parser.add_argument(
            "--seed",
            action="store_true",
            help="Seed default categories using seed_categories.",
        )
        parser.add_argument(
            "--admin-email",
            type=str,
            default="",
            help="Optional email address to authorize in AdminAuthorizedEmail.",
        )

    def handle(self, *args, **options):
        db_engine = settings.DATABASES.get("default", {}).get("ENGINE", "")
        if "mongodb" not in db_engine:
            raise CommandError(
                f"Active database ENGINE is '{db_engine}', not 'django_mongodb_backend'. "
                "Set MONGODB_URI and DJANGO_SETTINGS_MODULE=config.settings.production."
            )

        conn = connections["default"]
        conn.ensure_connection()
        ping = conn.database.command("ping")
        self.stdout.write(
            self.style.SUCCESS(
                f"Connected to MongoDB database '{conn.database.name}' (ping ok={ping.get('ok')})."
            )
        )

        if not options["skip_migrate"]:
            self.stdout.write("Applying MongoDB migrations...")
            call_command("migrate", interactive=False, stdout=self.stdout)

        created = ensure_collection_indexes(conn.database)
        if created:
            self.stdout.write(
                self.style.SUCCESS(f"Created MongoDB indexes: {', '.join(created)}")
            )
        else:
            self.stdout.write(self.style.SUCCESS("All required MongoDB indexes verified."))

        if options["seed"]:
            call_command("seed_categories", stdout=self.stdout)

        admin_email = (options.get("admin_email") or "").strip().lower()
        if admin_email:
            from core.models import AdminAuthorizedEmail

            obj, created_flag = AdminAuthorizedEmail.objects.get_or_create(
                email=admin_email,
                defaults={"added_by": "init_mongodb", "is_active": True},
            )
            if not created_flag and not obj.is_active:
                obj.is_active = True
                obj.save(update_fields=["is_active"])
            self.stdout.write(
                self.style.SUCCESS(f"Authorized admin email ready: {admin_email}")
            )
