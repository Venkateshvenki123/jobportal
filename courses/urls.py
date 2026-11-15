from django.urls import path

from .views import (
    course_detail_view,
    course_enroll_redirect,
    course_list_view,
    generate_ai_thumbnail_view,
)


app_name = "courses"

urlpatterns = [
    path("", course_list_view, name="course_list"),
    path("api/generate-ai-thumbnail/", generate_ai_thumbnail_view, name="generate_ai_thumbnail"),
    path("<slug:slug>/enroll/", course_enroll_redirect, name="course_enroll"),
    path("<slug:slug>/", course_detail_view, name="course_detail"),
]
