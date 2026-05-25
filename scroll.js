/* =========================================================
   FRANKLIN EV — scroll engine & interactions
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

/* ---------------- Premium header state ---------------- */
const siteNav = document.querySelector('.nav');
function updateNavState() {
  siteNav?.classList.toggle('nav-scrolled', window.scrollY > 24);
}
updateNavState();
window.addEventListener('scroll', updateNavState, { passive: true });

/* ---------------- Lenis smooth scroll ---------------- */
const lenis = new Lenis({
  duration: 1.1,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------------- HERO intro + parallax ---------------- */
gsap.from('.hero .eyebrow', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2 });
gsap.from('.hero-title .line', {
  y: 80, opacity: 0, duration: 1.2, ease: 'power3.out',
  stagger: 0.12, delay: 0.4,
});
gsap.from('.hero-sub',            { y: 20, opacity: 0, duration: 1, ease: 'power3.out', delay: 1.1 });
gsap.from('.hero-cta-row',        { y: 20, opacity: 0, duration: 1, ease: 'power3.out', delay: 1.3 });
gsap.from('.trust-row',           { y: 20, opacity: 0, duration: 1, ease: 'power3.out', delay: 1.5 });
gsap.from('.scroll-cue-floating', { opacity: 0, duration: 1, delay: 1.8 });

gsap.to('.hero-img', {
  yPercent: 15,
  scale: 1.08,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
});

/* ---------------- HERO color variants ---------------- */
const swatches = document.querySelectorAll('.swatch');
const heroFallbacks = document.querySelectorAll('.hero-fallback');
swatches.forEach((sw) => {
  sw.addEventListener('click', () => {
    const v = sw.dataset.variant;
    swatches.forEach((s) => s.classList.toggle('active', s === sw));
    heroFallbacks.forEach((img) => img.classList.toggle('active', img.dataset.variant === v));
  });
});

/* ---------------- HERO video + callout orchestration ---------------- */
const heroVideo = document.getElementById('heroVideo');
const heroCallouts = document.querySelectorAll('#heroCallouts .hc');
let calloutsTriggered = false;

function triggerCallouts() {
  if (calloutsTriggered) return;
  calloutsTriggered = true;
  document.querySelector('.hero')?.classList.add('video-ended');
  heroCallouts.forEach((c, i) => {
    setTimeout(() => c.classList.add('visible'), 180 * i);
  });
}

// Activate default fallback (Power+) so something is visible behind/instead of video
document.querySelector('.hero-fallback[data-variant="power"]')?.classList.add('active');

// Callouts come in AFTER the fallback arrival animation finishes (~4s)
// If the real Flow video is present and plays through, we trigger on its `ended` event instead.
const FALLBACK_CALLOUT_DELAY = 4000;

const heroSection = document.querySelector('.hero');

if (heroVideo) {
  // When real video starts playing — kill the placeholder sweep/glow & freeze fallback anim
  heroVideo.addEventListener('playing', () => {
    heroSection?.classList.add('video-active');
  }, { once: true });

  // When video actually ends — trigger reveal (title shrink happens inside triggerCallouts)
  heroVideo.addEventListener('ended', triggerCallouts);

  // Fires when video has no playable source (file missing) — show fallback with CSS animations
  heroVideo.addEventListener('error', () => {
    heroVideo.classList.add('hidden');
    setTimeout(triggerCallouts, FALLBACK_CALLOUT_DELAY);
  });

  // Safety: if video source is missing and error doesn't fire quickly, fall back
  setTimeout(() => {
    if (heroVideo.readyState === 0 || heroVideo.networkState === 3) {
      heroVideo.classList.add('hidden');
      triggerCallouts();
    }
  }, FALLBACK_CALLOUT_DELAY);

  // Hard ceiling — even if video stalls or loops, reveal callouts after 12s
  setTimeout(triggerCallouts, 12000);

  // Restart the hero intro whenever the user scrolls back to the hero section
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top 80%',
    onEnterBack: () => {
      // Reset callout state so the whole intro can replay
      calloutsTriggered = false;
      heroSection?.classList.remove('video-ended');
      heroCallouts.forEach((c) => c.classList.remove('visible'));
      // Rewind and play
      try { heroVideo.currentTime = 0; } catch {}
      const p = heroVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    },
  });
} else {
  setTimeout(triggerCallouts, FALLBACK_CALLOUT_DELAY);
}

