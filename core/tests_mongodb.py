import datetime
import json
import os
import re
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path

from bson import Int64, ObjectId
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase, TestCase
from django.urls import reverse

from articles.models import CareerArticle, ResourceCategory
from companies.models import Company
from core.db_mode import build_mongodb_database_config
from core.models import AdminAuthorizedEmail, CourseInternshipRequest
from courses.models import Course, CourseCategory
from internships.models import Internship, InternshipCategory
from jobs.models import Job, JobCategory

BASE_DIR = Path(__file__).resolve().parent.parent


class MongoProductionSettingsTests(SimpleTestCase):
    def _eval_production_settings(self, extra_env):
        env = os.environ.copy()
        for key in (
            "MONGODB_URI",
            "MONGODB_DB_NAME",
            "DATABASE_URL",
            "SECRET_KEY",
            "DJANGO_SECRET_KEY",
            "ALLOWED_HOSTS",
            "DJANGO_ALLOWED_HOSTS",
            "VERCEL",
            "VERCEL_URL",
        ):
            env.pop(key, None)
        env.update(extra_env)
        env["DJANGO_SETTINGS_MODULE"] = "config.settings.production"

        script = (
            "import json, django; from django.conf import settings; "
            "print(json.dumps({"
            "'debug': settings.DEBUG, "
            "'engine': settings.DATABASES['default']['ENGINE'], "
            "'name': settings.DATABASES['default']['NAME'], "
            "'host': settings.DATABASES['default']['HOST'], "
            "'options': {k: str(v) for k, v in settings.DATABASES['default']['OPTIONS'].items()}, "
            "'cache': settings.CACHES['default']['BACKEND'], "
            "'auto_field': settings.DEFAULT_AUTO_FIELD, "
            "'routers': settings.DATABASE_ROUTERS, "
            "'migration_modules': dict(settings.MIGRATION_MODULES), "
            "'cors_regexes': settings.CORS_ALLOWED_ORIGIN_REGEXES, "
            "'csrf_origins': settings.CSRF_TRUSTED_ORIGINS"
            "}))"
        )
        return subprocess.run(
            [sys.executable, "-c", script],
            cwd=str(BASE_DIR),
            env=env,
            capture_output=True,
            text=True,
        )

    def test_production_requires_mongodb_uri(self):
        proc = self._eval_production_settings(
            {
                "DJANGO_SECRET_KEY": "x" * 60,
                "DJANGO_ALLOWED_HOSTS": "careerhub.vercel.app",
                "DJANGO_ADMIN_URL": "ops-portal-center/",
            }
        )
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("MONGODB_URI", proc.stderr)

    def test_production_rejects_non_mongo_uri(self):
        proc = self._eval_production_settings(
            {
                "MONGODB_URI": "postgres://user:pass@localhost:5432/db",
                "DJANGO_SECRET_KEY": "x" * 60,
                "DJANGO_ALLOWED_HOSTS": "careerhub.vercel.app",
                "DJANGO_ADMIN_URL": "ops-portal-center/",
            }
        )
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("MONGODB_URI", proc.stderr)

    def test_production_configures_mongodb_atlas_pool_and_security(self):
        proc = self._eval_production_settings(
            {
                "MONGODB_URI": "mongodb+srv://user:secret@cluster0.mongodb.net/careerhub_prod?retryWrites=true",
                "DJANGO_SECRET_KEY": "prod-secret-key-at-least-fifty-characters-long-1234567890",
                "DJANGO_ALLOWED_HOSTS": "careerhub.vercel.app",
                "DJANGO_ADMIN_URL": "ops-portal-center/",
                "VERCEL": "1",
                "VERCEL_URL": "careerhub-preview.vercel.app",
            }
        )
        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        data = json.loads(proc.stdout.strip())
        self.assertFalse(data["debug"])
        self.assertEqual(data["engine"], "django_mongodb_backend")
        self.assertEqual(data["name"], "careerhub_prod")
        self.assertEqual(data["cache"], "core.cache.MongoDBCache")
        self.assertEqual(data["auto_field"], "django_mongodb_backend.fields.ObjectIdAutoField")
        self.assertEqual(data["routers"], ["django_mongodb_backend.routers.MongoRouter"])
        self.assertEqual(data["options"]["maxPoolSize"], "10")
        self.assertEqual(data["options"]["minPoolSize"], "1")
        self.assertEqual(data["options"]["tls"], "True")
        self.assertTrue(data["options"]["tlsCAFile"])
        self.assertIn("https://careerhub-preview.vercel.app", data["csrf_origins"])
        self.assertIn("jobs", data["migration_modules"])

    def test_build_mongodb_database_config_overrides_db_name(self):
        cfg = build_mongodb_database_config(
            "mongodb+srv://u:p@cluster0.mongodb.net/?retryWrites=true",
            db_name_override="custom_db",
        )
        self.assertEqual(cfg["ENGINE"], "django_mongodb_backend")
        self.assertEqual(cfg["NAME"], "custom_db")
        self.assertTrue(cfg["OPTIONS"]["tls"])


