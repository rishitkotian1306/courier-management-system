/**
 * SwiftRoute — Courier Management System Interactive Engine
 * Powers live relational joins, 14-table explorer, Maharashtra corridor map,
 * smooth scroll animations, SQL query lab, and live booking simulation.
 */
(function () {
  "use strict";

  const data = window.CMS_DATA;
  if (!data) return;

  // --------------------------------------------------------------------------
  // Application State
  // --------------------------------------------------------------------------
  const state = {
    selectedCourierId: 301,
    selectedBranchId: 201,
    selectedTable: "Customers",
    tableViewMode: "table", // "table" | "sql"
    tableSearch: "",
    sortKey: null,
    sortDir: "asc",
    activeQueryKey: "joined"
  };

  // Helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatINR = (num) => "₹" + Number(num).toLocaleString("en-IN");

  const getRows = (tableName) => data.tables[tableName].rows;

  const findCustomer = (id) =>
    getRows("Customers").find((c) => c.customer_id === id) || {
      customer_id: id,
      customer_name: "Unknown",
      phone: "—",
      email: "—",
      address: "—"
    };

  const findBranch = (id) =>
    getRows("Branches").find((b) => b.branch_id === id) || null;

  const findBranchByCity = (city) =>
    getRows("Branches").find((b) => b.city.toLowerCase() === String(city).toLowerCase()) || null;

  const statusClass = (value) => {
    const v = String(value).toLowerCase();
    if (v.includes("delivered") || v === "available" || v === "active") return "status-delivered";
    if (v.includes("transit") || v.includes("out for") || v === "pending") return "status-transit";
    if (v === "dispatched" || v === "upi" || v === "card") return "status-dispatched";
    if (v === "cash") return "status-cash";
    if (v === "busy") return "status-busy";
    return "status-dispatched";
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3000);
  }

  function escapeHtml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --------------------------------------------------------------------------
  // 1. Scroll Choreography, Progress Bar & Counters
  // --------------------------------------------------------------------------
  function initScrollAndMotion() {
    const progressEl = $("#scroll-progress");
    const headerEl = $("#site-header");
    const navLinks = $$(".nav-link");
    const sections = navLinks
      .map((a) => $(a.getAttribute("href")))
      .filter(Boolean);

    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      if (progressEl) progressEl.style.width = pct.toFixed(2) + "%";
      if (headerEl) headerEl.classList.toggle("scrolled", scrollTop > 18);

      // Active section spy
      let currentId = sections[0] ? sections[0].id : "";
      for (const sec of sections) {
        const top = sec.offsetTop - 130;
        if (scrollTop >= top) currentId = sec.id;
      }
      navLinks.forEach((link) => {
        const hrefId = link.getAttribute("href").slice(1);
        link.classList.toggle("active", hrefId === currentId);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // IntersectionObserver for smooth reveal choreography
    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = Number(entry.target.dataset.delay || 0);
              setTimeout(() => {
                entry.target.classList.add("is-visible");
              }, delay);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Animated counters for KPI strip
    const kpiGrid = $("#kpi-grid");
    if (kpiGrid && "IntersectionObserver" in window) {
      const kpiObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            animateCounters();
            kpiObs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      kpiObs.observe(kpiGrid);
    }

    // Subtle pointer tilt on hero preview card
    const parallaxCard = $("#hero-parallax-card");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (parallaxCard && !reduced) {
      parallaxCard.addEventListener("mousemove", (e) => {
        const rect = parallaxCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        parallaxCard.style.transform = `perspective(900px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`;
      });
      parallaxCard.addEventListener("mouseleave", () => {
        parallaxCard.style.transform = "";
      });
    }

    // Mobile nav / sidebar toggle
    const mobileBtn = $("#mobile-menu-btn");
    const mobileNav = $("#mobile-nav");
    const sidebar = $("#dash-sidebar");
    const backdrop = $("#sidebar-backdrop");
    if (mobileBtn) {
      mobileBtn.addEventListener("click", () => {
        if (sidebar && window.innerWidth <= 1080) {
          const open = !sidebar.classList.contains("mobile-open");
          sidebar.classList.toggle("mobile-open", open);
          if (backdrop) backdrop.classList.toggle("visible", open);
          mobileBtn.setAttribute("aria-expanded", String(open));
        } else if (mobileNav) {
          const isHidden = mobileNav.hidden;
          mobileNav.hidden = !isHidden;
          mobileBtn.setAttribute("aria-expanded", String(isHidden));
        }
      });
    }
    if (backdrop && sidebar) {
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("mobile-open");
        backdrop.classList.remove("visible");
        if (mobileBtn) mobileBtn.setAttribute("aria-expanded", "false");
      });
    }
    if (mobileNav && mobileBtn) {
      $$(".mobile-nav-link", mobileNav).forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.hidden = true;
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function animateCounters() {
    const els = $$(".kpi-value[data-count]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    els.forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const decimals = Number(el.dataset.decimals || 0);
      if (reduced) {
        el.textContent =
          prefix +
          (decimals ? target.toFixed(decimals) : Math.round(target).toLocaleString("en-IN")) +
          suffix;
        return;
      }
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = target * eased;
        const formatted = decimals
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString("en-IN");
        el.textContent = prefix + formatted + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // --------------------------------------------------------------------------
  // 2. Hero Corridor Loop & Quick Search
  // --------------------------------------------------------------------------
  function renderHeroSummary() {
    const listEl = $("#hero-corridor-list");
    const couriers = getRows("Couriers");
    const shipments = getRows("Shipments");
    const trackings = getRows("Tracking");
    const routes = getRows("Routes");
    const payments = getRows("Payments");
    const insurances = getRows("Insurance");

    if (listEl) {
      listEl.innerHTML = couriers
        .slice(-5)
        .map((c) => {
          const sh = shipments.find((s) => s.courier_id === c.courier_id) || {};
          const tr = trackings.find((t) => t.courier_id === c.courier_id) || {};
          const rt = routes.find((r) => r.courier_id === c.courier_id) || {};
          return `
            <div class="loop-item" data-jump-courier="${c.courier_id}" role="button" tabindex="0">
              <div class="loop-left">
                <span class="loop-id">#${c.courier_id}</span>
                <div>
                  <span class="loop-route">${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</span>
                  <span class="loop-sub">${c.weight} kg · ${rt.distance ?? "—"} km · ${escapeHtml(tr.current_location || "—")}</span>
                </div>
              </div>
              <span class="status-pill ${statusClass(tr.status)}">${escapeHtml(tr.status || "Pending")}</span>
            </div>
          `;
        })
        .join("");

      $$("[data-jump-courier]", listEl).forEach((row) => {
        const go = () => jumpToCourier(Number(row.dataset.jumpCourier));
        row.addEventListener("click", go);
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        });
      });
    }

    // Update totals dynamically (useful after adding a new booking)
    const totalWeight = couriers.reduce((sum, c) => sum + Number(c.weight), 0);
    const totalDist = routes.reduce((sum, r) => sum + Number(r.distance), 0);
    const totalIns = insurances.reduce((sum, i) => sum + Number(i.insurance_amount), 0);
    const totalRev = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const totalRecords = Object.values(data.tables).reduce((s, t) => s + t.rows.length, 0);

    const wEl = $("#hero-total-weight");
    const dEl = $("#hero-total-distance");
    const iEl = $("#hero-total-insurance");
    const rEl = $("#kpi-total-records");
    const revEl = $("#kpi-total-revenue");
    const sbSumEl = $("#sb-db-summary");

    if (wEl) wEl.textContent = totalWeight.toFixed(1) + " kg";
    if (dEl) dEl.textContent = totalDist.toFixed(1) + " km";
    if (iEl) iEl.textContent = formatINR(totalIns);
    if (rEl) {
      rEl.dataset.count = totalRecords;
      rEl.textContent = totalRecords;
    }
    if (revEl) {
      revEl.dataset.count = totalRev;
      revEl.textContent = formatINR(totalRev);
    }
    if (sbSumEl) {
      sbSumEl.textContent = `14 Tables · ${totalRecords} Active Rows`;
    }
  }

  function jumpToCourier(courierId) {
    state.selectedCourierId = courierId;
    renderTracker();
    const target = $("#tracker");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function findMatchingCourier(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return null;
    const cleanedId = Number(q.replace("#", ""));
    const couriers = getRows("Couriers");
    let match = Number.isFinite(cleanedId)
      ? couriers.find((c) => c.courier_id === cleanedId)
      : null;
    if (!match) {
      const customers = getRows("Customers");
      const cust = customers.find((cu) =>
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

  function handleTrackLookup(rawQuery) {
    const q = String(rawQuery || "").trim();
    if (!q) {
      jumpToCourier(state.selectedCourierId);
      return;
    }
    const match = findMatchingCourier(q);
    if (match) {
      jumpToCourier(match.courier_id);
      showToast(`Loaded 360° dossier for Courier #${match.courier_id}`);
    } else {
      showToast("No matching courier found. Try 301–305 or a customer name like Rahul.");
    }
  }

  function initHeroSearch() {
    const form = $("#hero-track-form");
    const input = $("#hero-track-input");
    if (form && input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        handleTrackLookup(input.value);
      });
    }

    $$("[data-courier-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpToCourier(Number(btn.dataset.courierJump));
      });
    });
  }

  function applyUrlTrackingParam() {
    const params = new URLSearchParams(window.location.search);
    const trackParam = params.get("track");
    if (!trackParam) return;
    const input = $("#hero-track-input");
    if (input) input.value = trackParam;
    handleTrackLookup(trackParam);
  }

  // --------------------------------------------------------------------------
  // 3. Live 360° Courier Tracker & Shipment Inspector
  // --------------------------------------------------------------------------
  const TRACKING_STAGES = ["Dispatched", "In Transit", "Out for Delivery", "Delivered"];

  function renderTracker() {
    const listEl = $("#courier-selector-list");
    const detailEl = $("#tracker-detail");
    const countEl = $("#tracker-count");

    const couriers = getRows("Couriers");
    const shipments = getRows("Shipments");
    const trackings = getRows("Tracking");
    const deliveries = getRows("Delivery");
    const staffList = getRows("Delivery_Staff");
    const payments = getRows("Payments");
    const routes = getRows("Routes");
    const insurances = getRows("Insurance");
    const feedbacks = getRows("Feedback");
    const complaints = getRows("Complaints");

    if (countEl) countEl.textContent = couriers.length;

    if (listEl) {
      listEl.innerHTML = couriers
        .map((c) => {
          const sh = shipments.find((s) => s.courier_id === c.courier_id) || {};
          const tr = trackings.find((t) => t.courier_id === c.courier_id) || {};
          const sender = findCustomer(c.sender_id);
          const receiver = findCustomer(c.receiver_id);
          const active = c.courier_id === state.selectedCourierId;
          return `
            <button type="button" class="courier-tab ${active ? "active" : ""}" data-select-courier="${c.courier_id}">
              <div class="courier-tab-top">
                <span class="courier-tab-id">CID #${c.courier_id}</span>
                <span class="status-pill ${statusClass(tr.status)}">${escapeHtml(tr.status || "Pending")}</span>
              </div>
              <div class="courier-tab-route">${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</div>
              <div class="courier-tab-meta">${escapeHtml(sender.customer_name)} → ${escapeHtml(receiver.customer_name)} · ${c.weight} kg</div>
            </button>
          `;
        })
        .join("");

      $$("[data-select-courier]", listEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedCourierId = Number(btn.dataset.selectCourier);
          renderTracker();
        });
      });
    }

    const c = couriers.find((x) => x.courier_id === state.selectedCourierId) || couriers[0];
    if (!c || !detailEl) return;

    const sender = findCustomer(c.sender_id);
    const receiver = findCustomer(c.receiver_id);
    const sh = shipments.find((s) => s.courier_id === c.courier_id) || {};
    const tr = trackings.find((t) => t.courier_id === c.courier_id) || {};
    const del = deliveries.find((d) => d.courier_id === c.courier_id) || {};
    const staff = staffList.find((st) => st.staff_id === del.staff_id) || {};
    const branch = findBranch(staff.branch_id) || {};
    const pay = payments.find((p) => p.courier_id === c.courier_id) || {};
    const rt = routes.find((r) => r.courier_id === c.courier_id) || {};
    const ins = insurances.find((i) => i.courier_id === c.courier_id) || {};
    const fb = feedbacks.find((f) => f.courier_id === c.courier_id);
    const cmp = complaints.find((cm) => cm.courier_id === c.courier_id);

    const stageIdx = Math.max(0, TRACKING_STAGES.indexOf(tr.status));
    const canAdvance = stageIdx < TRACKING_STAGES.length - 1;

    detailEl.innerHTML = `
      <div class="dossier-head">
        <div class="dossier-title-wrap">
          <span class="mini-label">Courier ID #${c.courier_id} · Booked ${escapeHtml(c.booking_date)}</span>
          <h3>${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</h3>
          <div class="dossier-sub">
            Shipment #${sh.shipment_id || "—"} · Route #${rt.route_id || "—"} (${rt.distance ?? "—"} km) · Weight ${c.weight} kg
          </div>
        </div>
        <div class="dossier-actions">
          <span class="status-pill ${statusClass(tr.status)}">${escapeHtml(tr.status || "Pending")}</span>
          ${
            canAdvance
              ? `<button type="button" class="btn btn-soft btn-sm" id="btn-advance-stage">Advance Stage →</button>`
              : `<span class="soft-pill">Journey Complete</span>`
          }
        </div>
      </div>

      <div class="tracking-stepper" aria-label="Tracking progress stages">
        ${TRACKING_STAGES.map((stage, idx) => {
          const cls = idx < stageIdx ? "completed" : idx === stageIdx ? "current" : "";
          return `
            <div class="step-node ${cls}">
              <span class="step-num">0${idx + 1}</span>
              <span class="step-label">${stage}</span>
              <span class="step-detail">${
                idx === stageIdx
                  ? `At ${escapeHtml(tr.current_location || "Hub")} · ${escapeHtml(tr.update_time || "")}`
                  : idx < stageIdx
                  ? "Checkpoint cleared"
                  : "Scheduled"
              }</span>
            </div>
          `;
        }).join("")}
      </div>

      <div class="dossier-grid">
        <div class="dossier-box">
          <h4>Sender &amp; Receiver</h4>
          <div class="kv-list">
            <div class="kv-row"><span>Sender (#${sender.customer_id})</span><strong>${escapeHtml(sender.customer_name)}</strong></div>
            <div class="kv-row"><span>Sender City</span><strong>${escapeHtml(sender.address)} · ${escapeHtml(sender.phone)}</strong></div>
            <div class="kv-row"><span>Receiver (#${receiver.customer_id})</span><strong>${escapeHtml(receiver.customer_name)}</strong></div>
            <div class="kv-row"><span>Receiver City</span><strong>${escapeHtml(receiver.address)} · ${escapeHtml(receiver.phone)}</strong></div>
          </div>
        </div>

        <div class="dossier-box">
          <h4>Delivery &amp; Staff</h4>
          <div class="kv-list">
            <div class="kv-row"><span>Delivery ID</span><strong class="mono-cell">#${del.delivery_id || "—"}</strong></div>
            <div class="kv-row"><span>Assigned Staff</span><strong>${escapeHtml(staff.staff_name || "—")} (#${staff.staff_id || "—"})</strong></div>
            <div class="kv-row"><span>Home Branch</span><strong>${escapeHtml(branch.branch_name || "—")}</strong></div>
            <div class="kv-row"><span>Final Status</span><strong>${escapeHtml(del.delivery_status || "—")} (${escapeHtml(del.delivery_date || "—")})</strong></div>
          </div>
        </div>

        <div class="dossier-box">
          <h4>Payment &amp; Insurance</h4>
          <div class="kv-list">
            <div class="kv-row"><span>Payment (#${pay.payment_id || "—"})</span><strong>${formatINR(pay.amount || 0)} (${escapeHtml(pay.payment_mode || "Cash")})</strong></div>
            <div class="kv-row"><span>Insurer (#${ins.insurance_id || "—"})</span><strong>${escapeHtml(ins.insurance_company || "—")}</strong></div>
            <div class="kv-row"><span>Coverage</span><strong>${formatINR(ins.insurance_amount || 0)} (${escapeHtml(ins.insurance_status || "—")})</strong></div>
            <div class="kv-row"><span>Feedback / Ticket</span><strong>${
              fb ? `${"★".repeat(fb.rating)} (${fb.rating}/5)` : "No rating"
            }${cmp ? ` · ${escapeHtml(cmp.complaint)}` : ""}</strong></div>
          </div>
        </div>
      </div>
    `;

    const advBtn = $("#btn-advance-stage", detailEl);
    if (advBtn) {
      advBtn.addEventListener("click", () => {
        const nextStatus = TRACKING_STAGES[stageIdx + 1];
        tr.status = nextStatus;
        if (nextStatus === "Delivered") {
          tr.current_location = sh.destination_city || tr.current_location;
          del.delivery_status = "Delivered";
        } else if (nextStatus === "Out for Delivery") {
          tr.current_location = sh.destination_city || tr.current_location;
          del.delivery_status = "In Transit";
        } else {
          del.delivery_status = "In Transit";
        }
        renderTracker();
        renderHeroSummary();
        renderAnalyticsAndRecent();
        renderNotifications();
        renderTableViewport();
        showToast(`Courier #${c.courier_id} updated to "${nextStatus}"`);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. Maharashtra Corridor Map & Branch Inspector
  // --------------------------------------------------------------------------
  function initCorridorMap() {
    $$(".hub-node").forEach((node) => {
      const select = () => {
        state.selectedBranchId = Number(node.dataset.branch);
        renderBranchInspector();
      };
      node.addEventListener("click", select);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
        }
      });
    });

    $$(".route-arc").forEach((arc) => {
      arc.addEventListener("click", () => {
        const routeId = Number(arc.dataset.route);
        const rt = getRows("Routes").find((r) => r.route_id === routeId);
        if (rt) {
          const br = findBranchByCity(rt.source_city);
          if (br) state.selectedBranchId = br.branch_id;
          renderBranchInspector(routeId);
          showToast(`Route #${rt.route_id}: ${rt.source_city} → ${rt.destination_city} (${rt.distance} km)`);
        }
      });
    });

    renderBranchInspector();
  }

  function renderBranchInspector(highlightRouteId = null) {
    const branches = getRows("Branches");
    const staffList = getRows("Delivery_Staff");
    const routes = getRows("Routes");
    const shipments = getRows("Shipments");
    const customers = getRows("Customers");

    $$(".hub-node").forEach((node) => {
      node.classList.toggle("active", Number(node.dataset.branch) === state.selectedBranchId);
    });

    $$(".route-arc").forEach((arc) => {
      arc.classList.toggle("highlighted", highlightRouteId && Number(arc.dataset.route) === highlightRouteId);
    });

    const branch = findBranch(state.selectedBranchId) || branches[0];
    const staff = staffList.find((s) => s.branch_id === branch.branch_id) || {};
    const outbound = routes.filter((r) => r.source_city === branch.city);
    const inbound = routes.filter((r) => r.destination_city === branch.city);
    const localCusts = customers.filter((cu) => cu.address === branch.city);
    const localShipments = shipments.filter(
      (sh) => sh.source_city === branch.city || sh.destination_city === branch.city
    );

    const panel = $("#branch-inspector");
    if (!panel) return;

    panel.innerHTML = `
      <div>
        <div class="branch-pills">
          ${branches
            .map(
              (b) =>
                `<button type="button" class="branch-pill-btn ${b.branch_id === branch.branch_id ? "active" : ""}" data-pick-branch="${b.branch_id}">${escapeHtml(b.city)}</button>`
            )
            .join("")}
        </div>

        <div class="branch-card-top">
          <div>
            <span class="mini-label">Branch ID #${branch.branch_id} · ${escapeHtml(branch.state)}</span>
            <h3>${escapeHtml(branch.branch_name)}</h3>
            <span class="dossier-sub">${escapeHtml(branch.city)} — PIN ${branch.pincode}</span>
          </div>
          <span class="status-pill ${statusClass(staff.availability)}">${escapeHtml(staff.availability || "Available")}</span>
        </div>

        <div class="kv-list" style="margin-top:16px;">
          <div class="kv-row"><span>Assigned Field Staff</span><strong>${escapeHtml(staff.staff_name || "—")} (#${staff.staff_id || "—"})</strong></div>
          <div class="kv-row"><span>Staff Contact</span><strong class="mono-cell">${escapeHtml(staff.phone || "—")}</strong></div>
          <div class="kv-row"><span>Registered Customers</span><strong>${localCusts.map((x) => escapeHtml(x.customer_name)).join(", ") || "—"}</strong></div>
          <div class="kv-row"><span>Outbound Corridor</span><strong>${outbound.map((r) => `${escapeHtml(r.destination_city)} (${r.distance} km)`).join(", ") || "—"}</strong></div>
          <div class="kv-row"><span>Inbound Corridor</span><strong>${inbound.map((r) => `From ${escapeHtml(r.source_city)} (${r.distance} km)`).join(", ") || "—"}</strong></div>
          <div class="kv-row"><span>Active Shipments</span><strong>${localShipments.map((s) => `#${s.courier_id}`).join(", ")}</strong></div>
        </div>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; padding-top:14px; border-top:1px solid var(--border);">
        <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-staff-avail">
          Toggle ${escapeHtml(staff.staff_name || "Staff")} Status
        </button>
        ${
          outbound[0]
            ? `<button type="button" class="btn btn-primary btn-sm" id="btn-inspect-outbound">Inspect Courier #${outbound[0].courier_id}</button>`
            : ""
        }
      </div>
    `;

    $$("[data-pick-branch]", panel).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedBranchId = Number(btn.dataset.pickBranch);
        renderBranchInspector();
      });
    });

    const toggleBtn = $("#btn-toggle-staff-avail", panel);
    if (toggleBtn && staff.staff_id) {
      toggleBtn.addEventListener("click", () => {
        staff.availability = staff.availability === "Available" ? "Busy" : "Available";
        renderBranchInspector();
        renderOperations();
        renderTableViewport();
        showToast(`${staff.staff_name} is now ${staff.availability}`);
      });
    }

    const inspectOutBtn = $("#btn-inspect-outbound", panel);
    if (inspectOutBtn && outbound[0]) {
      inspectOutBtn.addEventListener("click", () => jumpToCourier(outbound[0].courier_id));
    }
  }

  // --------------------------------------------------------------------------
  // 5. 14-Table Interactive Database Explorer
  // --------------------------------------------------------------------------
  function initDatabaseExplorer() {
    const listEl = $("#db-table-list");
    const tableNames = Object.keys(data.tables);

    if (listEl) {
      listEl.innerHTML = tableNames
        .map((name) => {
          const tbl = data.tables[name];
          return `
            <button type="button" class="db-table-btn ${name === state.selectedTable ? "active" : ""}" data-table="${name}" role="tab">
              <span>${name}</span>
              <small>${tbl.section} · ${tbl.rows.length}</small>
            </button>
          `;
        })
        .join("");

      $$("[data-table]", listEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedTable = btn.dataset.table;
          state.sortKey = null;
          state.tableSearch = "";
          const searchInput = $("#db-search-input");
          if (searchInput) searchInput.value = "";
          renderTableSidebarActive();
          renderTableViewport();
        });
      });
    }

    const searchInput = $("#db-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.tableSearch = e.target.value.trim().toLowerCase();
        renderTableViewport();
      });
    }

    $$(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tableViewMode = btn.dataset.view;
        $$(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderTableViewport();
      });
    });

    $$("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = $("#" + btn.dataset.copyTarget);
        if (target) copyText(target.textContent, "SQL copied to clipboard");
      });
    });

    renderTableViewport();
  }

  function renderTableSidebarActive() {
    $$("#db-table-list .db-table-btn").forEach((btn) => {
      const name = btn.dataset.table;
      btn.classList.toggle("active", name === state.selectedTable);
      const small = btn.querySelector("small");
      if (small) small.textContent = `${data.tables[name].section} · ${data.tables[name].rows.length}`;
    });
  }

  function renderTableViewport() {
    const tbl = data.tables[state.selectedTable];
    if (!tbl) return;

    renderTableSidebarActive();

    $("#db-section-tag").textContent = tbl.section;
    $("#db-table-title").textContent = state.selectedTable;
    $("#db-table-desc").textContent = tbl.description;

    // Schema badges
    $("#db-schema-strip").innerHTML = tbl.columns
      .map(
        (col) => `
        <span class="col-schema-pill">
          <code>${col.key}</code>
          <span>${col.type}</span>
          ${col.badge ? `<span class="col-constraint">${col.badge}</span>` : ""}
        </span>
      `
      )
      .join("");

    // Filter + Sort
    let rows = tbl.rows.slice();
    if (state.tableSearch) {
      rows = rows.filter((r) =>
        Object.values(r).some((v) => String(v).toLowerCase().includes(state.tableSearch))
      );
    }
    if (state.sortKey) {
      const k = state.sortKey;
      const dir = state.sortDir === "asc" ? 1 : -1;
      rows.sort((a, b) => {
        const av = a[k];
        const bv = b[k];
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }

    $("#db-row-count").textContent = `${rows.length} of ${tbl.rows.length} rows`;

    // Toggle panels
    const isSql = state.tableViewMode === "sql";
    $("#db-data-panel").hidden = isSql;
    $("#db-sql-panel").hidden = !isSql;

    $("#db-create-sql").textContent = tbl.createSql;
    $("#db-insert-sql").textContent = tbl.insertSql;

    // Render table header & body
    const thead = $("#db-thead");
    const tbody = $("#db-tbody");

    thead.innerHTML = `<tr>${tbl.columns
      .map((col) => {
        const arrow =
          state.sortKey === col.key ? (state.sortDir === "asc" ? " ▲" : " ▼") : "";
        return `<th data-sort-col="${col.key}">${escapeHtml(col.label)}${arrow}</th>`;
      })
      .join("")}</tr>`;

    $$("[data-sort-col]", thead).forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sortCol;
        if (state.sortKey === key) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortKey = key;
          state.sortDir = "asc";
        }
        renderTableViewport();
      });
    });

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="${tbl.columns.length}" style="text-align:center;color:var(--ink-muted);padding:26px;">No matching rows found.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map(
        (row) =>
          `<tr>${tbl.columns.map((col) => `<td>${formatCell(col.key, row[col.key])}</td>`).join("")}</tr>`
      )
      .join("");
  }

  function formatCell(key, val) {
    if (
      key.endsWith("_id") ||
      key === "pincode" ||
      key === "vehicle_number" ||
      key === "phone" ||
      key.includes("date") ||
      key === "update_time"
    ) {
      return `<span class="mono-cell">${escapeHtml(val)}</span>`;
    }
    if (key === "salary" || key === "amount" || key === "insurance_amount") {
      return `<strong>${formatINR(val)}</strong>`;
    }
    if (key === "weight") return `${val} kg`;
    if (key === "distance") return `${val} km`;
    if (key === "capacity") return `${Number(val).toLocaleString("en-IN")} kg`;
    if (key === "rating") {
      const n = Number(val);
      return `<span class="stars" title="${n}/5">${"★".repeat(n)}${"☆".repeat(5 - n)}</span> <strong>${n}</strong>`;
    }
    if (
      key === "status" ||
      key === "delivery_status" ||
      key === "availability" ||
      key === "insurance_status" ||
      key === "payment_mode"
    ) {
      return `<span class="status-pill ${statusClass(val)}">${escapeHtml(val)}</span>`;
    }
    return escapeHtml(val);
  }

  // --------------------------------------------------------------------------
  // 6. Operations Bento Cards
  // --------------------------------------------------------------------------
  function renderOperations() {
    // 1) Fleet Vehicles
    const vehicles = getRows("Vehicles");
    const maxCap = Math.max(...vehicles.map((v) => v.capacity));
    $("#ops-fleet-list").innerHTML = vehicles
      .map((v) => {
        const pct = Math.round((v.capacity / maxCap) * 100);
        return `
          <div class="fleet-row">
            <div class="fleet-row-top">
              <div>
                <strong class="mono-cell">${escapeHtml(v.vehicle_number)}</strong>
                <span style="color:var(--ink-muted);margin-left:6px;">#${v.vehicle_id} · ${escapeHtml(v.vehicle_type)}</span>
              </div>
              <div>
                <span class="soft-pill">${escapeHtml(v.fuel_type)}</span>
                <strong style="margin-left:8px;">${v.capacity} kg</strong>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // 2) Payments & Insurance
    const payments = getRows("Payments");
    const insurances = getRows("Insurance");
    const totalPay = payments.reduce((s, p) => s + Number(p.amount), 0) || 1;
    const byMode = ["Cash", "UPI", "Card"].map((mode) => {
      const amt = payments
        .filter((p) => p.payment_mode === mode)
        .reduce((s, p) => s + Number(p.amount), 0);
      return { mode, amt, pct: Math.round((amt / totalPay) * 100) };
    });

    $("#ops-finance-panel").innerHTML = `
      <div class="finance-bars">
        ${byMode
          .map(
            (m) => `
          <div class="bar-row">
            <strong>${m.mode} (${m.pct}%)</strong>
            <div class="progress-track"><div class="progress-fill" style="width:${m.pct}%"></div></div>
            <span class="mono-cell" style="text-align:right;">${formatINR(m.amt)}</span>
          </div>
        `
          )
          .join("")}
      </div>
      <span class="mini-label" style="margin-bottom:8px;">Active Insurance Policies (${insurances.length})</span>
      <div class="insurer-list">
        ${insurances
          .map(
            (ins) => `
          <div class="insurer-chip">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${escapeHtml(ins.insurance_company)}</strong>
              <span class="status-pill ${statusClass(ins.insurance_status)}">${escapeHtml(ins.insurance_status)}</span>
            </div>
            <div style="color:var(--ink-muted);font-size:0.75rem;margin-top:3px;">
              Courier #${ins.courier_id} · ${formatINR(ins.insurance_amount)}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    // 3) Employees & Delivery Staff
    const employees = getRows("Employees");
    const staff = getRows("Delivery_Staff");
    $("#ops-team-panel").innerHTML = `
      <div class="team-columns">
        <div class="ops-list" style="gap:7px;">
          <span class="mini-label">Employees (Total Payroll ${formatINR(employees.reduce((s, e) => s + Number(e.salary), 0))})</span>
          ${employees
            .map(
              (e) => `
            <div class="mini-person">
              <div>
                <strong>${escapeHtml(e.employee_name)}</strong>
                <span style="display:block;font-size:0.72rem;color:var(--ink-muted);">${escapeHtml(e.designation)}</span>
              </div>
              <span class="mono-cell">${formatINR(e.salary)}</span>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="ops-list" style="gap:7px;">
          <span class="mini-label">Delivery Staff (5 Branches)</span>
          ${staff
            .map((st) => {
              const br = findBranch(st.branch_id);
              return `
              <div class="mini-person">
                <div>
                  <strong>${escapeHtml(st.staff_name)}</strong>
                  <span style="display:block;font-size:0.72rem;color:var(--ink-muted);">${br ? escapeHtml(br.city) : "—"}</span>
                </div>
                <span class="status-pill ${statusClass(st.availability)}">${escapeHtml(st.availability)}</span>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>
    `;

    // 4) Feedback & Complaints
    const feedbacks = getRows("Feedback");
    const complaints = getRows("Complaints");
    $("#ops-cx-panel").innerHTML = `
      <div class="cx-grid">
        ${feedbacks
          .map((fb) => {
            const cust = findCustomer(fb.customer_id);
            const cmp = complaints.find((cm) => cm.courier_id === fb.courier_id);
            return `
            <div class="cx-item">
              <div>
                <strong>${escapeHtml(cust.customer_name)}</strong>
                <span style="color:var(--ink-muted);font-size:0.76rem;margin-left:6px;">Courier #${fb.courier_id}</span>
                <div style="font-size:0.79rem;color:var(--ink-secondary);margin-top:2px;">
                  “${escapeHtml(fb.comments)}”
                  ${cmp ? `· <span style="color:var(--rose);">Ticket #${cmp.complaint_id}: ${escapeHtml(cmp.complaint)}</span>` : ""}
                </div>
              </div>
              <span class="stars" aria-label="${fb.rating} out of 5 stars">${"★".repeat(fb.rating)}${"☆".repeat(5 - fb.rating)}</span>
            </div>
          `;
          })
          .join("")}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 7. SQL Constraints, Interactive Query Lab & Footer Members
  // --------------------------------------------------------------------------
  const QUERY_PRESETS = {
    joined: {
      sql: `SELECT c.courier_id, s1.customer_name AS sender, s2.customer_name AS receiver,\n       sh.source_city, sh.destination_city, t.status, p.amount, p.payment_mode\nFROM Couriers c\nJOIN Customers s1 ON c.sender_id = s1.customer_id\nJOIN Customers s2 ON c.receiver_id = s2.customer_id\nJOIN Shipments sh ON c.courier_id = sh.courier_id\nJOIN Tracking t ON c.courier_id = t.courier_id\nJOIN Payments p ON c.courier_id = p.courier_id;`,
      run: () =>
        getRows("Couriers").map((c) => {
          const s1 = findCustomer(c.sender_id);
          const s2 = findCustomer(c.receiver_id);
          const sh = getRows("Shipments").find((x) => x.courier_id === c.courier_id) || {};
          const t = getRows("Tracking").find((x) => x.courier_id === c.courier_id) || {};
          const p = getRows("Payments").find((x) => x.courier_id === c.courier_id) || {};
          return {
            courier_id: c.courier_id,
            sender: s1.customer_name,
            receiver: s2.customer_name,
            source_city: sh.source_city,
            destination_city: sh.destination_city,
            status: t.status,
            amount: formatINR(p.amount || 0),
            payment_mode: p.payment_mode
          };
        })
    },
    high_value: {
      sql: `SELECT p.payment_id, p.courier_id, c.weight, p.amount, p.payment_mode, p.payment_date\nFROM Payments p\nJOIN Couriers c ON p.courier_id = c.courier_id\nWHERE p.amount >= 600\nORDER BY p.amount DESC;`,
      run: () =>
        getRows("Payments")
          .filter((p) => Number(p.amount) >= 600)
          .sort((a, b) => b.amount - a.amount)
          .map((p) => {
            const c = getRows("Couriers").find((x) => x.courier_id === p.courier_id) || {};
            return {
              payment_id: p.payment_id,
              courier_id: p.courier_id,
              weight: `${c.weight ?? "—"} kg`,
              amount: formatINR(p.amount),
              payment_mode: p.payment_mode,
              payment_date: p.payment_date
            };
          })
    },
    available_staff: {
      sql: `SELECT ds.staff_id, ds.staff_name, ds.phone, b.branch_name, b.city, b.pincode, ds.availability\nFROM Delivery_Staff ds\nJOIN Branches b ON ds.branch_id = b.branch_id\nWHERE ds.availability = 'Available';`,
      run: () =>
        getRows("Delivery_Staff")
          .filter((ds) => ds.availability === "Available")
          .map((ds) => {
            const b = findBranch(ds.branch_id) || {};
            return {
              staff_id: ds.staff_id,
              staff_name: ds.staff_name,
              phone: ds.phone,
              branch_name: b.branch_name,
              city: b.city,
              pincode: b.pincode,
              availability: ds.availability
            };
          })
    },
    insured_routes: {
      sql: `SELECT r.route_id, r.courier_id, r.source_city, r.destination_city, r.distance,\n       i.insurance_company, i.insurance_amount, i.insurance_status\nFROM Routes r\nJOIN Insurance i ON r.courier_id = i.courier_id;`,
      run: () =>
        getRows("Routes").map((r) => {
          const i = getRows("Insurance").find((x) => x.courier_id === r.courier_id) || {};
          return {
            route_id: r.route_id,
            courier_id: r.courier_id,
            source_city: r.source_city,
            destination_city: r.destination_city,
            distance: `${r.distance} km`,
            insurance_company: i.insurance_company,
            insurance_amount: formatINR(i.insurance_amount || 0),
            insurance_status: i.insurance_status
          };
        })
    }
  };

  function initSqlDocsAndFooter() {
    // Constraints Grid
    $("#constraints-grid").innerHTML = data.constraints
      .map(
        (c, idx) => `
        <article class="constraint-card reveal" data-delay="${idx * 70}">
          <span class="section-tag">Section ${escapeHtml(c.id)}</span>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.description)}</p>
          <pre class="constraint-sql"><code>${escapeHtml(c.sql)}</code></pre>
        </article>
      `
      )
      .join("");

    // Query Runner
    const presetButtons = $$("[data-query]");
    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeQueryKey = btn.dataset.query;
        presetButtons.forEach((b) => b.classList.toggle("active", b === btn));
        loadQueryPreset();
      });
    });

    $("#btn-run-query").addEventListener("click", () => {
      executeActiveQuery();
      showToast("Query executed against live courier_db");
    });

    loadQueryPreset();

    // Footer Members
    $("#footer-members-grid").innerHTML = data.project.members
      .map(
        (m) => `
        <div class="member-card">
          <span class="member-num">0${m.id}</span>
          <div>
            <strong>${escapeHtml(m.name)}</strong>
            <small>${escapeHtml(m.role)}</small>
          </div>
        </div>
      `
      )
      .join("");
  }

  function loadQueryPreset() {
    const preset = QUERY_PRESETS[state.activeQueryKey];
    if (!preset) return;
    $("#query-sql-display").textContent = preset.sql;
    executeActiveQuery();
  }

  function executeActiveQuery() {
    const preset = QUERY_PRESETS[state.activeQueryKey];
    if (!preset) return;
    const rows = preset.run();
    const cols = rows.length ? Object.keys(rows[0]) : [];
    $("#query-result-meta").textContent = `Returned ${rows.length} row${rows.length === 1 ? "" : "s"} in 0.002 sec`;
    $("#query-result-thead").innerHTML = `<tr>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr>`;
    $("#query-result-tbody").innerHTML = rows
      .map(
        (r) =>
          `<tr>${cols.map((c) => `<td>${escapeHtml(r[c])}</td>`).join("")}</tr>`
      )
      .join("");
  }

  // --------------------------------------------------------------------------
  // 8. Modals: Full SQL Script & New Booking Simulator
  // --------------------------------------------------------------------------
  function buildFullSqlScript() {
    const lines = [
      "-- COURIER MANAGEMENT SYSTEM (courier_db)",
      "CREATE DATABASE IF NOT EXISTS courier_db;",
      "USE courier_db;",
      ""
    ];
    Object.values(data.tables).forEach((t) => {
      lines.push(t.createSql, "");
    });
    Object.values(data.tables).forEach((t) => {
      lines.push(t.insertSql, "");
    });
    data.constraints.forEach((c) => {
      lines.push(c.sql, "");
    });
    Object.keys(data.tables).forEach((name) => {
      lines.push(`SELECT * FROM ${name};`);
    });
    return lines.join("\n");
  }

  function initModals() {
    // SQL Modal
    const sqlModal = $("#sql-modal");
    const openSqlBtn = $("#btn-open-sql-modal");
    const closeSqlBtn = $("#close-sql-modal");
    const copyFullBtn = $("#copy-full-sql");

    if (openSqlBtn && sqlModal) {
      openSqlBtn.addEventListener("click", () => {
        $("#full-sql-code").textContent = buildFullSqlScript();
        sqlModal.hidden = false;
      });
      closeSqlBtn.addEventListener("click", () => (sqlModal.hidden = true));
      sqlModal.addEventListener("click", (e) => {
        if (e.target === sqlModal) sqlModal.hidden = true;
      });
      copyFullBtn.addEventListener("click", () =>
        copyText($("#full-sql-code").textContent, "Complete SQL script copied")
      );
    }

    // New Booking Modal
    const bookModal = $("#booking-modal");
    const openBookBtn = $("#btn-open-booking");
    const closeBookBtn = $("#close-booking-modal");
    const cancelBookBtn = $("#cancel-booking-modal");
    const form = $("#new-booking-form");

    const populateSelects = () => {
      const custs = getRows("Customers");
      const staff = getRows("Delivery_Staff");
      $("#book-sender").innerHTML = custs
        .map((c) => `<option value="${c.customer_id}">${escapeHtml(c.customer_name)} (${escapeHtml(c.address)})</option>`)
        .join("");
      $("#book-receiver").innerHTML = custs
        .map((c, idx) => `<option value="${c.customer_id}" ${idx === 1 ? "selected" : ""}>${escapeHtml(c.customer_name)} (${escapeHtml(c.address)})</option>`)
        .join("");
      $("#book-staff").innerHTML = staff
        .map((s) => `<option value="${s.staff_id}">${escapeHtml(s.staff_name)} (#${s.staff_id} · ${escapeHtml(s.availability)})</option>`)
        .join("");
    };

    const updateSqlPreview = () => {
      const nextCourierId = Math.max(...getRows("Couriers").map((c) => c.courier_id)) + 1;
      const senderId = Number($("#book-sender").value);
      let receiverId = Number($("#book-receiver").value);
      if (receiverId === senderId) {
        const alt = getRows("Customers").find((c) => c.customer_id !== senderId);
        if (alt) {
          receiverId = alt.customer_id;
          $("#book-receiver").value = String(receiverId);
        }
      }
      const sender = findCustomer(senderId);
      const receiver = findCustomer(receiverId);
      const weight = Number($("#book-weight").value) || 2.0;
      const amount = Number($("#book-amount").value) || 500;
      const mode = $("#book-mode").value;
      const insurer = $("#book-insurer").value;
      const staffId = Number($("#book-staff").value);
      const today = "2026-01-18";

      $("#book-sql-preview").textContent =
        `INSERT INTO Couriers VALUES (${nextCourierId}, ${senderId}, ${receiverId}, '${today}', ${weight});\n` +
        `INSERT INTO Shipments VALUES (${nextCourierId + 100}, ${nextCourierId}, '${sender.address}', '${receiver.address}', '2026-01-20');\n` +
        `INSERT INTO Payments VALUES (${nextCourierId + 200}, ${nextCourierId}, ${amount}, '${today}', '${mode}');\n` +
        `INSERT INTO Tracking VALUES (${nextCourierId + 500}, ${nextCourierId}, '${sender.address}', 'Dispatched', '${today} 10:00:00');\n` +
        `INSERT INTO Delivery VALUES (${nextCourierId + 600}, ${nextCourierId}, ${staffId}, 'Pending', '2026-01-20');\n` +
        `INSERT INTO Insurance VALUES (${nextCourierId + 1000}, ${nextCourierId}, '${insurer}', 15000, 'Active');`;
    };

    if (openBookBtn && bookModal) {
      openBookBtn.addEventListener("click", () => {
        populateSelects();
        updateSqlPreview();
        bookModal.hidden = false;
      });
      [closeBookBtn, cancelBookBtn].forEach((b) =>
        b.addEventListener("click", () => (bookModal.hidden = true))
      );
      bookModal.addEventListener("click", (e) => {
        if (e.target === bookModal) bookModal.hidden = true;
      });
      form.addEventListener("input", updateSqlPreview);
      form.addEventListener("change", updateSqlPreview);

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nextCourierId = Math.max(...getRows("Couriers").map((c) => c.courier_id)) + 1;
        const senderId = Number($("#book-sender").value);
        const receiverId = Number($("#book-receiver").value);
        const sender = findCustomer(senderId);
        const receiver = findCustomer(receiverId);
        const weight = Number($("#book-weight").value);
        const amount = Number($("#book-amount").value);
        const mode = $("#book-mode").value;
        const insurer = $("#book-insurer").value;
        const staffId = Number($("#book-staff").value);
        const today = "2026-01-18";

        const distMap = {
          "Mumbai-Pune": 150.5,
          "Pune-Nashik": 210.0,
          "Nashik-Thane": 175.5,
          "Thane-Panvel": 45.0,
          "Panvel-Mumbai": 55.0
        };
        const dist =
          distMap[`${sender.address}-${receiver.address}`] ||
          distMap[`${receiver.address}-${sender.address}`] ||
          120.0;

        getRows("Couriers").push({
          courier_id: nextCourierId,
          sender_id: senderId,
          receiver_id: receiverId,
          booking_date: today,
          weight
        });
        getRows("Shipments").push({
          shipment_id: nextCourierId + 100,
          courier_id: nextCourierId,
          source_city: sender.address,
          destination_city: receiver.address,
          delivery_date: "2026-01-20"
        });
        getRows("Payments").push({
          payment_id: nextCourierId + 200,
          courier_id: nextCourierId,
          amount,
          payment_date: today,
          payment_mode: mode
        });
        getRows("Tracking").push({
          tracking_id: nextCourierId + 500,
          courier_id: nextCourierId,
          current_location: sender.address,
          status: "Dispatched",
          update_time: `${today} 10:00:00`
        });
        getRows("Delivery").push({
          delivery_id: nextCourierId + 600,
          courier_id: nextCourierId,
          staff_id: staffId,
          delivery_status: "Pending",
          delivery_date: "2026-01-20"
        });
        getRows("Routes").push({
          route_id: nextCourierId + 900,
          courier_id: nextCourierId,
          source_city: sender.address,
          destination_city: receiver.address,
          distance: dist
        });
        const covLookup = {
          LIC: 10000,
          "HDFC Ergo": 15000,
          "ICICI Lombard": 12000,
          "Bajaj Allianz": 20000,
          "Tata AIG": 18000
        };
        getRows("Insurance").push({
          insurance_id: nextCourierId + 1000,
          courier_id: nextCourierId,
          insurance_company: insurer,
          insurance_amount: covLookup[insurer] || 15000,
          insurance_status: "Active"
        });

        bookModal.hidden = true;
        state.selectedCourierId = nextCourierId;
        renderHeroSummary();
        renderAnalyticsAndRecent();
        renderNotifications();
        renderTracker();
        renderTableViewport();
        renderOperations();
        executeActiveQuery();
        showToast(`Courier #${nextCourierId} booked (${sender.address} → ${receiver.address})`);
        $("#tracker").scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    }
  }

  // --------------------------------------------------------------------------
  // 9. SaaS Sidebar, Session Badge, Notifications, Charts & Micro-Interactions
  // --------------------------------------------------------------------------
  const readAlertIds = new Set();

  function initSidebarAndSession() {
    const sidebar = $("#dash-sidebar");
    const collapseBtn = $("#sb-collapse-btn");
    const backdrop = $("#sidebar-backdrop");
    const mobileBtn = $("#mobile-menu-btn");

    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
      });
    }

    if (sidebar) {
      $$(".sb-link", sidebar).forEach((link) => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 1080) {
            sidebar.classList.remove("mobile-open");
            if (backdrop) backdrop.classList.remove("visible");
            if (mobileBtn) mobileBtn.setAttribute("aria-expanded", "false");
          }
        });
      });
    }

    const sessionNameEl = $("#dash-session-name");
    if (sessionNameEl) {
      try {
        const raw =
          localStorage.getItem("swiftroute_session") ||
          sessionStorage.getItem("swiftroute_session");
        if (raw) {
          const sess = JSON.parse(raw);
          if (sess && sess.name) {
            sessionNameEl.textContent = `${sess.name} · ${sess.role || "Member"}`;
          }
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  function renderNotifications() {
    const listEl = $("#notif-list");
    const badgeEl = $("#notif-badge");
    if (!listEl || !badgeEl) return;

    const alerts = [];
    getRows("Complaints").forEach((cm) => {
      alerts.push({
        id: `cmp-${cm.complaint_id}`,
        courierId: cm.courier_id,
        tag: "Ticket",
        time: cm.complaint_date,
        title: `Courier #${cm.courier_id}: ${cm.complaint}`
      });
    });

    getRows("Insurance")
      .filter((i) => i.insurance_status !== "Active")
      .forEach((i) => {
        alerts.push({
          id: `ins-${i.insurance_id}`,
          courierId: i.courier_id,
          tag: "Insurance",
          time: i.insurance_status,
          title: `Policy #${i.insurance_id} (${i.insurance_company}) pending activation`
        });
      });

    getRows("Tracking")
      .slice(-3)
      .reverse()
      .forEach((t) => {
        alerts.push({
          id: `trk-${t.tracking_id}-${t.status}`,
          courierId: t.courier_id,
          tag: "Tracking",
          time: t.current_location,
          title: `Courier #${t.courier_id} is ${t.status}`
        });
      });

    const unreadCount = alerts.filter((a) => !readAlertIds.has(a.id)).length;
    badgeEl.textContent = String(unreadCount);
    badgeEl.style.display = unreadCount > 0 ? "grid" : "none";

    listEl.innerHTML = alerts
      .map((a) => {
        const unread = !readAlertIds.has(a.id);
        return `
          <button type="button" class="notif-item ${unread ? "unread" : ""}" data-alert-id="${escapeHtml(a.id)}" data-alert-courier="${a.courierId}">
            <div class="notif-item-top">
              <span>${escapeHtml(a.tag)}</span>
              <span>${escapeHtml(a.time)}</span>
            </div>
            <strong>${escapeHtml(a.title)}</strong>
          </button>
        `;
      })
      .join("");

    $$("[data-alert-id]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        readAlertIds.add(btn.dataset.alertId);
        const dropdown = $("#notif-dropdown");
        const notifBtn = $("#notif-btn");
        if (dropdown) dropdown.hidden = true;
        if (notifBtn) notifBtn.setAttribute("aria-expanded", "false");
        renderNotifications();
        jumpToCourier(Number(btn.dataset.alertCourier));
      });
    });
  }

  function initNotifications() {
    const btn = $("#notif-btn");
    const dropdown = $("#notif-dropdown");
    const clearBtn = $("#notif-clear-btn");
    const wrap = $("#notif-wrap");

    if (btn && dropdown) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = dropdown.hidden;
        dropdown.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      });

      document.addEventListener("click", (e) => {
        if (wrap && !wrap.contains(e.target) && !dropdown.hidden) {
          dropdown.hidden = true;
          btn.setAttribute("aria-expanded", "false");
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        $$("#notif-list [data-alert-id]").forEach((el) => readAlertIds.add(el.dataset.alertId));
        renderNotifications();
        showToast("All notifications marked as read");
      });
    }

    renderNotifications();
  }

  function renderAnalyticsAndRecent() {
    // 1) Revenue by Payment Mode Chart
    const payments = getRows("Payments");
    const modes = [
      { key: "Cash", color: "#1d4ed8" },
      { key: "UPI", color: "#3b82f6" },
      { key: "Card", color: "#60a5fa" }
    ];
    const modeTotals = modes.map((m) => ({
      ...m,
      amount: payments
        .filter((p) => p.payment_mode === m.key)
        .reduce((s, p) => s + Number(p.amount), 0)
    }));
    const totalRev = modeTotals.reduce((s, m) => s + m.amount, 0) || 1;
    const maxMode = Math.max(...modeTotals.map((m) => m.amount), 1);

    const revTotalEl = $("#chart-revenue-total");
    if (revTotalEl) revTotalEl.textContent = `${formatINR(totalRev)} Total`;

    const revSvg = $("#chart-revenue-svg");
    const revLegend = $("#chart-revenue-legend");
    if (revSvg) {
      const barWidth = 86;
      const gap = 46;
      const startX = 56;
      const chartBottom = 152;
      const maxBarH = 112;

      revSvg.innerHTML = `
        <line x1="28" y1="${chartBottom}" x2="432" y2="${chartBottom}" stroke="rgba(11,27,59,0.12)" stroke-width="1" />
        <line x1="28" y1="96" x2="432" y2="96" stroke="rgba(11,27,59,0.06)" stroke-dasharray="4 4" />
        <line x1="28" y1="40" x2="432" y2="40" stroke="rgba(11,27,59,0.06)" stroke-dasharray="4 4" />
        ${modeTotals
          .map((m, idx) => {
            const h = Math.max(8, Math.round((m.amount / maxMode) * maxBarH));
            const x = startX + idx * (barWidth + gap);
            const y = chartBottom - h;
            const pct = Math.round((m.amount / totalRev) * 100);
            return `
              <g class="chart-bar">
                <title>${m.key}: ${formatINR(m.amount)} (${pct}%)</title>
                <rect x="${x}" y="${y}" width="${barWidth}" height="${h}" rx="10" fill="${m.color}" />
                <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0b1b3b">${formatINR(m.amount)}</text>
                <text x="${x + barWidth / 2}" y="${chartBottom + 20}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#334155">${m.key} (${pct}%)</text>
              </g>
            `;
          })
          .join("")}
      `;
    }
    if (revLegend) {
      revLegend.innerHTML = modeTotals
        .map(
          (m) => `
        <span class="legend-chip">
          <span class="legend-swatch" style="background:${m.color}"></span>
          ${m.key}: <strong>${formatINR(m.amount)}</strong>
        </span>
      `
        )
        .join("");
    }

    // 2) Route Distances Chart
    const routes = getRows("Routes").slice(-5);
    const totalDist = getRows("Routes").reduce((s, r) => s + Number(r.distance), 0);
    const maxDist = Math.max(...routes.map((r) => Number(r.distance)), 1);

    const routesTotalEl = $("#chart-routes-total");
    if (routesTotalEl) routesTotalEl.textContent = `${totalDist.toFixed(1)} km Span`;

    const routesSvg = $("#chart-routes-svg");
    const routesLegend = $("#chart-routes-legend");
    if (routesSvg) {
      const barH = 22;
      const rowGap = 11;
      const startY = 16;
      const labelX = 128;
      const maxBarW = 240;

      routesSvg.innerHTML = routes
        .map((r, idx) => {
          const y = startY + idx * (barH + rowGap);
          const w = Math.max(18, Math.round((Number(r.distance) / maxDist) * maxBarW));
          return `
            <g class="chart-bar" data-chart-courier="${r.courier_id}">
              <title>#${r.courier_id}: ${escapeHtml(r.source_city)} → ${escapeHtml(r.destination_city)} (${r.distance} km)</title>
              <text x="8" y="${y + 15}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600" fill="#334155">${escapeHtml(r.source_city)} → ${escapeHtml(r.destination_city)}</text>
              <rect x="${labelX}" y="${y}" width="${w}" height="${barH}" rx="7" fill="#2563eb" opacity="${0.72 + idx * 0.06}" />
              <text x="${labelX + w + 8}" y="${y + 15}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#0b1b3b">${r.distance} km</text>
            </g>
          `;
        })
        .join("");

      $$("[data-chart-courier]", routesSvg).forEach((g) => {
        g.addEventListener("click", () => jumpToCourier(Number(g.dataset.chartCourier)));
      });
    }
    if (routesLegend) {
      routesLegend.innerHTML = `<span class="legend-chip"><span class="legend-swatch" style="background:#2563eb"></span>Click any corridor bar to inspect its live shipment dossier</span>`;
    }

    // 3) Recent Shipments & Delivery Status Table
    const tbody = $("#recent-deliveries-tbody");
    if (tbody) {
      const couriers = getRows("Couriers").slice().reverse();
      const shipments = getRows("Shipments");
      const trackings = getRows("Tracking");

      tbody.innerHTML = couriers
        .map((c) => {
          const sender = findCustomer(c.sender_id);
          const receiver = findCustomer(c.receiver_id);
          const sh = shipments.find((s) => s.courier_id === c.courier_id) || {};
          const tr = trackings.find((t) => t.courier_id === c.courier_id) || {};
          const pay = payments.find((p) => p.courier_id === c.courier_id) || {};
          return `
            <tr class="recent-row-clickable" data-recent-courier="${c.courier_id}">
              <td><span class="mono-cell">#${c.courier_id}</span></td>
              <td>${escapeHtml(sender.customer_name)} → ${escapeHtml(receiver.customer_name)}</td>
              <td>${escapeHtml(sh.source_city || "—")} → ${escapeHtml(sh.destination_city || "—")}</td>
              <td>${c.weight} kg</td>
              <td><span class="mono-cell">${escapeHtml(sh.delivery_date || "—")}</span></td>
              <td><strong>${formatINR(pay.amount || 0)}</strong> (${escapeHtml(pay.payment_mode || "Cash")})</td>
              <td><span class="status-pill ${statusClass(tr.status)}">${escapeHtml(tr.status || "Pending")}</span></td>
            </tr>
          `;
        })
        .join("");

      $$("[data-recent-courier]", tbody).forEach((row) => {
        row.addEventListener("click", () => jumpToCourier(Number(row.dataset.recentCourier)));
      });
    }
  }

  function initMicroInteractions() {
    const loader = $("#page-loader");
    if (loader) {
      setTimeout(() => loader.classList.add("is-done"), 220);
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      $$(".tilt-card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg) translateY(-2px)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      });
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn");
      if (!btn || reduced) return;
      const circle = document.createElement("span");
      const diameter = Math.max(btn.clientWidth, btn.clientHeight);
      const rect = btn.getBoundingClientRect();
      circle.className = "ripple-circle";
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - diameter / 2}px`;
      circle.style.top = `${e.clientY - rect.top - diameter / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 580);
    });
  }

  // --------------------------------------------------------------------------
  // Boot Application
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initSidebarAndSession();
    renderHeroSummary();
    renderAnalyticsAndRecent();
    initNotifications();
    initHeroSearch();
    renderTracker();
    initCorridorMap();
    initDatabaseExplorer();
    renderOperations();
    initSqlDocsAndFooter();
    initModals();
    initScrollAndMotion();
    initMicroInteractions();
    applyUrlTrackingParam();
  });
})();
