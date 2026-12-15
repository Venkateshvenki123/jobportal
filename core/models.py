import secrets
import string

from django.db import models

from core.utils import unique_slugify


class TimeStampedModel(models.Model):
    """
    An abstract base class model that provides self-updating
    'created_at' and 'updated_at' fields.
    """

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when the record was created",
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when the record was last modified",
    )

    class Meta:
        abstract = True


class SEOModel(models.Model):
    """An abstract base class that provides standard SEO metadata fields."""

    seo_title = models.CharField(
        max_length=70,
        blank=True,
        help_text="Optimal length: 50-60 characters for search engines.",
    )
    seo_description = models.CharField(
        max_length=160,
        blank=True,
        help_text="Optimal length: 150-160 characters for search snippet previews.",
    )

    class Meta:
        abstract = True


class NewsletterSubscriber(TimeStampedModel):
    """Stores an email address submitted through the newsletter signup form."""

    email = models.EmailField(unique=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Newsletter Subscriber"
        verbose_name_plural = "Newsletter Subscribers"

    def __str__(self):
        return self.email


class CourseInternshipRequest(TimeStampedModel):
    """
    Stores visitor requests for free courses, training tracks, and internship opportunities.
    Managed by administrators to approve, reject, or convert directly into published courses/internships.
    """

    class RequestType(models.TextChoices):
        COURSE = "Course", "Free Course"
        INTERNSHIP = "Internship", "Internship Opportunity"

    class ProgramType(models.TextChoices):
        FREE_ONLINE_COURSE = "Free Online Course", "Free Online Course"
        TECHNICAL_COURSE = "Technical Course", "Technical Course"
        NON_TECHNICAL_COURSE = "Non-Technical Course", "Non-Technical Course"
        INTERNSHIP_OPPORTUNITY = "Internship Opportunity", "Internship Opportunity"
        INTERNSHIP_WITH_CERTIFICATE = "Internship with Certificate", "Internship Program with Certificate"
        JOB_ORIENTED_TRAINING = "Job-Oriented Training", "Job-Oriented Training"
        SKILL_DEVELOPMENT = "Skill Development Program", "Skill Development Program"
        INDUSTRY_BASED_TRAINING = "Industry-Based Training", "Industry-Based Training"

    class LearningMode(models.TextChoices):
        ONLINE = "Online", "Online"
        REMOTE = "Remote", "Remote"
        HYBRID = "Hybrid", "Hybrid"
        ON_SITE = "On-site", "On-site"
        OFFLINE = "Offline", "Offline / Hybrid"

    class Status(models.TextChoices):
        PENDING = "Pending", "Pending Review"
        CLARIFICATION_NEEDED = "Clarification Needed", "Clarification Needed"
        APPROVED = "Approved", "Approved"
        REJECTED = "Rejected", "Denied"
        PUBLISHED = "Published", "Published to Website"

    tracking_code = models.CharField(
        max_length=16,
        unique=True,
        blank=True,
        db_index=True,
        verbose_name="Tracking Code",
    )
    full_name = models.CharField(max_length=150, verbose_name="Full Name")
    email = models.EmailField(verbose_name="Email Address")
    phone = models.CharField(
        max_length=30,
        blank=True,
        verbose_name="Phone Number",
        help_text="Optional contact number",
    )
    request_type = models.CharField(
        max_length=20,
        choices=RequestType.choices,
        default=RequestType.COURSE,
        verbose_name="Request Type",
    )
    program_type = models.CharField(
        max_length=80,
        choices=ProgramType.choices,
        default=ProgramType.FREE_ONLINE_COURSE,
        verbose_name="Category / Program Type",
        blank=True,
    )
    title = models.CharField(max_length=255, verbose_name="Course or Internship Name")
    technology_domain = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Technology or Domain",
        help_text="e.g. Python, Java, Testing, Data Analytics, Cybersecurity, DevOps, AI/ML",
    )
    skill_level = models.CharField(
        max_length=40,
        blank=True,
        verbose_name="Skill Level",
    )
    learning_mode = models.CharField(
        max_length=30,
        choices=LearningMode.choices,
        default=LearningMode.ONLINE,
        verbose_name="Preferred Learning Mode",
    )
    preferred_duration = models.CharField(
        max_length=80,
        blank=True,
        verbose_name="Preferred Duration",
    )
    target_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Target Date",
    )
    additional_requirements = models.TextField(
        blank=True,
        verbose_name="Additional Requirements",
        help_text="Specific topics, certification needs, or schedule preferences",
    )
    user_reply = models.TextField(
        blank=True,
        verbose_name="Requester Follow-Up Reply",
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name="Status",
    )
    admin_notes = models.TextField(
        blank=True,
        verbose_name="Admin Notes",
        help_text="Internal notes or action plans for sourcing this opportunity",
    )
    rejection_reason = models.TextField(
        blank=True,
        verbose_name="Denial Reason",
    )
    comments = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Review Comment Thread",
    )
    published_course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="origin_requests",
        verbose_name="Linked Published Course",
    )
    published_internship = models.ForeignKey(
        "internships.Internship",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="origin_requests",
        verbose_name="Linked Published Internship",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Course & Internship Request"
        verbose_name_plural = "Course & Internship Requests"

    def save(self, *args, **kwargs):
        if not self.tracking_code:
            alphabet = string.ascii_uppercase + string.digits
            for _ in range(10):
                candidate = "REQ-" + "".join(secrets.choice(alphabet) for _ in range(4))
                if not CourseInternshipRequest.objects.filter(tracking_code=candidate).exists():
                    self.tracking_code = candidate
                    break
        super().save(*args, **kwargs)

    def __str__(self):
        return f"[{self.get_request_type_display()}] {self.title} - {self.full_name} ({self.status})"


class ContactMessage(TimeStampedModel):
    """Stores public contact form inquiries for review in Admin Users & Subscribers."""

    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=255, blank=True)
    message = models.TextField()
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self):
        return f"{self.name} ({self.email})"


class AdminAuthorizedEmail(TimeStampedModel):
    """Authorized emails permitted to authenticate at the Admin login gate via one-time code."""

    email = models.EmailField(unique=True)
    added_by = models.CharField(max_length=150, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["email"]
        verbose_name = "Authorized Admin Email"
        verbose_name_plural = "Authorized Admin Emails"

    def save(self, *args, **kwargs):
        self.email = (self.email or "").strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.email