class MongoMigrationsAndMQLCompilerTests(SimpleTestCase):
    def test_all_mongo_migrations_use_objectid_autofield_and_no_bigautofield(self):
        mig_root = BASE_DIR / "mongo_migrations"
        files = list(mig_root.glob("*/0001_initial.py"))
        self.assertGreaterEqual(len(files), 10)
        for path in files:
            content = path.read_text(encoding="utf-8")
            self.assertNotIn("BigAutoField", content, msg=f"Unexpected BigAutoField in {path}")
            if path.parent.name != "sessions":
                self.assertIn("ObjectIdAutoField", content, msg=f"Missing ObjectIdAutoField in {path}")

    def test_django_mongodb_backend_compiles_core_queries_without_sql_errors(self):
        from django_mongodb_backend.base import DatabaseWrapper

        wrapper = DatabaseWrapper(
            {
                "ENGINE": "django_mongodb_backend",
                "NAME": "careerhub_mql_test",
                "HOST": "mongodb://127.0.0.1:27017/careerhub_mql_test",
                "OPTIONS": {},
                "TIME_ZONE": "UTC",
                "CONN_MAX_AGE": 0,
                "CONN_HEALTH_CHECKS": False,
                "AUTOCOMMIT": True,
                "ATOMIC_REQUESTS": False,
            }
        )

        querysets = [
            Job.objects.active().select_related("company", "category"),
            Internship.objects.active().select_related("company", "category"),
            Course.objects.filter(status=Course.Status.PUBLISHED).select_related("category"),
            CareerArticle.objects.published().select_related("category"),
            CourseInternshipRequest.objects.filter(created_at__gte=datetime.datetime(2026, 1, 1)),
            AdminAuthorizedEmail.objects.filter(email__iexact="ops@careerhub.io", is_active=True),
        ]
        for qs in querysets:
            compiler = wrapper.ops.compiler("SQLCompiler")(qs.query, wrapper, using="default")
            mongo_query = compiler.build_query()
            self.assertIsNotNone(mongo_query)

    def test_admin_detail_routes_accept_24_char_objectid_strings(self):
        oid = str(ObjectId())
        for route_name in (
            "admin_course_detail_api",
            "admin_job_detail_api",
            "admin_internship_detail_api",
            "admin_resource_detail_api",
            "admin_request_action_api",
            "admin_subscriber_detail_api",
            "admin_settings_admin_detail_api",
        ):
            url = reverse(route_name, args=[oid])
            self.assertIn(oid, url)


