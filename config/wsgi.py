"""
WSGI config for config project.

Supports Gunicorn/Render (``application``) and Vercel Serverless Python (``app``).
"""

import os

IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_URL"))
os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "config.settings.production" if IS_VERCEL else "config.settings.local",
)

from django.core.wsgi import get_wsgi_application

application = get_wsgi_application()

# If deployed to Vercel without an external Postgres DATABASE_URL yet, ensure /tmp/db.sqlite3 is migrated.
if IS_VERCEL and not os.environ.get("DATABASE_URL", "").strip():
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
