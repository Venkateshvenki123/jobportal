"""
Local development & offline unit-test settings.
Uses MongoDB (MONGODB_URI or local mongodb://127.0.0.1:27017/careerhub_dev).
Uses an ephemeral in-memory test backend only when running manage.py test without MONGODB_URI.
"""

import os
import sys

from core.db_mode import build_mongodb_database_config, use_mongodb

from .base import *

DEBUG = env.bool("DEBUG", default=True)
SECRET_KEY = env(
    "SECRET_KEY",
    default=env("DJANGO_SECRET_KEY", default="dev-local-insecure-key"),
)
ALLOWED_HOSTS = env.list(
    "ALLOWED_HOSTS",
    default=env.list("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1"]),
)
if (
    any(
        os.environ.get(k)
        for k in (
            "VERCEL",
            "VERCEL_URL",
            "VERCEL_ENV",
            "VERCEL_REGION",
            "AWS_LAMBDA_FUNCTION_NAME",
            "LAMBDA_TASK_ROOT",
        )
    )
    or str(BASE_DIR).startswith("/var/task")
):
    for host in (".vercel.app", ".now.sh"):
        if host not in ALLOWED_HOSTS:
            ALLOWED_HOSTS.append(host)

CSRF_TRUSTED_ORIGINS = env.list(
    "CSRF_TRUSTED_ORIGINS",
    default=env.list("DJANGO_CSRF_TRUSTED_ORIGINS", default=["https://*.vercel.app"]),
)

MONGODB_URI = env("MONGODB_URI", default="").strip()
if use_mongodb():
    local_uri = MONGODB_URI or "mongodb://127.0.0.1:27017/careerhub_dev"
    DATABASES = {
        "default": build_mongodb_database_config(
            local_uri,
            db_name_override=env("MONGODB_DB_NAME", default=""),
            default_db="careerhub_dev",
            max_pool_size=10,
            min_pool_size=0,
        )
    }
    CACHES = {
        "default": {
            "BACKEND": "core.cache.MongoDBCache",
            "LOCATION": "django_cache",
            "TIMEOUT": 300,
        }
    }
else:
    # Ephemeral in-memory backend strictly for offline `manage.py test` runs (no db.sqlite3 file)
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": ":memory:",
        }
    }
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "careerhub-local-cache",
        }
    }
