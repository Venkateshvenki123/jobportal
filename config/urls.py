from django.contrib import admin
from django.contrib.sitemaps.views import sitemap
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path

from core.admin_portal_views import (
    admin_course_detail_api,
    admin_courses_api,
    admin_internship_detail_api,
    admin_internships_api,
    admin_job_detail_api,
    admin_jobs_api,
    admin_overview_api,
    admin_request_action_api,
    admin_request_otp_view,
    admin_requests_api,
    admin_resource_detail_api,
    admin_resources_api,
    admin_settings_admin_detail_api,
    admin_settings_admins_api,
    admin_subscriber_detail_api,
    admin_subscribers_api,
    admin_verify_otp_view,
)
from core.views import admin_logout_view, global_search_view
from core.seo_views import robots_txt
from core.sitemaps import sitemaps

# Custom admin portal branding
admin.site.site_header = "career/hub Admin Control Center"
admin.site.site_title = "career/hub Admin"
admin.site.index_title = "Portal Operations & Content Management"

urlpatterns = [
    path("robots.txt", robots_txt, name="robots_txt"),
    path("sitemap.xml", sitemap, {"sitemaps": sitemaps}, name="sitemap"),
    path(f"{settings.ADMIN_URL}logout/", admin_logout_view, name="admin_safe_logout"),
    path(f"{settings.ADMIN_URL}api/auth/request-otp/", admin_request_otp_view, name="admin_request_otp"),
    path(f"{settings.ADMIN_URL}api/auth/verify-otp/", admin_verify_otp_view, name="admin_verify_otp"),
    path(f"{settings.ADMIN_URL}api/overview/", admin_overview_api, name="admin_overview_api"),
    path(f"{settings.ADMIN_URL}api/courses/", admin_courses_api, name="admin_courses_api"),
    path(f"{settings.ADMIN_URL}api/courses/<str:pk>/", admin_course_detail_api, name="admin_course_detail_api"),
    path(f"{settings.ADMIN_URL}api/jobs/", admin_jobs_api, name="admin_jobs_api"),
    path(f"{settings.ADMIN_URL}api/jobs/<str:pk>/", admin_job_detail_api, name="admin_job_detail_api"),
    path(f"{settings.ADMIN_URL}api/internships/", admin_internships_api, name="admin_internships_api"),
    path(f"{settings.ADMIN_URL}api/internships/<str:pk>/", admin_internship_detail_api, name="admin_internship_detail_api"),
    path(f"{settings.ADMIN_URL}api/resources/", admin_resources_api, name="admin_resources_api"),
    path(f"{settings.ADMIN_URL}api/resources/<str:pk>/", admin_resource_detail_api, name="admin_resource_detail_api"),
    path(f"{settings.ADMIN_URL}api/requests/", admin_requests_api, name="admin_requests_api"),
    path(f"{settings.ADMIN_URL}api/requests/<str:pk>/action/", admin_request_action_api, name="admin_request_action_api"),
    path(f"{settings.ADMIN_URL}api/subscribers/", admin_subscribers_api, name="admin_subscribers_api"),
    path(f"{settings.ADMIN_URL}api/subscribers/<str:pk>/", admin_subscriber_detail_api, name="admin_subscriber_detail_api"),
    path(f"{settings.ADMIN_URL}api/settings/admins/", admin_settings_admins_api, name="admin_settings_admins_api"),
    path(f"{settings.ADMIN_URL}api/settings/admins/<str:pk>/", admin_settings_admin_detail_api, name="admin_settings_admin_detail_api"),
    path(settings.ADMIN_URL, admin.site.urls, name="admin_entry"),
    path("jobs/", include("jobs.urls")),
    path("internships/", include("internships.urls")),
    path("courses/", include("courses.urls")),
    path("career-resources/", include("articles.urls")),
    path("search/", global_search_view, name="global_search"),
    path("", include("core.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
