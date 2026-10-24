# Career Opportunities & Professional Development Portal

A production-ready web platform for private-sector jobs, internships, tech courses, and career development resources.

## Architectural Stack
- **Backend**: Python 3.12 / Django 5.x
- **Database**: PostgreSQL 16
- **Frontend**: Django Templates / Bootstrap 5.3 / Vanilla JS
- **Static Assets**: WhiteNoise
- **Media Assets**: Cloudinary / AWS S3
- **Hosting Target**: Render / Railway with Cloudflare Edge Security

## Why We Need This

### Why split settings?

Standard Django projects often put all configuration in a single `settings.py`. Production needs strict HTTPS and secure cookies, while local development benefits from clear debug error messages. Splitting settings keeps each environment's configuration separate and reduces the risk of accidental overrides.

### Why use django-environ?

`django-environ` reads environment variables from a local `.env` file during development and from cloud environment settings in production. This keeps secrets out of the repository while allowing the same settings code to work across environments.

## Step-by-Step Implementation

### 1. Activate the virtual environment

From the project root in PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

The prompt should show `(.venv)`. If PowerShell blocks the activation script, use the environment's Python directly as shown in the next step.

### 2. Install and freeze dependencies

Install the project dependencies from the pinned requirements file:

```powershell
python -m pip install -r requirements.txt
python -m pip freeze
```

The environment used to create this project has Django 5.2.18 and django-environ installed. Keep `requirements.txt` as the dependency source of truth; installing Django with an upper bound below 5.2 would downgrade it.

### 3. Initialize the project configuration

The Django project has already been initialized in the repository root. The trailing dot in this command tells Django to generate the project in the current directory rather than in a nested folder:

```powershell
django-admin startproject config .
```

Do not rerun this command in the existing project. The configuration package now contains `manage.py`, `config/urls.py`, `config/asgi.py`, `config/wsgi.py`, and split settings under `config/settings/` (`base.py`, `local.py`, and `production.py`).

### 4. Create the modular settings package

This step is already complete in this project. The original settings module was moved into the `config/settings/` package and split into:

- `config/settings/__init__.py` — marks `settings` as a Python package.
- `config/settings/base.py` — shared settings.
- `config/settings/local.py` — local development settings.
- `config/settings/production.py` — production settings.

For a fresh Django project that still has `config/settings.py`, create the package and move the original settings file with:

```powershell
New-Item config\settings -ItemType Directory
Move-Item config\settings.py config\settings\base.py
New-Item config\settings\__init__.py -ItemType File
New-Item config\settings\local.py -ItemType File
New-Item config\settings\production.py -ItemType File
```

Only run these commands before creating the modular settings files; do not run them against this already-configured project.

### 5. Configure environment variables

The project root contains `.env` for local settings and `.env.example` as a safe template for other developers. `.env` is ignored by Git; `.env.example` is intended to be committed. Local settings read `DEBUG` and `ALLOWED_HOSTS` from the environment, while production keeps debug disabled.

The local `.env` should contain a private, generated `SECRET_KEY`:

```dotenv
DEBUG=True
SECRET_KEY=your-generated-private-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
```

The committed `.env.example` documents the same variables, using a placeholder instead of a real secret:

```dotenv
DEBUG=True
SECRET_KEY=replace-this-with-a-generated-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
```

These files already exist in this project. Do not recreate or overwrite `.env`; keep its generated key private. For a fresh checkout, copy the template only when `.env` does not exist, then replace the placeholder with a generated key:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

### 6. Configure shared settings

`config/settings/base.py` holds configuration shared across environments: Django apps, middleware, URL and template configuration, password validation, localization, and static/media paths. It loads `.env` values through django-environ but does not provide a fallback secret.

### 7. Configure local settings

`config/settings/local.py` imports the shared settings and reads `DEBUG`, `SECRET_KEY`, allowed hosts, and `DATABASE_URL` from the environment. Local development defaults to SQLite. `SECRET_KEY` is required; do not use a hardcoded development key as a fallback.

### 8. Configure production settings