/* ---------------- MOTOR video (scroll-scrub on desktop, autoplay on mobile) ---------------- */
const motorVideo = document.getElementById('motor-video');
const motorBar = document.getElementById('motor-bar');
const callouts = document.querySelectorAll('.callout');
const motorSection = document.querySelector('.motor-section');
const isMobileMotor = window.matchMedia('(max-width: 899px)').matches;

if (motorVideo) motorVideo.pause();

if (isMobileMotor) {
  // Mobile: play the video through once when entering view, show all callouts together
  motorSection?.classList.add('motor-mobile');
  ScrollTrigger.create({
    trigger: '.motor-section',
    start: 'top 70%',
    once: true,
    onEnter: () => {
      if (motorVideo) {
        const p = motorVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      callouts.forEach((c, i) => setTimeout(() => c.classList.add('visible'), 600 + i * 400));
      if (motorBar) {
        motorBar.style.transition = 'width 4s ease-out';
        motorBar.style.width = '100%';
      }
    },
  });
} else {
  // Desktop: smooth scroll-scrub via rAF easing
  let targetTime = 0;
  let rafId = null;
  const tickMotor = () => {
    if (!motorVideo || !isFinite(motorVideo.duration)) { rafId = null; return; }
    const cur = motorVideo.currentTime;
    const delta = targetTime - cur;
    if (Math.abs(delta) < 0.01) { rafId = null; return; }
    motorVideo.currentTime = cur + delta * 0.25;
    rafId = requestAnimationFrame(tickMotor);
  };

  if (motorVideo && motorVideo.readyState < 1) {
    motorVideo.addEventListener('loadedmetadata', () => ScrollTrigger.refresh(), { once: true });
  }

  ScrollTrigger.create({
    trigger: '.motor-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    onUpdate: (self) => {
      const p = self.progress;
      if (motorBar) motorBar.style.width = (p * 100) + '%';
      callouts.forEach((c) => {
        const threshold = parseFloat(c.dataset.show);
        c.classList.toggle('visible', p >= threshold);
      });
      if (motorVideo && isFinite(motorVideo.duration)) {
        targetTime = p * motorVideo.duration;
        if (rafId == null) rafId = requestAnimationFrame(tickMotor);
      }
    },
  });
}

gsap.from('.motor-context', {
  y: 60, opacity: 0, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.motor-section', start: 'top 70%' },
});

/* ---------------- FEATURES reveal ---------------- */
gsap.from('.feature-card', {
  y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
  scrollTrigger: { trigger: '.features-grid', start: 'top 75%' },
});

/* ---------------- GALLERY reveal ---------------- */
gsap.from('.gallery-item', {
  y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
  scrollTrigger: { trigger: '.gallery-grid', start: 'top 80%' },
});

/* ---------------- MODELS switcher ---------------- */
const MODELS = ['power', 'rose', 'koro'];
const modelEls = document.querySelectorAll('.model');
const nameEls = document.querySelectorAll('.model-name');
const dotEls = document.querySelectorAll('.model-dot');
const isMobileModels = window.matchMedia('(max-width: 700px)').matches;

function setModel(key) {
  modelEls.forEach((el) => el.classList.toggle('active', el.dataset.model === key));
  nameEls.forEach((el) => el.classList.toggle('active', el.dataset.model === key));
  dotEls.forEach((el) => el.classList.toggle('active', el.dataset.model === key));
}

// On mobile the section is natural-height — skip scroll-driven switching, dots/auto handle it
if (isMobileModels) {
  // Auto-advance every 4s so all models get shown without user effort
  let modelIdx = 0;
  setInterval(() => {
    modelIdx = (modelIdx + 1) % MODELS.length;
    setModel(MODELS[modelIdx]);
  }, 4000);
}

if (!isMobileModels) ScrollTrigger.create({
  trigger: '.models-section',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    const idx = Math.min(MODELS.length - 1, Math.floor(self.progress * MODELS.length));
    setModel(MODELS[idx]);
  },
});

