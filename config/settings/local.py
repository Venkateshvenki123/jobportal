"""
Local development overrides.
"""

import os
from .base import *


DEBUG = env.bool("DEBUG", default=True)
SECRET_KEY = env("SECRET_KEY", default=env("DJANGO_SECRET_KEY", default="dev-local-insecure-key"))
ALLOWED_HOSTS = env.list(
    "ALLOWED_HOSTS",
    default=env.list("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1"]),
)
if (
    any(
        os.environ.get(k)
        for k in ("VERCEL", "VERCEL_URL", "VERCEL_ENV", "VERCEL_REGION", "AWS_LAMBDA_FUNCTION_NAME", "LAMBDA_TASK_ROOT")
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

DATABASES = {"default": env.db("DATABASE_URL")}
