/* ============================================================
   KANUN LEGAL — APP JAVASCRIPT
   ============================================================ */
// State
let currentRole = null;
let currentSignupRole = null;
let currentUser = null;

try {
  const storedUser = sessionStorage.getItem('currentUser');
  if (storedUser) {
    currentUser = JSON.parse(storedUser);
  }
} catch (e) {
  console.error('Error loading stored user:', e);
}

// Pages that hide navbar/footer
const fullscreenPages = ['dashboard-client', 'dashboard-attorney', 'dashboard-admin', 'login', 'signup'];

/* ---- Page Router ---- */
function showPage(pageId) {
  closeMobileSidebar();
  const nav = document.getElementById('navbarNav');
  if (nav && nav.classList.contains('show')) {
    const toggler = document.querySelector('.navbar-toggler');
    if (toggler) toggler.click();
  }

  document.querySelectorAll('.page').forEach(p => p.classList.add('d-none'));
  const target = document.getElementById('page-' + pageId);
  if (target) {
    target.classList.remove('d-none');
  } else {
    const htmlPages = ['about', 'practice', 'attorneys', 'blog', 'contact', 'login', 'signup', 'dashboard-client', 'dashboard-attorney', 'dashboard-admin'];
    if (htmlPages.includes(pageId)) {
      window.location.href = pageId + '.html';
      return;
    } else if (pageId === 'home') {
      window.location.href = 'index.html';
      return;
    }
  }

  const navbar = document.getElementById('mainNav');
  const footer = document.getElementById('siteFooter');
  const isDash = fullscreenPages.includes(pageId);

  if (navbar) navbar.style.display = isDash ? 'none' : '';
  if (footer) footer.style.display = isDash ? 'none' : '';

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const pageToNav = { home: 'home', about: 'about', blog: 'blog', contact: 'contact', attorneys: 'attorneys', practice: 'practice' };
  if (pageToNav[pageId]) {
    document.querySelectorAll('.nav-link').forEach(l => {
      if (l.textContent.trim().toLowerCase() === pageToNav[pageId]) l.classList.add('active');
    });
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---- Role Selection (Login) ---- */
function selectRole(role) {
  currentRole = role;
  document.querySelectorAll('[id^="role-"]').forEach(el => el.classList.remove('selected'));
  const el = document.getElementById('role-' + role);
  if (el) el.classList.add('selected');
}

/* ---- Role Selection (Signup) ---- */
function selectSignupRole(role) {
  currentSignupRole = role;
  document.querySelectorAll('[id^="srole-"]').forEach(el => el.classList.remove('selected'));
  const el = document.getElementById('srole-' + role);
  if (el) el.classList.add('selected');
}

/* ---- Login ---- */
function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email) { alert('Please enter your email address.'); return; }
  if (!password) { alert('Please enter your password.'); return; }
  if (!currentRole) { alert('Please select your role to continue.'); return; }

  currentUser = { email, role: currentRole, name: getNameFromEmail(email) };
  try {
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
  } catch (e) {
    console.error('Error saving user to session:', e);
  }
  updateAuthUI();
  routeToDashboard(currentRole);
}

/* ---- Signup ---- */
function doSignup() {
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;

  if (!email) { alert('Please enter your email address.'); return; }
  if (!password) { alert('Please create a password.'); return; }
  if (!currentSignupRole) { alert('Please select your role.'); return; }

  currentUser = { email, role: currentSignupRole, name: getNameFromEmail(email) };
  try {
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
  } catch (e) {
    console.error('Error saving user to session:', e);
  }
  updateAuthUI();
  routeToDashboard(currentSignupRole);
}

/* ---- Route to Dashboard by Role ---- */
function routeToDashboard(role) {
  const dash = 'dashboard-' + role;
  const nameIds = { client: 'dashClientName', attorney: 'dashAttorneyName', admin: 'dashAdminName' };
  const nameEl = document.getElementById(nameIds[role]);
  if (nameEl && currentUser) nameEl.textContent = currentUser.name;
  showPage(dash);
}

/* ---- Logout ---- */
function logout() {
  currentUser = null;
  currentRole = null;
  currentSignupRole = null;
  try {
    sessionStorage.removeItem('currentUser');
  } catch (e) {
    console.error('Error removing user from session:', e);
  }

  document.querySelectorAll('[id^="role-"], [id^="srole-"]').forEach(el => el.classList.remove('selected'));
  ['loginEmail','loginPassword','signupEmail','signupPassword'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });

  updateAuthUI();
  showPage('home');
}

