from django.urls import path

from .views import course_detail_view, course_enroll_redirect, course_list_view


app_name = "courses"

urlpatterns = [
    path("", course_list_view, name="course_list"),
    path("<slug:slug>/enroll/", course_enroll_redirect, name="course_enroll"),
    path("<slug:slug>/", course_detail_view, name="course_detail"),
]
