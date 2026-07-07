/* ============================================================
   CLEARHAUL JUNK REMOVAL: Main JavaScript
   ============================================================ */

/* === Initialize on DOM Ready === */
document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initNavbar();
  initMobileMenu();
  initThemeToggle();
  initAOS();
  initSwiper();
  initCounters();
  initFAQ();
  initBeforeAfter();
  initScrollTop();
  initCookieBanner();
  initChatbot();
  initSmoothScroll();
  initSearchFilter();
});

/* === Loading Screen === */
function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;
  setTimeout(() => {
    screen.classList.add('fade-out');
    setTimeout(() => screen.remove(), 700);
  }, 2200);
}

/* === Navbar === */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const bookBtn = document.getElementById('navBookBtn');
  if (!navbar) return;

  const onScroll = () => {
    const scrolled = window.scrollY > 60;
    navbar.classList.toggle('scrolled', scrolled);
    if (bookBtn) bookBtn.style.display = scrolled ? 'inline-flex' : 'none';
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* === Mobile Menu === */
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
}
function closeMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu)  mobileMenu.classList.remove('open');
  if (hamburger)   hamburger.classList.remove('open');
  document.body.style.overflow = '';
}

/* === Theme Toggle === */
function initThemeToggle() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  setTheme(savedTheme);

  ['themeBtn', 'themeBtnMobile'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme || 'light';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  });
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('theme', theme);
  const icon = theme === 'dark' ? 'fa-moon' : 'fa-sun';
  ['themeBtn', 'themeBtnMobile'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.innerHTML = `<i class="fas ${icon}"></i>`;
  });
}

/* === AOS Scroll Animations === */
function initAOS() {
  if (typeof AOS === 'undefined') return;
  AOS.init({
    duration: 750,
    easing: 'ease-out-cubic',
    once: true,
    offset: 80
  });
}

/* === Swiper Testimonials === */
function initSwiper() {
  if (typeof Swiper === 'undefined') return;
  new Swiper('.reviewSwiper', {
    slidesPerView: 1,
    spaceBetween: 24,
    loop: true,
    autoplay: { delay: 4500, disableOnInteraction: false },
    pagination: { el: '.swiper-pagination', clickable: true },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev'
    },
    breakpoints: {
      640:  { slidesPerView: 1 },
      768:  { slidesPerView: 2 },
      1024: { slidesPerView: 3 }
    }
  });
}

/* === Animated Counters === */
function initCounters() {
  const counters = document.querySelectorAll('.counter-num[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const suffix   = el.dataset.suffix   || '';
  const decimals = parseInt(el.dataset.decimal) || 0;
  const duration = 2000;
  const start    = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    const current  = target * ease;
    el.textContent = current.toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toFixed(decimals) + suffix;
  }
  requestAnimationFrame(step);
}

/* === FAQ Accordion === */
function initFAQ() {
  document.querySelectorAll('.faq-btn').forEach(btn => {
    btn.addEventListener('click', () => toggleFaq(btn));
  });
}
function toggleFaq(el) {
  const item    = el.classList.contains('faq-item') ? el : el.closest('.faq-item');
  const wasOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
}

/* === Before & After Slider === */
function initBeforeAfter() {
  const container = document.getElementById('baContainer');
  const divider   = document.getElementById('baDivider');
  const after     = document.getElementById('baAfter');
  if (!container || !divider || !after) return;

  let dragging = false;

  function setPosition(x) {
    const rect    = container.getBoundingClientRect();
    const pct     = Math.min(Math.max(((x - rect.left) / rect.width) * 100, 2), 98);
    divider.style.left    = pct + '%';
    after.style.clipPath  = `polygon(${pct}% 0%, 100% 0%, 100% 100%, ${pct}% 100%)`;
  }

  divider.addEventListener('mousedown',  e => { dragging = true; e.preventDefault(); });
  window.addEventListener('mouseup',     () => { dragging = false; });
  window.addEventListener('mousemove',   e => { if (dragging) setPosition(e.clientX); });

  divider.addEventListener('touchstart', e => { dragging = true; }, { passive: true });
  window.addEventListener('touchend',    () => { dragging = false; });
  window.addEventListener('touchmove',   e => {
    if (dragging && e.touches[0]) setPosition(e.touches[0].clientX);
  }, { passive: true });

  /* Category tab switching. Before/after panels are photo placeholders
     (see .photo-placeholder), so this just swaps a neutral backdrop
     tint behind whichever project's placeholder captions are shown. */
  const tabs = document.querySelectorAll('.ba-tab');
  const baScenes = {
    garage:   { before: 'var(--gray-300)', after: 'var(--card-bg-tint)', label: 'Garage Cleanout' },
    house:    { before: 'var(--gray-300)', after: 'var(--card-bg-tint)', label: 'Full House Cleanout' },
    backyard: { before: 'var(--gray-300)', after: 'var(--card-bg-tint)', label: 'Backyard Cleanup' },
    office:   { before: 'var(--gray-300)', after: 'var(--card-bg-tint)', label: 'Office Cleanout' },
    estate:   { before: 'var(--gray-300)', after: 'var(--card-bg-tint)', label: 'Estate Cleanout' }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const scene = baScenes[tab.dataset.ba];
      if (scene) {
        document.getElementById('baBefore').style.background = scene.before;
        document.getElementById('baAfter').style.background  = scene.after;
        setPosition(container.getBoundingClientRect().left + container.getBoundingClientRect().width / 2);
      }
    });
  });
}

