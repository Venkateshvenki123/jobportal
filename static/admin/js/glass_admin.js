/**
 * Career Opportunities Portal - Glassmorphism UI Interactive Controller
 * Features: Theme toggle, collapsible glass sidebar, toast management, modals, chart dynamic themes,
 * duplicate submit prevention, live file upload previews.
 */

(function () {
  "use strict";

  // 1. Initialize State on Load
  document.addEventListener("DOMContentLoaded", function () {
    initThemeState();
    initSidebarState();
    initToasts();
    initDeleteModalConfirmations();
    initFormSubmissionGuards();
    initLiveImagePreviews();
  });

  // 2. Theme Toggle (Dark Glass / Light Glass)
  window.toggleGlassTheme = function () {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("career_portal_admin_theme", nextTheme);
    } catch (e) {}

    // Notify listeners (such as Chart.js) to re-render with new theme colors
    window.dispatchEvent(new CustomEvent("adminThemeChanged", { detail: { theme: nextTheme } }));
  };

  function initThemeState() {
    try {
      const saved = localStorage.getItem("career_portal_admin_theme") || "dark";
      document.documentElement.setAttribute("data-theme", saved);
    } catch (e) {}
  }

  // 3. Sidebar Collapse & Mobile Drawer
  window.toggleSidebarCollapse = function () {
    const sidebar = document.getElementById("glass-sidebar");
    const appRoot = document.getElementById("glass-app-root");
    if (!sidebar || !appRoot) return;

    const isCollapsed = sidebar.classList.toggle("collapsed");
    appRoot.classList.toggle("sidebar-collapsed", isCollapsed);

    try {
      localStorage.setItem("career_portal_sidebar_collapsed", isCollapsed ? "1" : "0");
    } catch (e) {}
  };

  window.toggleGlassSidebar = function (open) {
    const sidebar = document.getElementById("glass-sidebar");
    const backdrop = document.getElementById("glass-backdrop");
    if (!sidebar) return;

    if (open === true) {
      sidebar.classList.add("mobile-open");
      if (backdrop) backdrop.classList.add("active");
    } else if (open === false) {
      sidebar.classList.remove("mobile-open");
      if (backdrop) backdrop.classList.remove("active");
    } else {
      const isOpen = sidebar.classList.toggle("mobile-open");
      if (backdrop) backdrop.classList.toggle("active", isOpen);
    }
  };

  function initSidebarState() {
    try {
      const savedCollapsed = localStorage.getItem("career_portal_sidebar_collapsed") === "1";
      if (savedCollapsed && window.innerWidth > 1024) {
        const sidebar = document.getElementById("glass-sidebar");
        const appRoot = document.getElementById("glass-app-root");
        if (sidebar) sidebar.classList.add("collapsed");
        if (appRoot) appRoot.classList.add("sidebar-collapsed");
      }
    } catch (e) {}
  }

  // 4. Toast Notification Auto-Dismiss
  function initToasts() {
    const toasts = document.querySelectorAll(".glass-toast, .saas-toast");
    toasts.forEach(function (toast, index) {
      setTimeout(function () {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(40px)";
        setTimeout(function () {
          if (toast.parentElement) toast.parentElement.removeChild(toast);
        }, 400);
      }, 5000 + index * 1000);
    });
  }

  // 5. Glass Modal Handling
  window.openGlassModal = function (title, body, confirmCallback) {
    const overlay = document.getElementById("glass-modal-overlay");
    const titleEl = document.getElementById("glass-modal-title");
    const bodyEl = document.getElementById("glass-modal-body");
    const confirmBtn = document.getElementById("glass-modal-confirm-btn");

    if (!overlay) return;
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.innerHTML = body;

    overlay.classList.add("active");

    if (confirmBtn && confirmCallback) {
      confirmBtn.onclick = function () {
        overlay.classList.remove("active");
        confirmCallback();
      };
    }
  };

  window.closeGlassModal = function () {
    const overlay = document.getElementById("glass-modal-overlay");
    if (overlay) overlay.classList.remove("active");
  };

  function initDeleteModalConfirmations() {
    const deleteButtons = document.querySelectorAll(".deletelink, input[name='_delete']");
    deleteButtons.forEach(function (btn) {
      if (btn.tagName.toLowerCase() === "a") {
        btn.addEventListener("click", function (e) {
          // Allow default navigation to Django's delete confirmation page
        });
      }
    });
  }

  // 6. Form Submission Guards (Prevent Duplicates & Show Loading Feedback)
  function initFormSubmissionGuards() {
    const forms = document.querySelectorAll("form");
    forms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        // If form fails standard HTML5 constraint validation, do not trigger loading lock
        if (typeof form.checkValidity === "function" && !form.checkValidity()) {
          return;
        }

        const submitRow = form.querySelector(".submit-row");
        const submitBtns = form.querySelectorAll("input[type='submit'], button[type='submit']");

        if (submitRow) {
          submitRow.classList.add("is-submitting");
        }

        // Disable submit buttons after a slight microtask delay to allow submit event data to capture
        setTimeout(function () {
          submitBtns.forEach(function (btn) {
            btn.disabled = true;
            if (btn.tagName.toLowerCase() === "input") {
              if (btn.value.indexOf("Save") !== -1 || btn.value.indexOf("Post") !== -1) {
                btn.dataset.originalText = btn.value;
                btn.value = "Saving...";
              }
            }
          });
        }, 10);
      });
    });
  }

  // 7. Live File Upload Thumbnail Preview
  function initLiveImagePreviews() {
    const fileInputs = document.querySelectorAll("input[type='file']");
    fileInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        const file = input.files && input.files[0];
        if (!file) return;

        // Only preview image files
        if (!file.type || !file.type.startsWith("image/")) {
          return;
        }

        // Find or create preview container
        const parent = input.closest(".file-upload") || input.parentElement;
        let previewEl = parent.querySelector(".live-upload-preview");
        if (!previewEl) {
          previewEl = document.createElement("div");
          previewEl.className = "live-upload-preview";
          previewEl.style.marginTop = "12px";
          previewEl.style.display = "flex";
          previewEl.style.alignItems = "center";
          previewEl.style.gap = "14px";
          previewEl.style.padding = "10px 14px";
          previewEl.style.background = "rgba(99, 102, 241, 0.12)";
          previewEl.style.border = "1px solid rgba(99, 102, 241, 0.35)";
          previewEl.style.borderRadius = "10px";
          parent.appendChild(previewEl);
        }

        const reader = new FileReader();
        reader.onload = function (e) {
          const sizeKb = (file.size / 1024).toFixed(1);
          previewEl.innerHTML =
            '<img src="' + e.target.result + '" style="width: 58px; height: 42px; object-fit: cover; border-radius: 6px; border: 1px solid rgba(255,255,255,0.2);" />' +
            '<div style="font-size: 0.82rem; line-height: 1.4;">' +
            '<strong style="display: block; color: var(--glass-text-title); word-break: break-all;">' + escapeHtml(file.name) + '</strong>' +
            '<span style="color: var(--glass-text-muted);">' + sizeKb + ' KB &bull; Ready to upload</span>' +
            '</div>';
        };
        reader.readAsDataURL(file);
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
})();
