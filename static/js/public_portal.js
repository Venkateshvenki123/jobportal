/**
 * CareerPortal - Public Website Interactive Animation Controller
 * Silky-smooth 60fps animations: Glassmorphic navbar, Spotlight cursor tracking,
 * Number count-up counters, Sliding pill filter bar, Interactive timeline,
 * Spring slide-over application drawer, Testimonials carousel & Theme switcher.
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initGlassNavbar();
    initSpotlightCards();
    initStatCounters();
    initSlidingPillFilters();
    initTimelineProgress();
    initApplicationDrawer();
    initCultureCarousel();
    initMobileNavMorph();
    initPublicThemeSwitcher();
    initBookmarkSavedJobs();
    initSavedRolesDrawer();
    initHubFilterPills();
    initLiveSearchAndFilters();
    initScrollProgressAndBackToRoles();
  });

  // 1. Sticky Glassmorphic Navbar Scroll Effect
  function initGlassNavbar() {
    const navbar = document.querySelector(".glass-navbar");
    if (!navbar) return;

    function handleScroll() {
      if (window.scrollY > 20) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
  }

  // 2. Cursor-Tracking Spotlight Effect for Job Cards
  function initSpotlightCards() {
    const cards = document.querySelectorAll(".spotlight-card");
    if (!cards.length) return;

    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mouse-x", x + "px");
        card.style.setProperty("--mouse-y", y + "px");
      });

      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--mouse-x", "-500px");
        card.style.setProperty("--mouse-y", "-500px");
      });
    });
  }

  // 3. Smooth Number Count-Up Animation (0 -> Target)
  function initStatCounters() {
    const counters = document.querySelectorAll(".stat-counter-number");
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            const targetVal = parseFloat(el.getAttribute("data-target")) || 0;
            const prefix = el.getAttribute("data-prefix") || "";
            const suffix = el.getAttribute("data-suffix") || "";
            const isDecimal = String(targetVal).includes(".");
            const duration = 1600; // ms
            const startTime = performance.now();

            function updateCounter(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              // Out-cubic easing: 1 - pow(1 - progress, 3)
              const easeProgress = 1 - Math.pow(1 - progress, 3);
              const currentVal = targetVal * easeProgress;

              if (isDecimal) {
                el.textContent = prefix + currentVal.toFixed(1) + suffix;
              } else {
                el.textContent = prefix + Math.floor(currentVal).toLocaleString() + suffix;
              }

              if (progress < 1) {
                requestAnimationFrame(updateCounter);
              } else {
                if (isDecimal) {
                  el.textContent = prefix + targetVal.toFixed(1) + suffix;
                } else {
                  el.textContent = prefix + targetVal.toLocaleString() + suffix;
                }
              }
            }

            requestAnimationFrame(updateCounter);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach(function (c) {
      observer.observe(c);
    });
  }

  // 4. Sliding Pill Filter Bar for Roles / Departments
  function initSlidingPillFilters() {
    const container = document.getElementById("filter-pill-container");
    const indicator = document.getElementById("sliding-pill-indicator");
    const buttons = document.querySelectorAll(".filter-pill-btn");
    const jobItems = document.querySelectorAll(".filterable-job-item");

    if (!container || !indicator || !buttons.length) return;

    function moveIndicator(btn) {
      if (!btn) return;
      const btnRect = btn.getBoundingClientRect();
      const contRect = container.getBoundingClientRect();
      const left = btnRect.left - contRect.left;
      const width = btnRect.width;

      indicator.style.transform = "translateX(" + left + "px)";
      indicator.style.width = width + "px";
    }

    // Set initial position on active button
    const initialActive = container.querySelector(".filter-pill-btn.active") || buttons[0];
    if (initialActive) {
      initialActive.classList.add("active");
      setTimeout(function () {
        moveIndicator(initialActive);
      }, 50);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
        moveIndicator(btn);

        const category = btn.getAttribute("data-category") || "all";
        filterJobs(category);
      });
    });

    function filterJobs(category) {
      jobItems.forEach(function (item) {
        const itemCat = item.getAttribute("data-category") || "";
        if (category === "all" || itemCat.toLowerCase().indexOf(category.toLowerCase()) !== -1) {
          item.style.display = "";
          item.style.opacity = "0";
          item.style.transform = "scale(0.96) translateY(8px)";
          setTimeout(function () {
            item.style.transition = "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)";
            item.style.opacity = "1";
            item.style.transform = "scale(1) translateY(0)";
          }, 40);
        } else {
          item.style.transition = "all 0.2s ease";
          item.style.opacity = "0";
          item.style.transform = "scale(0.96)";
          setTimeout(function () {
            item.style.display = "none";
          }, 200);
        }
      });
    }

    window.addEventListener("resize", function () {
      const activeBtn = container.querySelector(".filter-pill-btn.active");
      if (activeBtn) moveIndicator(activeBtn);
    });
  }

  // 5. Animated Hiring Process Timeline Scroll Illumination
  function initTimelineProgress() {
    const timeline = document.getElementById("hiring-timeline-section");
    const progressFill = document.getElementById("timeline-progress-fill");
    const nodes = document.querySelectorAll(".timeline-step-node");

    if (!timeline || !progressFill || !nodes.length) return;

    function updateTimeline() {
      const rect = timeline.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Start when top of timeline reaches middle of viewport
      const start = windowHeight * 0.7;
      const end = rect.height;
      const current = start - rect.top;

      let pct = (current / end) * 100;
      pct = Math.max(0, Math.min(100, pct));
      progressFill.style.height = pct + "%";

      nodes.forEach(function (node, index) {
        const nodeRect = node.getBoundingClientRect();
        if (nodeRect.top < windowHeight * 0.75) {
          node.classList.add("active");
        } else {
          node.classList.remove("active");
        }
      });
    }

    window.addEventListener("scroll", updateTimeline, { passive: true });
    updateTimeline();
  }

  // 6. Spring Slide-Over Application Drawer
  function initApplicationDrawer() {
    const backdrop = document.getElementById("drawer-backdrop");
    const drawer = document.getElementById("application-drawer");
    const closeBtn = document.getElementById("drawer-close-btn");
    const cancelBtn = document.getElementById("drawer-cancel-btn");
    const form = document.getElementById("drawer-quick-apply-form");
    const submitBtn = document.getElementById("drawer-submit-btn");
    const formContainer = document.getElementById("drawer-form-container");
    const successCard = document.getElementById("drawer-success-card");

    if (!backdrop || !drawer) return;

    window.openApplicationDrawer = function (jobData) {
      if (jobData) {
        const titleEl = document.getElementById("drawer-job-title");
        const companyEl = document.getElementById("drawer-job-company");
        const metaEl = document.getElementById("drawer-job-meta");
        const descEl = document.getElementById("drawer-job-desc");

        if (titleEl) titleEl.textContent = jobData.title || "Software Engineering Role";
        if (companyEl) companyEl.textContent = jobData.company || "Verified Technology Partner";
        if (metaEl) metaEl.textContent = (jobData.location || "Remote") + " • " + (jobData.salary || "Competitive Compensation") + " • " + (jobData.workMode || "Full-time");
        if (descEl) descEl.textContent = jobData.description || "Exciting opportunity to build cutting-edge web applications and scale mission-critical infrastructure.";
      }

      // Reset form states
      if (form) form.reset();
      if (formContainer) formContainer.style.display = "block";
      if (successCard) successCard.style.display = "none";
      if (submitBtn) {
        submitBtn.classList.remove("is-loading", "is-success");
        submitBtn.innerHTML = '<span>Submit Application</span> <span class="sliding-arrow-icon">&rarr;</span>';
      }

      backdrop.classList.add("active");
      drawer.classList.add("active");
      document.body.style.overflow = "hidden";
    };

    window.closeApplicationDrawer = function () {
      backdrop.classList.remove("active");
      drawer.classList.remove("active");
      document.body.style.overflow = "";
    };

    if (closeBtn) closeBtn.addEventListener("click", window.closeApplicationDrawer);
    if (cancelBtn) cancelBtn.addEventListener("click", window.closeApplicationDrawer);
    if (backdrop) backdrop.addEventListener("click", window.closeApplicationDrawer);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("active")) {
        window.closeApplicationDrawer();
      }
    });

    // Form submission animation: Loading -> Morph to Checkmark -> Success State
    if (form && submitBtn) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        // 1. Loading state
        submitBtn.classList.add("is-loading");
        submitBtn.innerHTML = `
          <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
          </svg>
          <span>Submitting...</span>
        `;

        setTimeout(function () {
          // 2. Success state
          submitBtn.classList.remove("is-loading");
          submitBtn.classList.add("is-success");
          submitBtn.innerHTML = `
            <svg class="checkmark-svg h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>Application Received!</span>
          `;

          setTimeout(function () {
            if (formContainer) formContainer.style.display = "none";
            if (successCard) {
              successCard.style.display = "block";
              successCard.style.opacity = "0";
              successCard.style.transform = "translateY(12px)";
              setTimeout(function () {
                successCard.style.transition = "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)";
                successCard.style.opacity = "1";
                successCard.style.transform = "translateY(0)";
              }, 40);
            }
          }, 800);
        }, 1200);
      });
    }

    // Attach click listeners to all quick-apply triggers
    const applyTriggers = document.querySelectorAll(".trigger-quick-apply");
    applyTriggers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        const card = btn.closest(".spotlight-card, article");
        const title = card ? card.querySelector("h2, h3, .job-title")?.textContent.trim() : "";
        const company = card ? card.querySelector(".company-name")?.textContent.trim() : "";
        const location = card ? card.querySelector(".job-location")?.textContent.trim() : "";
        const salary = card ? card.querySelector(".job-salary")?.textContent.trim() : "";

        window.openApplicationDrawer({
          title: title || "Senior Full-Stack Engineer",
          company: company || "Verified Tech Enterprise",
          location: location || "Remote / Hybrid",
          salary: salary || "$120,000 - $160,000",
        });
      });
    });
  }

  // 7. Culture / Employee Testimonials Carousel
  function initCultureCarousel() {
    const track = document.getElementById("culture-carousel-track");
    const prevBtn = document.getElementById("carousel-prev-btn");
    const nextBtn = document.getElementById("carousel-next-btn");
    const dotsContainer = document.getElementById("carousel-dots-container");
    const slides = document.querySelectorAll(".culture-carousel-slide");

    if (!track || !slides.length) return;

    let currentIndex = 0;
    const totalSlides = slides.length;

    // Create dots
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement("button");
        dot.className = "carousel-dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.addEventListener("click", function () {
          goToSlide(i);
        });
        dotsContainer.appendChild(dot);
      }
    }

    function goToSlide(index) {
      currentIndex = (index + totalSlides) % totalSlides;
      const stepPct = 100 / (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1);
      const maxOffset = Math.max(0, totalSlides - (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1));
      const clampedIndex = Math.min(currentIndex, maxOffset);

      track.style.transform = "translateX(-" + (clampedIndex * stepPct) + "%)";

      // Update dots
      const dots = dotsContainer ? dotsContainer.querySelectorAll(".carousel-dot") : [];
      dots.forEach(function (d, i) {
        d.classList.toggle("active", i === clampedIndex);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(currentIndex + 1);
      });
    }

    // Auto rotate every 6 seconds
    let autoInterval = setInterval(function () {
      goToSlide(currentIndex + 1);
    }, 6000);

    track.addEventListener("mouseenter", function () {
      clearInterval(autoInterval);
    });

    track.addEventListener("mouseleave", function () {
      autoInterval = setInterval(function () {
        goToSlide(currentIndex + 1);
      }, 6000);
    });
  }

  // 8. Mobile Navigation Hamburger Morph
  function initMobileNavMorph() {
    const btn = document.getElementById("mobile-menu-btn");
    const menu = document.getElementById("mobile-menu");
    if (!btn || !menu) return;

    btn.addEventListener("click", function () {
      const isOpen = btn.classList.toggle("hamburger-active");
      menu.classList.toggle("hidden", !isOpen);
      menu.hidden = !isOpen;
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 9. Public Theme Switcher
  function initPublicThemeSwitcher() {
    const toggles = document.querySelectorAll(".public-theme-toggle");
    if (!toggles.length) return;

    toggles.forEach(function (toggle) {
      toggle.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem("career_portal_public_theme", next);
        } catch (e) {}
      });
    });

    try {
      const saved = localStorage.getItem("career_portal_public_theme") || "light";
      document.documentElement.setAttribute("data-theme", saved);
    } catch (e) {}
  }

  // 10. Bookmark & Save Job Micro-Interactions
  function getSavedJobs() {
    try {
      return JSON.parse(localStorage.getItem("career_portal_saved_jobs") || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveJobsList(list) {
    try {
      localStorage.setItem("career_portal_saved_jobs", JSON.stringify(list));
    } catch (e) {}
    updateSavedJobsUI();
  }

  function updateSavedJobsUI() {
    const list = getSavedJobs();
    const countBadges = document.querySelectorAll("#saved-roles-count");
    countBadges.forEach(function (badge) {
      badge.textContent = list.length;
      badge.classList.remove("has-update");
      void badge.offsetWidth; // trigger reflow
      badge.classList.add("has-update");
    });

    // Sync button states on cards
    const buttons = document.querySelectorAll(".save-job-btn");
    buttons.forEach(function (btn) {
      const id = btn.getAttribute("data-job-id");
      const isSaved = list.some(function (item) { return String(item.id) === String(id); });
      btn.classList.toggle("is-saved", isSaved);
      btn.setAttribute("aria-pressed", String(isSaved));
    });

    renderSavedRolesDrawerList(list);
  }

  function initBookmarkSavedJobs() {
    document.addEventListener("click", function (e) {
      const btn = e.target.closest(".save-job-btn");
      if (!btn) return;

      e.preventDefault();
      e.stopPropagation();

      const id = btn.getAttribute("data-job-id");
      const title = btn.getAttribute("data-job-title") || "Engineering Role";
      const company = btn.getAttribute("data-job-company") || "Partner Company";
      const location = btn.getAttribute("data-job-location") || "Remote";
      const url = btn.getAttribute("data-job-url") || "/jobs/";

      let list = getSavedJobs();
      const existingIdx = list.findIndex(function (item) { return String(item.id) === String(id); });

      if (existingIdx > -1) {
        list.splice(existingIdx, 1);
      } else {
        list.push({ id: id, title: title, company: company, location: location, url: url });
      }

      saveJobsList(list);
    });

    updateSavedJobsUI();
  }

  // 11. Saved Roles Drawer Controller
  function renderSavedRolesDrawerList(list) {
    const container = document.getElementById("saved-roles-list");
    if (!container) return;

    if (!list.length) {
      container.innerHTML = '<p class="text-center text-sm text-slate-400 py-12">No saved roles yet. Click the bookmark icon on any job card to save it for later.</p>';
      return;
    }

    container.innerHTML = "";
    list.forEach(function (item) {
      const div = document.createElement("div");
      div.className = "flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/70 mb-3 hover:bg-slate-100/80 transition";
      div.innerHTML = `
        <div class="flex-1 min-w-0">
          <a href="${item.url}" class="text-sm font-bold text-slate-900 hover:text-indigo-600 truncate block">${item.title}</a>
          <div class="text-xs text-slate-500 mt-0.5">${item.company} &bull; 📍 ${item.location}</div>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <a href="${item.url}" class="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-indigo-700">Apply</a>
          <button type="button" class="remove-saved-btn text-slate-400 hover:text-red-500 p-1 text-xs" data-id="${item.id}" title="Remove">✕</button>
        </div>
      `;
      container.appendChild(div);
    });

    container.querySelectorAll(".remove-saved-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-id");
        let currentList = getSavedJobs();
        currentList = currentList.filter(function (it) { return String(it.id) !== String(id); });
        saveJobsList(currentList);
      });
    });
  }

  function initSavedRolesDrawer() {
    const trigger = document.getElementById("saved-roles-nav-btn");
    const drawer = document.getElementById("saved-roles-drawer");
    const backdrop = document.getElementById("saved-roles-drawer-backdrop");
    const closeBtn = document.getElementById("saved-roles-drawer-close");
    const clearBtn = document.getElementById("clear-all-saved-btn");

    if (!drawer) return;

    function openDrawer() {
      drawer.classList.add("active");
      if (backdrop) backdrop.classList.add("active");
      document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
      drawer.classList.remove("active");
      if (backdrop) backdrop.classList.remove("active");
      document.body.style.overflow = "";
    }

    if (trigger) trigger.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        saveJobsList([]);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("active")) {
        closeDrawer();
      }
    });
  }

  // 12. Global Hubs Filter Pills
  function initHubFilterPills() {
    const pills = document.querySelectorAll("#hub-filter-pills .hub-pill-btn");
    const cards = document.querySelectorAll("#hub-cards-grid .hub-location-card");
    if (!pills.length) return;

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) { p.classList.remove("active"); });
        pill.classList.add("active");
        const targetHub = pill.getAttribute("data-hub") || "all";

        cards.forEach(function (card) {
          const cardHub = card.getAttribute("data-hub");
          if (targetHub === "all" || targetHub === cardHub) {
            card.classList.add("is-active");
            card.style.opacity = "1";
          } else {
            card.classList.remove("is-active");
            card.style.opacity = "0.5";
          }
        });

        // Also highlight matching jobs in featured section
        filterJobsByHub(targetHub);
      });
    });

    function filterJobsByHub(hub) {
      if (hub === "all") return;
      const jobCards = document.querySelectorAll(".filterable-job-item");
      jobCards.forEach(function (card) {
        const loc = (card.getAttribute("data-location") || "").toLowerCase();
        let match = false;
        if (hub === "sf" && (loc.includes("francisco") || loc.includes("sf"))) match = true;
        if (hub === "ny" && (loc.includes("york") || loc.includes("nyc"))) match = true;
        if (hub === "london" && loc.includes("london")) match = true;
        if (hub === "blr" && (loc.includes("bengaluru") || loc.includes("bangalore"))) match = true;
        if (hub === "remote" && loc.includes("remote")) match = true;

        if (match) {
          card.classList.add("ring-2", "ring-indigo-500");
          setTimeout(function () {
            card.classList.remove("ring-2", "ring-indigo-500");
          }, 2000);
        }
      });
    }
  }

  // 13. Live Search & Empty-State Choreography
  function initLiveSearchAndFilters() {
    const searchInputs = document.querySelectorAll('input[type="search"][name="q"], input[type="search"][name="location"]');
    const jobCards = document.querySelectorAll(".filterable-job-item");
    const counterBadge = document.getElementById("featured-jobs-count-badge");
    const emptyState = document.getElementById("jobs-empty-state");

    if (!jobCards.length) return;

    function executeFilter(query) {
      const q = (query || "").trim().toLowerCase();
      let visibleCount = 0;

      jobCards.forEach(function (card) {
        const title = (card.getAttribute("data-title") || "").toLowerCase();
        const company = (card.getAttribute("data-company") || "").toLowerCase();
        const location = (card.getAttribute("data-location") || "").toLowerCase();

        const matches = !q || title.includes(q) || company.includes(q) || location.includes(q);

        if (matches) {
          card.classList.remove("is-filtered-out");
          visibleCount++;
        } else {
          card.classList.add("is-filtered-out");
        }
      });

      if (counterBadge) {
        counterBadge.textContent = visibleCount + " open roles";
      }

      if (emptyState) {
        if (visibleCount === 0) {
          emptyState.classList.remove("hidden");
        } else {
          emptyState.classList.add("hidden");
        }
      }
    }

    searchInputs.forEach(function (inp) {
      inp.addEventListener("input", function () {
        executeFilter(inp.value);
      });
    });
  }

  // 14. Scroll Progress & Back-To-Roles Floating Pill
  function initScrollProgressAndBackToRoles() {
    const progressBar = document.getElementById("top-scroll-progress-bar");
    const backBtn = document.getElementById("back-to-roles-pill");

    function onScroll() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

      if (progressBar) {
        progressBar.style.width = Math.min(progress, 100) + "%";
      }

      if (backBtn) {
        if (scrollY > 420) {
          backBtn.classList.add("is-visible");
        } else {
          backBtn.classList.remove("is-visible");
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        const target = document.getElementById("open-roles-section") || document.getElementById("featured-jobs-heading");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 500, behavior: "smooth" });
        }
      });
    }
  }
})();