/* ---- Update Navbar Auth State ---- */
function updateAuthUI() {
  const authBtns = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  const greeting = document.getElementById('userGreeting');

  if (currentUser) {
    // Hide auth buttons
    if (authBtns) authBtns.classList.add('d-none');
    if (userMenu) {
      userMenu.classList.remove('d-none');
      userMenu.style.removeProperty('display');
    }
    if (greeting) greeting.textContent = 'Hi, ' + currentUser.name.split(' ')[0];
  } else {
    // Show auth buttons
    if (authBtns) authBtns.classList.remove('d-none');
    if (userMenu) {
      userMenu.classList.add('d-none');
    }
  }
}

/* ---- Dashboard nav ---- */
function goToDashboard() {
  if (currentUser) routeToDashboard(currentUser.role);
  else showPage('login');
}

/* ---- Toggle Password Visibility ---- */
function togglePass(inputId) {
  const input = document.getElementById(inputId);
  const btn = input.nextElementSibling.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text'; btn.className = 'bi bi-eye-slash';
  } else {
    input.type = 'password'; btn.className = 'bi bi-eye';
  }
}

/* ---- Mobile Navbar Scroll Lock ---- */
function lockScroll() {
  document.body.style.overflow = 'hidden';
}

function unlockScroll() {
  document.body.style.overflow = '';
}

function closeMobileSidebar() {
  document.querySelectorAll('.dash-sidebar').forEach(sb => sb.classList.remove('show-sidebar'));
  document.querySelectorAll('.sidebar-overlay').forEach(ov => ov.classList.remove('active'));
  document.body.style.overflow = '';
}

// Lock scroll when mobile menu opens, unlock when closed
document.addEventListener('DOMContentLoaded', () => {
  const navbarCollapse = document.getElementById('navbarNav');
  if (navbarCollapse) {
    navbarCollapse.addEventListener('shown.bs.collapse', lockScroll);
    navbarCollapse.addEventListener('hidden.bs.collapse', unlockScroll);
  }
});

// Clear scroll lock and sidebars on window resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 991.98) {
    document.body.style.overflow = '';
    closeMobileSidebar();
  }
});

/* ---- Navbar scroll effect ---- */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

/* ---- Contact Form ---- */
function handleContactForm(e) {
  if (e) e.preventDefault();
  const f = document.getElementById('firstName');
  const l = document.getElementById('lastName');
  const em = document.getElementById('contactEmail');
  const ph = document.getElementById('phone');
  const ar = document.getElementById('practiceArea');
  const mg = document.getElementById('message');
  const firstName = f ? f.value.trim() : '';
  const lastName = l ? l.value.trim() : '';
  if (!firstName) { alert('Please enter your First Name.'); if (f) f.focus(); return; }
  if (!lastName) { alert('Please enter your Last Name.'); if (l) l.focus(); return; }
  if (!em || !em.value.trim()) { alert('Please enter your Email Address.'); if (em) em.focus(); return; }
  if (ar && ar.value === 'Select Practice Area') { alert('Please select a Practice Area.'); ar.focus(); return; }
  if (!mg || !mg.value.trim()) { alert('Please describe your legal matter.'); if (mg) mg.focus(); return; }
  const data = { firstName, lastName, email: em ? em.value.trim() : '', phone: ph ? ph.value.trim() : '', practiceArea: ar ? ar.value : '', message: mg ? mg.value.trim() : '' };
  alert('Consultation request submitted.\n\n' + JSON.stringify(data, null, 2));
  if (f) f.value = '';
  if (l) l.value = '';
  if (em) em.value = '';
  if (ph) ph.value = '';
  if (ar) ar.selectedIndex = 0;
  if (mg) mg.value = '';
}

/* ---- Newsletter ---- */
function handleNewsletter(e) {
  if (e) e.preventDefault();
  const input = e ? e.target.querySelector('input[type="email"]') : document.querySelector('.footer-newsletter input[type="email"]');
  if (!input) return;
  const email = input.value.trim();
  if (!email) { alert('Please enter your email to subscribe.'); input.focus(); return; }
  alert('Thank you for subscribing with: ' + email);
  input.value = '';
}

