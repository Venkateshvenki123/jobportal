from django.urls import path

from jobs.views import job_apply_redirect, job_detail_view, job_list_view


app_name = "jobs"

urlpatterns = [
    path("", job_list_view, name="job_list"),
    path("<slug:slug>/apply/", job_apply_redirect, name="job_apply"),
    path("<slug:slug>/", job_detail_view, name="job_detail"),
]