`config/settings/production.py` is the deployment settings module. It reads `SECRET_KEY`, `ALLOWED_HOSTS`, and `DATABASE_URL` from environment variables, keeps `DEBUG` disabled, and enables HTTPS redirects and secure session/CSRF cookies. Configure these values in the hosting provider's environment settings; do not copy the local `.env` file to production.

### 9. Set Django entrypoint defaults

The root `manage.py` and the `config/wsgi.py` and `config/asgi.py` entrypoints default to `config.settings.local`. Production deployments should explicitly set `DJANGO_SETTINGS_MODULE=config.settings.production`.

### 10. Keep template and static directories

The `templates/` and `static/` directories are present because they are referenced by the shared settings. `.gitkeep` files preserve these otherwise-empty directories in Git; replace or supplement them with project assets as development continues.

## Verification and Publishing

Run Django's system check from the project root:

```powershell
python manage.py check
```

Expected output:

```text
System check identified no issues (0 silenced).
```

Before committing, stage and review the changes. Confirm `.env` is not staged; commit `.env.example` instead:

```powershell
git add .
git status
git diff --cached --name-only
```

Then commit and push the current branch:

```powershell
git commit -m "feat: initialize django 5 with modular settings and environment variables"
git push
```

## Render Deployment

Create a Render PostgreSQL database and web service in the same region. Configure
the web service to build with `./build.sh`; the script installs dependencies,
collects static assets for WhiteNoise, and applies migrations. Start the service
with:

```text
gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 60
```

The repository `Procfile` contains the same web command. Set
`DJANGO_SETTINGS_MODULE=config.settings.production` and `PYTHON_VERSION=3.12.2`
in the service environment, then configure:

- `DATABASE_URL` with the database's **internal** PostgreSQL URL. Production
  settings require PostgreSQL and enforce SSL; they do not fall back to SQLite.
- `DJANGO_SECRET_KEY` with a generated secret of at least 50 characters.
- `DJANGO_ALLOWED_HOSTS` with the Render hostname (for example, `.onrender.com`)
  and any custom domain.
- Production settings trust `https://*.onrender.com` for CSRF by default.
  Set `DJANGO_CSRF_TRUSTED_ORIGINS` to include the HTTPS origin for each custom
  domain.
- `DJANGO_ADMIN_URL` with a private path of at least 12 characters.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
  `CLOUDINARY_API_SECRET` for persistent uploaded media.

Keep these values in Render's environment settings, not in `.env.example` or
source control. The production deployment check currently reports the two
intentional HSTS advisories for subdomain coverage and browser preload; enable
those only after confirming every affected domain is HTTPS-only.

After the first successful deployment, open the web service's Shell in Render
and run the following commands to create the default content categories and an
administrator account:

```sh
python manage.py seed_categories
python manage.py createsuperuser
```

`seed_categories` is safe to rerun; it only creates missing categories.
`createsuperuser` prompts for credentials interactively, so passwords are not
stored in the repository or environment configuration. Do not run it as part
of the build script.

## Hosting Platform Fit

This project is configured for a conventional, long-running Django deployment:
Gunicorn serves `config.wsgi:application`, `build.sh` installs dependencies,
collects static files, applies migrations, and creates the database cache
table. Production media is stored in Cloudinary, while PostgreSQL and the
database-backed cache are external persistent services. Render is the
documented target; Railway can also run this architecture, but requires its
own service and environment configuration.