function getNameFromEmail(email) {
  const local = email.split('@')[0];
  const parts = local.split(/[._-]/);
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

function initDashboardSidebar() {
  // Sidebar initialization is now handled by the global click event listener below
  // This function is kept for backwards compatibility but does nothing
}

/* ---- Direct nav item click handler (called via onclick on each <a>) ---- */
var sectionTitles = {
  'dashboard':    { title: 'Client Portal',   sub: "Welcome back! Here's your case overview." },
  'cases':        { title: 'My Cases',         sub: 'View and manage all your active legal matters.' },
  'documents':    { title: 'Documents',        sub: 'Access, upload and manage your legal documents.' },
  'appointments': { title: 'Appointments',     sub: 'Schedule and view your upcoming meetings.' },
  'messages':     { title: 'Messages',         sub: 'Communicate securely with your legal team.' },
  'billing':      { title: 'Billing',          sub: 'View invoices and manage your payments.' },
  'settings':     { title: 'Settings',         sub: 'Update your profile and preferences.' }
};

function navigateDashSection(e, link, sectionPrefix) {
  if (e) { e.preventDefault(); e.stopPropagation(); }

  // 1. Mark clicked nav item as active, clear others
  document.querySelectorAll('.dash-nav .dash-nav-item').forEach(function(item) {
    item.classList.remove('active');
  });
  link.classList.add('active');

  // 2. Determine target key from data-target attribute
  var target = link.getAttribute('data-target');
  if (!target) return;

  // 3. Hide EVERY client section using BOTH class + inline style (belt & suspenders)
  document.querySelectorAll('.client-section').forEach(function(sec) {
    sec.classList.add('d-none');
    sec.style.display = 'none';
  });

  // 4. Show only the target section
  var targetEl = document.getElementById(sectionPrefix + target);
  if (targetEl) {
    targetEl.classList.remove('d-none');
    targetEl.style.display = '';   // clears inline style, lets CSS take over
  }

  // 5. Update the header title + subtitle so user sees which section is active
  var info = sectionTitles[target];
  if (info) {
    var headerH4 = document.querySelector('.dash-header h4');
    var headerSub = document.querySelector('.dash-header p');
    if (headerH4) {
      // Keep the hamburger button if present, update only the text node
      var toggleBtn = headerH4.querySelector('.sidebar-toggle');
      headerH4.innerHTML = '';
      if (toggleBtn) headerH4.appendChild(toggleBtn);
      headerH4.appendChild(document.createTextNode(info.title));
    }
    if (headerSub) headerSub.textContent = info.sub;
  }

  // 6. Close mobile sidebar + dark overlay
  closeMobileSidebar();

  // 7. Scroll to top so new section content is visible
  var dashMain = document.querySelector('.dash-main');
  if (dashMain) dashMain.scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---- Dashboard sidebar active state & toggling ---- */
function switchDashSection(link, sectionPrefix) {

  const nav = link.closest('.dash-nav');
  const layout = link.closest('.dashboard-layout');
  if (!nav || !layout) return;

  nav.querySelectorAll('.dash-nav-item').forEach(s => s.classList.remove('active'));
  link.classList.add('active');

  const target = link.getAttribute('data-target');
  if (!target) return;

  layout.querySelectorAll('.dash-content').forEach(s => s.classList.add('d-none'));
  const section = document.getElementById(sectionPrefix + target);
  if (section) section.classList.remove('d-none');

  closeMobileSidebar();
}

document.addEventListener('click', function(e) {
  // Handle overlay clicks to close sidebar
  if (e.target.classList && e.target.classList.contains('sidebar-overlay')) {
    closeMobileSidebar();
    return;
  }

  const navItem = e.target.closest('.dash-nav-item');
  if (navItem) {
    e.preventDefault();
    e.stopPropagation();

    const isAttorney = !!navItem.closest('#page-dashboard-attorney');
    const prefix = isAttorney ? 'attorney-section-' : 'client-section-';
    switchDashSection(navItem, prefix);
  }
});

/* ---- Mobile Sidebar Toggle Logic ---- */
let sidebarAnimating = false;
function toggleMobileSidebar(e) {
  if (sidebarAnimating) return;
  sidebarAnimating = true;
  setTimeout(() => { sidebarAnimating = false; }, 300);

  // Walk up the DOM from the clicked element to find .dashboard-layout
  let layout = null;
  if (e && e.currentTarget) {
    layout = e.currentTarget.closest('.dashboard-layout');
  }
  if (!layout && e && e.target) {
    layout = e.target.closest('.dashboard-layout');
  }
  // Fallback: find the layout directly in the page
  if (!layout) {
    layout = document.querySelector('.dashboard-layout');
  }

  if (!layout) return;

  const sidebar = layout.querySelector('.dash-sidebar');
  if (!sidebar) return;

  // Create overlay if it doesn't exist yet
  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('show-sidebar');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  const isOpen = sidebar.classList.contains('show-sidebar');
  sidebar.classList.toggle('show-sidebar', !isOpen);
  overlay.classList.toggle('active', !isOpen);

  // Lock/unlock body scroll
  if (!isOpen) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  const isSPA = document.getElementById('page-home') !== null;
  if (isSPA) {
    showPage('home');
  } else {
    if (currentUser) {
      const nameIds = { client: 'dashClientName', attorney: 'dashAttorneyName', admin: 'dashAdminName' };
      const nameEl = document.getElementById(nameIds[currentUser.role]);
      if (nameEl) nameEl.textContent = currentUser.name;
    }
  }
  updateAuthUI();
  initDashboardSidebar();

  document.querySelectorAll('.dash-header').forEach(header => {
    let toggleBtn = header.querySelector('.sidebar-toggle');
    if (!toggleBtn) {
      toggleBtn = document.createElement('button');
      toggleBtn.className = 'btn btn-sm d-lg-none p-0 border-0 me-3 sidebar-toggle';
      toggleBtn.innerHTML = '<i class="bi bi-list fs-3 text-dark"></i>';
      header.prepend(toggleBtn);
    }
    toggleBtn.addEventListener('click', toggleMobileSidebar);
    header.classList.add('d-flex', 'align-items-center');
  });

  const overlayEl = document.querySelector('.sidebar-overlay');
  if (overlayEl) {
    overlayEl.addEventListener('click', function() {
      closeMobileSidebar();
    });
  }

  if (window.matchMedia('(max-width: 991.98px)').matches) {
    document.querySelectorAll('.dash-sidebar').forEach(function(el) { el.classList.remove('show-sidebar'); });
  }

  setTimeout(() => {
    const emailEl = document.getElementById('loginEmail');
    const passEl = document.getElementById('loginPassword');
    if (emailEl) emailEl.value = '';
    if (passEl) passEl.value = '';
  }, 100);

  if (1) {
    const layout = document.querySelector('.dashboard-layout');
    const dashNav = layout ? layout.querySelector('.dash-nav') : document.querySelector('.dash-nav');
    const activeItem = dashNav ? dashNav.querySelector('.dash-nav-item.active') : null;
    const target = activeItem ? activeItem.getAttribute('data-target') : 'dashboard';

    const isAttorney = layout && layout.querySelector('.attorney-sidebar') !== null;
    const isAdmin = layout && layout.querySelector('.admin-sidebar') !== null;
    const isClient = !isAttorney && !isAdmin;
    const prefix = isClient ? 'client-section-' : (isAttorney ? 'attorney-section-' : (isAdmin ? 'admin-section-' : ''));

    layout.querySelectorAll('.dash-content').forEach(function(s) { s.classList.add('d-none'); });
    const dest = document.getElementById(prefix + target);
    if (dest) dest.classList.remove('d-none');
  }
});

/* ============================================================
   ATTORNEYS CAROUSEL
   ============================================================ */
(function() {
  const track = document.getElementById('attorneysTrack');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.attorney-slide'));
  let currentIndex = 0;
  let slidesPerView = getSlidesPerView();

  function getSlidesPerView() {
    const w = window.innerWidth;
    if (w >= 1200) return 3;
    if (w >= 768) return 2;
    return 1;
  }

  function getMaxIndex() {
    return Math.max(0, slides.length - slidesPerView);
  }

  function updateCarousel(animate = true) {
    if (!animate) track.style.transition = 'none';
    else track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)';

    const slide = slides[0];
    const gap = 24;
    const offset = -(currentIndex * (slide.offsetWidth + gap));
    track.style.transform = `translateX(${offset}px)`;
  }

  function goNext() {
    if (currentIndex < getMaxIndex()) currentIndex++;
    else currentIndex = 0;
    updateCarousel();
  }

  function goPrev() {
    if (currentIndex > 0) currentIndex--;
    else currentIndex = getMaxIndex();
    updateCarousel();
  }

  document.querySelector('.arrow-next')?.addEventListener('click', goNext);
  document.querySelector('.arrow-prev')?.addEventListener('click', goPrev);

  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  track.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.pageX;
    track.style.transition = 'none';
  });

  track.addEventListener('touchstart', (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
    track.style.transition = 'none';
  });

  const dragEnd = () => {
    isDragging = false;
    const movedBy = currentTranslate - prevTranslate;
    if (movedBy < -50 && currentIndex < getMaxIndex()) currentIndex++;
    else if (movedBy > 50 && currentIndex > 0) currentIndex--;
    updateCarousel();
  };

  track.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const x = e.pageX;
    currentTranslate = x - startX;
    const slide = slides[0];
    const gap = 24;
    const base = -(currentIndex * (slide.offsetWidth + gap));
    track.style.transform = `translateX(${base + currentTranslate}px)`;
  });

  track.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const x = e.touches[0].clientX;
    currentTranslate = x - startX;
    const slide = slides[0];
    const gap = 24;
    const base = -(currentIndex * (slide.offsetWidth + gap));
    track.style.transform = `translateX(${base + currentTranslate}px)`;
  });

  track.addEventListener('mouseup', dragEnd);
  track.addEventListener('mouseleave', () => { if (isDragging) dragEnd(); });
  track.addEventListener('touchend', dragEnd);

  window.addEventListener('resize', () => {
    slidesPerView = getSlidesPerView();
    currentIndex = Math.min(currentIndex, getMaxIndex());
    updateCarousel(false);
  });

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 120);
        animObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.attorney-card-large').forEach(el => animObserver.observe(el));
})();

