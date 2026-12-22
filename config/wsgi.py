"""
WSGI config for config project.

Exposes ``application`` (Gunicorn) and ``app`` (Vercel Serverless Python) targeting
production MongoDB Atlas settings.
"""

import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.production")

from django.core.wsgi import get_wsgi_application

application = get_wsgi_application()
app = application
