/**
 * SwiftRoute Landing Page Interactive & Animation Layer
 * Preserves all tracking lookup, CMS_DATA rendering, carousel, FAQ, and validation logic.
 */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function escapeHtml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --------------------------------------------------------------------------
  // 1. Sticky Navbar, Scroll Progress (scaleX) & IntersectionObserver Section Spy
  // --------------------------------------------------------------------------
  function initNavbarAndScroll() {
    const navbar = $("#navbar");
    const progressEl = $("#scroll-progress");
    const navLinks = $$(".nav-links .nav-link");
    const trackedSections = navLinks
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);

    let rafPending = false;
    const heroBg = $(".hero-bg");
    const heroEl = $("#home");

    const updateScrollEffects = () => {
      rafPending = false;
      const y = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;

      if (progressEl) {
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (navbar) {
        navbar.classList.toggle("scrolled", y > 24);
      }

      // Subtle parallax on hero background only (max 28px)
      if (heroBg && heroEl && !prefersReducedMotion()) {
        const heroHeight = heroEl.offsetHeight || 720;
        if (y <= heroHeight) {
          const offset = Math.min(28, (y / heroHeight) * 28);
          heroBg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateScrollEffects);
        }
      },
      { passive: true }
    );
    updateScrollEffects();

    // Active section indicator via IntersectionObserver
    if ("IntersectionObserver" in window && trackedSections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      trackedSections.forEach((sec) => spy.observe(sec));
    }

    // Animated mobile drawer
    const toggleBtn = $("#mobile-toggle");
    const drawer = $("#mobile-drawer");
    if (toggleBtn && drawer) {
      const setOpen = (open) => {
        drawer.hidden = !open;
        drawer.classList.toggle("is-open", open);
        toggleBtn.setAttribute("aria-expanded", String(open));
      };

      toggleBtn.addEventListener("click", () => {
        setOpen(!drawer.classList.contains("is-open"));
      });

      $$(".mobile-link, .mobile-cta", drawer).forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          setOpen(false);
        }
      });
    }

    const heroTrackCta = $("#hero-track-cta");
    const trackInput = $("#landing-track-input");
    if (heroTrackCta && trackInput) {
      heroTrackCta.addEventListener("click", () => {
        setTimeout(() => trackInput.focus({ preventScroll: true }), 420);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. Scroll Reveals, Staggered Grids, Timeline Draw & Tabular Counters
  // --------------------------------------------------------------------------
  function initRevealAndCounters() {
    const revealEls = $$(".reveal");
    const timeline = $(".steps-timeline");
    const reduced = prefersReducedMotion();

    // Also add reveal to section headers so eyebrow underline animates on scroll
    $$(".section-header").forEach((hdr) => hdr.classList.add("reveal"));
    const allReveals = $$(".reveal");

    if (reduced || !("IntersectionObserver" in window)) {
      allReveals.forEach((el) => el.classList.add("is-visible"));
      if (timeline) timeline.classList.add("is-drawn");
    } else {
      // Stagger children in grids automatically if no explicit delay is set
      $$(".services-grid, .about-cards, .steps-timeline, .kpi-preview-grid").forEach(
        (grid) => {
          Array.from(grid.children).forEach((child, idx) => {
            if (!child.dataset.delay) {
              child.dataset.delay = String(idx * 90);
            }
          });
        }
      );

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => {
              entry.target.classList.add("is-visible");
            }, delay);
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
      );
      allReveals.forEach((el) => revealObserver.observe(el));

      if (timeline) {
        const lineObs = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              timeline.classList.add("is-drawn");
              lineObs.disconnect();
            }
          },
          { threshold: 0.25 }
        );
        lineObs.observe(timeline);
      }
    }

    const kpiGrid = $("#landing-kpi-grid");
    if (kpiGrid) {
      if (reduced || !("IntersectionObserver" in window)) {
        animateCounters();
      } else {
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
      }
    }
  }

  function animateCounters() {
    const reduced = prefersReducedMotion();
    $$(".kpi-number[data-target]").forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const prefix = el.dataset.prefix || "";
      if (reduced) {
        el.textContent = prefix + target.toLocaleString("en-IN");
        return;
      }

      const duration = 900;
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
  // 4. Live Tracking Connection (CMS_DATA + Skeleton Shimmer + Slide-In)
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

  const TRACKING_STAGES = ["Dispatched", "In Transit", "Out for Delivery", "Delivered"];

  function renderInlineTrackResult(courier) {
    const resultEl = $("#landing-track-result");
    const data = window.CMS_DATA;
    if (!resultEl || !data || !data.tables) return;

    const shipments = data.tables.Shipments.rows || [];
    const trackings = data.tables.Tracking.rows || [];
    const routes = data.tables.Routes.rows || [];
    const customers = data.tables.Customers.rows || [];

    const sh = shipments.find((s) => s.courier_id === courier.courier_id) || {};
    const tr = trackings.find((t) => t.courier_id === courier.courier_id) || {};
    const rt = routes.find((r) => r.courier_id === courier.courier_id) || {};
    const sender = customers.find((c) => c.customer_id === courier.sender_id) || {};
    const receiver = customers.find((c) => c.customer_id === courier.receiver_id) || {};

    const stageIdx = Math.max(0, TRACKING_STAGES.indexOf(tr.status));
    const isDelivered = String(tr.status || "").toLowerCase() === "delivered";

    const renderResultCard = () => {
      resultEl.innerHTML = `
        <div class="track-result-top">
          <div>
            <span class="track-result-id">Courier ID #${courier.courier_id} · Shipment #${sh.shipment_id || "—"}</span>
            <h3>${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</h3>
            <div class="track-result-meta">
              ${escapeHtml(sender.customer_name || "Sender")} → ${escapeHtml(receiver.customer_name || "Receiver")} · ${courier.weight} kg · ${rt.distance ?? "—"} km
            </div>
          </div>
          <span class="track-status-badge ${isDelivered ? "is-delivered" : ""}">${escapeHtml(tr.status || "Pending")}</span>
        </div>

        <div class="mini-stepper" aria-label="Shipment tracking progress">
          ${TRACKING_STAGES.map((stage, idx) => {
            const cls = idx < stageIdx ? "done" : idx === stageIdx ? "current" : "";
            const note =
              idx === stageIdx
                ? `At ${escapeHtml(tr.current_location || "Hub")}`
                : idx < stageIdx
                ? "Checkpoint cleared"
                : "Scheduled";
            return `
              <div class="mini-step ${cls}">
                <span>0${idx + 1}</span>
                <strong>${stage}</strong>
                <small>${note}</small>
              </div>
            `;
          }).join("")}
        </div>

        <div class="track-result-footer">
          <span>
            Last checkpoint: <strong>${escapeHtml(tr.current_location || "—")}</strong>
            (${escapeHtml(tr.update_time || "—")}) · Expected Delivery: <strong>${escapeHtml(sh.delivery_date || "—")}</strong>
          </span>
          <a href="dashboard.html?track=${encodeURIComponent(courier.courier_id)}#tracker" class="btn btn-primary">
            <span>View Full 360° Dossier in Dashboard</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </a>
        </div>
      `;
    };

    resultEl.hidden = false;
    if (prefersReducedMotion()) {
      renderResultCard();
      return;
    }

    // Brief skeleton shimmer before showing real CMS_DATA dossier
    resultEl.innerHTML = `
      <div class="track-skeleton" aria-hidden="true">
        <div class="skeleton-bar w-40"></div>
        <div class="skeleton-bar w-70"></div>
        <div class="skeleton-bar h-56"></div>
      </div>
    `;
    setTimeout(renderResultCard, 220);
  }

  function initTrackingLookup() {
    const form = $("#landing-track-form");
    const input = $("#landing-track-input");
    const feedback = $("#landing-track-feedback");
    const resultEl = $("#landing-track-result");
    if (!form || !input) return;

    const showMatchedCourier = (matchedCourier) => {
      if (feedback) {
        feedback.classList.add("is-success");
        feedback.textContent = `Found Courier #${matchedCourier.courier_id} in courier_db. Live progress loaded below.`;
      }
      renderInlineTrackResult(matchedCourier);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) {
        if (resultEl) resultEl.hidden = true;
        if (feedback) {
          feedback.classList.remove("is-success");
          feedback.textContent = "Please enter a Courier ID (e.g. 301–305) or customer name.";
        }
        input.focus();
        return;
      }

      const match = findCourierMatch(raw);
      if (match) {
        showMatchedCourier(match);
      } else {
        if (resultEl) resultEl.hidden = true;
        if (feedback) {
          feedback.classList.remove("is-success");
          feedback.textContent = `No shipment record found for "${raw}" in courier_db. Try IDs 301–305 or a customer name like Rahul Sharma.`;
        }
      }
    });

    $$("[data-track-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.trackSample;
        input.value = id;
        const match = findCourierMatch(id);
        if (match) showMatchedCourier(match);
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
  // 6. Testimonials Carousel & FAQ Accordion
  // --------------------------------------------------------------------------
  function initTestimonialsCarousel() {
    const track = $("#testimonial-track");
    const dotsWrap = $("#carousel-dots");
    const prevBtn = $("#carousel-prev");
    const nextBtn = $("#carousel-next");
    const data = window.CMS_DATA;
    if (!track || !dotsWrap || !data || !data.tables) return;

    const feedbacks = data.tables.Feedback.rows || [];
    const customers = data.tables.Customers.rows || [];
    const shipments = data.tables.Shipments.rows || [];
    if (!feedbacks.length) return;

    track.innerHTML = feedbacks
      .map((fb) => {
        const cust = customers.find((c) => c.customer_id === fb.customer_id) || {};
        const sh = shipments.find((s) => s.courier_id === fb.courier_id) || {};
        const stars = "★".repeat(fb.rating) + "☆".repeat(5 - fb.rating);
        return `
          <div class="testimonial-slide">
            <article class="testimonial-card">
              <div class="testimonial-stars" aria-label="${fb.rating} out of 5 stars">${stars}</div>
              <p class="testimonial-quote">“${escapeHtml(fb.comments)}”</p>
              <div class="testimonial-author">
                <div>
                  <strong>${escapeHtml(cust.customer_name || "Customer")}</strong>
                  <span>${escapeHtml(cust.address || "Maharashtra")} · Feedback #${fb.feedback_id}</span>
                </div>
                <span class="testimonial-route-pill">
                  Courier #${fb.courier_id} · ${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}
                </span>
              </div>
            </article>
          </div>
        `;
      })
      .join("");

    dotsWrap.innerHTML = feedbacks
      .map(
        (_, i) =>
          `<button type="button" class="carousel-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="View testimonial ${i + 1}"></button>`
      )
      .join("");

    let activeIndex = 0;
    const goToSlide = (idx) => {
      activeIndex = (idx + feedbacks.length) % feedbacks.length;
      track.style.transform = `translateX(-${activeIndex * 100}%)`;
      $$(".carousel-dot", dotsWrap).forEach((d, i) => d.classList.toggle("active", i === activeIndex));
    };

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));
    $$("[data-slide]", dotsWrap).forEach((dot) => {
      dot.addEventListener("click", () => goToSlide(Number(dot.dataset.slide)));
    });

    if (!prefersReducedMotion()) {
      let timer = setInterval(() => goToSlide(activeIndex + 1), 5400);
      const shell = $(".carousel-shell");
      if (shell) {
        shell.addEventListener("mouseenter", () => clearInterval(timer));
        shell.addEventListener("mouseleave", () => {
          clearInterval(timer);
          timer = setInterval(() => goToSlide(activeIndex + 1), 5400);
        });
      }
    }
  }

  function initFaqAccordion() {
    const items = $$(".faq-item");
    items.forEach((item, idx) => {
      const btn = $(".faq-trigger", item);
      if (!btn) return;
      if (idx === 0) item.classList.add("open");

      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        items.forEach((other) => {
          other.classList.remove("open");
          const otherBtn = $(".faq-trigger", other);
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. Minimal Logo-Mark Page Loader (<1s) & Staggered Hero Entrance
  // --------------------------------------------------------------------------
  function initPageLoader() {
    const loader = $("#landing-loader");
    if (!loader) return;
    const delay = prefersReducedMotion() ? 0 : 280;
    setTimeout(() => loader.classList.add("is-done"), delay);
  }

  // --------------------------------------------------------------------------
  // Boot Landing Page
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    renderCorridorSnapshot();
    initNavbarAndScroll();
    initRevealAndCounters();
    initTrackingLookup();
    initTestimonialsCarousel();
    initFaqAccordion();
    initContactForm();
    initPageLoader();
  });
})();
