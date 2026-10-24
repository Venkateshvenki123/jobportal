from django.conf import settings


def analytics_context(request):
    return {
        "GA_TRACKING_ID": settings.GA_TRACKING_ID,
        "GOOGLE_SITE_VERIFICATION": settings.GOOGLE_SITE_VERIFICATION,
    }
