import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import AdminPortalApp from "./admin/AdminPortalApp";

const rootEl = document.getElementById("admin-portal-root");

if (rootEl) {
  const csrfToken = rootEl.dataset.csrfToken || "";
  const adminBase = rootEl.dataset.adminBase || "/portal-admin/";
  const logoutUrl = rootEl.dataset.logoutUrl || "/portal-admin/logout/";
  const username = rootEl.dataset.username || "Admin";
  const userEmail = rootEl.dataset.userEmail || "";

  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <AdminPortalApp
        adminBase={adminBase}
        csrfToken={csrfToken}
        logoutUrl={logoutUrl}
        username={username}
        userEmail={userEmail}
      />
    </MotionConfig>
  );
}
