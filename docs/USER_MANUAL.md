# Career Opportunities & Professional Development Portal
## Comprehensive System Guide & Official User Manual (v1.0.0)

> **Audience:** This manual serves as the primary operational reference for both end-users (job seekers, students, and candidates) and administrative staff (superusers, recruiters, instructors, and content managers).

---

## Table of Contents

1. [Platform Overview & Architecture](#1-platform-overview--architecture)
2. [Role-Based Access Control & User Roles](#2-role-based-access-control--user-roles)
3. [Public Candidate & Student Portal Guide](#3-public-candidate--student-portal-guide)
   - [3.1 Homepage & Navigation](#31-homepage--navigation)
   - [3.2 Browsing & Applying for Jobs](#32-browsing--applying-for-jobs)
   - [3.3 Exploring Internship Programs](#33-exploring-internship-programs)
   - [3.4 Tech & Non-Tech Course Catalog](#34-tech--non-tech-course-catalog)
   - [3.5 Requesting Free Courses & Internships](#35-requesting-free-courses--internships)
4. [Administrative SaaS Workspace Manual](#4-administrative-saas-workspace-manual)
   - [4.1 Authentication & Security](#41-authentication--security)
   - [4.2 Dashboard Overview & Analytics](#42-dashboard-overview--analytics)
   - [4.3 Community Opportunity Requests & Sourcing](#43-community-opportunity-requests--sourcing)
   - [4.4 1-Click Publishing Workflow](#44-1-click-publishing-workflow)
   - [4.5 Course Management & AI Logo/Thumbnail Generation](#45-course-management--ai-logothumbnail-generation)
   - [4.6 Job & Internship Management](#46-job--internship-management)
   - [4.7 Full-Width Change List Workspace](#47-full-width-change-list-workspace)
5. [Configuration & Environment Reference](#5-configuration--environment-reference)
6. [Operational Maintenance & Troubleshooting FAQ](#6-operational-maintenance--troubleshooting-faq)

---

## 1. Platform Overview & Architecture

The **Career Opportunities & Professional Development Portal** is an enterprise-grade Django 5 web platform designed to bridge talent with private-sector employers and career training resources.

```mermaid
flowchart TD
    PublicUser["Public Visitors / Candidates"] -->|"Browse / Search"| Catalog["Jobs, Internships & Courses"]
    PublicUser -->|"Submit Request"| SourcingEngine["Free Opportunity Sourcing (/request/)"]
    
    AdminUser["Admins & Instructors"] -->|"Secure Auth"| AdminPanel["SaaS Admin Workspace (/portal-admin/)"]
    AdminPanel -->|"1-Click Publisher"| Catalog
    AdminPanel -->|"Review & Triage"| SourcingEngine
    AdminPanel -->|"Generate Media"| AIEngine["AI Thumbnail Engine (Gemini / DALL-E / SVG)"]
    
    Catalog --> Database[(PostgreSQL / SQLite3)]
    SourcingEngine --> Database
```

### Core Technological Foundations
- **Backend Core**: Python 3.12+ & Django 5.x ORM with strict query budgeting.
- **Frontend Stack**: Tailwind CSS, Bootstrap 5.3, custom 60fps micro-animations, and glassmorphic UI.
- **Admin Workspace**: Modern SaaS dashboard with persistent Dark/Light modes, clean full-width tables, and high-contrast forms.
- **AI Synthesis Engine**: Multi-tier image generation pipeline (Google Gemini Imagen ➔ OpenAI DALL-E ➔ Programmatic SVG Gradient Synthesizer).
- **Static Assets**: WhiteNoise engine with Brotli and Gzip compression.

---

## 2. Role-Based Access Control & User Roles

| Role | Access Scope | Primary Actions |
| :--- | :--- | :--- |
| **Public Candidate / Learner** | Frontend website (`/`, `/jobs/`, `/internships/`, `/courses/`, `/request/`) | Browse opportunities, search, apply to external job links, download course syllabi, submit free course/internship requests. |
| **Staff Administrator** | Admin Portal (`/portal-admin/`) with model-level permissions | Review submitted opportunity requests, publish courses, manage applicant logs, update hiring status. |
| **Super Administrator** | Full root system access | User management, security configurations, database exports, system audits, and global platform settings. |

---

## 3. Public Candidate & Student Portal Guide

### 3.1 Homepage & Navigation
- **Sticky Glassmorphic Navbar**: The top navigation bar dynamically adapts on scroll, providing quick links to **Jobs**, **Internships**, **Courses**, **Articles**, and **✨ Request**.
- **Hero Search Bar**: Type keywords (e.g. *Python*, *Remote*, *Product Design*) to immediately search all opportunities.
- **Dynamic Stats Bento Grid**: Displays verified metrics (total active positions, partner companies, student enrollments) counting smoothly on entrance.

### 3.2 Browsing & Applying for Jobs (`/jobs/`)
1. Navigate to **Jobs** via the navbar.
2. Use the **Pill Filters** to narrow roles by department (Engineering, Design, Marketing, Product).
3. Click any job card to open the **Role Detail View** featuring:
   - Full job description, required technical skills, and experience criteria.
   - Compensation breakdown and work mode badge (`Remote`, `Hybrid`, `On-Site`).
4. Click **Apply Now** to be directed securely to the employer's official application portal.

### 3.3 Exploring Internship Programs (`/internships/`)
- Internships are highlighted with stipend tags, duration details (e.g. 3 months, 6 months), and academic credit eligibility.
- Includes a dedicated **Certificate Indicator** denoting programs providing accredited industry completion certificates.

### 3.4 Tech & Non-Tech Course Catalog (`/courses/`)
- Filter courses between **All**, **Free Courses**, and **Certified Programs**.
- Each course page provides curriculum breakdowns, project milestones, prerequisites, and syllabus download buttons.
- If a desired course is missing, visitors can click the embedded **Community Request Card** to ask the team to source it.

### 3.5 Requesting Free Courses & Internships (`/request/`)
Visitors can source courses or internships that are not yet available on the site:

```mermaid
sequenceDiagram
    autonumber
    actor User as Public Visitor
    participant View as Request Form (/request/)
    participant DB as System Database
    participant Admin as Admin Panel

    User->>View: Select Track & Fill Form Details
    View->>View: Honeypot & Email Validation
    View->>DB: Persist with status = 'Pending'
    View-->>User: Display Success Confirmation Notice
    DB-->>Admin: Show pending request on Admin KPI Dashboard
```

1. Navigate to `/request/` or click **✨ Request** in the navbar.
2. Select your desired track from the 8 available categories:
   - *Free Online Courses*
   - *Technical Courses*
   - *Non-Technical Courses*
   - *Internship Opportunities*
   - *Internship Programs with Certificates*
   - *Job-Oriented Training*
   - *Skill Development Programs*
   - *Industry-Based Training*
3. Fill in:
   - **Full Name** & **Email Address** (required).
   - **Phone Number** (optional).
   - **Course or Internship Name** & **Technology / Domain** (e.g., Python, AWS, DevOps).
   - **Preferred Learning Mode** (*Online* or *Offline*).
   - **Additional Requirements** (specific topics, tools, or projects).
4. Click **Submit Opportunity Request**.
5. The system confirms:
   > *"Your request has been submitted successfully. Our team will review your request and try to make it available on our website."*

---

## 4. Administrative SaaS Workspace Manual

### 4.1 Authentication & Security
- **Admin Entrypoint**: Access the panel securely at `/portal-admin/`.
- **Dual Logout Mechanism**: Both modern HTTP POST buttons and traditional GET hyperlinks are supported, ensuring admins never get stuck on CSRF timeouts or back-navigation loops.
- **Theme Switcher**: Click the theme toggle icon in the top-right header to switch instantly between **Dark Mode** and **Light Mode**. Settings are persisted in local storage.

### 4.2 Dashboard Overview & Analytics
Upon logging in, administrators see:
1. **Real-Time KPIs**: Total candidate clicks, views, active courses, and published job listings.
2. **Hiring Funnel Graph**: Interactive visual breakdown tracking candidate transitions: *Applied ➔ Screened ➔ Interview ➔ Offer ➔ Hired*.
3. **Weekly Interview Calendar**: Time-slot grid displaying planned candidate evaluations and interviewer assignments.
4. **Opportunity Requests Widget**: Live table summarizing community requests with quick approval triggers.

### 4.3 Community Opportunity Requests & Sourcing
Access via **Community Sourcing ➔ User Requests** (`/portal-admin/core/courseinternshiprequest/`).

- **Status Lifecycle**:
  - `Pending`: Newly submitted requests awaiting team evaluation.
  - `Approved`: Vetted requests scheduled for curriculum sourcing.
  - `Published`: Completed requests converted into live courses or internships.
  - `Rejected`: Spam or duplicate requests.
- **Bulk Actions**: Select multiple requests using checkboxes to execute bulk transitions (*Mark selected as Approved*, *Mark as Rejected*, etc.).

### 4.4 1-Click Publishing Workflow
Admins can convert user requests into published opportunities in seconds:

1. Open any approved request in the admin panel.
2. In the right-hand **Opportunity Actions** panel, click:
   - **`+ Create Course from this Request`**, or
   - **`+ Create Internship from this Request`**.
3. The system automatically launches the creation changeform and **pre-populates**:
   - Course or Internship Title.
   - Technology domain as Required Skills.
   - Pricing set automatically to **Free ($0.00)**.
   - Status set to **Published**.
4. Click **Save**. The original request is automatically linked to the new item and its status updates to **Published**.

### 4.5 Course Management & AI Logo/Thumbnail Generation
Create and edit courses at `/portal-admin/courses/course/`.

- **500 Error Resolution**: The upload system utilizes safe multi-part file handlers with fallback checks.
- **Automatic AI Thumbnail Synthesis**:
  - When creating a course without an uploaded thumbnail, the system inspects available AI providers:
    1. **Google Gemini Imagen**: Enabled when `GEMINI_API_KEY` is present.
    2. **OpenAI DALL-E**: Enabled when `OPENAI_API_KEY` is present.
    3. **Programmatic SVG Synthesizer**: If no external API key is set or offline, generates a bespoke gradient thumbnail featuring domain icons and course typography.

### 4.6 Full-Width Change List Workspace
- The clunky, narrow filter sidebar (`#changelist-filter`) has been **permanently eliminated**.
- All data tables span **100% full container width**, allowing clear display of user emails, dates, action badges, and status pills without awkward horizontal wrapping.
- Table headers include sortable columns and a global search bar for instant filtering.

---

## 5. Configuration & Environment Reference

All sensitive credentials and environment toggles are managed through the root `.env` file:

```ini
# ==============================================================================
# CORE DJANGO CONFIGURATION
# ==============================================================================
DJANGO_SECRET_KEY=your-production-secret-key-here
DEBUG=False
ALLOWED_HOSTS=127.0.0.1,localhost,yourdomain.com

# ==============================================================================
# DATABASE CONFIGURATION (Leave unset for local SQLite)
# ==============================================================================
DATABASE_URL=postgresql://user:password@hostname:5432/dbname

# ==============================================================================
# AI LOGO & THUMBNAIL GENERATION (OPTIONAL)
# ==============================================================================
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
OPENAI_API_KEY=sk-proj-YourOpenAIApiKeyHere

# ==============================================================================
# STORAGE & STATIC SETTINGS
# ==============================================================================
USE_DOCKER=False
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

---

## 6. Operational Maintenance & Troubleshooting FAQ

### How to Run Automated Quality Assurance Tests
Execute the comprehensive test suite locally:
```bash
python manage.py test
```
*Current test health: 112 / 112 tests passing (100% success).*

### How to Create a Superuser
```bash
python manage.py createsuperuser
```

### What if Course Creation Fails with 500 Error?
- Ensure the `media/` directory is writable: `mkdir -p media/courses/thumbnails media/courses/syllabi`.
- If uploading large PDF syllabi, ensure file size does not exceed the 15MB upload threshold configured in `settings`.

### What if Dropdown Options are Difficult to Read in Dark Mode?
- The CSS rule in `static/admin/css/custom_admin.css` explicitly forces `[data-theme="dark"] option` to `#1e293b` background with `#f8fafc` text. Perform a hard browser refresh (`Ctrl + Shift + R`) to clear any cached CSS stylesheets.

---

*Document Version: 1.0.0 (Production Release)*  
*Repository: [Venkateshvenki123/jobportal](https://github.com/Venkateshvenki123/jobportal)*
