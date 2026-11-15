/**
 * Career Opportunities Portal - Glassmorphism UI Interactive Controller
 * Features: Theme toggle, collapsible glass sidebar, toast management, modals, chart dynamic themes
 */

(function () {
  "use strict";

  // 1. Initialize State on Load
  document.addEventListener("DOMContentLoaded", function () {
    initThemeState();
    initSidebarState();
    initToasts();
    initDeleteModalConfirmations();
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
    const toasts = document.querySelectorAll(".glass-toast");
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
})();
