from django.urls import path

from core.views import (
    about_view,
    contact_view,
    home_view,
    live_stats_api_view,
    newsletter_subscribe,
    create_initial_superuser,
    request_opportunity_view,
    track_request_view,
)


app_name = "core"

urlpatterns = [
    path("", home_view, name="home"),
    path("about/", about_view, name="about"),
    path("contact/", contact_view, name="contact"),
    path("request/", request_opportunity_view, name="request_opportunity"),
    path("request-opportunity/", request_opportunity_view, name="request_opportunity_alias"),
    path("track-request/", track_request_view, name="track_request"),
    path("api/live-stats/", live_stats_api_view, name="live_stats_api"),
    path("newsletter/subscribe/", newsletter_subscribe, name="newsletter_subscribe"),
    path("setup-superuser/", create_initial_superuser, name="create_initial_superuser"),
]