/* ============================================================
   BLOG ANIMATIONS
   ============================================================ */
(function initBlogAnimations() {
  if (typeof document === 'undefined') return;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function initTiltElements() {
    const cards = Array.from(document.querySelectorAll('.tilt-card'));
    cards.forEach((card) => {
      if (card._tiltInited) return;
      card._tiltInited = true;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const xPct = x / rect.width;
        const yPct = y / rect.height;
        const centerX = 0.5;
        const centerY = 0.5;
        const rotateX = clamp((centerY - yPct) * 18, -18, 18);
        const rotateY = clamp((xPct - centerX) * 18, -18, 18);
        const shine = card.querySelector('.tilt-shine');
        card.style.transform =
          'translateZ(0) rotateX(' +
          rotateX.toFixed(3) +
          'deg) rotateY(' +
          rotateY.toFixed(3) +
          'deg)';
        if (shine) {
          shine.style.background =
            'radial-gradient(circle at ' +
            x.toFixed(1) +
            'px ' +
            y.toFixed(1) +
            'px, rgba(255,255,255,0.35) 0%, transparent 70%)';
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateZ(0) rotateX(0deg) rotateY(0deg)';
        card.style.transition = 'transform 0.45s ease, box-shadow 0.35s ease, border-color 0.35s ease';
        setTimeout(() => {
          card.style.transition =
            'box-shadow 0.35s ease, border-color 0.35s ease, transform 0.12s ease';
        }, 450);
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'box-shadow 0.35s ease, border-color 0.35s ease, transform 0.12s ease';
      });
    });
  }

  function initReveal() {
    const items = Array.from(document.querySelectorAll('.reveal-fade-up'));
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delayAttr = el.getAttribute('data-delay');
          const delay = delayAttr ? parseInt(delayAttr, 10) || 0 : 0;
          setTimeout(() => {
            el.classList.add('reveal-fade-up-visible');
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.05 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function animateCounters() {
    const counters = Array.from(document.querySelectorAll('.stat-number'));
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10) || 0;
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1800;
          const startTime = performance.now();

          function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            el.textContent = current.toLocaleString() + suffix;
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
          observer.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );
    counters.forEach(el => observer.observe(el));
  }

  function initWhyCards() {
    const cards = Array.from(document.querySelectorAll('.stat-enter'));
    if (!cards.length) return;

    function markInView() {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight - 60) {
          card.classList.add('in-view');
        }
      });
    }

    markInView();
    window.addEventListener('scroll', markInView, { passive: true });
    window.addEventListener('resize', markInView, { passive: true });
  }

  initTiltElements();
  initReveal();
  initWhyCards();
  animateCounters();
})();
