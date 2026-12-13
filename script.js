// =========================================================
// Kaknika Chea — Portfolio script (shared by every page)
// Each block checks that its elements exist, so it's safe
// to load on pages that don't use every feature.
// =========================================================

const html = document.documentElement;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Theme toggle (remembers your choice) =====
// The <head> of each page sets the starting theme before anything draws,
// so the page never flashes the wrong colours.
const themeToggle = document.getElementById('themeToggle');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode: fine */ }
  });
}

// ===== Nav: highlight the current page + mobile menu =====
const nav = document.getElementById('nav');
const navMenu = document.getElementById('navMenu');
const currentPage = location.pathname.split('/').pop() || 'index.html';

document.querySelectorAll('.nav__links a').forEach((link) => {
  if (link.getAttribute('href') === currentPage) link.setAttribute('aria-current', 'page');
});

if (nav && navMenu) {
  const setMenu = (open) => {
    nav.classList.toggle('nav--open', open);
    navMenu.setAttribute('aria-expanded', String(open));
    navMenu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  navMenu.addEventListener('click', () => setMenu(!nav.classList.contains('nav--open')));
  nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });
}

// ===== Cursor-reactive hero words =====
const heroWords = document.querySelectorAll('[data-word]');
const hasCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Each word gets a --glow value from 0 to 1 (how close the cursor is).
// It eases toward its target every frame, so it feels quick but smooth.
// What the glow looks like (colour, outline, soft halo) lives in styles.css
// under "Hero".
if (!prefersReducedMotion && heroWords.length && hasCursor) {
  const words = [...heroWords].map((el) => ({ el, current: 0, target: 0 }));
  const reach = 170;      // how far away (px) the cursor starts to affect a word
  const speed = 0.28;     // 0–1: higher = snappier
  let mouseX = -9999;
  let mouseY = -9999;
  let running = false;

  const measure = () => {
    words.forEach((w) => {
      const r = w.el.getBoundingClientRect();
      // distance to the word's box (not its centre), so long words light up evenly
      const dx = Math.max(r.left - mouseX, 0, mouseX - r.right);
      const dy = Math.max(r.top - mouseY, 0, mouseY - r.bottom);
      const p = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      w.target = p * p * (3 - 2 * p); // smoothstep: soft start, soft finish
    });
  };

  const frame = () => {
    measure();
    let moving = false;
    words.forEach((w) => {
      w.current += (w.target - w.current) * speed;
      if (Math.abs(w.target - w.current) < 0.002) w.current = w.target;
      else moving = true;
      w.el.style.setProperty('--glow', w.current.toFixed(3));
    });
    running = moving;
    if (moving) requestAnimationFrame(frame);
  };

  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  window.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; kick(); });
  document.addEventListener('mouseleave', () => { mouseX = mouseY = -9999; kick(); });
  window.addEventListener('scroll', kick, { passive: true });
}

// On phones and tablets (no cursor) the words take turns lighting up instead
if (!prefersReducedMotion && heroWords.length && !hasCursor) {
  let lit = 0;
  setTimeout(() => {
    setInterval(() => {
      heroWords.forEach((w, i) => w.classList.toggle('is-lit', i === lit));
      lit = (lit + 1) % heroWords.length;
    }, 1600);
  }, 900);
}

// ===== Count-up stats on scroll into view =====
const statNumbers = document.querySelectorAll('[data-count]');

const countUp = (el) => {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  if (prefersReducedMotion) { el.textContent = target + suffix; return; }
  const duration = 1200;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(step);
};

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      countUp(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

statNumbers.forEach((el) => statObserver.observe(el));

// ===== Scroll reveal: fade + slide in as things enter view =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

// .wipe = photos that wipe in, .sstep = project story parts (their big number fills in)
document.querySelectorAll('.reveal, .reveal-x, .wipe, .sstep').forEach((el) => revealObserver.observe(el));

// ===== Parallax: photos in project stories drift slightly as you scroll =====
const parallaxEls = [...document.querySelectorAll('.parallax')];

if (parallaxEls.length && !prefersReducedMotion) {
  const drift = 28; // px: how far the photo moves inside its frame
  let ticking = false;
  const move = () => {
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      // -1 when the frame enters at the bottom, +1 when it leaves at the top
      const t = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      el.style.setProperty('--py', (-t * drift).toFixed(1) + 'px');
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(move); ticking = true; }
  }, { passive: true });
  move();
}

// ===== Student Council timeline (Leadership page) =====
// Wide screens: the section pins in place and scrolling down moves the
// timeline sideways, one direction only, then lets go after "President".
// Phones / reduced motion: it stays a simple vertical list.
const timeline = document.querySelector('.tl');