/* === Scroll To Top === */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
}
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* === Cookie Consent === */
function initCookieBanner() {
  if (localStorage.getItem('cookieAccepted')) return;
  setTimeout(() => {
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.classList.add('show');
  }, 2500);
}
function acceptCookie() {
  localStorage.setItem('cookieAccepted', 'true');
  hideCookieBanner();
}
function closeCookie() {
  localStorage.setItem('cookieAccepted', 'declined');
  hideCookieBanner();
}
function hideCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  if (banner) {
    banner.style.transform = 'translateY(100%)';
    setTimeout(() => banner.remove(), 400);
  }
}

/* === Chatbot === */
function initChatbot() {
  const toggle = document.getElementById('chatbotToggle');
  const window_ = document.getElementById('chatbotWindow');
  if (!toggle || !window_) return;
  toggle.addEventListener('click', () => window_.classList.toggle('open'));
}

const chatResponses = {
  pricing:  'Our pricing starts at $99 for small loads and goes up to $599 or more for a full truck. We always give you an upfront quote before we start, so there are no hidden fees.',
  schedule: 'We offer same-day service if you call before noon. You can also book online anytime from our booking page.',
  services: 'We remove furniture, appliances, construction debris, yard waste, hot tubs, and much more. Check out our Services page for the full list.',
  default:  'Great question. For the fastest answer, please call us at (555) 467-2850 or fill out our contact form and we will reply within 30 minutes.'
};

function chatReply(type) {
  addChatMessage(chatResponses[type] || chatResponses.default, 'bot');
}

function sendChat() {
  const input = document.getElementById('chatInput');
  if (!input || !input.value.trim()) return;
  const msg = input.value.trim();
  addChatMessage(msg, 'user');
  input.value = '';

  setTimeout(() => {
    const lower = msg.toLowerCase();
    let reply = chatResponses.default;
    if (lower.includes('price') || lower.includes('cost') || lower.includes('how much')) reply = chatResponses.pricing;
    else if (lower.includes('schedule') || lower.includes('book') || lower.includes('pickup')) reply = chatResponses.schedule;
    else if (lower.includes('service') || lower.includes('remove') || lower.includes('haul')) reply = chatResponses.services;
    addChatMessage(reply, 'bot');
  }, 700);
}

function addChatMessage(text, sender) {
  const messages = document.getElementById('chatMessages');
  if (!messages) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${sender}`;
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

/* === Smooth Scroll === */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* === City Search === */
function initSearchFilter() {
  const input = document.getElementById('citySearch');
  if (input) input.addEventListener('input', () => filterCities(input.value));
}
function filterCities(query) {
  const chips = document.querySelectorAll('#cityGrid .city-chip');
  const q     = query.toLowerCase().trim();
  chips.forEach(chip => {
    const match = !q || chip.textContent.toLowerCase().includes(q);
    chip.style.display = match ? '' : 'none';
  });
}

/* === Contact Form === */
function handleFormSubmit(e) {
  e.preventDefault();
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form || !success) return;
  form.style.display    = 'none';
  success.style.display = 'block';
  success.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* === Photo Upload Preview === */
function handlePhotos(input) {
  const preview = document.getElementById('photoPreview');
  if (!preview) return;
  preview.innerHTML = '';
  Array.from(input.files).slice(0, 6).forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.createElement('img');
      img.src = e.target.result;
      img.style.cssText = 'width:72px;height:72px;object-fit:cover;border-radius:8px;border:2px solid var(--emerald);';
      preview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
}

/* === Newsletter === */
function handleNewsletter(e) {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('button[type="submit"]');
  if (!btn) return;
  btn.innerHTML = '<i class="fas fa-check"></i> Subscribed';
  btn.style.background = 'rgba(255,255,255,0.35)';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = 'Subscribe <i class="fas fa-arrow-right"></i>';
    btn.style.background = '';
    btn.disabled = false;
    form.reset();
  }, 4000);
}

/* === Responsive: Show theme btn on mobile === */
(function() {
  const mobileTBtn = document.getElementById('themeBtnMobile');
  const desktopTBtn = document.getElementById('themeBtn');
  function updateThemeBtnVisibility() {
    const isMobile = window.innerWidth <= 1024;
    if (mobileTBtn) mobileTBtn.style.display = isMobile ? 'flex' : 'none';
    if (desktopTBtn) desktopTBtn.style.display = isMobile ? 'none' : 'flex';
  }
  window.addEventListener('resize', updateThemeBtnVisibility);
  updateThemeBtnVisibility();
})();

/* === Quote Calculator (basic) === */
window.calculateQuote = function(loads) {
  const prices = { 1: 99, 2: 199, 3: 349, 4: 599 };
  return prices[loads] || 99;
};
