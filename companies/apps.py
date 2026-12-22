from django.apps import AppConfig
from core.db_mode import default_auto_field_path


class CompaniesConfig(AppConfig):
    default_auto_field = default_auto_field_path()
    name = "companies"