class SQLiteToMongoMigrationScriptTests(TestCase):
    def test_deterministic_objectid_mapping_preserves_foreign_keys(self):
        from scripts.migrate_sqlite_to_mongodb import (
            build_documents_for_model,
            deterministic_object_id,
        )

        company = Company.objects.create(name="Northstar Labs", is_verified=True)
        cat = JobCategory.objects.create(name="Backend Engineering")
        job = Job.objects.create(
            company=company,
            category=cat,
            title="Python Backend Engineer",
            location="Remote",
            salary="$110k",
            skills="Python, MongoDB",
            description="Build scalable APIs.",
            application_url="https://example.com/apply",
            status=Job.Status.PUBLISHED,
        )

        with tempfile.NamedTemporaryFile(suffix=".sqlite3", delete=False) as tmp:
            tmp_path = Path(tmp.name)

        try:
            conn = sqlite3.connect(str(tmp_path))
            conn.execute(
                'CREATE TABLE "companies_company" ('
                '"id" integer PRIMARY KEY, "name" text, "slug" text, "logo" text, '
                '"website" text, "location" text, "about" text, "is_verified" integer, '
                '"created_at" text, "updated_at" text)'
            )
            conn.execute(
                'INSERT INTO "companies_company" VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                (
                    company.pk,
                    company.name,
                    company.slug,
                    "",
                    "",
                    "",
                    "",
                    1,
                    "2026-12-22T10:00:00+00:00",
                    "2026-12-22T10:00:00+00:00",
                ),
            )
            conn.execute(
                'CREATE TABLE "jobs_job" ('
                '"id" integer PRIMARY KEY, "company_id" integer, "category_id" integer, '
                '"title" text, "slug" text, "job_type" text, "work_mode" text, '
                '"experience_level" text, "location" text, "salary" text, "qualification" text, '
                '"skills" text, "description" text, "responsibilities" text, "requirements" text, '
                '"application_url" text, "deadline" text, "posted_date" text, "is_featured" integer, '
                '"status" text, "view_count" integer, "application_clicks" integer, '
                '"created_at" text, "updated_at" text)'
            )
            conn.execute(
                'INSERT INTO "jobs_job" VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                (
                    job.pk,
                    company.pk,
                    cat.pk,
                    job.title,
                    job.slug,
                    job.job_type,
                    job.work_mode,
                    job.experience_level,
                    job.location,
                    job.salary,
                    "",
                    job.skills,
                    job.description,
                    "",
                    "",
                    job.application_url,
                    None,
                    "2026-12-22",
                    0,
                    job.status,
                    5,
                    2,
                    "2026-12-22T10:00:00+00:00",
                    "2026-12-22T10:00:00+00:00",
                ),
            )
            conn.commit()

            company_docs = build_documents_for_model(conn, Company)
            job_docs = build_documents_for_model(conn, Job)
            conn.close()

            self.assertEqual(len(company_docs), 1)
            self.assertEqual(len(job_docs), 1)
            self.assertEqual(
                company_docs[0]["_id"],
                deterministic_object_id("companies_company", company.pk),
            )
            self.assertEqual(job_docs[0]["company_id"], company_docs[0]["_id"])
            self.assertEqual(
                job_docs[0]["category_id"],
                deterministic_object_id("jobs_jobcategory", cat.pk),
            )
            self.assertIsInstance(job_docs[0]["view_count"], Int64)
            self.assertEqual(job_docs[0]["is_featured"], False)
        finally:
            tmp_path.unlink(missing_ok=True)


class _InMemoryMongoCollection:
    def __init__(self):
        self.docs = {}
        self.indexes = []

    def create_index(self, keys, **kwargs):
        self.indexes.append((keys, kwargs))

    def find_one(self, query):
        return self.docs.get(query["_id"])

    def replace_one(self, query, doc, upsert=False):
        self.docs[query["_id"]] = dict(doc)

    def update_one(self, query, update):
        doc = self.docs.get(query["_id"])
        if doc and "$set" in update:
            doc.update(update["$set"])

    def delete_one(self, query):
        existed = query["_id"] in self.docs
        self.docs.pop(query["_id"], None)

        class _Res:
            deleted_count = 1 if existed else 0

        return _Res()

    def delete_many(self, query):
        self.docs.clear()


class MongoDBCacheAndDeploymentConfigTests(SimpleTestCase):
    def test_mongodb_cache_set_get_add_incr_delete_and_expiry(self):
        from core.cache import MongoDBCache

        cache_backend = MongoDBCache("django_cache", {})
        fake_coll = _InMemoryMongoCollection()
        cache_backend._get_collection = lambda: fake_coll

        cache_backend.set("otp_test", {"code": "123456"}, timeout=120)
        self.assertEqual(cache_backend.get("otp_test"), {"code": "123456"})
        self.assertFalse(cache_backend.add("otp_test", {"code": "999999"}, timeout=120))

        cache_backend.set("rate_key", 1, timeout=120)
        self.assertEqual(cache_backend.incr("rate_key", 2), 3)
        self.assertEqual(cache_backend.get("rate_key"), 3)

        self.assertTrue(cache_backend.delete("otp_test"))
        self.assertIsNone(cache_backend.get("otp_test"))

    def test_vercel_and_requirements_exclude_postgres_and_sqlite_deps(self):
        vercel_cfg = json.loads((BASE_DIR / "vercel.json").read_text(encoding="utf-8"))
        self.assertEqual(vercel_cfg.get("framework"), "django")

        reqs = (BASE_DIR / "requirements.txt").read_text(encoding="utf-8").lower()
        self.assertIn("django-mongodb-backend", reqs)
        self.assertIn("pymongo", reqs)
        self.assertIn("django-cors-headers", reqs)
        self.assertNotIn("psycopg2", reqs)
        self.assertNotIn("dj-database-url", reqs)

        wsgi_text = (BASE_DIR / "config" / "wsgi.py").read_text(encoding="utf-8")
        self.assertIn("app = application", wsgi_text)
        self.assertNotIn("sqlite", wsgi_text.lower())

        self.assertFalse((BASE_DIR / "db.sqlite3").exists())
        local_text = (BASE_DIR / "config" / "settings" / "local.py").read_text(encoding="utf-8")
        self.assertNotIn('"NAME": BASE_DIR / "db.sqlite3"', local_text)