dotEls.forEach((dot, i) => {
  dot.addEventListener('click', () => {
    if (isMobileModels) {
      setModel(MODELS[i]);
      return;
    }
    const section = document.querySelector('.models-section');
    const scrollable = section.offsetHeight - window.innerHeight;
    const target = section.offsetTop + (scrollable * (i / MODELS.length)) + 1;
    lenis.scrollTo(target, { duration: 1.2 });
  });
});

/* ---------------- SOCIAL PROOF section ---------------- */
document.querySelectorAll('.pmetric-num').forEach((el) => {
  const target = parseFloat(el.dataset.target);
  const decimals = parseInt(el.dataset.decimals || 0, 10);
  const suffix = el.dataset.suffix || '';
  const obj = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(obj, {
        val: target, duration: 2, ease: 'power2.out',
        onUpdate: () => {
          const n = decimals === 0
            ? Math.round(obj.val).toLocaleString('en-IN')
            : obj.val.toFixed(decimals);
          el.textContent = n + suffix;
        },
      });
    },
  });
});
gsap.from('.testimonial', {
  y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12,
  scrollTrigger: { trigger: '.proof-testimonials', start: 'top 80%' },
});
gsap.from('.pbadge', {
  y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08,
  scrollTrigger: { trigger: '.proof-badges', start: 'top 85%' },
});

/* ---------------- BATTERY section ---------------- */
(() => {
  const stage = document.querySelector('.battery-stage');
  const video = document.getElementById('batteryVideo');
  if (!stage) return;

  // Only fall back to the static image if the video source itself fails to load
  if (video) {
    const useFallback = () => stage.classList.add('no-video');
    video.addEventListener('error', useFallback);
    // Also guard against a totally missing source
    video.addEventListener('loadeddata', () => {
      if (!video.videoWidth) useFallback();
    });

    const tryPlay = () => {
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          // Autoplay may be blocked — keep the video visible (first frame) and retry on next interaction
          console.warn('[battery video] play() rejected:', err?.name || err);
          const retry = () => { video.play().catch(() => {}); window.removeEventListener('click', retry); window.removeEventListener('touchstart', retry); };
          window.addEventListener('click', retry, { once: true });
          window.addEventListener('touchstart', retry, { once: true });
        });
      }
    };

    ScrollTrigger.create({
      trigger: '.battery-section',
      start: 'top 85%',
      end: 'bottom 15%',
      onEnter: tryPlay,
      onEnterBack: tryPlay,
      onLeave: () => video.pause(),
      onLeaveBack: () => video.pause(),
    });

    // Try once on load in case section is already in view
    if (video.readyState >= 2) tryPlay();
    else video.addEventListener('canplay', tryPlay, { once: true });
  } else {
    stage.classList.add('no-video');
  }

  // Animate stat counters on enter
  document.querySelectorAll('.battery-stats .bstat-num').forEach((el) => {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || 0, 10);
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target, duration: 1.8, ease: 'power2.out',
          onUpdate: () => { el.textContent = obj.val.toFixed(decimals) + suffix; },
        });
      },
    });
  });

  // Content reveal
  gsap.from('.battery-content > *', {
    y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: '.battery-section', start: 'top 70%' },
  });
  gsap.from('.battery-stage', {
    x: 40, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.battery-section', start: 'top 70%' },
  });
})();

/* ---------------- SPEC counters + sheet reveal ---------------- */
document.querySelectorAll('.spec-num').forEach((el) => {
  const target = parseFloat(el.dataset.target);
  const decimals = parseInt(el.dataset.decimals || 0, 10);
  const obj = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(obj, {
        val: target, duration: 2, ease: 'power2.out',
        onUpdate: () => { el.firstChild.nodeValue = obj.val.toFixed(decimals); },
      });
    },
  });
});
gsap.from('.spec', {
  y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
  scrollTrigger: { trigger: '.specs-grid', start: 'top 80%' },
});
gsap.from('.spec-group', {
  y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
  scrollTrigger: { trigger: '.spec-sheet', start: 'top 80%' },
});