Vercel is **technically capable of running Django**: its [Python runtime
supports WSGI and ASGI applications](https://vercel.com/docs/functions/runtimes/python),
and it has a [Django deployment
guide](https://vercel.com/docs/frameworks/full-stack/django). However, those
applications run as Vercel Functions rather than as the persistent Gunicorn
service configured here. Moving this project to Vercel would require adapting
and validating the entry point, build/deployment flow, static file delivery,
database connection strategy, cache setup, and operational commands; this
repository currently has no Vercel-specific deployment configuration.

Keep these trade-offs in mind before choosing a serverless deployment:

- **Admin and management commands:** Vercel does not provide the same
  always-available service shell documented above. Migrations, category
  seeding, and administrator creation can still be run from a trusted local or
  CI environment with secure production database access; do not expose an
  unauthenticated command endpoint or run database migrations independently
  for every preview deployment.
- **Database connections:** Function concurrency and instance reuse do not
  translate into a fixed one-function-per-visitor or one-connection-per-request
  ratio. Nevertheless, scaling web functions can exceed a PostgreSQL
  connection limit if application connections are not bounded. This project's
  production configuration uses persistent Django connections
  (`CONN_MAX_AGE=600`); a Vercel migration must explicitly test connection
  counts and may need a provider-supported pooler and adjusted connection
  lifetime.
- **Execution and filesystem:** Vercel functions have plan- and
  configuration-dependent execution limits and can have cold-start latency;
  the fixed 10–15 second limit in older deployment advice is not generally
  accurate. Function filesystems are not durable storage. Cloudinary already
  provides persistent media for this project, but static asset routing and
  collection still need a platform-appropriate configuration.
- **Netlify:** Netlify Functions are request/event handlers, not a
  long-running Gunicorn service. Netlify can host static frontends and
  serverless functions, but this repository has no Netlify adapter or
  deployment configuration for its full Django application. Treat it as
  unsuitable for the current deployment without a deliberate serverless
  adaptation; do not rely on the blanket claim that Netlify only serves static
  files.

For this repository's current operational model—including a Django admin,
management commands, PostgreSQL, and a persistent web process—Render remains
the recommended and documented choice. Reassess platform limits and plans
against their current official documentation before migrating.

## Testing and QA

Run the complete automated regression suite and Django configuration checks
from the project root:

```powershell
python manage.py test
python manage.py check
python manage.py makemigrations --check --dry-run
```

The suite covers model slug generation and collisions, expiration, public
listing filters, draft access control, JSON-LD, management commands, and
`robots.txt`/`sitemap.xml`. Before release, also smoke-test admin login and
content creation, uploaded media, application links, and layouts at mobile,
tablet, and desktop widths. The SEO endpoints are available at `/robots.txt`
and `/sitemap.xml`.

The homepage newsletter form stores normalized, validated email addresses in
the `NewsletterSubscriber` admin list. Apply migrations after updating the
project. Email delivery is not configured; the form currently captures
subscribers only. Signup attempts are limited to five per client IP in a
one-hour window using the shared database cache; `build.sh` creates its cache
table after migrations. The rate limiter reads the first address in
`X-Forwarded-For`, so production traffic must pass through a trusted proxy that
sets or sanitizes that header.

Company websites, job and internship application links, and course enrollment
links accept only HTTP(S) URLs. Application and enrollment redirects also
recheck stored URLs before redirecting, and companies with linked jobs or
internships are protected from deletion.

## Analytics, Search Console, and Publishing

Analytics and Search Console integration are optional. Configure these values
in the local `.env` file or the production service environment:

- `GA_TRACKING_ID`: a GA4 measurement ID in the form `G-XXXXXXXXXX`. When set,
  the base template loads GA4, sends page views with IP anonymization, and
  reports job, internship, and course CTA clicks as outbound lead events. The
  event includes the validated external destination URL; the portal's
  application/enrollment redirect endpoints continue to record click counts.
- `GOOGLE_SITE_VERIFICATION`: the verification token from Search Console's
  HTML-tag method (the value of the meta tag's `content` attribute). When set,
  it is rendered as a verification meta tag on every page. Both values are
  blank by default and should be configured in Render's environment settings
  rather than committed with real values.

To verify the site with Google, add the deployed HTTPS domain as a URL-prefix
property in [Google Search Console](https://search.google.com/search-console),
choose the HTML-tag method, and set the supplied token as
`GOOGLE_SITE_VERIFICATION`. Deploy the setting, then complete verification in
Search Console. Under **Sitemaps**, submit `sitemap.xml` (the complete URL is
`https://your-domain.example/sitemap.xml`). The sitemap is generated by Django;
Google's discovery and indexing timing is not guaranteed by submission.

For the daily publishing workflow, sign in at the configured private admin
path (`DJANGO_ADMIN_URL`) and create or update entries in Jobs, Internships,
Courses, or Articles. Select an existing company or create one, complete the
required content and HTTP(S) destination fields, and mark the entry published
using its status field. Save, then verify the public detail page, listing,
search, and sitemap. Job and internship records need an application deadline;
course and article records use their own provider/category and content fields.
Do not publish sample employers, placeholder links, or unverified opportunities
as real listings. Search Console verification, sitemap submission, and
production content publication require access to the live Google and admin
accounts and must be completed there.

## Common Errors & Fixes

- **`ModuleNotFoundError: No module named 'environ'`** — activate `.venv` and install the dependencies with `python -m pip install -r requirements.txt`.
- **`ImproperlyConfigured: Set the SECRET_KEY environment variable`** — ensure the project-root `.env` exists and contains a non-empty `SECRET_KEY=...` line without spaces around `=`.

## Day 4: PostgreSQL Integration and Database Mechanics

Django reads the database connection from `DATABASE_URL`. Local development defaults to `sqlite:///db.sqlite3`, so no database server is needed to run migrations. For PostgreSQL, use a URL such as `postgres://USER:PASSWORD@HOST:5432/jobportal_db`; hosting providers should supply this value through their environment settings. PostgreSQL is suitable for production workloads that need concurrent reads and writes and database features beyond SQLite.

The Python environment uses `psycopg2-binary` as Django's PostgreSQL adapter. Install and freeze dependencies with:

```powershell
python -m pip install -r requirements.txt
python -m pip freeze
```

Set `DATABASE_URL` in the ignored local `.env` file. For local SQLite:

```dotenv
DATABASE_URL=sqlite:///db.sqlite3
```

For PostgreSQL, use the actual connection URL supplied by your database provider. Do not put real database credentials in `.env.example` or commit them. The example file defaults to SQLite and includes a commented PostgreSQL URL format.

Run the migrations and verify the project:

```powershell
python manage.py check
python manage.py migrate
python manage.py showmigrations
```

The foundational Django migrations have already been applied to the local SQLite database. Create an administrative account interactively when ready:

```powershell
python manage.py createsuperuser
```

Choose and enter your own username, email, and strong password in the terminal; credentials are not stored in project files. Then start the local server with `python manage.py runserver` and open `http://127.0.0.1:8000/admin/`.

Before committing the database setup, confirm `.env` is ignored and not staged:

```powershell
git add .
git status
git diff --cached --name-only
git commit -m "feat: configure dynamic database url parsing and PostgreSQL adapter"
git push
```

## Local Development Setup

### 1. Environment Activation
```bash
python -m venv .venv
source .venv/bin/activate
# Windows: .venv\Scripts\Activate.ps1
```

### 2. Dependency Installation
```bash
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

After copying the template, replace its `SECRET_KEY` placeholder with a generated private key.

### 3. Database Initialisation
```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The local settings use SQLite. For deployment, set `DJANGO_SETTINGS_MODULE=config.settings.production` and provide `SECRET_KEY`, `DATABASE_URL`, and `ALLOWED_HOSTS` as environment variables.

---

### 4. Code & Architecture Breakdown

1. **Why is `.venv` named with a leading dot?**
   In Unix-based operating systems (macOS and Linux), a leading dot marks a directory or file as hidden. This keeps your workspace clean and prevents text editors from scanning thousands of internal library files when you search your codebase.

2. **Why does `.gitignore` include `*.sqlite3` and `.env`?**
   - `.env` contains database passwords, Django's cryptographic `SECRET_KEY`, and API keys. Pushing this to a remote Git repository exposes your credentials to scraping bots.
   - `*.sqlite3` ensures that local testing data is not accidentally committed to version control, which could overwrite production data during deployments.

---

### 5. Verification Checklist

Run these checks in your terminal to verify your setup:

1. **Virtual Environment Active**:
   ```bash
   which python
   ```

(Windows: where python)

**Expected Output:** Must show the path to your project folder (e.g., /Users/username/jobportal/.venv/bin/python), **not** /usr/bin/python or a global path.

---

### 6. Common Errors & Fixes
