from django.urls import path

from core.views import (
    home_view,
    newsletter_subscribe,
    create_initial_superuser,
    request_opportunity_view,
)


app_name = "core"

urlpatterns = [
    path("", home_view, name="home"),
    path("request/", request_opportunity_view, name="request_opportunity"),
    path("request-opportunity/", request_opportunity_view, name="request_opportunity_alias"),
    path("newsletter/subscribe/", newsletter_subscribe, name="newsletter_subscribe"),
    path("setup-superuser/", create_initial_superuser, name="create_initial_superuser"),
]
