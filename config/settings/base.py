"""
Base settings shared across local and production environments.
"""

from pathlib import Path
import re

import environ
from django.core.exceptions import ImproperlyConfigured

from core.db_mode import default_auto_field_path, use_mongodb

BASE_DIR = Path(__file__).resolve().parent.parent.parent

env = environ.Env(DEBUG=(bool, False))
environ.Env.read_env(BASE_DIR / ".env")

IS_MONGODB = use_mongodb()

DJANGO_APPS = [
    "core.mongo_apps.MongoAdminConfig" if IS_MONGODB else "django.contrib.admin",
    "core.mongo_apps.MongoAuthConfig" if IS_MONGODB else "django.contrib.auth",
    (
        "core.mongo_apps.MongoContentTypesConfig"
        if IS_MONGODB
        else "django.contrib.contenttypes"
    ),
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.sitemaps",
    "django.contrib.staticfiles",
    "cloudinary_storage",
    "cloudinary",
]

THIRD_PARTY_APPS = ["corsheaders"]
LOCAL_APPS = ["core", "companies", "jobs", "internships", "courses", "articles"]
INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]


def normalize_admin_url(value):
    """Normalize an admin route and reject malformed URL path segments."""
    path = value.strip().strip("/")
    if not path or any(segment in {"", ".", ".."} for segment in path.split("/")):
        raise ImproperlyConfigured("DJANGO_ADMIN_URL must be a valid URL path.")
    if any(character in path for character in "?#"):
        raise ImproperlyConfigured("DJANGO_ADMIN_URL must be a valid URL path.")
    return f"{path}/"


ADMIN_URL = normalize_admin_url(env("DJANGO_ADMIN_URL", default="portal-admin/"))
LOGIN_URL = f"/{ADMIN_URL}login/"
LOGIN_REDIRECT_URL = f"/{ADMIN_URL}"
LOGOUT_REDIRECT_URL = f"/{ADMIN_URL}login/"
GA_TRACKING_ID = env("GA_TRACKING_ID", default="").strip()
GOOGLE_SITE_VERIFICATION = env("GOOGLE_SITE_VERIFICATION", default="").strip()
if GA_TRACKING_ID and not re.fullmatch(r"G-[A-Z0-9]+", GA_TRACKING_ID):
    raise ImproperlyConfigured(
        "GA_TRACKING_ID must be a valid Google Analytics 4 measurement ID."
    )

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "core.context_processors.analytics_context",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}
STATICFILES_STORAGE = "django.contrib.staticfiles.storage.StaticFilesStorage"

DEFAULT_AUTO_FIELD = default_auto_field_path()

if IS_MONGODB:
    DATABASE_ROUTERS = ["django_mongodb_backend.routers.MongoRouter"]
    MIGRATION_MODULES = {
        "admin": "mongo_migrations.admin",
        "auth": "mongo_migrations.auth",
        "contenttypes": "mongo_migrations.contenttypes",
        "sessions": "mongo_migrations.sessions",
        "core": "mongo_migrations.core",
        "companies": "mongo_migrations.companies",
        "jobs": "mongo_migrations.jobs",
        "internships": "mongo_migrations.internships",
        "courses": "mongo_migrations.courses",
        "articles": "mongo_migrations.articles",
    }

CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = True
