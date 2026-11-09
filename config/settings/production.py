import re

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

from .base import *


DEBUG = False
SECRET_KEY = env("DJANGO_SECRET_KEY", default=env("SECRET_KEY", default=""))
if (
    len(SECRET_KEY) < 50
    or SECRET_KEY in {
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
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured("DJANGO_ALLOWED_HOSTS must contain production hosts.")

CSRF_TRUSTED_ORIGINS = ["https://*.onrender.com"]
CSRF_TRUSTED_ORIGINS += env.list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    default=env.list("CSRF_TRUSTED_ORIGINS", default=[]),
)

admin_path = env("DJANGO_ADMIN_URL", default="").strip().strip("/")
if (
    len(admin_path) < 12
    or not re.fullmatch(r"[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*", admin_path)
):
    raise ImproperlyConfigured(
        "Set DJANGO_ADMIN_URL to a private path of at least 12 characters "
        "(for example, portal-command-center/)."
    )
ADMIN_URL = f"{admin_path}/"

database_url = env("DATABASE_URL", default="").strip()
if not database_url:
    raise ImproperlyConfigured("DATABASE_URL must be set in production.")
DATABASES = {
    "default": dj_database_url.config(
        default=database_url,
        conn_max_age=600,
        conn_health_checks=True,
        ssl_require=True,
    )
}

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
            "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
        },
    }
    STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"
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
            "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
        },
    }
    STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"
    DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 31536000
# Enable these only after confirming every subdomain is HTTPS and planning
# browser preload submission; an HSTS policy can persist in clients.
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
