"""
WSGI config for config project.

Supports Gunicorn/Render (``application``) and Vercel Serverless Python (``app``).
"""

import os

IS_SERVERLESS = (
    any(
        os.environ.get(k)
        for k in (
            "VERCEL",
            "VERCEL_URL",
            "VERCEL_ENV",
            "VERCEL_REGION",
            "NOW_REGION",
            "AWS_LAMBDA_FUNCTION_NAME",
            "LAMBDA_TASK_ROOT",
        )
    )
    or os.path.isdir("/var/task")
)

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.production")

from django.core.wsgi import get_wsgi_application

application = get_wsgi_application()

# If deployed on serverless Vercel without an external Postgres DATABASE_URL, ensure /tmp/db.sqlite3 is migrated.
db_url = os.environ.get("DATABASE_URL", "").strip()
if IS_SERVERLESS and (not db_url or db_url == "sqlite:///db.sqlite3"):
    try:
        from django.core.management import call_command
        from django.db import connection

        existing_tables = set(connection.introspection.table_names())
        if "core_courseinternshiprequest" not in existing_tables:
            call_command("migrate", interactive=False, verbosity=0)
            call_command("createcachetable", verbosity=0)
    except Exception:
        pass

app = application
