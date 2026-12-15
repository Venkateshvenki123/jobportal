from django.urls import path

from .views import (
    resource_detail_view,
    resource_download_view,
    resource_hub_view,
    resource_section_view,
)


app_name = "resources"

urlpatterns = [
    path("", resource_hub_view, name="hub"),
    path("section/<str:section>/", resource_section_view, name="section_list"),
    path("download/<slug:slug>/", resource_download_view, name="article_download"),
    path("<slug:slug>/", resource_detail_view, name="article_detail"),
]
