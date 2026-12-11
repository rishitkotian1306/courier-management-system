/**
 * SwiftRoute — Login & Sign Up Interactive Controller
 * Handles mode switching, validation, password strength,
 * local browser session storage, and dashboard navigation.
 */
(function () {
  "use strict";

  const USERS_KEY = "swiftroute_users";
  const SESSION_KEY = "swiftroute_session";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function readJsonStorage(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJsonStorage(storage, key, val) {
    try {
      storage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }

  function getStoredUsers() {
    return readJsonStorage(localStorage, USERS_KEY, []);
  }

  function getActiveSession() {
    return (
      readJsonStorage(localStorage, SESSION_KEY, null) ||
      readJsonStorage(sessionStorage, SESSION_KEY, null)
    );
  }

  function setActiveSession(user, remember) {
    const payload = {
      name: user.name,
      email: user.email,
      role: user.role,
      branch: user.branch,
      signedInAt: new Date().toISOString()
    };
    clearActiveSession();
    writeJsonStorage(remember ? localStorage : sessionStorage, SESSION_KEY, payload);
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  function setFieldError(inputEl, errorEl, msg) {
    if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(msg));
    if (errorEl) errorEl.textContent = msg || "";
  }

  function showFeedback(el, type, msg) {
    if (!el) return;
    el.hidden = !msg;
    el.className = `auth-feedback ${type}`;
    el.textContent = msg;
  }

  // --------------------------------------------------------------------------
  // 1. Tab & Mode Switching
  // --------------------------------------------------------------------------
  function switchAuthMode(mode) {
    const isSignup = mode === "signup";
    const tabLogin = $("#tab-login");
    const tabSignup = $("#tab-signup");
    const panelLogin = $("#panel-login");
    const panelSignup = $("#panel-signup");

    if (tabLogin && tabSignup) {
      tabLogin.classList.toggle("active", !isSignup);
      tabLogin.setAttribute("aria-selected", String(!isSignup));
      tabSignup.classList.toggle("active", isSignup);
      tabSignup.setAttribute("aria-selected", String(isSignup));
    }

    if (panelLogin && panelSignup) {
      panelLogin.hidden = isSignup;
      panelSignup.hidden = !isSignup;
    }
  }

  function initTabs() {
    $$("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAuthMode(btn.dataset.authTab));
    });
    $$("[data-switch-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAuthMode(btn.dataset.switchTab));
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup" || window.location.hash === "#signup") {
      switchAuthMode("signup");
    }
  }

  // --------------------------------------------------------------------------
  // 2. Password Visibility Toggles & Strength Meter
  // --------------------------------------------------------------------------
  function initPasswordHelpers() {
    $$("[data-toggle-pw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = $("#" + btn.dataset.togglePw);
        if (!input) return;
        const isPassword = input.type === "password";
        input.type = isPassword ? "text" : "password";
        btn.textContent = isPassword ? "Hide" : "Show";
      });
    });

    const pwInput = $("#signup-password");
    const bar = $("#pw-strength-bar");
    const text = $("#pw-strength-text");
    if (pwInput && bar && text) {
      pwInput.addEventListener("input", () => {
        const v = pwInput.value;
        if (!v) {
          bar.style.width = "0%";
          text.textContent = "";
          return;
        }
        let score = 0;
        if (v.length >= 6) score += 1;
        if (v.length >= 10) score += 1;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score += 1;
        if (/\d/.test(v) || /[^A-Za-z0-9]/.test(v)) score += 1;

        const levels = [
          { width: "25%", color: "#dc2626", label: "Weak — use 6+ characters" },
          { width: "50%", color: "#d97706", label: "Fair — add numbers or uppercase" },
          { width: "75%", color: "#2563eb", label: "Good password" },
          { width: "100%", color: "#059669", label: "Strong password" }
        ];
        const lvl = levels[Math.max(0, Math.min(3, score - 1))];
        bar.style.width = lvl.width;
        bar.style.backgroundColor = lvl.color;
        text.textContent = lvl.label;
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3. Active Session Banner
  // --------------------------------------------------------------------------
  function renderSessionBanner() {
    const banner = $("#session-banner");
    const summary = $("#session-user-summary");
    const session = getActiveSession();
    if (!banner || !summary) return;

    if (session && session.email) {
      summary.textContent = `${session.name} (${session.role} · ${session.branch})`;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }

  // --------------------------------------------------------------------------
  // 4. Login Form Validation & Handler
  // --------------------------------------------------------------------------
  function initLoginForm() {
    const form = $("#login-form");
    const emailEl = $("#login-email");
    const pwEl = $("#login-password");
    const rememberEl = $("#login-remember");
    const errEmail = $("#err-login-email");
    const errPw = $("#err-login-password");
    const feedback = $("#login-feedback");
    const forgotBtn = $("#btn-forgot-password");

    if (forgotBtn) {
      forgotBtn.addEventListener("click", () => {
        showFeedback(
          feedback,
          "info",
          "Accounts are stored locally in this browser. If you forgot your password, create a new account or continue as guest to the dashboard."
        );
      });
    }

    if (!form) return;

    emailEl.addEventListener("input", () => setFieldError(emailEl, errEmail, ""));
    pwEl.addEventListener("input", () => setFieldError(pwEl, errPw, ""));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const email = emailEl.value.trim().toLowerCase();
      const password = pwEl.value;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, errEmail, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, errEmail, "");
      }

      if (password.length < 6) {
        setFieldError(pwEl, errPw, "Password must be at least 6 characters.");
        valid = false;
      } else {
        setFieldError(pwEl, errPw, "");
      }

      if (!valid) {
        showFeedback(feedback, "error", "");
        return;
      }

      const users = getStoredUsers();
      const matched = users.find((u) => u.email.toLowerCase() === email);
      if (!matched) {
        showFeedback(
          feedback,
          "error",
          "No account found for this email on this browser. Switch to Create Account or continue as guest."
        );
        return;
      }

      if (matched.password !== password) {
        setFieldError(pwEl, errPw, "Incorrect password. Please try again.");
        showFeedback(feedback, "error", "");
        return;
      }

      setActiveSession(matched, Boolean(rememberEl && rememberEl.checked));
      showFeedback(feedback, "success", `Signed in as ${matched.name}. Redirecting to dashboard...`);
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 450);
    });
  }

  // --------------------------------------------------------------------------
  // 5. Sign Up Form Validation & Handler
  // --------------------------------------------------------------------------
  function initSignupForm() {
    const form = $("#signup-form");
    if (!form) return;

    const nameEl = $("#signup-name");
    const phoneEl = $("#signup-phone");
    const emailEl = $("#signup-email");
    const roleEl = $("#signup-role");
    const branchEl = $("#signup-branch");
    const pwEl = $("#signup-password");
    const confirmEl = $("#signup-confirm");
    const termsEl = $("#signup-terms");

    const errName = $("#err-signup-name");
    const errPhone = $("#err-signup-phone");
    const errEmail = $("#err-signup-email");
    const errPw = $("#err-signup-password");
    const errConfirm = $("#err-signup-confirm");
    const errTerms = $("#err-signup-terms");
    const feedback = $("#signup-feedback");

    [
      [nameEl, errName],
      [phoneEl, errPhone],
      [emailEl, errEmail],
      [pwEl, errPw],
      [confirmEl, errConfirm]
    ].forEach(([el, err]) => {
      if (el) el.addEventListener("input", () => setFieldError(el, err, ""));
    });

    if (termsEl) {
      termsEl.addEventListener("change", () => setFieldError(null, errTerms, ""));
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim().replace(/\s+/g, "");
      const email = emailEl.value.trim().toLowerCase();
      const password = pwEl.value;
      const confirm = confirmEl.value;

      if (name.length < 2) {
        setFieldError(nameEl, errName, "Enter your full name (2+ characters).");
        valid = false;
      }
      if (!/^\d{10}$/.test(phone)) {
        setFieldError(phoneEl, errPhone, "Enter a valid 10-digit mobile number.");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, errEmail, "Enter a valid email address.");
        valid = false;
      }
      if (password.length < 6) {
        setFieldError(pwEl, errPw, "Password must be at least 6 characters.");
        valid = false;
      }
      if (confirm !== password) {
        setFieldError(confirmEl, errConfirm, "Passwords do not match.");
        valid = false;
      }
      if (!termsEl.checked) {
        setFieldError(null, errTerms, "Please confirm local browser account storage.");
        valid = false;
      }

      if (!valid) {
        showFeedback(feedback, "error", "");
        return;
      }

      const users = getStoredUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        setFieldError(emailEl, errEmail, "An account with this email already exists.");
        showFeedback(feedback, "error", "Please sign in with this email or use another address.");
        return;
      }

      const newUser = {
        name,
        phone,
        email,
        role: roleEl.value,
        branch: branchEl.value,
        password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      writeJsonStorage(localStorage, USERS_KEY, users);
      setActiveSession(newUser, true);

      showFeedback(
        feedback,
        "success",
        `Account created for ${name}! Redirecting to SwiftRoute dashboard...`
      );
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 500);
    });
  }

  // --------------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initPasswordHelpers();
    renderSessionBanner();
    initLoginForm();
    initSignupForm();

    const signOutBtn = $("#btn-sign-out");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
        clearActiveSession();
        renderSessionBanner();
        showFeedback($("#login-feedback"), "info", "You have signed out of your local session.");
      });
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      document.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn");
        if (!btn) return;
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
  });
})();
