from django.urls import path

from core.views import (
    home_view,
    newsletter_subscribe,
    create_initial_superuser,
)


app_name = "core"

urlpatterns = [
    path("", home_view, name="home"),
    path("newsletter/subscribe/", newsletter_subscribe, name="newsletter_subscribe"),
    path("setup-superuser/", create_initial_superuser, name="create_initial_superuser"),
]
