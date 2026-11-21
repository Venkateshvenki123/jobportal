# Career Opportunities & Professional Development Portal

[![Release](https://img.shields.io/badge/release-v1.0.0-indigo.svg)](https://github.com/Venkateshvenki123/jobportal/releases)
[![Tests](https://img.shields.io/badge/tests-112%20passed-success.svg)](https://github.com/Venkateshvenki123/jobportal)
[![Python Version](https://img.shields.io/badge/python-3.12%2B-blue.svg)](https://www.python.org/)
[![Django Version](https://img.shields.io/badge/django-5.x-green.svg)](https://www.djangoproject.com/)
[![PostgreSQL](https://img.shields.io/badge/database-PostgreSQL%2016-336791.svg)](https://www.postgresql.org/)
[![Frontend](https://img.shields.io/badge/frontend-Bootstrap%205.3-7952B3.svg)](https://getbootstrap.com/)
[![Deployment](https://img.shields.io/badge/deploy-Render-black.svg)](https://render.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A production-ready web platform for private-sector jobs, internships, tech courses, and career development resources. Designed with modular configuration, enterprise-grade security standards, structured SEO schemas, and automated deployment pipelines.

---

## Table of Contents

- [Architectural Stack](#architectural-stack)
- [Project Architecture & Philosophy](#project-architecture--philosophy)
- [Repository Directory Structure](#repository-directory-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Database Mechanics & Migrations](#database-mechanics--migrations)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [SEO, Analytics & Search Console](#seo-analytics--search-console)
- [Render Deployment Guide](#render-deployment-guide)
- [Hosting Platform Comparison](#hosting-platform-comparison)
- [Verification Checklist](#verification-checklist)
- [Common Errors & Fixes](#common-errors--fixes)
- [Daily Publishing Workflow](#daily-publishing-workflow)
- [License](#license)

---

## Architectural Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Framework** | Python 3.12 / Django 5.x | Core application logic, ORM, and admin engine |
| **Configuration** | `django-environ` | 12-factor application environment management |
| **Database** | PostgreSQL 16 (Prod) / SQLite3 (Local) | Persistent relational data store |
| **Frontend** | Django Templates / Bootstrap 5.3 / Vanilla JS | Responsive, accessible UI without heavy SPA build tools |
| **Static Assets** | WhiteNoise with Brotli compression | Self-contained static asset serving directly from WSGI |
| **Media Assets** | Cloudinary / AWS S3 | Durable object storage for uploaded company logos & resumes |
| **Application Server**| Gunicorn (`config.wsgi:application`) | Production WSGI HTTP server |
| **Hosting Target** | Render / Railway with Cloudflare Edge | Continuous deployment with automated SSL and edge security |

---

## Project Architecture & Philosophy

### Why Split Settings?
Standard Django projects typically place all configuration within a single monolithic `settings.py`. This risks exposing development credentials or accidentally toggling `DEBUG = True` in production. 

This repository splits settings into a dedicated `config/settings/` package:
- **`base.py`**: Shared configuration (installed apps, middleware, password validators, templates, internationalization).
- **`local.py`**: Local development environment (enables debug toolbar, local SQLite database, relaxed cookie policies, console email backend).
- **`production.py`**: Hardened production environment (enforces HTTPS redirects, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, HSTS headers, WhiteNoise caching, and external PostgreSQL).

### Why Use `django-environ`?
`django-environ` enforces 12-factor app architecture by parsing environmental variables from system parameters or an ignored `.env` file. It parses types safely (`env.bool()`, `env.list()`, `env.db()`), preventing secrets from leaking into Git history.

---

## Repository Directory Structure

```text
├── config/
│   ├── settings/
│   │   ├── __init__.py
│   │   ├── base.py           # Shared settings across all environments
│   │   ├── local.py          # Local development overrides (SQLite, DEBUG=True)
│   │   └── production.py     # Production settings (SSL, PostgreSQL, WhiteNoise)
│   ├── asgi.py
│   ├── urls.py               # Main URL router
│   └── wsgi.py               # Production entrypoint
├── templates/                # Global HTML templates
│   ├── base.html
│   └── components/
├── static/                   # Project-wide static CSS/JS/images
├── build.sh                  # Render deployment build script
├── Procfile                  # Process file for Gunicorn web server
├── manage.py                 # Django command-line utility
├── requirements.txt          # Pinned production and local dependencies
├── .env.example              # Sanitized template for environment variables
├── .gitignore                # Excludes .env, *.sqlite3, __pycache__, etc.
└── README.md
```

---

## Local Development Setup

### 1. Clone & Navigate
```bash
git clone https://github.com/<your-username>/career-portal.git
cd career-portal
```

### 2. Activate Virtual Environment

**Windows (PowerShell):**
```powershell
python -m venv .venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.venv\Scripts\Activate.ps1
```

**macOS / Linux (Bash):**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies
```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### 4. Configure Environment Variables
Copy the template to create your ignored local `.env` file:

**Windows (PowerShell):**
```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

**macOS / Linux (Bash):**
```bash
cp -n .env.example .env
```

Generate a secure secret key and set it in `.env`:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Open `.env` and verify your local settings:
```dotenv
DEBUG=True
SECRET_KEY=your-generated-50-character-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1,[::1]
DATABASE_URL=sqlite:///db.sqlite3
```

### 5. Run Migrations & Start Server
```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000) for the portal and [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) for the admin interface.

---

## Environment Variables

| Variable | Description | Required in Prod? | Default |
| :--- | :--- | :--- | :--- |
| `DEBUG` | Enables/disables debug mode | **No** (forced `False` in prod) | `False` |
| `DJANGO_SETTINGS_MODULE` | Active settings module | **Yes** | `config.settings.local` |
| `SECRET_KEY` / `DJANGO_SECRET_KEY` | Cryptographic signing key (>= 50 chars) | **Yes** | *None* |
| `DATABASE_URL` | Database connection URL | **Yes** | `sqlite:///db.sqlite3` |
| `ALLOWED_HOSTS` / `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hostnames | **Yes** | `localhost,127.0.0.1` |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Trusted origins for HTTPS CSRF checks | **Yes** | `https://*.onrender.com` |
| `DJANGO_ADMIN_URL` | Obfuscated private Django admin path | **Yes** | `admin/` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name for media assets | Optional | *None* |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Optional | *None* |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Optional | *None* |
| `GA_TRACKING_ID` | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) | Optional | *None* |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console verification token | Optional | *None* |

---

## Database Mechanics & Migrations

### Dynamic URL Resolution
Database connections are parsed using `environ.Env.db_url_config()`:
- **Local Dev**: Defaults to `sqlite:///db.sqlite3` without needing a local PostgreSQL server.
- **Production**: Requires PostgreSQL (`postgres://USER:PASSWORD@HOST:5432/DB_NAME`) with enforced SSL.

```powershell
# Check migration status
python manage.py showmigrations

# Create migration files after schema edits
python manage.py makemigrations

# Apply migrations
python manage.py migrate
```

> [!IMPORTANT]
> Always verify `.env` and `*.sqlite3` files remain excluded from Git staging before committing:
> ```powershell
> git status
> git diff --cached --name-only
> ```

---

## Testing & Quality Assurance

Run the automated regression test suite and configuration validation:

```powershell
# 1. Run unit and integration tests
python manage.py test

# 2. Validate configuration without running the server
python manage.py check

# 3. Dry-run schema validation (detects unmigrated models)
python manage.py makemigrations --check --dry-run
```

### Test Suite Coverage
- **Model Slugs**: Automatic slug generation, uniqueness checks, and collision recovery.
- **Listing Lifecycles**: Application deadlines, draft access controls, and published status filters.
- **SEO & Feeds**: JSON-LD schema validity, `/robots.txt`, and `/sitemap.xml`.
- **Newsletter Rate Limiting**: Shared database-cache limiter allowing at most 5 signups per client IP per hour (`X-Forwarded-For` proxy sanitization).
- **Referential Integrity**: Companies with active jobs/internships are protected against cascading deletion (`on_delete=models.PROTECT`).

---

## SEO, Analytics & Search Console

### Structured Data & Sitemaps
- **Google Search Console**: Set `GOOGLE_SITE_VERIFICATION` in the environment to render verification meta tags on all templates.
- **Dynamic Sitemap**: Accessible at `/sitemap.xml`. Automatically includes all active jobs, internships, courses, and career articles.
- **Robots.txt**: Accessible at `/robots.txt`. Guides search engine crawlers and points to the sitemap index.
- **JSON-LD**: Detail pages embed structured schema (`JobPosting`, `Course`, `Article`) to qualify for Google rich search results.

### Google Analytics 4 (GA4)
When `GA_TRACKING_ID` is set (format `G-XXXXXXXXXX`):
1. Loads the official GA4 snippet with IP anonymization enabled.
2. Tracks page views automatically.
3. Fires custom `outbound_lead_click` events when users click job, internship, or course outbound application links.

---

## Render Deployment Guide

### 1. Create Resources
1. Create a **PostgreSQL Database** on Render (select the same region as your web app).
2. Create a **Web Service** connected to your GitHub repository.

### 2. Configure Build & Run Commands
- **Environment**: `Python 3`
- **Build Command**: `./build.sh`
- **Start Command**:
  ```text
  gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 60
  ```

### 3. Deployment Artifacts

#### `build.sh`
```bash
#!/usr/bin/env bash
# Exit immediately if a command fails
set -o errexit

python -m pip install --upgrade pip
pip install -r requirements.txt

python manage.py collectstatic --no-input
python manage.py migrate
python manage.py createcachetable
```

#### `Procfile`
```text
web: gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 60
```

### 4. Configure Production Environment Variables
Set these values in the **Environment** tab of your Render Web Service:

- `DJANGO_SETTINGS_MODULE` = `config.settings.production`
- `PYTHON_VERSION` = `3.12.2`
- `DATABASE_URL` = *Internal Connection String from your Render PostgreSQL instance*
- `DJANGO_SECRET_KEY` = *Generated 50+ character cryptographic secret*
- `DJANGO_ALLOWED_HOSTS` = `.onrender.com,yourcustomdomain.com`
- `DJANGO_CSRF_TRUSTED_ORIGINS` = `https://*.onrender.com,https://yourcustomdomain.com`
- `DJANGO_ADMIN_URL` = *A private path with >= 12 characters (e.g. `secret-portal-admin/`)*
- `CLOUDINARY_CLOUD_NAME` = *Your Cloudinary cloud name*
- `CLOUDINARY_API_KEY` = *Your Cloudinary API key*
- `CLOUDINARY_API_SECRET` = *Your Cloudinary API secret*

### 5. Initial Post-Deploy Setup
Open the **Shell** tab in your Render dashboard and initialize content categories and your administrator account:

```bash
python manage.py seed_categories
python manage.py createsuperuser
```

---

## Hosting Platform Comparison

| Platform | Operational Model | Fit for this Project | Considerations |
| :--- | :--- | :--- | :--- |
| **Render** | Persistent Gunicorn web process + Managed PostgreSQL | **Recommended** | Native support for background tasks, persistent connection pooling (`CONN_MAX_AGE`), and direct shell access for migrations and superuser creation. |
| **Railway** | Persistent Docker/Nixpacks container | **Compatible** | Requires setting environment variables manually, but runs the identical Gunicorn/WhiteNoise architecture cleanly. |
| **Vercel** | Serverless functions (AWS Lambda wrapper) | **Requires Adaptation** | Function concurrency can saturate PostgreSQL connection limits without a pooler (PgBouncer/Neon). Lacks an interactive shell for management commands (`createsuperuser`, `seed_categories`). |
| **Netlify** | Static Edge + Serverless functions | **Not Supported** | Netlify Functions run discrete event handlers. No native runtime exists for persistent Gunicorn processes or Django management commands without custom serverless adapters. |

---

## Verification Checklist

Run these terminal checks to confirm the integrity of your local installation:

```powershell
# 1. Virtual Environment
where.exe python
# Expected: ...\.venv\Scripts\python.exe

# 2. Dependency List
python -m pip list
# Expected: Django 5.x, django-environ, psycopg2-binary, whitenoise

# 3. Environment File
Test-Path .env
# Expected: True

# 4. Django System Check
python manage.py check
# Expected: System check identified no issues (0 silenced).

# 5. Database Status
python manage.py showmigrations
# Expected: All migrations marked with [X]

# 6. Static Asset Resolution
python manage.py collectstatic --dry-run --noinput
# Expected: Clean manifest resolution without missing file exceptions
```

---

## Common Errors & Fixes

### 1. PowerShell Script Execution Policy Blocked
* **Error:** `File .venv\Scripts\Activate.ps1 cannot be loaded because running scripts is disabled on this system.`
* **Cause:** PowerShell defaults to `Restricted` script execution.
* **Fix:**
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
  .venv\Scripts\Activate.ps1
  ```

### 2. `ModuleNotFoundError: No module named 'environ'`
* **Error:** Django fails to start, citing missing `environ`.
* **Cause:** The shell is using the system Python interpreter instead of `.venv`, or `django-environ` is uninstalled.
* **Fix:**
  ```powershell
  .venv\Scripts\Activate.ps1
  python -m pip install -r requirements.txt
  ```

### 3. `ImproperlyConfigured: Set the SECRET_KEY environment variable`
* **Error:** Server crashes during settings loading.
* **Cause:** Missing `.env` file, missing `SECRET_KEY` key, or accidental spaces around `=` (e.g. `SECRET_KEY = value`).
* **Fix:** Open `.env` and verify key formatting:
  ```dotenv
  SECRET_KEY=your_generated_secret_key_without_spaces
  ```

### 4. `psycopg2` Compilation Failure on Windows (`pg_config` missing)
* **Error:** `Error: pg_config executable not found` or `Microsoft Visual C++ 14.0 is required`.
* **Cause:** Pip is trying to compile `psycopg2` from source without C++ tools or PostgreSQL development headers.
* **Fix:** Use the pre-compiled binary:
  ```powershell
  python -m pip uninstall psycopg2 -y
  python -m pip install psycopg2-binary
  ```

### 5. `OperationalError: connection to server at "localhost" failed`
* **Error:** `could not connect to server: Connection refused`.
* **Cause:** `DATABASE_URL` is configured for PostgreSQL, but PostgreSQL is not running locally.
* **Fix:** For local development without a database server, revert `.env` to SQLite:
  ```dotenv
  DATABASE_URL=sqlite:///db.sqlite3
  ```

### 6. `DisallowedHost at /`
* **Error:** `Invalid HTTP_HOST header: 'localhost:8000'. You may need to add 'localhost' to ALLOWED_HOSTS.`
* **Cause:** Request host is missing from `settings.ALLOWED_HOSTS`.
* **Fix:** Add the host to your `.env` file:
  ```dotenv
  ALLOWED_HOSTS=localhost,127.0.0.1,[::1]
  ```

### 7. WhiteNoise Missing Static Files Manifest Entry
* **Error:** `ValueError: Missing staticfiles manifest entry for 'css/styles.css'` when `DEBUG=False`.
* **Cause:** `CompressedManifestStaticFilesStorage` requires static assets to be compiled before serving.
* **Fix:** Run asset collection:
  ```powershell
  python manage.py collectstatic --noinput
  ```

### 8. CSRF Verification Failed (`Origin checking failed`)
* **Error:** `Forbidden (403): CSRF verification failed. Request aborted.` on HTTPS form posts.
* **Cause:** Django 4.0+ requires origins in `CSRF_TRUSTED_ORIGINS` for secure requests.
* **Fix:** Add your deployment domain to `config/settings/production.py` or the environment variable:
  ```text
  DJANGO_CSRF_TRUSTED_ORIGINS=https://*.onrender.com,https://yourdomain.com
  ```

### 9. Cache Table Missing for Rate Limiting
* **Error:** `django.db.utils.ProgrammingError: relation "jobportal_cache" does not exist`.
* **Cause:** The database cache backend is configured, but the cache table has not been initialized.
* **Fix:** Create the table:
  ```powershell
  python manage.py createcachetable
  ```

### 10. Render Deployment Port Binding / Timeout Failure
* **Error:** Web service fails health checks on Render.
* **Cause:** Gunicorn is bound to `127.0.0.1` or a static port instead of Render's `$PORT`.
* **Fix:** Ensure `Procfile` binds to `0.0.0.0:$PORT`:
  ```text
  web: gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 60
  ```

---

## Daily Publishing Workflow

1. **Access Admin**: Navigate to your private admin path (`/DJANGO_ADMIN_URL`).
2. **Companies**: Select an existing company or register a new one (HTTP/HTTPS website required).
3. **Listings**:
   - Create entries in **Jobs**, **Internships**, **Courses**, or **Articles**.
   - Input valid external HTTP(S) application or enrollment URLs.
   - For job and internship records, set an **Application Deadline**.
4. **Publish**: Toggle status to **Published** and save.
5. **Verify**:
   - Check the listing on the public search page.
   - Verify that `/sitemap.xml` automatically includes the new URL.
   - Check mobile and desktop viewports for responsive layout formatting.

---

## License

This project is licensed under the [MIT License](LICENSE).