if (timeline) {
  const track = timeline.querySelector('.tl__track');
  const stages = [...timeline.querySelectorAll('.tl__stage')];
  const wide = window.matchMedia('(min-width: 900px)');
  let pinned = false;

  const update = () => {
    if (!pinned) return;
    const rect = timeline.getBoundingClientRect();
    const scrollable = timeline.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    const distance = track.scrollWidth - window.innerWidth;
    track.style.transform = `translateX(${-progress * Math.max(0, distance)}px)`;
    timeline.style.setProperty('--progress', progress.toFixed(3));
    stages.forEach((stage, i) => {
      const threshold = stages.length > 1 ? (i / (stages.length - 1)) * 0.92 : 0;
      stage.classList.toggle('is-lit', progress >= threshold - 0.02);
    });
  };

  const setMode = () => {
    pinned = wide.matches && !prefersReducedMotion;
    timeline.classList.toggle('is-pinned', pinned);
    if (!pinned) {
      track.style.transform = '';
      stages.forEach((s) => { s.classList.add('reveal-x'); revealObserver.observe(s); });
    } else {
      stages.forEach((s) => s.classList.remove('reveal-x', 'is-visible'));
      update();
    }
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  wide.addEventListener('change', setMode);
  setMode();
}

// ===== Achievements filter =====
const filterBar = document.querySelector('.filters');

if (filterBar) {
  const chips = filterBar.querySelectorAll('.chip');
  const awards = document.querySelectorAll('.award');
  const countEl = document.getElementById('awardCount');

  const applyFilter = (filter) => {
    let shown = 0;
    awards.forEach((a) => {
      const match =
        filter === 'all' ||
        (filter === 'highlights' && a.hasAttribute('data-highlight')) ||
        a.dataset.cat === filter;
      a.hidden = !match;
      if (match) shown++;
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === filter)));
    if (countEl) countEl.textContent = `Showing ${shown} of ${awards.length}`;
  };

  chips.forEach((chip) => chip.addEventListener('click', () => applyFilter(chip.dataset.filter)));

  // achievements.html#athletics opens with that filter already on
  const fromHash = location.hash.replace('#', '');
  const valid = [...chips].some((c) => c.dataset.filter === fromHash);
  applyFilter(valid ? fromHash : 'highlights');
  if (valid) document.getElementById('awards')?.scrollIntoView();
}

// ===== Images: show a soft placeholder until a real photo is added =====
document.querySelectorAll('.media img, .hero__photo img').forEach((img) => {
  const markEmpty = () => {
    const box = img.parentElement;
    box.classList.add(box.classList.contains('hero__photo') ? 'hero__photo--empty' : 'media--empty');
    img.remove();
  };
  if (img.complete && img.naturalWidth === 0) markEmpty();
  else img.addEventListener('error', markEmpty);
});

// ===== Videos: placeholder if missing, play silently only while on screen =====
const videos = document.querySelectorAll('.media video');

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const v = entry.target;
    if (entry.isIntersecting) v.play().catch(() => {});
    else v.pause();
  });
}, { threshold: 0.35 });

videos.forEach((video) => {
  const markEmpty = () => {
    video.parentElement.classList.add('media--empty');
    videoObserver.unobserve(video);
    video.remove();
  };
  if (video.error) { markEmpty(); return; }
  video.addEventListener('error', markEmpty);

  if (prefersReducedMotion) {
    video.controls = true; // no autoplay: let people press play themselves
  } else {
    videoObserver.observe(video);
  }
});

// ===== Projects side nav =====
// Shows once the project list at the top has scrolled away, hides again
// after the last project, and highlights the one you're reading.
const pnav = document.getElementById('pnav');

if (pnav) {
  const index = document.querySelector('.pindex');
  const cases = [...document.querySelectorAll('.case')];
  const links = [...pnav.querySelectorAll('a')];

  // Show / hide with the flash animation (styles.css: "Projects page: side nav").
  // While it's leaving it gets .is-hiding for 0.6s, then disappears.
  let state = 'hidden';
  let hideTimer;

  const setVisible = (want) => {
    if (want && state !== 'shown') {
      clearTimeout(hideTimer);
      pnav.classList.remove('is-hiding');
      pnav.classList.add('is-shown');
      state = 'shown';
    } else if (!want && state === 'shown') {
      state = 'hiding';
      pnav.classList.add('is-hiding');
      hideTimer = setTimeout(() => {
        pnav.classList.remove('is-shown', 'is-hiding');
        state = 'hidden';
      }, prefersReducedMotion ? 0 : 600);
    }
  };

  const update = () => {
    const pastIndex = index.getBoundingClientRect().bottom < 0;
    const lastCase = cases[cases.length - 1].getBoundingClientRect();
    const beforeEnd = lastCase.bottom > window.innerHeight * 0.4;
    setVisible(pastIndex && beforeEnd);

    // the current project is the last one whose top has passed 40% of the screen
    let current = cases[0];
    cases.forEach((c) => { if (c.getBoundingClientRect().top < window.innerHeight * 0.4) current = c; });
    links.forEach((a) => {
      const on = a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// ===== Page transitions: quick fade when moving between pages =====
if (!prefersReducedMotion) {
  document.querySelectorAll('a[href$=".html"], a[href*=".html#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const url = new URL(link.href, location.href);
      const samePage = url.pathname === location.pathname;
      if (samePage || e.metaKey || e.ctrlKey || e.shiftKey || link.target === '_blank') return;
      e.preventDefault();
      document.body.classList.add('is-leaving');
      setTimeout(() => { location.href = link.href; }, 200);
    });
  });
  // coming back with the browser's Back button
  window.addEventListener('pageshow', () => document.body.classList.remove('is-leaving'));
}

// ===== A small hello for anyone who opens the developer tools =====
console.log(
  '%cHi, you found the console 👋%c\nI built this site by hand: HTML, CSS and plain JavaScript.\nIf you like poking around code, we should talk. (Kaknika)',
  'font: 700 16px sans-serif; color: #00E39A;',
  'font: 13px sans-serif;'
);
