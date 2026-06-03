/* ============================================================
   STACKLY CORPORATE WEBSITE — main.js
   ============================================================ */

'use strict';

/* ── Splash Screen ── */
(function initSplash() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  // Only show splash on page entry, not on browser back/forward
  const navigationType = performance?.getEntriesByType?.('navigation')?.[0]?.type;
  const isBackForward = (navigationType === 'back_forward') ||
    (window.performance && performance.navigation && performance.navigation.type === 2);

  if (isBackForward) {
    splash.classList.add('hidden');
    return;
  }

  window.addEventListener('load', () => {
    setTimeout(() => {
      splash.classList.add('hidden');
    }, 2200);
  });
})();

/* ── Logo Click → Splash Refresh ── */
function logoClickRefresh(e) {
  e && e.preventDefault();
  const splash = document.getElementById('splash-screen');
  if (splash) {
    splash.classList.remove('hidden');
    const bar = splash.querySelector('.splash-bar-fill');
    if (bar) {
      bar.style.animation = 'none';
      bar.offsetHeight; // reflow
      bar.style.animation = '';
    }
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2200);
  } else {
    window.location.href = 'index.html';
  }
}

// Bind all logo elements
document.querySelectorAll('[data-logo-click]').forEach(el => {
  el.addEventListener('click', logoClickRefresh);
});

/* ── Navbar Scroll Effect ── */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  function onScroll() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Hamburger / Mobile Menu ── */
(function initMobileMenu() {
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!ham || !menu) return;

  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    menu.classList.toggle('open');
  });

  // Close on link click
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      ham.classList.remove('open');
      menu.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!ham.contains(e.target) && !menu.contains(e.target)) {
      ham.classList.remove('open');
      menu.classList.remove('open');
    }
  });
})();

/* ── Active Nav Link (for current page) ── */
(function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && (href === page || (page === '' && href === 'index.html'))) {
      a.classList.add('active');
    }
  });
})();

/* ── Smooth Scroll for Hash Links ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 10;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── Intersection Observer: Fade-Up Animations ── */
(function initFadeUp() {
  const els = document.querySelectorAll('.fade-up');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
})();

/* ── Popup Utility ── */
function showPopup(iconEmoji, title, desc) {
  const overlay = document.getElementById('popup-overlay');
  if (!overlay) return;
  overlay.querySelector('.popup-icon').textContent = iconEmoji;
  overlay.querySelector('.popup-title').textContent = title;
  overlay.querySelector('.popup-desc').textContent = desc;
  overlay.classList.add('show');
}

function closePopup() {
  const overlay = document.getElementById('popup-overlay');
  if (overlay) overlay.classList.remove('show');
}

// Close popup on overlay click
document.addEventListener('click', (e) => {
  const overlay = document.getElementById('popup-overlay');
  if (overlay && e.target === overlay) closePopup();
});

// ESC key close
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePopup();
});

/* ── Toast Notification ── */
function showToast(icon, msg, duration = 3500) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon"></span><span class="toast-msg"></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast-icon').textContent = icon;
  toast.querySelector('.toast-msg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Form: Name field — alphabets only ── */
function attachNameValidation(inputEl) {
  if (!inputEl) return;
  inputEl.addEventListener('input', function () {
    const val = this.value;
    const cleaned = val.replace(/[^a-zA-Z\s]/g, '');
    if (cleaned !== val) {
      this.value = cleaned;
      showPopup('⚠️', 'Invalid Character', 'Only alphabets are allowed in the name field. Numbers and special characters are not permitted.');
    }
  });

  inputEl.addEventListener('keypress', function (e) {
    const char = String.fromCharCode(e.which);
    if (!/[a-zA-Z\s]/.test(char)) {
      e.preventDefault();
      showPopup('⚠️', 'Invalid Character', 'Only alphabets are allowed in the name field. Numbers and special characters are not permitted.');
    }
  });
}

document.querySelectorAll('input[data-alpha-only]').forEach(attachNameValidation);

/* ── Form: Email validation ── */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ── Remember Me Checkbox Popup ── */
(function initRememberMe() {
  const cb = document.getElementById('remember-me');
  if (!cb) return;

  cb.addEventListener('change', function () {
    if (this.checked) {
      showPopup(
        '🔐',
        'Remember Me Enabled',
        'Your login session will be saved securely on this device for 30 days. You will not need to enter your credentials again unless you explicitly log out.'
      );
    }
  });
})();

/* ── Auth: Role Selector ── */
(function initRoleSelector() {
  const btns = document.querySelectorAll('.role-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', function () {
      btns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
})();

/* ── Login Form Submission ── */
(function initLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const email    = form.querySelector('#login-email')?.value.trim();
    const password = form.querySelector('#login-password')?.value.trim();
    const roleBtn  = form.querySelector('.role-btn.active');
    const role     = roleBtn ? roleBtn.dataset.role : 'user';

    if (!email || !isValidEmail(email)) {
      showPopup('⚠️', 'Invalid Email', 'Please enter a valid email address to continue.');
      return;
    }

    if (!password || password.length < 6) {
      showPopup('⚠️', 'Invalid Password', 'Password must be at least 6 characters long.');
      return;
    }

    // Require Remember Me
    const rememberCb = form.querySelector('#remember-me');
    if (!rememberCb || !rememberCb.checked) {
      showPopup('🔐', 'Remember Me Required', 'Please check the "Remember Me" box to proceed with login.');
      return;
    }

    // Login — redirect directly based on role
    sessionStorage.setItem('stackly_user', JSON.stringify({ email, role, name: email.split('@')[0] }));
    showToast('✅', 'Login successful! Redirecting...');

    setTimeout(() => {
      window.location.href = role === 'admin'
        ? 'dashboard-patient.html'
        : 'dashboard-researcher.html';
    }, 1200);
  });
})();

