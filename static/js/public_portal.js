/**
 * CareerPortal - Public Website Interactive Micro-Interaction Engine
 * Features:
 * - 60fps Scroll Progress & Glass Navbar Blur on Scroll
 * - IntersectionObserver Staggered Scroll Entrance & Number Counting
 * - Interactive Testimonials Carousel (Auto-cycle, Touch, Dots, Arrows)
 * - Saved Roles LocalStorage Drawer & Quick Apply Spring Drawer
 * - Filter Pills & City Hub Switches
 * - Accessible Theme Toggling & Keyboard Navigation (Esc support)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initScrollProgressBar();
    initGlassNavbarScroll();
    initScrollEntranceObserver();
    initStatNumberCounters();
    initCultureCarousel();
    initFilterPills();
    initSavedRolesManager();
    initQuickApplyDrawer();
    initBackToRolesPill();
    initPublicThemeToggle();
  });

  /* --------------------------------------------------------------------------
     1. Top Razor-Thin Scroll Progress Bar
     -------------------------------------------------------------------------- */
  function initScrollProgressBar() {
    var progressBar = document.getElementById('top-scroll-progress-bar');
    if (!progressBar) return;

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
          var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
          var scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
          progressBar.style.width = scrollPercent.toFixed(2) + '%';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     2. Sticky Glass Navbar Blur & Elevation on Scroll
     -------------------------------------------------------------------------- */
  function initGlassNavbarScroll() {
    var navbar = document.querySelector('.glass-navbar');
    if (!navbar) return;

    var isScrolled = false;
    function updateNavbar() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      if (scrollY > 20 && !isScrolled) {
        navbar.classList.add('scrolled');
        isScrolled = true;
      } else if (scrollY <= 20 && isScrolled) {
        navbar.classList.remove('scrolled');
        isScrolled = false;
      }
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar();
  }

  /* --------------------------------------------------------------------------
     3. IntersectionObserver Staggered Scroll Entrance Animations
     -------------------------------------------------------------------------- */
  function initScrollEntranceObserver() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.fade-in-up, .bento-card, .spotlight-card').forEach(function (el) {
        el.classList.add('revealed');
      });
      return;
    }

    var targets = document.querySelectorAll('.fade-in-up, .bento-card, .spotlight-card');
    if (!targets.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --------------------------------------------------------------------------
     4. High-Impact Animated Statistics Counter
     -------------------------------------------------------------------------- */
  function initStatNumberCounters() {
    var counterEls = document.querySelectorAll('.stat-counter-number');
    if (!counterEls.length) return;

    var isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var targetEl = entry.target;
          var targetVal = parseFloat(targetEl.getAttribute('data-target') || '0');
          var suffix = targetEl.getAttribute('data-suffix') || '';
          var prefix = targetEl.getAttribute('data-prefix') || '';
          var isDecimal = targetVal % 1 !== 0;

          if (isReduced) {
            targetEl.textContent = prefix + (isDecimal ? targetVal.toFixed(1) : Math.round(targetVal)) + suffix;
          } else {
            animateNumber(targetEl, 0, targetVal, 1600, prefix, suffix, isDecimal);
          }
          obs.unobserve(targetEl);
        }
      });
    }, { threshold: 0.2 });

    counterEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  function animateNumber(element, start, end, duration, prefix, suffix, isDecimal) {
    var startTime = null;

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function frame(now) {
      if (!startTime) startTime = now;
      var elapsed = now - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var easedProgress = easeOutQuart(progress);
      var current = start + (end - start) * easedProgress;

      element.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.round(current)) + suffix;

      if (progress < 1) {
        window.requestAnimationFrame(frame);
      }
    }

    window.requestAnimationFrame(frame);
  }

  /* --------------------------------------------------------------------------
     5. Testimonials & Candidate Experience Carousel
     -------------------------------------------------------------------------- */
  function initCultureCarousel() {
    var track = document.getElementById('culture-carousel-track');
    if (!track) return;

    var slides = track.querySelectorAll('.culture-carousel-slide');
    if (!slides.length) return;

    var prevBtn = document.getElementById('carousel-prev-btn');
    var nextBtn = document.getElementById('carousel-next-btn');
    var dotsContainer = document.getElementById('carousel-dots-container');

    var currentIndex = 0;
    var autoplayTimer = null;

    function getVisibleCount() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getVisibleCount());
    }

    function renderDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      var maxIdx = getMaxIndex();
      for (var i = 0; i <= maxIdx; i++) {
        var dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('type', 'button');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        (function (idx) {
          dot.addEventListener('click', function () {
            goToSlide(idx);
            resetAutoplay();
          });
        })(i);
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      var slideWidthPercent = 100 / getVisibleCount();
      track.style.transform = 'translateX(-' + (currentIndex * slideWidthPercent) + '%)';

      if (dotsContainer) {
        var dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach(function (dot, idx) {
          dot.classList.toggle('active', idx === currentIndex);
        });
      }
    }

    function goToSlide(idx) {
      var maxIdx = getMaxIndex();
      currentIndex = Math.max(0, Math.min(idx, maxIdx));
      updateCarousel();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        currentIndex = currentIndex > 0 ? currentIndex - 1 : getMaxIndex();
        updateCarousel();
        resetAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        currentIndex = currentIndex < getMaxIndex() ? currentIndex + 1 : 0;
        updateCarousel();
        resetAutoplay();
      });
    }

    function startAutoplay() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      autoplayTimer = setInterval(function () {
        currentIndex = currentIndex < getMaxIndex() ? currentIndex + 1 : 0;
        updateCarousel();
      }, 5500);
    }

    function resetAutoplay() {
      clearInterval(autoplayTimer);
      startAutoplay();
    }

    track.addEventListener('mouseenter', function () { clearInterval(autoplayTimer); });
    track.addEventListener('mouseleave', function () { startAutoplay(); });

    window.addEventListener('resize', function () {
      renderDots();
      goToSlide(Math.min(currentIndex, getMaxIndex()));
    });

    renderDots();
    updateCarousel();
    startAutoplay();
  }

  /* --------------------------------------------------------------------------
     6. Interactive Filter Pills (Hubs & Roles)
     -------------------------------------------------------------------------- */
  function initFilterPills() {
    var pillButtons = document.querySelectorAll('.hub-pill-btn');
    var hubCards = document.querySelectorAll('.hub-location-card');

    if (!pillButtons.length || !hubCards.length) return;

    pillButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        pillButtons.forEach(function (b) { b.classList.remove('active', 'bg-indigo-600', 'text-white'); });
        btn.classList.add('active', 'bg-indigo-600', 'text-white');

        var filter = btn.getAttribute('data-hub');
        hubCards.forEach(function (card) {
          var cardHub = card.getAttribute('data-hub');
          if (filter === 'all' || cardHub === filter || (filter === 'remote' && cardHub === 'remote')) {
            card.style.display = 'block';
            card.classList.add('fade-in-up', 'revealed');
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. Saved Roles LocalStorage Manager & Slide-Out Drawer
     -------------------------------------------------------------------------- */
  function initSavedRolesManager() {
    var STORAGE_KEY = 'career_portal_saved_roles_v2';
    var savedDrawer = document.getElementById('saved-roles-drawer');
    var drawerBackdrop = document.getElementById('saved-roles-drawer-backdrop');
    var savedBtn = document.getElementById('saved-roles-nav-btn');
    var closeBtn = document.getElementById('saved-roles-drawer-close');
    var clearBtn = document.getElementById('clear-all-saved-btn');
    var countBadge = document.getElementById('saved-roles-count');
    var listContainer = document.getElementById('saved-roles-list');

    function getSavedRoles() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      } catch (e) {
        return [];
      }
    }

    function saveRoles(roles) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
      } catch (e) {}
      updateUI();
    }

    function updateUI() {
      var roles = getSavedRoles();
      if (countBadge) countBadge.textContent = roles.length;

      document.querySelectorAll('[data-save-role-btn]').forEach(function (btn) {
        var id = btn.getAttribute('data-role-id');
        var isSaved = roles.some(function (r) { return r.id === id; });
        btn.classList.toggle('text-indigo-600', isSaved);
        btn.classList.toggle('fill-indigo-600', isSaved);
        btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
      });

      if (listContainer) {
        if (!roles.length) {
          listContainer.innerHTML = '<p class="text-center text-sm text-slate-400 py-12">No saved roles yet. Click the bookmark icon on any job card to save it for later.</p>';
          return;
        }

        listContainer.innerHTML = roles.map(function (r) {
          return '<div class="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 shadow-sm hover:border-indigo-100 mb-3">' +
                 '  <div class="pr-3">' +
                 '    <h4 class="text-xs font-bold text-slate-900 line-clamp-1"><a href="' + (r.url || '#') + '" class="hover:text-indigo-600">' + r.title + '</a></h4>' +
                 '    <p class="text-[11px] text-slate-500">' + r.company + ' &bull; ' + r.location + '</p>' +
                 '  </div>' +
                 '  <button type="button" class="remove-saved-role text-xs text-rose-500 hover:text-rose-700" data-remove-id="' + r.id + '" title="Remove">✕</button>' +
                 '</div>';
        }).join('');

        listContainer.querySelectorAll('.remove-saved-role').forEach(function (rmBtn) {
          rmBtn.addEventListener('click', function () {
            var rmId = rmBtn.getAttribute('data-remove-id');
            saveRoles(getSavedRoles().filter(function (r) { return r.id !== rmId; }));
          });
        });
      }
    }

    document.querySelectorAll('[data-save-role-btn]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = btn.getAttribute('data-role-id');
        var title = btn.getAttribute('data-role-title') || 'Tech Role';
        var company = btn.getAttribute('data-role-company') || 'Partner';
        var location = btn.getAttribute('data-role-location') || 'Remote';
        var url = btn.getAttribute('data-role-url') || '';

        var current = getSavedRoles();
        var exists = current.some(function (r) { return r.id === id; });
        if (exists) {
          saveRoles(current.filter(function (r) { return r.id !== id; }));
        } else {
          current.push({ id: id, title: title, company: company, location: location, url: url });
          saveRoles(current);
        }
      });
    });

    function toggleDrawer(open) {
      if (!savedDrawer || !drawerBackdrop) return;
      savedDrawer.classList.toggle('active', open);
      drawerBackdrop.classList.toggle('active', open);
      savedDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    if (savedBtn) savedBtn.addEventListener('click', function () { toggleDrawer(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { toggleDrawer(false); });
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', function () { toggleDrawer(false); });
    if (clearBtn) clearBtn.addEventListener('click', function () { saveRoles([]); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggleDrawer(false);
    });

    updateUI();
  }

  /* --------------------------------------------------------------------------
     8. Spring Slide-Over Quick Apply Drawer
     -------------------------------------------------------------------------- */
  function initQuickApplyDrawer() {
    var drawer = document.getElementById('application-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var closeBtn = document.getElementById('drawer-close-btn');
    var cancelBtn = document.getElementById('drawer-cancel-btn');
    var form = document.getElementById('drawer-quick-apply-form');
    var formContainer = document.getElementById('drawer-form-container');
    var successCard = document.getElementById('drawer-success-card');

    if (!drawer || !backdrop) return;

    function openDrawer(title, company, meta) {
      var titleEl = document.getElementById('drawer-job-title');
      var compEl = document.getElementById('drawer-job-company');
      var metaEl = document.getElementById('drawer-job-meta');

      if (titleEl && title) titleEl.textContent = title;
      if (compEl && company) compEl.textContent = company;
      if (metaEl && meta) metaEl.textContent = meta;

      if (formContainer) formContainer.style.display = 'block';
      if (successCard) successCard.style.display = 'none';

      drawer.classList.add('active');
      backdrop.classList.add('active');
      drawer.setAttribute('aria-hidden', 'false');
    }

    window.closeApplicationDrawer = function () {
      drawer.classList.remove('active');
      backdrop.classList.remove('active');
      drawer.setAttribute('aria-hidden', 'true');
    };

    if (closeBtn) closeBtn.addEventListener('click', window.closeApplicationDrawer);
    if (cancelBtn) cancelBtn.addEventListener('click', window.closeApplicationDrawer);
    if (backdrop) backdrop.addEventListener('click', window.closeApplicationDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') window.closeApplicationDrawer();
    });

    document.querySelectorAll('[data-open-drawer-btn]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var card = btn.closest('.filterable-job-item, article');
        var title = card ? card.getAttribute('data-title') : 'Engineering Role';
        var company = card ? card.getAttribute('data-company') : 'Tech Partner';
        var location = card ? card.getAttribute('data-location') : 'Remote';
        openDrawer(title, company, location);
      });
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var submitBtn = document.getElementById('drawer-submit-btn');
        if (submitBtn) {
          submitBtn.innerHTML = '<span>Submitting Profile...</span>';
          submitBtn.disabled = true;
        }

        setTimeout(function () {
          if (formContainer) formContainer.style.display = 'none';
          if (successCard) successCard.style.display = 'block';
          if (submitBtn) {
            submitBtn.innerHTML = '<span>Submit Application</span> &rarr;';
            submitBtn.disabled = false;
          }
        }, 900);
      });
    }
  }

  /* --------------------------------------------------------------------------
     9. Floating Back-to-Roles Action Pill
     -------------------------------------------------------------------------- */
  function initBackToRolesPill() {
    var pill = document.getElementById('back-to-roles-pill');
    var rolesSection = document.getElementById('open-roles-section') || document.getElementById('featured-jobs-grid');
    if (!pill || !rolesSection) return;

    window.addEventListener('scroll', function () {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      var triggerPoint = rolesSection.offsetTop + 400;
      if (scrollY > triggerPoint) {
        pill.classList.add('visible');
      } else {
        pill.classList.remove('visible');
      }
    }, { passive: true });

    pill.addEventListener('click', function () {
      rolesSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     10. Public Theme Switcher (Dark / Light)
     -------------------------------------------------------------------------- */
  function initPublicThemeToggle() {
    var STORAGE_KEY = 'career_portal_public_theme';
    var toggleButtons = document.querySelectorAll('.public-theme-toggle');
    if (!toggleButtons.length) return;

    function setTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {}
    }

    toggleButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') || 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        setTheme(next);
      });
    });
  }

})();
