(function () {
  const body = document.body;
  const dashboardToggle = document.getElementById('dashboardToggle');
  const yearEl = document.getElementById('year');
  const navPackage = document.getElementById('nav-package');
  const navLinks = document.querySelectorAll('nav.nav-links a');
  const footLinks = document.querySelectorAll('nav.foot-links a');
  const tnList = document.getElementById('tn-list');
  const klList = document.getElementById('kl-list');
  const regionCards = document.querySelectorAll('.region-card');

  const form = document.getElementById('enquiryForm');
  const formNote = document.getElementById('formNote');
  const captchaQuestion = document.getElementById('captchaQuestion');
  const captchaInput = document.getElementById('captchaInput');
  const enquireDialog = document.getElementById('enquire');
  const enquireBackdrop = document.getElementById('enquireBackdrop');
  const openEnquireButtons = document.querySelectorAll('[data-open-enquire]');
  const closeEnquireBtn = document.getElementById('closeEnquire');
  const heroBgA = document.getElementById('heroBgA');
  const heroBgB = document.getElementById('heroBgB');
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');

  let captchaAnswer = '';
  let heroTimer = null;
  let heroIndex = 0;
  let heroToggle = false;

  function setYear() {
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

   // Mark the current page in the header/footer navs
  function setActiveNav() {
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const mark = (link) => {
      try {
        const href = (link.getAttribute('href') || '').toLowerCase();
        if (!href) return;
        const isMatch = (path === '' && href.endsWith('index.html')) || path.endsWith(href);
        if (isMatch) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      } catch {}
    };
    navLinks.forEach(mark);
    footLinks.forEach(mark);
  }

  function toggleDashboard() {
    const on = !body.classList.contains('dashboard-on');
    body.classList.toggle('dashboard-on', on);
    if (dashboardToggle) dashboardToggle.setAttribute('aria-pressed', String(on));
  }

  function generateCaptcha() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    captchaAnswer = code;
    if (captchaQuestion) captchaQuestion.textContent = code;
    if (captchaInput) captchaInput.value = '';
  }

  function showRegionCards() {
    // Ensure region cards are visible; lists are hidden until clicked
    if (tnList) tnList.hidden = true;
    if (klList) klList.hidden = true;
    regionCards.forEach(card => card.setAttribute('aria-expanded', 'false'));
  }

  function onRegionCardClick(card) {
    const region = card.getAttribute('data-region');
    if (region === 'tn') {
      if (tnList) tnList.hidden = !tnList.hidden;
      if (klList) klList.hidden = true;
      card.setAttribute('aria-expanded', String(!tnList.hidden));
      // Collapse the other card's aria state
      regionCards.forEach(c => {
        if (c !== card) c.setAttribute('aria-expanded', 'false');
      });
    } else if (region === 'kl') {
      if (klList) klList.hidden = !klList.hidden;
      if (tnList) tnList.hidden = true;
      card.setAttribute('aria-expanded', String(!klList.hidden));
      regionCards.forEach(c => {
        if (c !== card) c.setAttribute('aria-expanded', 'false');
      });
    }
  }

  // --- Hero slideshow ---
  // Order: Company → Tamil Nadu iconic place → Hotels → Food
  const heroImages = [
    // Company / business cityscape
    'https://i.pinimg.com/1200x/5f/78/af/5f78af583a21ce080541d0dd6e8abc83.jpg',
    // Tamil Nadu iconic place (temple/heritage)
    'https://static.vecteezy.com/system/resources/previews/038/464/057/non_2x/ai-generated-a-tea-plantation-at-sunrise-with-neat-rows-of-tea-bushes-stretching-to-the-horizon-free-photo.jpeg',
    // Kerala iconic place (backwaters/landscape)
    'https://static.vecteezy.com/system/resources/previews/013/872/175/non_2x/tanjore-big-temple-or-brihadeshwara-temple-was-built-by-king-raja-raja-cholan-in-thanjavur-tamil-nadu-it-is-the-very-oldest-and-tallest-temple-in-india-this-temple-listed-in-unesco-s-heritage-site-free-photo.jpg',
    // Hotels (modern room)
    'https://i.pinimg.com/1200x/73/c2/af/73c2aff2b1cae0738f4411024a848069.jpg',
    // Food (Indian cuisine)
    'https://static.vecteezy.com/system/resources/previews/024/650/050/non_2x/gourmet-chicken-biryani-with-steamed-basmati-rice-generated-by-ai-free-photo.jpg',
    // Industry (factory/industrial landscape)
    'https://images.pexels.com/photos/459728/pexels-photo-459728.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    // Kerala food
    'https://img.freepik.com/free-photo/financial-charts-kpi-metrics-displays-office_482257-126638.jpg?semt=ais_hybrid&w=740&q=80',
    // Kerala companies (modern office)
    'https://cdn.pixabay.com/photo/2013/07/19/17/38/kerala-165347_1280.jpg',
    // Tamil Nadu place (temple)
    'https://plus.unsplash.com/premium_photo-1661878008007-7a13bf31c14b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170'
  ];

  function applyHeroImage(url) {
    if (!heroBgA || !heroBgB) return;
    const target = heroToggle ? heroBgA : heroBgB;
    const other = heroToggle ? heroBgB : heroBgA;
    target.style.backgroundImage = `url('${url}')`;
    target.classList.add('show');
    other.classList.remove('show');
    heroToggle = !heroToggle;
  }

  function restartHeroAuto() {
    if (heroTimer) clearInterval(heroTimer);
    if (heroImages.length > 1) {
      heroTimer = setInterval(() => { heroNextImage(); }, 5000);
    }
  }

  function startHeroSlideshow() {
    if (!heroBgA || !heroBgB || heroImages.length === 0) return;
    // Initial image and start autoplay
    applyHeroImage(heroImages[heroIndex % heroImages.length]);
    restartHeroAuto();
  }

  function heroNextImage() {
    heroIndex = (heroIndex + 1) % heroImages.length;
    applyHeroImage(heroImages[heroIndex]);
  }

  function heroPrevImage() {
    heroIndex = (heroIndex - 1 + heroImages.length) % heroImages.length;
    applyHeroImage(heroImages[heroIndex]);
  }

  function validateForm(data) {
    const required = ['name', 'location', 'date', 'phone1', 'email'];
    for (const key of required) {
      if (!data.get(key) || String(data.get(key)).trim() === '') {
        return { ok: false, msg: `Please provide ${key}.` };
      }
    }
    const email = String(data.get('email') || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, msg: 'Please enter a valid email.' };
    }
    const phone1 = String(data.get('phone1') || '');
    if (!/^[0-9\s+\-()]{7,}$/.test(phone1)) {
      return { ok: false, msg: 'Please enter a valid primary phone number.' };
    }
    const ans = String(data.get('captcha') || '').trim().toUpperCase();
    if (!ans || ans !== String(captchaAnswer).toUpperCase()) {
      return { ok: false, msg: 'Captcha is incorrect. Try again.' };
    }
    return { ok: true };
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (formNote) formNote.textContent = '';

    const data = new FormData(form);
    const res = validateForm(data);
    if (!res.ok) {
      if (formNote) {
        formNote.textContent = res.msg;
        formNote.style.color = '#b91c1c';
      }
      generateCaptcha();
      return;
    }

    try {
      const response = await fetch('https://formspree.io/f/xzzjogrb', {
        method: 'POST',
        body: data,
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        if (formNote) {
          formNote.textContent = 'Thank you! We will contact you shortly.';
          formNote.style.color = '#065f46';
        }
        form.reset();
        generateCaptcha();
      } else {
        let errorMsg = 'Something went wrong. Please try again later.';
        try {
          const result = await response.json();
          if (result && Array.isArray(result.errors) && result.errors.length) {
            errorMsg = result.errors.map(err => err.message).join(' ');
          }
        } catch {}
        if (formNote) {
          formNote.textContent = errorMsg;
          formNote.style.color = '#b91c1c';
        }
      }
    } catch (err) {
      if (formNote) {
        formNote.textContent = 'Network error. Please check your connection and try again.';
        formNote.style.color = '#b91c1c';
      }
    }
  }

  function openEnquire() {
    if (!enquireDialog || !enquireBackdrop) return;
    enquireBackdrop.hidden = false;
    enquireDialog.hidden = false;
    // Allow DOM to paint before adding class for transition
    requestAnimationFrame(() => {
      enquireBackdrop.classList.add('open');
      enquireDialog.classList.add('open');
    });
    // Focus first input for accessibility
    const first = enquireDialog.querySelector('input, select, textarea, button');
    if (first) first.focus();
    generateCaptcha();
  }

  function closeEnquire() {
    if (!enquireDialog || !enquireBackdrop) return;
    enquireBackdrop.classList.remove('open');
    enquireDialog.classList.remove('open');
    // After transition, hide elements from tree
    setTimeout(() => {
      enquireBackdrop.hidden = true;
      enquireDialog.hidden = true;
    }, 250);
  }

  function bind() {
    setYear();
    setActiveNav();
    generateCaptcha();

    if (dashboardToggle) {
      dashboardToggle.addEventListener('click', toggleDashboard);
      // Initialize off
      dashboardToggle.setAttribute('aria-pressed', 'false');
    }

    // Make Dashboard button turn white while pressing on all devices
    const dashBtn = document.querySelector('.btn-dashboard');
    if (dashBtn) {
      const pressOn = () => dashBtn.classList.add('pressed');
      const pressOff = () => dashBtn.classList.remove('pressed');
      dashBtn.addEventListener('pointerdown', pressOn);
      dashBtn.addEventListener('pointerup', pressOff);
      dashBtn.addEventListener('pointercancel', pressOff);
      dashBtn.addEventListener('pointerleave', pressOff);
      dashBtn.addEventListener('blur', pressOff);
      // Fallback for older touch events
      dashBtn.addEventListener('touchstart', pressOn, { passive: true });
      dashBtn.addEventListener('touchend', pressOff, { passive: true });
    }

    if (navPackage) {
      navPackage.addEventListener('click', () => {
        showRegionCards();
      });
    }

    regionCards.forEach(card => {
      card.addEventListener('click', () => onRegionCardClick(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onRegionCardClick(card);
        }
      });
    });

    if (form) {
      form.addEventListener('submit', handleFormSubmit);
    }

    if (openEnquireButtons.length) {
      openEnquireButtons.forEach((btn) => {
        btn.addEventListener('click', openEnquire);
      });
    }
    if (closeEnquireBtn) closeEnquireBtn.addEventListener('click', closeEnquire);
    if (enquireBackdrop) enquireBackdrop.addEventListener('click', closeEnquire);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && enquireDialog && !enquireDialog.hidden) {
        closeEnquire();
      }
    });

    // Start hero slideshow on home page with auto-play and manual controls
    startHeroSlideshow();

    // Manual controls via buttons (with autoplay)
    if (heroNext) heroNext.addEventListener('click', () => { heroNextImage(); });
    if (heroPrev) heroPrev.addEventListener('click', () => { heroPrevImage(); });
    if (heroBgA) heroBgA.replaceWith(heroBgA); // remove previous listeners if any
    if (heroBgB) heroBgB.replaceWith(heroBgB);
  }

  document.addEventListener('DOMContentLoaded', bind);
})();
