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
    initCommandPalette();
    initPipelineViewSwitcher();
    initKanbanInteractions();
    initCandidateReviewDrawer();
    initBulkSelection();
    initFunnelDateSwitcher();
    initCalendarInteractions();
    initAnimatedCounters();
    initDropdownListeners();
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

  // 8. Command Palette (Ctrl+K / Cmd+K)
  function initCommandPalette() {
    const overlay = document.getElementById("saas-command-palette-overlay");
    const input = document.getElementById("cmd-search-input");
    const triggerBtn = document.getElementById("saas-cmd-trigger");
    const closeBtn = document.getElementById("cmd-close-btn");
    const items = document.querySelectorAll(".cmd-item");

    if (!overlay) return;

    window.openCommandPalette = function () {
      overlay.classList.add("active");
      if (input) {
        input.value = "";
        input.focus();
      }
      items.forEach(function (i) {
        i.style.display = "";
      });
    };

    window.closeCommandPalette = function () {
      overlay.classList.remove("active");
    };

    if (triggerBtn) triggerBtn.addEventListener("click", window.openCommandPalette);
    if (closeBtn) closeBtn.addEventListener("click", window.closeCommandPalette);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) window.closeCommandPalette();
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (overlay.classList.contains("active")) {
          window.closeCommandPalette();
        } else {
          window.openCommandPalette();
        }
      }
      if (e.key === "Escape" && overlay.classList.contains("active")) {
        window.closeCommandPalette();
      }
    });

    if (input) {
      input.addEventListener("input", function () {
        const query = input.value.toLowerCase().trim();
        items.forEach(function (item) {
          const text = item.textContent.toLowerCase();
          item.style.display = text.indexOf(query) !== -1 ? "" : "none";
        });
      });
    }
  }

  // 9. Pipeline View Switcher (Table vs Kanban)
  function initPipelineViewSwitcher() {
    const tabs = document.querySelectorAll(".saas-view-tab");
    const tableView = document.getElementById("pipeline-table-view");
    const kanbanView = document.getElementById("pipeline-kanban-view");

    if (!tabs.length || !tableView || !kanbanView) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");

        const view = tab.getAttribute("data-view");
        if (view === "kanban") {
          tableView.style.display = "none";
          kanbanView.style.display = "grid";
          kanbanView.style.opacity = "0";
          setTimeout(function () {
            kanbanView.style.transition = "opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1)";
            kanbanView.style.opacity = "1";
          }, 30);
        } else {
          kanbanView.style.display = "none";
          tableView.style.display = "block";
          tableView.style.opacity = "0";
          setTimeout(function () {
            tableView.style.transition = "opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1)";
            tableView.style.opacity = "1";
          }, 30);
        }
      });
    });
  }

  // 10. Kanban Candidate Stage Interactions
  function initKanbanInteractions() {
    const advanceBtns = document.querySelectorAll(".cand-advance-btn");
    const stageOrder = ["applied", "screening", "interview", "offer", "hired"];

    advanceBtns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const card = btn.closest(".kanban-candidate-card");
        if (!card) return;

        const currentStage = card.getAttribute("data-stage") || "applied";
        const currentIndex = stageOrder.indexOf(currentStage);

        if (currentIndex < stageOrder.length - 1) {
          const nextStage = stageOrder[currentIndex + 1];
          const nextCol = document.getElementById("kanban-col-" + nextStage);
          const nextCardsContainer = nextCol ? nextCol.querySelector(".kanban-column-cards") : null;

          if (nextCardsContainer) {
            // Animate card slide
            card.style.transform = "scale(0.95)";
            card.style.opacity = "0.4";

            setTimeout(function () {
              card.setAttribute("data-stage", nextStage);
              nextCardsContainer.appendChild(card);
              card.style.transform = "scale(1)";
              card.style.opacity = "1";

              // Update advance button visibility if hired
              if (nextStage === "hired") {
                btn.style.display = "none";
              }

              // Update badges count
              updateKanbanCounts();

              // Trigger toast notification
              const candName = card.querySelector(".cand-name")?.textContent.trim() || "Candidate";
              showAdminToast("Moved " + candName + " to " + nextStage.toUpperCase() + " stage", "success");
            }, 180);
          }
        }
      });
    });

    function updateKanbanCounts() {
      stageOrder.forEach(function (stage) {
        const col = document.getElementById("kanban-col-" + stage);
        if (col) {
          const badge = col.querySelector(".kanban-count-badge");
          const count = col.querySelectorAll(".kanban-candidate-card").length;
          if (badge) badge.textContent = count;
        }
      });
    }
  }

  // 11. Candidate Review Slide-Over Split Drawer
  function initCandidateReviewDrawer() {
    const backdrop = document.getElementById("cand-drawer-backdrop");
    const drawer = document.getElementById("candidate-review-drawer");
    const closeBtn = document.getElementById("cand-drawer-close-btn");
    const stepperItems = document.querySelectorAll(".stage-step-item");

    if (!backdrop || !drawer) return;

    window.openCandidateDrawer = function (candData) {
      if (candData) {
        const nameEl = document.getElementById("cand-drawer-name");
        const roleEl = document.getElementById("cand-drawer-role");
        const scoreEl = document.getElementById("cand-drawer-score");
        const expEl = document.getElementById("cand-drawer-exp");
        const notesEl = document.getElementById("cand-drawer-notes");

        if (nameEl) nameEl.textContent = candData.name || "Candidate Profile";
        if (roleEl) roleEl.textContent = candData.role || "Target Role";
        if (scoreEl) scoreEl.textContent = (candData.score || 95) + "% Match";
        if (expEl) expEl.textContent = candData.experience || "5+ Years Experience";
        if (notesEl) notesEl.textContent = candData.notes || "Evaluation notes and verified technical assessment records.";

        // Update stepper active stage
        const stage = candData.stage || "applied";
        stepperItems.forEach(function (step) {
          const stepStage = step.getAttribute("data-stage");
          step.classList.toggle("active", stepStage === stage);
        });
      }

      backdrop.classList.add("active");
      drawer.classList.add("active");
      document.body.style.overflow = "hidden";
    };

    window.closeCandidateDrawer = function () {
      backdrop.classList.remove("active");
      drawer.classList.remove("active");
      document.body.style.overflow = "";
    };

    if (closeBtn) closeBtn.addEventListener("click", window.closeCandidateDrawer);
    if (backdrop) backdrop.addEventListener("click", window.closeCandidateDrawer);

    // Stepper click handler
    stepperItems.forEach(function (step) {
      step.addEventListener("click", function () {
        stepperItems.forEach(function (s) { s.classList.remove("active"); });
        step.classList.add("active");
        const stageName = step.getAttribute("data-stage");
        showAdminToast("Updated candidate stage to " + stageName.toUpperCase(), "success");
      });
    });

    // Attach click listeners to all candidate cards
    const candidateTriggers = document.querySelectorAll(".kanban-candidate-card, .table-cand-row");
    candidateTriggers.forEach(function (trig) {
      trig.addEventListener("click", function () {
        const name = trig.getAttribute("data-name") || trig.querySelector(".cand-name, .table-cand-name")?.textContent.trim();
        const role = trig.getAttribute("data-role") || trig.querySelector(".cand-role, .table-cand-role")?.textContent.trim();
        const score = trig.getAttribute("data-score") || 95;
        const exp = trig.getAttribute("data-exp") || "5 Years";
        const notes = trig.getAttribute("data-notes") || "Verified engineering candidate evaluation.";
        const stage = trig.getAttribute("data-stage") || "applied";

        window.openCandidateDrawer({
          name: name,
          role: role,
          score: score,
          experience: exp,
          notes: notes,
          stage: stage
        });
      });
    });
  }

  // 13. Multi-Row Selection & Bulk-Action Bar
  function initBulkSelection() {
    const masterCheckbox = document.getElementById("select-all-cands");
    const rowCheckboxes = document.querySelectorAll(".cand-row-checkbox");
    const bulkBar = document.getElementById("saas-bulk-action-bar");
    const countEl = document.getElementById("bulk-selected-count");

    function updateBulkState() {
      const checkedBoxes = document.querySelectorAll(".cand-row-checkbox:checked");
      const count = checkedBoxes.length;

      if (countEl) countEl.textContent = count;
      if (bulkBar) {
        bulkBar.classList.toggle("active", count > 0);
      }
      if (masterCheckbox) {
        masterCheckbox.checked = count > 0 && count === rowCheckboxes.length;
        masterCheckbox.indeterminate = count > 0 && count < rowCheckboxes.length;
      }
    }

    if (masterCheckbox) {
      masterCheckbox.addEventListener("change", function () {
        rowCheckboxes.forEach(function (cb) {
          cb.checked = masterCheckbox.checked;
        });
        updateBulkState();
      });
    }

    rowCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", updateBulkState);
    });

    window.clearBulkSelection = function () {
      if (masterCheckbox) masterCheckbox.checked = false;
      rowCheckboxes.forEach(function (cb) { cb.checked = false; });
      updateBulkState();
    };

    window.bulkAdvanceStage = function () {
      const count = document.querySelectorAll(".cand-row-checkbox:checked").length;
      if (count === 0) return;
      window.clearBulkSelection();
      showAdminToast("Successfully advanced " + count + " candidate(s) to the next recruitment stage.", "success");
    };

    window.bulkExportCSV = function () {
      const count = document.querySelectorAll(".cand-row-checkbox:checked").length;
      if (count === 0) return;
      showAdminToast("Exporting " + count + " candidate records to CSV...", "info");
      setTimeout(function () {
        showAdminToast("Export ready: candidates_export.csv generated", "success");
      }, 1000);
    };

    window.bulkSendEmail = function () {
      const count = document.querySelectorAll(".cand-row-checkbox:checked").length;
      if (count === 0) return;
      showAdminToast("Drafting interview schedule invites for " + count + " candidate(s)...", "info");
    };

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && bulkBar && bulkBar.classList.contains("active")) {
        window.clearBulkSelection();
      }
    });
  }

  // 14. Date Range Filter Transitions & Animated Funnel
  function initFunnelDateSwitcher() {
    const pillGroup = document.getElementById("admin-date-range-pills");
    const funnelContainer = document.getElementById("hiring-funnel-container");
    if (!pillGroup || !funnelContainer) return;

    let funnelData = {};
    try {
      funnelData = JSON.parse(funnelContainer.getAttribute("data-funnel") || "{}");
    } catch (e) {}

    const pills = pillGroup.querySelectorAll(".saas-date-pill");
    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) { p.classList.remove("active"); });
        pill.classList.add("active");
        const range = pill.getAttribute("data-range") || "30d";

        const dataset = funnelData[range];
        if (dataset && Array.isArray(dataset)) {
          dataset.forEach(function (stageItem) {
            const row = funnelContainer.querySelector(`.funnel-stage-row[data-stage="${stageItem.stage.toLowerCase()}"]`);
            if (row) {
              const numEl = row.querySelector(".funnel-count-num");
              const pctEl = row.querySelector(".funnel-pct-tag");
              const fillEl = row.querySelector(".funnel-bar-fill");
              const tooltipEl = row.querySelector(".funnel-tooltip");

              if (numEl) {
                numEl.style.opacity = "0.3";
                setTimeout(function () {
                  numEl.textContent = stageItem.count.toLocaleString();
                  numEl.style.opacity = "1";
                }, 150);
              }
              if (pctEl) pctEl.textContent = `(${stageItem.pct}%)`;
              if (fillEl) fillEl.style.width = stageItem.pct + "%";
              if (tooltipEl) {
                tooltipEl.textContent = `${stageItem.stage}: ${stageItem.count} candidates • Avg ${stageItem.avg_days} in stage`;
              }
            }
          });
          showAdminToast(`Updated analytics view for: ${pill.textContent.trim()}`, "info");
        }
      });
    });
  }

  // 15. Calendar Schedule Popover Interaction
  window.toggleCalendarPopover = function (blockEl, event) {
    if (event) event.stopPropagation();
    const popover = blockEl.querySelector(".calendar-popover");
    if (!popover) return;

    const isOpen = popover.classList.contains("active");
    // Close any other open popovers
    document.querySelectorAll(".calendar-popover.active").forEach(function (p) {
      p.classList.remove("active");
    });

    if (!isOpen) {
      popover.classList.add("active");
    }
  };

  function initCalendarInteractions() {
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".calendar-popover") && !e.target.closest(".calendar-event-block")) {
        document.querySelectorAll(".calendar-popover.active").forEach(function (p) {
          p.classList.remove("active");
        });
      }
    });
  }

  // 12. Dynamic Toast Notification Helper
  window.showAdminToast = function (message, type) {
    const stack = document.getElementById("glass-toast-stack");
    if (!stack) return;

    const toast = document.createElement("div");
    toast.className = "saas-toast saas-toast-" + (type || "info");
    toast.setAttribute("role", "alert");
    toast.innerHTML = `
      <span class="toast-indicator"></span>
      <span class="toast-icon">✓</span>
      <div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="toast-close" onclick="this.parentElement.remove()" aria-label="Close notification">✕</button>
    `;

    stack.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(40px)";
      setTimeout(function () {
        if (toast.parentElement) toast.parentElement.removeChild(toast);
      }, 400);
    }, 4500);
  };

  // 13. Animated Counters (Counts numbers smoothly up on page load)
  function initAnimatedCounters() {
    const counters = document.querySelectorAll(".admin-counter");
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    counters.forEach(function (counter) {
      const rawTarget = counter.getAttribute("data-target") || counter.textContent;
      const target = parseInt(String(rawTarget).replace(/[^0-9]/g, ""), 10);
      if (isNaN(target)) return;

      if (prefersReducedMotion) {
        counter.textContent = target.toLocaleString();
        return;
      }

      const duration = 1200;
      const start = performance.now();

      function updateCounter(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(target * ease);
        counter.textContent = val.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString();
        }
      }

      requestAnimationFrame(updateCounter);
    });
  }

  // 14. Dropdown Menus (Notifications & Profile) & Settings Modal
  window.toggleNotificationsMenu = function (e) {
    if (e) e.stopPropagation();
    const panel = document.getElementById("notifications-menu-panel");
    const profPanel = document.getElementById("profile-menu-panel");
    if (profPanel) profPanel.classList.remove("active");
    if (panel) panel.classList.toggle("active");
  };

  window.toggleProfileMenu = function (e) {
    if (e) e.stopPropagation();
    const panel = document.getElementById("profile-menu-panel");
    const notifPanel = document.getElementById("notifications-menu-panel");
    if (notifPanel) notifPanel.classList.remove("active");
    if (panel) panel.classList.toggle("active");
  };

  window.openSettingsModal = function () {
    const modal = document.getElementById("saas-settings-modal");
    const profPanel = document.getElementById("profile-menu-panel");
    if (profPanel) profPanel.classList.remove("active");
    if (modal) modal.classList.add("active");
  };

  window.closeSettingsModal = function () {
    const modal = document.getElementById("saas-settings-modal");
    if (modal) modal.classList.remove("active");
  };

  window.switchSettingsTab = function (tabName) {
    const tabs = document.querySelectorAll(".settings-tab-btn");
    tabs.forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-tab") === tabName);
    });
    const contents = document.querySelectorAll(".settings-tab-content");
    contents.forEach(function (c) {
      if (c.id === "tab-content-" + tabName) {
        c.classList.remove("hidden");
      } else {
        c.classList.add("hidden");
      }
    });
  };

  window.saveSettingsMock = function () {
    window.closeSettingsModal();
    window.showAdminToast("Platform settings saved successfully!", "success");
  };

  function initDropdownListeners() {
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#notifications-dropdown-wrap")) {
        const panel = document.getElementById("notifications-menu-panel");
        if (panel) panel.classList.remove("active");
      }
      if (!e.target.closest("#profile-dropdown-wrap")) {
        const profPanel = document.getElementById("profile-menu-panel");
        if (profPanel) profPanel.classList.remove("active");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        const modal = document.getElementById("saas-settings-modal");
        if (modal && modal.classList.contains("active")) {
          window.closeSettingsModal();
        }
        const notifPanel = document.getElementById("notifications-menu-panel");
        if (notifPanel) notifPanel.classList.remove("active");
        const profPanel = document.getElementById("profile-menu-panel");
        if (profPanel) profPanel.classList.remove("active");
      }
    });
  }

  // 15. Universal Clipboard & Public Share Link Generator Controller
  window.copyTextToClipboardUniversal = function(text, onSuccess, onError) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function(err) {
        fallbackCopy(text, onSuccess, onError);
      });
    } else {
      fallbackCopy(text, onSuccess, onError);
    }
  };

  function fallbackCopy(text, onSuccess, onError) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.setAttribute("readonly", "");
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      var successful = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (successful && onSuccess) onSuccess();
      else if (!successful && onError) onError();
    } catch (err) {
      document.body.removeChild(textarea);
      if (onError) onError(err);
    }
  }

  window.showShareToast = function(title, message, isSuccess) {
    var stack = document.getElementById("glass-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "glass-toast-stack";
      stack.className = "saas-toast-container";
      document.body.appendChild(stack);
    }

    var toast = document.createElement("div");
    toast.className = "saas-toast saas-toast-" + (isSuccess ? "success" : "info") + " saas-share-pop-toast";
    toast.setAttribute("role", "alert");
    toast.innerHTML =
      '<span class="toast-indicator"></span>' +
      '<span class="toast-icon">' + (isSuccess ? "✓" : "ℹ️") + "</span>" +
      '<div class="toast-body">' +
      '<strong style="display:block; font-size:12px; margin-bottom:2px;">' + title + "</strong>" +
      '<span style="font-size:11.5px; opacity:0.9;">' + message + "</span>" +
      '<div class="toast-progress-bar"><div class="toast-progress-fill"></div></div>' +
      "</div>" +
      '<button type="button" class="toast-close" onclick="this.parentElement.remove()" aria-label="Close notification">✕</button>';

    stack.appendChild(toast);

    setTimeout(function() {
      if (toast && toast.parentElement) {
        toast.classList.add("fade-out");
        setTimeout(function() {
          if (toast && toast.parentElement) toast.remove();
        }, 300);
      }
    }, 2700);
  };

  window.copyPublicShareUrl = function(event, btn) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!btn) return;
    var url = btn.getAttribute("data-share-url") || btn.getAttribute("data-copy-url") || btn.getAttribute("href");
    if (!url) return;

    var fullUrl = url;
    if (url.startsWith("/")) {
      fullUrl = window.location.origin + url;
    }

    window.copyTextToClipboardUniversal(fullUrl, function() {
      var copyText = btn.querySelector(".copy-text") || btn.querySelector(".copy-label");
      var iconCopy = btn.querySelector(".icon-copy");
      var iconCheck = btn.querySelector(".icon-check");
      var origText = copyText ? copyText.textContent : btn.textContent;

      btn.classList.add("btn-morphed-success");
      if (iconCopy) iconCopy.style.display = "none";
      if (iconCheck) iconCheck.style.display = "inline-flex";
      if (copyText) copyText.textContent = "✓ Copied!";
      else if (btn.tagName === "BUTTON") btn.textContent = "✓ Copied!";

      window.showShareToast("Public Link Copied", fullUrl, true);

      setTimeout(function() {
        btn.classList.remove("btn-morphed-success");
        if (iconCopy) iconCopy.style.display = "inline-flex";
        if (iconCheck) iconCheck.style.display = "none";
        if (copyText) copyText.textContent = origText;
        else if (btn.tagName === "BUTTON") btn.textContent = origText;
      }, 2200);
    }, function() {
      window.showShareToast("Clipboard", "Could not copy automatically. Link: " + fullUrl, false);
    });
  };
})();
