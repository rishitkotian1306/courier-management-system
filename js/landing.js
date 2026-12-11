/**
 * SwiftRoute Landing Page Interactive Script
 * Connects navbar transitions, scroll animations, KPI counters,
 * real CMS_DATA shipment tracking lookup, and contact form validation.
 */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --------------------------------------------------------------------------
  // 1. Sticky Navbar, Scroll Progress & Active Section Spy
  // --------------------------------------------------------------------------
  function initNavbarAndScroll() {
    const navbar = $("#navbar");
    const progressEl = $("#scroll-progress");
    const navLinks = $$(".nav-links .nav-link");
    const trackedSections = navLinks
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0;

      if (progressEl) progressEl.style.width = pct.toFixed(2) + "%";
      if (navbar) navbar.classList.toggle("scrolled", y > 24);

      let currentId = trackedSections[0] ? trackedSections[0].id : "";
      for (const sec of trackedSections) {
        if (y >= sec.offsetTop - 135) currentId = sec.id;
      }
      navLinks.forEach((link) => {
        const targetId = link.getAttribute("href").slice(1);
        link.classList.toggle("active", targetId === currentId);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile drawer
    const toggleBtn = $("#mobile-toggle");
    const drawer = $("#mobile-drawer");
    if (toggleBtn && drawer) {
      const setOpen = (open) => {
        drawer.hidden = !open;
        toggleBtn.setAttribute("aria-expanded", String(open));
      };

      toggleBtn.addEventListener("click", () => {
        setOpen(drawer.hidden);
      });

      $$(".mobile-link, .mobile-cta", drawer).forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !drawer.hidden) setOpen(false);
      });
    }

    // Focus tracking input when clicking hero Track CTA
    const heroTrackCta = $("#hero-track-cta");
    const trackInput = $("#landing-track-input");
    if (heroTrackCta && trackInput) {
      heroTrackCta.addEventListener("click", () => {
        setTimeout(() => trackInput.focus({ preventScroll: true }), 420);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. Scroll Reveal & Animated Number Counters
  // --------------------------------------------------------------------------
  function initRevealAndCounters() {
    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = Number(entry.target.dataset.delay || 0);
              setTimeout(() => {
                entry.target.classList.add("is-visible");
              }, delay);
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    const kpiGrid = $("#landing-kpi-grid");
    if (kpiGrid) {
      if ("IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              animateCounters();
              counterObserver.disconnect();
            }
          },
          { threshold: 0.25 }
        );
        counterObserver.observe(kpiGrid);
      } else {
        animateCounters();
      }
    }
  }

  function animateCounters() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$(".kpi-number[data-target]").forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const prefix = el.dataset.prefix || "";
      if (reduced) {
        el.textContent = prefix + target.toLocaleString("en-IN");
        return;
      }

      const duration = 950;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = prefix + current.toLocaleString("en-IN");
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Populate Real Corridor Snapshot from CMS_DATA
  // --------------------------------------------------------------------------
  function renderCorridorSnapshot() {
    const container = $("#landing-corridor-snapshot");
    const data = window.CMS_DATA;
    if (!container || !data || !data.tables) return;

    const couriers = data.tables.Couriers.rows || [];
    const shipments = data.tables.Shipments.rows || [];
    const trackings = data.tables.Tracking.rows || [];
    const routes = data.tables.Routes.rows || [];

    container.innerHTML = couriers
      .slice(0, 5)
      .map((c) => {
        const sh = shipments.find((s) => s.courier_id === c.courier_id) || {};
        const tr = trackings.find((t) => t.courier_id === c.courier_id) || {};
        const rt = routes.find((r) => r.courier_id === c.courier_id) || {};
        const isDelivered = String(tr.status || "").toLowerCase() === "delivered";
        return `
          <div class="snapshot-row">
            <div class="snapshot-route">
              <strong>#${c.courier_id} · ${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</strong>
              <small>${c.weight} kg · ${rt.distance ?? "—"} km · Hub: ${escapeHtml(tr.current_location || "—")}</small>
            </div>
            <span class="snapshot-badge ${isDelivered ? "delivered" : ""}">${escapeHtml(tr.status || "Pending")}</span>
          </div>
        `;
      })
      .join("");
  }

  // --------------------------------------------------------------------------
  // 4. Live Tracking Connection (No Fake Results)
  // --------------------------------------------------------------------------
  function findCourierMatch(rawQuery) {
    const data = window.CMS_DATA;
    if (!data || !data.tables) return null;
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return null;

    const couriers = data.tables.Couriers.rows || [];
    const customers = data.tables.Customers.rows || [];
    const numericId = Number(q.replace("#", ""));

    let match = Number.isFinite(numericId)
      ? couriers.find((c) => c.courier_id === numericId)
      : null;

    if (!match) {
      const cust = customers.find(
        (cu) =>
          cu.customer_name.toLowerCase().includes(q) ||
          cu.address.toLowerCase().includes(q)
      );
      if (cust) {
        match = couriers.find(
          (c) => c.sender_id === cust.customer_id || c.receiver_id === cust.customer_id
        );
      }
    }
    return match || null;
  }

  function initTrackingLookup() {
    const form = $("#landing-track-form");
    const input = $("#landing-track-input");
    const feedback = $("#landing-track-feedback");
    const submitBtn = $("#landing-track-submit");
    if (!form || !input) return;

    const navigateToTracker = (queryValue, matchedCourier) => {
      if (feedback) {
        feedback.classList.add("is-success");
        feedback.textContent = `Found Courier #${matchedCourier.courier_id} in courier_db — opening 360° live tracker...`;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector("span").textContent = "Opening Tracker...";
      }
      setTimeout(() => {
        window.location.href = `dashboard.html?track=${encodeURIComponent(matchedCourier.courier_id)}#tracker`;
      }, 280);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) {
        if (feedback) {
          feedback.classList.remove("is-success");
          feedback.textContent = "Please enter a Courier ID (e.g. 301–305) or customer name.";
        }
        input.focus();
        return;
      }

      const match = findCourierMatch(raw);
      if (match) {
        navigateToTracker(raw, match);
      } else if (feedback) {
        feedback.classList.remove("is-success");
        feedback.textContent = `No shipment record found for "${raw}" in courier_db. Try IDs 301–305 or a customer name like Rahul Sharma.`;
      }
    });

    $$("[data-track-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.trackSample;
        input.value = id;
        const match = findCourierMatch(id);
        if (match) {
          navigateToTracker(id, match);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Contact Form Validation
  // --------------------------------------------------------------------------
  function initContactForm() {
    const form = $("#contact-form");
    if (!form) return;

    const fields = {
      name: {
        el: $("#contact-name"),
        err: $("#err-name"),
        validate: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name (at least 2 characters).")
      },
      email: {
        el: $("#contact-email"),
        err: $("#err-email"),
        validate: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address.")
      },
      subject: {
        el: $("#contact-subject"),
        err: $("#err-subject"),
        validate: (v) => (v.trim().length >= 3 ? "" : "Please enter a brief subject.")
      },
      message: {
        el: $("#contact-message"),
        err: $("#err-message"),
        validate: (v) => (v.trim().length >= 10 ? "" : "Please enter a message of at least 10 characters.")
      }
    };

    const statusEl = $("#contact-status");

    Object.values(fields).forEach(({ el, err }) => {
      if (!el) return;
      el.addEventListener("input", () => {
        el.classList.remove("is-invalid");
        if (err) err.textContent = "";
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let hasError = false;

      Object.values(fields).forEach(({ el, err, validate }) => {
        if (!el) return;
        const msg = validate(el.value);
        if (msg) {
          hasError = true;
          el.classList.add("is-invalid");
          if (err) err.textContent = msg;
        } else {
          el.classList.remove("is-invalid");
          if (err) err.textContent = "";
        }
      });

      if (hasError) {
        if (statusEl) statusEl.hidden = true;
        return;
      }

      const senderName = fields.name.el.value.trim();
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.className = "form-status success";
        statusEl.textContent = `Thank you, ${senderName}. Your inquiry has been validated and logged in this session. For live shipment tracking, use the Track Shipment tool or open the Dashboard.`;
      }
      form.reset();
    });
  }

  // --------------------------------------------------------------------------
  // Boot Landing Page
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    renderCorridorSnapshot();
    initNavbarAndScroll();
    initRevealAndCounters();
    initTrackingLookup();
    initContactForm();
  });
})();