/* ---------------- ABOUT reveal ---------------- */
gsap.from('.about-content > *', {
  y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12,
  scrollTrigger: { trigger: '.about-section', start: 'top 70%' },
});
gsap.from('.about-image', {
  x: 60, opacity: 0, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.about-section', start: 'top 70%' },
});

/* ---------------- CTA + DEALER PINS ---------------- */
gsap.from('.phone-back', {
  y: 60, opacity: 0, rotate: -12, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.cta-app', start: 'top 70%' },
});
gsap.from('.phone-front', {
  y: 80, opacity: 0, rotate: 12, duration: 1.2, delay: 0.15, ease: 'power3.out',
  scrollTrigger: { trigger: '.cta-app', start: 'top 70%' },
});
ScrollTrigger.create({
  trigger: '.cta-dealer', start: 'top 70%', once: true,
  onEnter: () => {
    document.querySelectorAll('.pin').forEach((pin, i) => {
      setTimeout(() => pin.classList.add('visible'), 150 * i);
    });
  },
});

/* ---------------- TEST RIDE FORM ---------------- */
const form = document.getElementById('testRideForm');
const formStatus = document.getElementById('formStatus');
const leadPhone = '918001234567';
const leadEmail = 'sales@franklinev.example';

function saveLeadBackup(lead) {
  try {
    const leads = JSON.parse(localStorage.getItem('franklinEVLeads') || '[]');
    leads.push(lead);
    localStorage.setItem('franklinEVLeads', JSON.stringify(leads.slice(-50)));
  } catch (error) {
    console.warn('Could not save lead backup:', error);
  }
}

function buildLeadMessage(lead) {
  return [
    'New Franklin EV test ride request',
    `Lead ID: ${lead.id}`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `City: ${lead.city}`,
    `Model: ${lead.model}`,
    `Preferred date: ${lead.date}`,
    `Submitted: ${lead.submittedAt}`,
  ].join('\n');
}

if (form) {
  // Set date input min to today
  const dateInput = document.getElementById('tr-date');
  const today = new Date().toISOString().split('T')[0];
  if (dateInput) dateInput.min = today;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const data = {
      id: `FEV-${Date.now().toString(36).toUpperCase()}`,
      name: document.getElementById('tr-name').value.trim(),
      phone: document.getElementById('tr-phone').value.trim(),
      city: document.getElementById('tr-city').value,
      model: document.getElementById('tr-model').value,
      date: document.getElementById('tr-date').value,
      submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    };

    saveLeadBackup(data);
    const message = buildLeadMessage(data);
    const whatsappUrl = `https://wa.me/${leadPhone}?text=${encodeURIComponent(message)}`;
    const mailtoUrl = `mailto:${leadEmail}?subject=${encodeURIComponent(`Franklin EV test ride ${data.id}`)}&body=${encodeURIComponent(message)}`;

    console.log('Test ride booking:', data);
    window.open(whatsappUrl, '_blank', 'noopener');
    window.location.href = mailtoUrl;

    const firstName = data.name.split(' ')[0] || 'there';
    formStatus.textContent = `Thanks ${firstName}. Your lead ID is ${data.id}. WhatsApp and email are ready with your test ride details, and we will call ${data.phone} to confirm.`;
    formStatus.classList.add('success');
    if (submitButton) {
      submitButton.textContent = 'Lead Sent';
      setTimeout(() => { submitButton.innerHTML = 'Book Test Ride <span>→</span>'; }, 3000);
    }
    form.reset();
    if (dateInput) dateInput.min = today;
  });
}

gsap.from('.testride-form', {
  y: 40, opacity: 0, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.testride-section', start: 'top 70%' },
});

/* ---------------- FAQ — single-open accordion ---------------- */
document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      document.querySelectorAll('.faq-item').forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});
gsap.from('.faq-item', {
  y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06,
  scrollTrigger: { trigger: '.faq-list', start: 'top 80%' },
});

/* ---------------- RIDE INTELLIGENCE ---------------- */
const dailyKm = document.getElementById('dailyKm');
const petrolPrice = document.getElementById('petrolPrice');
const dailyKmOut = document.getElementById('dailyKmOut');
const petrolOut = document.getElementById('petrolOut');
const rangeScore = document.getElementById('rangeScore');
const chargeDays = document.getElementById('chargeDays');
const evCost = document.getElementById('evCost');
const savings = document.getElementById('savings');
const rideModes = document.querySelectorAll('.ride-mode');
const rideLab = document.querySelector('.ride-lab');
let activeRideRange = 110;

