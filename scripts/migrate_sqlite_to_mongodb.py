#!/usr/bin/env python
"""Migrate existing data from SQLite (db.sqlite3) into MongoDB Atlas.

Usage:
    MONGODB_URI="mongodb+srv://USER:PASS@CLUSTER.mongodb.net/careerhub" \\
        python scripts/migrate_sqlite_to_mongodb.py --sqlite-path db.sqlite3

Supports --dry-run to validate SQLite schema & BSON conversion without network access.
"""

import argparse
import datetime
import hashlib
import json
import os
import sqlite3
import sys
from decimal import Decimal
from pathlib import Path
from urllib.parse import unquote, urlsplit

from bson import Decimal128, Int64, ObjectId

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))


def deterministic_object_id(table_name: str, old_pk) -> ObjectId:
    """Derive a repeatable 12-byte ObjectId from (table_name, old_pk) so re-runs are idempotent."""
    digest = hashlib.sha1(f"{table_name}:{old_pk}".encode("utf-8")).digest()
    return ObjectId(digest[:12])


def _parse_datetime(raw_value):
    if raw_value is None or raw_value == "":
        return None
    if isinstance(raw_value, datetime.datetime):
        dt = raw_value
    else:
        dt = datetime.datetime.fromisoformat(str(raw_value).replace("Z", "+00:00"))
    if dt.tzinfo is not None:
        dt = dt.astimezone(datetime.timezone.utc).replace(tzinfo=None)
    return dt


def _parse_date_as_datetime(raw_value):
    if raw_value is None or raw_value == "":
        return None
    if isinstance(raw_value, datetime.datetime):
        d = raw_value.date()
    elif isinstance(raw_value, datetime.date):
        d = raw_value
    else:
        d = datetime.date.fromisoformat(str(raw_value)[:10])
    return datetime.datetime.combine(d, datetime.time.min)


def convert_field_value(field, raw_value, table_name):
    """Convert a SQLite column value into the exact BSON representation expected by django-mongodb-backend."""
    internal_type = field.get_internal_type()

    if field.is_relation and not field.many_to_many:
        if raw_value is None:
            return None
        target_table = field.related_model._meta.db_table
        return deterministic_object_id(target_table, raw_value)

    if field.primary_key:
        if internal_type in ("AutoField", "BigAutoField", "SmallAutoField", "ObjectIdAutoField"):
            return deterministic_object_id(table_name, raw_value)
        return raw_value

    if raw_value is None:
        return None

    if internal_type == "BooleanField":
        return bool(raw_value)
    if internal_type in ("IntegerField", "BigIntegerField", "PositiveIntegerField", "PositiveBigIntegerField"):
        return Int64(int(raw_value))
    if internal_type in ("SmallIntegerField", "PositiveSmallIntegerField"):
        return int(raw_value)
    if internal_type == "FloatField":
        return float(raw_value)
    if internal_type == "DecimalField":
        return Decimal128(Decimal(str(raw_value)))
    if internal_type == "DateTimeField":
        return _parse_datetime(raw_value)
    if internal_type == "DateField":
        return _parse_date_as_datetime(raw_value)
    if internal_type == "JSONField":
        if isinstance(raw_value, (dict, list)):
            return raw_value
        return json.loads(raw_value) if raw_value else None

    return raw_value


def iter_ordered_models():
    """Return concrete Django models ordered with dependencies first, excluding sessions unless requested."""
    from django.apps import apps

    seen_tables = set()
    models = []

    priority_labels = [
        "contenttypes.ContentType",
        "auth.Permission",
        "auth.Group",
        "auth.User",
        "core.AdminAuthorizedEmail",
        "core.ContactMessage",
        "core.NewsletterSubscriber",
        "core.CourseInternshipRequest",
        "companies.Company",
        "jobs.JobCategory",
        "internships.InternshipCategory",
        "courses.CourseCategory",
        "articles.ResourceCategory",
        "jobs.Job",
        "internships.Internship",
        "courses.Course",
        "articles.CareerArticle",
        "admin.LogEntry",
    ]

    for label in priority_labels:
        model = apps.get_model(label)
        seen_tables.add(model._meta.db_table)
        models.append(model)

    for app_config in apps.get_app_configs():
        for model in app_config.get_models(include_auto_created=True):
            meta = model._meta
            if meta.proxy or not meta.managed or meta.db_table in seen_tables:
                continue
            seen_tables.add(meta.db_table)
            models.append(model)

    return models


