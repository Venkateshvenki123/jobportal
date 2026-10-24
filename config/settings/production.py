import re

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

CSRF_TRUSTED_ORIGINS = env.list(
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

DATABASES = {"default": env.db("DATABASE_URL")}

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
