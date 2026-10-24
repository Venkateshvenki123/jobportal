# Career Opportunities & Professional Development Portal

A production-ready web platform for private-sector jobs, internships, tech courses, and career development resources.

## Architectural Stack
- **Backend**: Python 3.12 / Django 5.x
- **Database**: PostgreSQL 16
- **Frontend**: Django Templates / Bootstrap 5.3 / Vanilla JS
- **Static Assets**: WhiteNoise
- **Media Assets**: Cloudinary / AWS S3
- **Hosting Target**: Render / Railway with Cloudflare Edge Security

## Local Development Setup

### 1. Environment Activation
```bash
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

### 2. Dependency Installation
```bash
pip install -r requirements.txt
```

### 3. Database Initialisation
```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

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
