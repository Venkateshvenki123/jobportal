import logging
from django.contrib import admin, messages
from django.utils.html import format_html
from django.utils.safestring import mark_safe

logger = logging.getLogger(__name__)


class PublicShareAdminMixin:
    """Admin mixin providing automatic SEO-friendly public share links,

    changelist quick-copy buttons, and post-save dynamic link banners.
    """

    @admin.display(description="Share & Preview")
    def share_preview(self, obj):
        """Render a high-craft changelist cell with Open ↗ and Copy Link buttons

        accompanied by a live status indicator dot.
        """
        if not getattr(obj, "slug", None):
            return mark_safe('<span class="admin-cell-muted">—</span>')

        try:
            url = obj.get_absolute_url()
        except Exception as exc:
            logger.debug("Failed resolving get_absolute_url for %s: %s", obj, exc)
            return mark_safe('<span class="admin-cell-muted">—</span>')

        is_live = getattr(obj, "status", None) == "Published"
        if getattr(obj, "is_expired", False):
            is_live = False

        if is_live:
            dot_class = "share-live-dot live"
            dot_title = "Live Public Link · Published and Active"
        else:
            dot_class = "share-live-dot draft"
            dot_title = "Draft or Inactive · Not visible to public"

        return format_html(
            '<div class="saas-share-cell">'
            '<a href="{url}" target="_blank" rel="noopener noreferrer" class="admin-preview-btn share-open-btn" title="Open live public page in new tab">'
            '<span>Open</span><span class="btn-arrow">↗</span>'
            '</a>'
            '<button type="button" class="admin-share-copy-btn" data-share-url="{url}" onclick="copyPublicShareUrl(event, this)" title="Copy public share link to clipboard">'
            '<svg class="icon-copy" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>'
            '<svg class="icon-check" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="display:none;"><polyline points="20 6 9 17 4 12"></polyline></svg>'
            '<span class="copy-text">Copy</span>'
            '</button>'
            '<span class="{dot_class}" title="{dot_title}"></span>'
            '</div>',
            url=url,
            dot_class=dot_class,
            dot_title=dot_title,
        )

    def get_public_share_data(self, request, obj):
        """Construct the full share metadata dict for changeform injection."""
        if not getattr(obj, "slug", None) or not hasattr(obj, "get_absolute_url"):
            return None

        try:
            relative_url = obj.get_absolute_url()
            absolute_url = request.build_absolute_uri(relative_url)
        except Exception as exc:
            logger.debug("Failed building share data for %s: %s", obj, exc)
            return None

        is_live = getattr(obj, "status", None) == "Published"
        if getattr(obj, "is_expired", False):
            is_live = False

        if hasattr(obj, "get_share_post_text"):
            try:
                share_post = obj.get_share_post_text(absolute_url)
            except Exception:
                share_post = f"{obj}\n🔗 {absolute_url}"
        else:
            share_post = f"{obj}\n🔗 {absolute_url}"

        status_text = "Live Public Link" if is_live else "Draft — not visible to public yet"
        session = getattr(request, "session", None)
        just_saved = (
            request.GET.get("_just_saved") == "1"
            or (session is not None and session.pop(f"share_just_saved_{obj.pk}", False))
        )

        return {
            "url": absolute_url,
            "relative_url": relative_url,
            "share_post": share_post,
            "is_live": is_live,
            "status_text": status_text,
            "title": str(obj),
            "just_saved": just_saved,
        }

    def render_change_form(self, request, context, add=False, change=False, form_url='', obj=None):
        if obj is not None:
            context["public_share_data"] = self.get_public_share_data(request, obj)
        return super().render_change_form(
            request, context, add=add, change=change, form_url=form_url, obj=obj
        )

    def response_add(self, request, obj, post_url_continue=None):
        response = super().response_add(request, obj, post_url_continue=post_url_continue)
        self._inject_share_feedback(request, obj)
        return response

    def response_change(self, request, obj):
        response = super().response_change(request, obj)
        self._inject_share_feedback(request, obj)
        return response

    def _inject_share_feedback(self, request, obj):
        """Inject post-save share flag and success message with copy link."""
        if not getattr(obj, "slug", None) or not hasattr(obj, "get_absolute_url"):
            return

        try:
            absolute_url = request.build_absolute_uri(obj.get_absolute_url())
            session = getattr(request, "session", None)
            if session is not None:
                session[f"share_just_saved_{obj.pk}"] = True

            is_live = getattr(obj, "status", None) == "Published"
            if getattr(obj, "is_expired", False):
                is_live = False

            status_badge = (
                '<span class="toast-share-badge live">● Live</span>'
                if is_live
                else '<span class="toast-share-badge draft">● Draft</span>'
            )

            msg_html = format_html(
                '<div class="toast-share-banner">'
                '<span>Public share link ready:</span> '
                '{status_badge} '
                '<a href="{url}" target="_blank" rel="noopener noreferrer" class="toast-share-link">{url}</a> '
                '<button type="button" class="toast-copy-btn" data-share-url="{url}" onclick="copyPublicShareUrl(event, this)">Copy Link</button>'
                '</div>',
                url=absolute_url,
                status_badge=mark_safe(status_badge),
            )
            messages.info(request, mark_safe(msg_html))
        except Exception as exc:
            logger.debug("Failed injecting share feedback for %s: %s", obj, exc)
