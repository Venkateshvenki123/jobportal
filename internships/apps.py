from django.apps import AppConfig
from core.db_mode import default_auto_field_path


class InternshipsConfig(AppConfig):
    default_auto_field = default_auto_field_path()
    name = "internships"