def build_documents_for_model(sqlite_conn: sqlite3.Connection, model) -> list[dict]:
    """Read SQLite rows for a Django model and convert each row to a MongoDB document."""
    table_name = model._meta.db_table
    cursor = sqlite_conn.cursor()
    cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
        (table_name,),
    )
    if cursor.fetchone() is None:
        return []

    concrete_fields = [f for f in model._meta.local_concrete_fields]
    columns = [f.column for f in concrete_fields]
    quoted_cols = ", ".join(f'"{col}"' for col in columns)
    rows = sqlite_conn.execute(f'SELECT {quoted_cols} FROM "{table_name}"').fetchall()

    docs = []
    pk_column = model._meta.pk.column
    for row in rows:
        doc = {}
        for field, raw_val in zip(concrete_fields, row):
            bson_key = "_id" if field.column == pk_column else field.column
            doc[bson_key] = convert_field_value(field, raw_val, table_name)
        docs.append(doc)
    return docs


def migrate_sqlite_to_mongodb(
    sqlite_path: Path,
    mongodb_uri: str,
    db_name: str = "",
    dry_run: bool = False,
    include_sessions: bool = False,
) -> dict:
    """Transfer all supported SQLite tables into MongoDB Atlas idempotently."""
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings.local"
    import django

    django.setup()

    if not sqlite_path.exists():
        raise FileNotFoundError(f"SQLite database not found: {sqlite_path}")

    sqlite_conn = sqlite3.connect(str(sqlite_path))
    summary = {}

    mongo_client = None
    mongo_db = None
    try:
        if not dry_run:
            import certifi
            from pymongo import MongoClient, ReplaceOne

            clean_uri = mongodb_uri.strip()
            if not clean_uri.startswith(("mongodb://", "mongodb+srv://")):
                raise ValueError("MONGODB_URI must start with mongodb:// or mongodb+srv://")

            parsed = urlsplit(clean_uri)
            resolved_db = (
                db_name.strip()
                or unquote(parsed.path.lstrip("/").split("/", 1)[0]).strip()
                or "careerhub"
            )
            client_kwargs = {"serverSelectionTimeoutMS": 10000}
            if clean_uri.startswith("mongodb+srv://"):
                client_kwargs["tlsCAFile"] = certifi.where()

            mongo_client = MongoClient(clean_uri, **client_kwargs)
            mongo_client.admin.command("ping")
            mongo_db = mongo_client[resolved_db]

        for model in iter_ordered_models():
            table_name = model._meta.db_table
            if table_name == "django_session" and not include_sessions:
                continue

            docs = build_documents_for_model(sqlite_conn, model)
            source_count = len(docs)

            if dry_run or source_count == 0:
                summary[table_name] = {
                    "source": source_count,
                    "target": source_count if not dry_run else 0,
                    "dry_run": dry_run,
                }
                continue

            ops = [ReplaceOne({"_id": doc["_id"]}, doc, upsert=True) for doc in docs]
            mongo_db[table_name].bulk_write(ops, ordered=False)
            target_count = mongo_db[table_name].count_documents({})
            summary[table_name] = {
                "source": source_count,
                "target": target_count,
                "dry_run": False,
            }
    finally:
        sqlite_conn.close()
        if mongo_client is not None:
            mongo_client.close()

    return summary


def main():
    parser = argparse.ArgumentParser(description="Migrate CareerHub SQLite data to MongoDB Atlas.")
    parser.add_argument(
        "--sqlite-path",
        type=Path,
        default=BASE_DIR / "db.sqlite3",
        help="Path to source SQLite database (default: db.sqlite3).",
    )
    parser.add_argument(
        "--mongodb-uri",
        default=os.environ.get("MONGODB_URI", ""),
        help="Target MongoDB Atlas connection string (defaults to MONGODB_URI env var).",
    )
    parser.add_argument(
        "--db-name",
        default=os.environ.get("MONGODB_DB_NAME", ""),
        help="Optional target database name override.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate SQLite reading and BSON conversion without writing to MongoDB.",
    )
    parser.add_argument(
        "--include-sessions",
        action="store_true",
        help="Also migrate active django_session rows.",
    )
    args = parser.parse_args()

    if not args.dry_run and not args.mongodb_uri:
        print("Error: --mongodb-uri or MONGODB_URI environment variable is required unless --dry-run is set.", file=sys.stderr)
        sys.exit(2)

    summary = migrate_sqlite_to_mongodb(
        sqlite_path=args.sqlite_path,
        mongodb_uri=args.mongodb_uri,
        db_name=args.db_name,
        dry_run=args.dry_run,
        include_sessions=args.include_sessions,
    )
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