function updateRideLab() {
  if (!dailyKm || !petrolPrice || !rideLab) return;
  const km = Number(dailyKm.value);
  const petrol = Number(petrolPrice.value);
  const monthlyKm = km * 30;
  const petrolMileage = 42;
  const evRatePerKm = 0.22;
  const petrolCost = (monthlyKm / petrolMileage) * petrol;
  const monthlyEvCost = monthlyKm * evRatePerKm;
  const chargeGap = activeRideRange / km;

  dailyKmOut.textContent = km;
  petrolOut.textContent = petrol;
  rangeScore.textContent = activeRideRange;
  chargeDays.textContent = Math.max(0.8, chargeGap).toFixed(1);
  evCost.textContent = Math.round(monthlyEvCost).toLocaleString('en-IN');
  savings.textContent = Math.max(0, Math.round(petrolCost - monthlyEvCost)).toLocaleString('en-IN');
  rideLab.style.setProperty('--range-fill', `${Math.min(100, (activeRideRange / 120) * 100)}%`);
}

dailyKm?.addEventListener('input', updateRideLab);
petrolPrice?.addEventListener('input', updateRideLab);
rideModes.forEach((mode) => {
  mode.addEventListener('click', () => {
    rideModes.forEach((m) => m.classList.toggle('active', m === mode));
    activeRideRange = Number(mode.dataset.range);
    updateRideLab();
  });
});
updateRideLab();

gsap.from('.ride-lab', {
  y: 50, opacity: 0, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.intelligence-section', start: 'top 72%' },
});

/* ---------------- NAV dots — active section ---------------- */
const navDots = document.querySelectorAll('.nav-dots li');
const navSections = Array.from(document.querySelectorAll('[data-section]'));

navSections.forEach((section) => {
  ScrollTrigger.create({
    trigger: section,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: (self) => {
      if (self.isActive) {
        navDots.forEach((d) => d.classList.toggle('active', d.dataset.section === section.dataset.section));
      }
    },
  });
});
navDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const target = document.getElementById(dot.dataset.section);
    if (target) lenis.scrollTo(target, { duration: 1.4 });
  });
});

/* ---------------- NAV menu links — smooth scroll via Lenis ---------------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.4, offset: -40 });
      document.querySelector('.drawer')?.classList.remove('open');
      document.querySelector('.nav-burger')?.classList.remove('open');
    }
  });
});

/* ---------------- MOBILE drawer ---------------- */
const burger = document.querySelector('.nav-burger');
const drawer = document.querySelector('.drawer');
if (burger && drawer) {
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    drawer.classList.toggle('open');
    drawer.setAttribute('aria-hidden', !drawer.classList.contains('open'));
  });
}

/* ---------------- NEWSLETTER ---------------- */
document.querySelector('.newsletter')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input');
  const btn = e.target.querySelector('button');
  const email = input.value.trim();
  if (email) {
    window.location.href = `mailto:${leadEmail}?subject=${encodeURIComponent('Franklin EV newsletter signup')}&body=${encodeURIComponent(`Please add ${email} to the Franklin EV newsletter.`)}`;
  }
  btn.textContent = '✓';
  input.value = '';
  input.placeholder = 'Subscribed!';
  setTimeout(() => { btn.textContent = '→'; input.placeholder = 'you@email.com'; }, 3000);
});

document.querySelectorAll('.lead-bar-link, .btn-primary, .nav-cta').forEach((cta) => {
  cta.addEventListener('click', () => {
    console.log('Franklin EV CTA:', cta.textContent.trim(), cta.getAttribute('href') || 'button');
  });
});

/* ---------------- Preload key frames to avoid hitches ---------------- */
if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => {
    [10, 20, 30, 39].forEach((i) => {
      const img = new Image();
      img.src = `frames/explode_${String(i + 1).padStart(3, '0')}.jpg`;
    });
  });
}
