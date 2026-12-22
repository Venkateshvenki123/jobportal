import os
from urllib.parse import parse_qs, unquote, urlsplit

import certifi
from django.core.exceptions import ImproperlyConfigured


def use_mongodb():
    """Return True when the active configuration targets MongoDB Atlas / MongoDB."""
    settings_mod = os.environ.get("DJANGO_SETTINGS_MODULE", "")
    if settings_mod == "config.settings.production":
        return True
    if settings_mod == "config.settings.local":
        return bool(os.environ.get("MONGODB_URI", "").strip())
    return bool(
        os.environ.get("MONGODB_URI", "").strip()
        or os.environ.get("VERCEL")
        or os.environ.get("VERCEL_URL")
        or os.environ.get("AWS_LAMBDA_FUNCTION_NAME")
    )


def default_auto_field_path():
    """Select ObjectIdAutoField for MongoDB and BigAutoField only for local offline tests."""
    return (
        "django_mongodb_backend.fields.ObjectIdAutoField"
        if use_mongodb()
        else "django.db.models.BigAutoField"
    )


def build_mongodb_database_config(
    uri,
    *,
    db_name_override="",
    default_db="careerhub",
    max_pool_size=10,
    min_pool_size=1,
):
    """Validate and convert a MongoDB URI into a Django DATABASES['default'] mapping without DNS I/O."""
    clean_uri = (uri or "").strip()
    if not clean_uri or not clean_uri.startswith(("mongodb://", "mongodb+srv://")):
        raise ImproperlyConfigured(
            "MONGODB_URI must be set to a valid MongoDB Atlas connection string "
            "(e.g. mongodb+srv://USER:PASS@CLUSTER.mongodb.net/DATABASE_NAME)."
        )

    try:
        parsed_url = urlsplit(clean_uri)
        if not parsed_url.hostname:
            raise ValueError("Missing MongoDB cluster hostname.")
    except Exception as exc:
        raise ImproperlyConfigured(f"Invalid MONGODB_URI connection string: {exc}") from exc

    query = parse_qs(parsed_url.query)
    uri_db_name = unquote(parsed_url.path.lstrip("/").split("/", 1)[0]).strip()
    db_name = (db_name_override or "").strip() or uri_db_name or default_db

    options = {
        "maxPoolSize": max_pool_size,
        "minPoolSize": min_pool_size,
        "maxIdleTimeMS": 45000,
        "serverSelectionTimeoutMS": 5000,
        "connectTimeoutMS": 10000,
        "socketTimeoutMS": 20000,
        "retryWrites": True,
        "w": "majority",
    }
    tls_requested = (
        clean_uri.startswith("mongodb+srv://")
        or any(v.lower() == "true" for v in query.get("tls", []))
        or any(v.lower() == "true" for v in query.get("ssl", []))
    )
    if tls_requested:
        options["tls"] = True
        options["tlsCAFile"] = certifi.where()

    return {
        "ENGINE": "django_mongodb_backend",
        "HOST": clean_uri,
        "NAME": db_name,
        "OPTIONS": options,
    }