/* ── Signup Form Submission ── */
(function initSignupForm() {
  const form = document.getElementById('signup-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name     = form.querySelector('#signup-name')?.value.trim();
    const email    = form.querySelector('#signup-email')?.value.trim();
    const password = form.querySelector('#signup-password')?.value.trim();
    const confirm  = form.querySelector('#signup-confirm')?.value.trim();

    if (!name || name.length < 2) {
      showPopup('⚠️', 'Name Required', 'Please enter your full name (alphabets only).');
      return;
    }

    if (!email || !isValidEmail(email)) {
      showPopup('⚠️', 'Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      showPopup('⚠️', 'Weak Password', 'Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirm) {
      showPopup('❌', 'Passwords Do Not Match', 'The password and confirmation password do not match. Please try again.');
      return;
    }

    // Require I Agree checkbox
    const termsCb = form.querySelector('#terms-check');
    if (!termsCb || !termsCb.checked) {
      showPopup('📋', 'Terms Required', 'Please check the "I Agree" box to accept our Terms of Service and Privacy Policy before signing up.');
      return;
    }

    showToast('✅', 'Account created! Please log in.');
    setTimeout(() => { window.location.href = 'login.html'; }, 1400);
  });
})();

/* ── Contact Form ── */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name  = form.querySelector('#contact-name')?.value.trim();
    const email = form.querySelector('#contact-email')?.value.trim();
    const phone = form.querySelector('#contact-phone')?.value.trim();
    const msg   = form.querySelector('#contact-msg')?.value.trim();

    // Name — required, letters only, max 16 chars
    if (!name) {
      showPopup('👤', 'Name Required', 'Please enter your full name to continue.'); return;
    }
    if (name.length > 16) {
      showPopup('👤', 'Name Too Long', 'Name must be 16 characters or less.'); return;
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
      showPopup('👤', 'Invalid Name', 'Name must contain letters only — no numbers or special characters.'); return;
    }

    // Email — required, valid format
    if (!email) {
      showPopup('📧', 'Email Required', 'Please enter your email address.'); return;
    }
    if (!isValidEmail(email)) {
      showPopup('📧', 'Invalid Email', 'Please enter a valid email address (e.g. name@example.com).'); return;
    }

    // Phone — optional but if entered must be exactly 10 digits
    if (phone && !/^[0-9]{10}$/.test(phone)) {
      showPopup('📱', 'Invalid Phone Number', 'Phone number must be exactly 10 digits — no spaces, dashes, or country codes.'); return;
    }

    // Message — required, min 10 chars
    if (!msg) {
      showPopup('💬', 'Message Required', 'Please enter your message before submitting.'); return;
    }
    if (msg.length < 10) {
      showPopup('💬', 'Message Too Short', 'Your message must be at least 10 characters. Please provide more detail.'); return;
    }

    showToast('✅', 'Message sent successfully! We will get back to you shortly.');
    form.reset();
  });
})();

/* ── Newsletter Form ── */
document.querySelectorAll('.newsletter-form').forEach(form => {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const inp = this.querySelector('.newsletter-input');
    if (!inp?.value || !isValidEmail(inp.value)) {
      showToast('⚠️', 'Please enter a valid email address.');
      return;
    }
    showToast('✅', 'You are subscribed! Thank you.');
    inp.value = '';
  });
});

/* ── Dashboard: Handle role selection ── */
(function initDashRoleSelect() {
  const grid = document.getElementById('dash-role-grid');
  if (!grid) return;

  grid.querySelectorAll('.dash-role-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const role = this.dataset.dashRole;
      sessionStorage.setItem('stackly_dash_role', role);
      window.location.href = role === 'employee'
        ? 'dashboard-researcher.html'
        : 'dashboard-patient.html';
    });
  });
})();

/* ── Dashboard: Load user info ── */
(function initDashboard() {
  const userEl = document.getElementById('dash-username');
  if (!userEl) return;

  const user = JSON.parse(sessionStorage.getItem('stackly_user') || '{}');
  if (user.name) {
    userEl.textContent = user.name.charAt(0).toUpperCase() + user.name.slice(1);
  }

  const avatarEl = document.getElementById('dash-avatar');
  if (avatarEl && user.name) {
    avatarEl.textContent = user.name.charAt(0).toUpperCase();
  }
})();

/* ── Sidebar logout ── */
document.querySelectorAll('[data-logout]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.removeItem('stackly_user');
    sessionStorage.removeItem('stackly_dash_role');
    window.location.href = 'login.html';
  });
});

/* ── 404 Redirect for stub buttons ── */
document.querySelectorAll('[data-404]').forEach(btn => {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    window.location.href = '404.html';
  });
});

/* ── Password toggle ── */
document.querySelectorAll('[data-pw-toggle]').forEach(btn => {
  btn.addEventListener('click', function () {
    const target = document.querySelector(this.dataset.pwToggle);
    if (!target) return;
    const isPass = target.type === 'password';
    target.type = isPass ? 'text' : 'password';
    this.textContent = isPass ? '🙈' : '👁';
  });
});

/* ── Counters (for stats) ── */
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1600;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
})();
