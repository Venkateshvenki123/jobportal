from django.urls import path

from .views import (
    internship_apply_redirect,
    internship_detail_view,
    internship_list_view,
)


app_name = "internships"

urlpatterns = [
    path("", internship_list_view, name="internship_list"),
    path("<slug:slug>/apply/", internship_apply_redirect, name="internship_apply"),
    path("<slug:slug>/", internship_detail_view, name="internship_detail"),
]
