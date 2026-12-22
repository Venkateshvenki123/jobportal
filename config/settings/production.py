"""
Production settings for Vercel + MongoDB Atlas deployment.
Strictly uses MongoDB Atlas via MONGODB_URI (zero SQLite or PostgreSQL fallback).
"""

import os
import re
import tempfile
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

from core.db_mode import build_mongodb_database_config

from .base import *

IS_VERCEL = (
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
    or str(BASE_DIR).startswith("/var/task")
)

DEBUG = False

SECRET_KEY = env("DJANGO_SECRET_KEY", default=env("SECRET_KEY", default=""))
if (
    len(SECRET_KEY) < 50
    or SECRET_KEY
    in {
        "insecure-default-change-me",
        "replace-this-with-a-generated-secret-key",
    }
):
    raise ImproperlyConfigured(
        "Set DJANGO_SECRET_KEY (or SECRET_KEY) to a strong secret of at least "
        "50 characters in production."
    )

ALLOWED_HOSTS = env.list(
    "DJANGO_ALLOWED_HOSTS",
    default=env.list("ALLOWED_HOSTS", default=[]),
)
if IS_VERCEL:
    for vercel_host in (
        ".vercel.app",
        ".now.sh",
        os.environ.get("VERCEL_URL", "").strip(),
        os.environ.get("VERCEL_BRANCH_URL", "").strip(),
        os.environ.get("VERCEL_PROJECT_PRODUCTION_URL", "").strip(),
        "localhost",
        "127.0.0.1",
    ):
        if vercel_host and vercel_host not in ALLOWED_HOSTS:
            ALLOWED_HOSTS.append(vercel_host)

if not ALLOWED_HOSTS:
    raise ImproperlyConfigured("DJANGO_ALLOWED_HOSTS must contain production hosts.")

CSRF_TRUSTED_ORIGINS = ["https://*.vercel.app"]
for vercel_origin_host in (
    os.environ.get("VERCEL_URL", "").strip(),
    os.environ.get("VERCEL_BRANCH_URL", "").strip(),
    os.environ.get("VERCEL_PROJECT_PRODUCTION_URL", "").strip(),
):
    if vercel_origin_host:
        origin = f"https://{vercel_origin_host}"
        if origin not in CSRF_TRUSTED_ORIGINS:
            CSRF_TRUSTED_ORIGINS.append(origin)

CSRF_TRUSTED_ORIGINS += env.list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    default=env.list("CSRF_TRUSTED_ORIGINS", default=[]),
)

CORS_ALLOWED_ORIGINS = env.list(
    "DJANGO_CORS_ALLOWED_ORIGINS",
    default=env.list("CORS_ALLOWED_ORIGINS", default=[]),
)
for origin in CSRF_TRUSTED_ORIGINS:
    if "*" not in origin and origin not in CORS_ALLOWED_ORIGINS:
        CORS_ALLOWED_ORIGINS.append(origin)
CORS_ALLOWED_ORIGIN_REGEXES = [r"^https://[a-zA-Z0-9-]+\.vercel\.app$"]

admin_path = env(
    "DJANGO_ADMIN_URL",
    default="portal-admin/" if IS_VERCEL else "",
).strip().strip("/")
if (
    len(admin_path) < 12
    or not re.fullmatch(r"[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*", admin_path)
):
    raise ImproperlyConfigured(
        "Set DJANGO_ADMIN_URL to a private path of at least 12 characters "
        "(for example, portal-admin/ or ops-portal-center/)."
    )
ADMIN_URL = f"{admin_path}/"
LOGIN_URL = f"/{ADMIN_URL}login/"
LOGIN_REDIRECT_URL = f"/{ADMIN_URL}"
LOGOUT_REDIRECT_URL = f"/{ADMIN_URL}login/"

# ---------------------------------------------------------------------------
# MongoDB Atlas Database Configuration (Strictly Required in Production)
# ---------------------------------------------------------------------------
MONGODB_URI = env("MONGODB_URI", default="").strip()
DATABASES = {
    "default": build_mongodb_database_config(
        MONGODB_URI,
        db_name_override=env("MONGODB_DB_NAME", default=""),
        default_db="careerhub",
        max_pool_size=env.int("MONGODB_MAX_POOL_SIZE", default=10),
        min_pool_size=env.int("MONGODB_MIN_POOL_SIZE", default=1),
    )
}

CACHES = {
    "default": {
        "BACKEND": "core.cache.MongoDBCache",
        "LOCATION": "django_cache",
        "TIMEOUT": 300,
    }
}

# ---------------------------------------------------------------------------
# Static Files (WhiteNoise) & Media Storage (Cloudinary)
# ---------------------------------------------------------------------------
manifest_exists = (Path(STATIC_ROOT) / "staticfiles.json").exists()
STATIC_BACKEND = (
    "whitenoise.storage.CompressedManifestStaticFilesStorage"
    if manifest_exists
    else "whitenoise.storage.CompressedStaticFilesStorage"
)
WHITENOISE_USE_FINDERS = True
WHITENOISE_MANIFEST_STRICT = False

if IS_VERCEL:
    MEDIA_ROOT = Path(tempfile.gettempdir()) / "media"

cloudinary_credentials = {
    "CLOUD_NAME": env("CLOUDINARY_CLOUD_NAME", default="").strip(),
    "API_KEY": env("CLOUDINARY_API_KEY", default="").strip(),
    "API_SECRET": env("CLOUDINARY_API_SECRET", default="").strip(),
}

if any(cloudinary_credentials.values()):
    if not all(cloudinary_credentials.values()):
        raise ImproperlyConfigured(
            "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and "
            "CLOUDINARY_API_SECRET in production."
        )
    CLOUDINARY_STORAGE = {**cloudinary_credentials, "SECURE": True}
    STORAGES = {
        "default": {
            "BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage",
        },
        "staticfiles": {
            "BACKEND": STATIC_BACKEND,
        },
    }
    STATICFILES_STORAGE = STATIC_BACKEND
    DEFAULT_FILE_STORAGE = "cloudinary_storage.storage.MediaCloudinaryStorage"
else:
    CLOUDINARY_STORAGE = {
        "CLOUD_NAME": "dummy",
        "API_KEY": "dummy",
        "API_SECRET": "dummy",
        "SECURE": True,
    }
    STORAGES = {
        "default": {
            "BACKEND": "django.core.files.storage.FileSystemStorage",
        },
        "staticfiles": {
            "BACKEND": STATIC_BACKEND,
        },
    }
    STATICFILES_STORAGE = STATIC_BACKEND
    DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"

# ---------------------------------------------------------------------------
# Production Security Hardening
# ---------------------------------------------------------------------------
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_HSTS_PRELOAD = False
SESSION_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_SAMESITE = "Lax"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"
