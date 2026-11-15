from django.contrib import admin
from django.contrib.sitemaps.views import sitemap
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path

from core.views import admin_logout_view, global_search_view
from core.seo_views import robots_txt
from core.sitemaps import sitemaps

# Custom admin portal branding
admin.site.site_header = "Career Opportunities Portal Control Center"
admin.site.site_title = "Career Portal Admin"
admin.site.index_title = "Portal Operations & Content Management"

urlpatterns = [
    path("robots.txt", robots_txt, name="robots_txt"),
    path("sitemap.xml", sitemap, {"sitemaps": sitemaps}, name="sitemap"),
    path(f"{settings.ADMIN_URL}logout/", admin_logout_view, name="admin_safe_logout"),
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
