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

// On computers the glow is a soft green spotlight that follows the cursor
// *inside the letters*: the script eases a point toward the cursor and
// tells every letter where that point is (--mx / --my) and how close it is
// (--a, 0–1). What it looks like lives in styles.css under "Hero spotlight".
// (The letters are split into <span class="hero__char"> further down.)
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
  const prefix = el.dataset.prefix || '';
  if (prefersReducedMotion) { el.textContent = prefix + target + suffix; return; }
  const duration = 1200;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = prefix + Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = prefix + target + suffix;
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

// ===== Round 6 =====

// Hero: split each word into letters, then flip one word at a time
document.querySelectorAll('.hero__word').forEach((word) => {
  const text = word.textContent.trim();
  word.innerHTML = [...text].map((ch, i) => `<span class="hero__char" style="--c:${i}">${ch}</span>`).join('');
});

const heroTitle = document.querySelector('.hero__words');
if (heroTitle && hasCursor && !prefersReducedMotion) {
  heroTitle.classList.add('has-spot');
  const chars = [...heroTitle.querySelectorAll('.hero__char')];
  const REACH = 160;   // px: how close the cursor must be to the title to switch it on
  const GLOW = 120;    // px: how far the halo reaches around the cursor
  const EASE = 0.18;   // 0–1: lower = the light glides more slowly behind the cursor
  const spot = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0, target: 0 };
  let running = false;

  const frame = () => {
    if (spot.x < -9000) { spot.x = spot.tx; spot.y = spot.ty; }
    spot.x += (spot.tx - spot.x) * EASE;
    spot.y += (spot.ty - spot.y) * EASE;
    spot.on += (spot.target - spot.on) * 0.12;
    chars.forEach((c) => {
      const r = c.getBoundingClientRect();
      const mx = spot.x - r.left;
      const my = spot.y - r.top;
      // distance to the letter's centre, so only letters right by the cursor glow
      const d = Math.hypot(spot.x - (r.left + r.width / 2), spot.y - (r.top + r.height / 2));
      const p = Math.max(0, 1 - d / GLOW);
      c.style.setProperty('--mx', mx.toFixed(1) + 'px');
      c.style.setProperty('--my', my.toFixed(1) + 'px');
      c.style.setProperty('--a', (p * p * (3 - 2 * p) * spot.on).toFixed(3));
    });
    const settled = Math.abs(spot.tx - spot.x) < 0.3 && Math.abs(spot.ty - spot.y) < 0.3 && Math.abs(spot.target - spot.on) < 0.005;
    if (settled) running = false;
    else requestAnimationFrame(frame);
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  window.addEventListener('mousemove', (e) => {
    spot.tx = e.clientX; spot.ty = e.clientY;
    const r = heroTitle.getBoundingClientRect();
    const near = e.clientX > r.left - REACH && e.clientX < r.right + REACH && e.clientY > r.top - REACH && e.clientY < r.bottom + REACH;
    spot.target = near ? 1 : 0;
    kick();
  });
  document.addEventListener('mouseleave', () => { spot.target = 0; kick(); });
  window.addEventListener('scroll', kick, { passive: true });
}

if (!prefersReducedMotion) {
  const flipWords = [...document.querySelectorAll('.hero__word')];
  let flipIndex = 0;
  const flipNext = () => {
    const word = flipWords[flipIndex];
    word.classList.remove('is-flipping');
    void word.offsetWidth; // restart the animation
    word.classList.add('is-flipping');
    flipIndex = (flipIndex + 1) % flipWords.length;
  };
  if (flipWords.length) {
    setTimeout(() => { flipNext(); setInterval(flipNext, 2600); }, 1400);
  }
}

// Photos that are only decoration (wheel cards, project cards, strips):
// if the file isn't there yet, just drop the <img> so the gradient shows.
document.querySelectorAll('.wcard img, .pcard__img img, .strip img, .drift img, .phone__poster').forEach((img) => {
  const drop = () => img.remove();
  if (img.complete && img.naturalWidth === 0) drop();
  else img.addEventListener('error', drop);
});

// ===== Homepage wheel: drawing trail + hold on card hover =====
const wheel = document.querySelector('.wheel');

if (wheel) {
  // Only stop turning while you're on an actual card, and for a moment after.
  let holdTimer;
  wheel.querySelectorAll('.wcard').forEach((card) => {
    card.addEventListener('mouseenter', () => { clearTimeout(holdTimer); wheel.classList.add('is-held'); });
    card.addEventListener('mouseleave', () => {
      holdTimer = setTimeout(() => wheel.classList.remove('is-held'), 700);
    });
  });

  // Cards lean toward the cursor in 3D, with a light sheen where it points
  if (hasCursor && !prefersReducedMotion) {
    const TILT = 14; // max degrees
    wheel.querySelectorAll('.wcard').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;   // 0 → 1 across
        const py = (e.clientY - r.top) / r.height;   // 0 → 1 down
        card.style.setProperty('--ry', ((px - 0.5) * 2 * TILT).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 2 * TILT).toFixed(2) + 'deg');
        card.style.setProperty('--sx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--sy', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

}

// ===== Carousels =====
// Any element with data-carousel slides sideways. On a computer the cursor
// steers it (move left/right across it); on phones you swipe. When nobody
// is steering, it moves on by itself every few seconds.
// Achievements: build the highlight cards from the awards list first.
document.querySelectorAll('[data-from-awards] .carousel__track').forEach((track) => {
  document.querySelectorAll('.award[data-feature]').forEach((award) => {
    const li = document.createElement('li');
    li.className = 'hl-card';
    const year = award.querySelector('.award__year')?.innerHTML || '';
    const title = award.querySelector('.award__title');
    const small = title?.querySelector('small')?.innerHTML || '';
    const name = title ? [...title.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() : '';
    const cat = award.querySelector('.award__cat')?.innerHTML || '';
    li.innerHTML = `<span class="hl-card__top"><span class="hl-card__year">${year}</span><span class="hl-card__cat">${cat}</span></span><span class="hl-card__title">${name}</span>${small ? `<span class="hl-card__note">${small}</span>` : ''}`;
    track.appendChild(li);
  });
});

// Two looks, set with data-carousel="...":
//   coverflow – big card in the middle, the others turned away in 3D (Achievements)
//   linear    – cards in a straight row, the middle one larger and glowing (Home)
document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const mode = carousel.dataset.carousel || 'linear';
  carousel.classList.add(`carousel--${mode}`);
  const track = carousel.querySelector('.carousel__track');
  const slides = [...track.children];
  const n = slides.length;
  let pos = 0;            // which slide is in the middle (can be in-between while following the cursor)
  let following = false; // true while the cursor is steering it
  let locked = false;    // true after a card is clicked: it stays put until the cursor leaves

  slides.forEach((s) => s.classList.remove('reveal'));

  const size = () => {
    const h = Math.max(...slides.map((s) => s.offsetHeight));
    track.style.height = `${h + (mode === 'linear' ? 70 : 40)}px`;
  };

  const layout = () => {
    const w = slides[0].offsetWidth;
    const nearest = ((Math.round(pos) % n) + n) % n;
    slides.forEach((s, i) => {
      let d = i - pos;
      if (!following) {           // auto mode loops round
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }
      const a = Math.abs(d);
      let t, o;
      if (mode === 'coverflow') {
        const side = Math.min(a, 1);
        const x = Math.sign(d) * (side * w * 0.78 + Math.max(0, a - 1) * w * 0.3);
        const rot = -Math.sign(d) * side * 50;
        t = `translateX(${x}px) translateZ(${-a * 160}px) rotateY(${rot}deg)`;
        o = a <= 3 ? 1 - a * 0.18 : Math.max(0, 0.46 - (a - 3) * 0.92);
      } else {
        const x = d * (w * 1.06);
        const sc = 1.08 - Math.min(a, 1) * 0.24;
        t = `translateX(${x}px) scale(${sc})`;
        o = a <= 1 ? 1 - a * 0.5 : Math.max(0, 0.5 * (2 - a));
      }
      s.style.transform = `${t} rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))`;
      s.style.opacity = o.toFixed(3);
      s.style.zIndex = String(100 - Math.round(a * 10));
      s.style.pointerEvents = o < 0.05 ? 'none' : '';
      s.classList.toggle('is-current', i === nearest);
      s.setAttribute('aria-hidden', i === nearest ? 'false' : 'true');
    });
  };

  const go = (i) => { following = false; pos = ((i % n) + n) % n; layout(); };

  // Cursor steering: where the cursor is across the carousel picks the slide.
  // Far left = first card, far right = last card, and everything glides in between.
  if (hasCursor && !prefersReducedMotion) {
    let target = 0, raf = 0;
    const glide = () => {
      if (locked) { raf = 0; return; }        // a click stopped it
      pos += (target - pos) * 0.12;
      layout();
      raf = Math.abs(target - pos) > 0.002 ? requestAnimationFrame(glide) : 0;
    };
    carousel.addEventListener('mousemove', (e) => {
      if (locked) return;
      const r = carousel.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (e.clientX - r.left - r.width * 0.1) / (r.width * 0.8)));
      if (!following) { following = true; pos = ((pos % n) + n) % n; }
      target = f * (n - 1);
      carousel.classList.add('is-following');
      if (!raf) raf = requestAnimationFrame(glide);
    });
    carousel.addEventListener('mouseleave', () => {
      locked = false;
      carousel.classList.remove('is-following', 'is-locked');
      cancelAnimationFrame(raf); raf = 0;
      go(Math.round(pos));
      restart();
    });
  }

  // Clicking a card stops the carousel on it (it stays there until the
  // cursor leaves). Clicking that same card again follows its link.
  slides.forEach((s) => s.addEventListener('click', (e) => {
    const isCurrent = s.classList.contains('is-current');
    if (locked && isCurrent) return;            // second click: open it
    e.preventDefault();
    go(slides.indexOf(s));
    locked = true;
    carousel.classList.add('is-locked');
    carousel.classList.remove('is-following');
  }, true));

  // swipe on phones
  let startX = null, swiped = false;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { startX = e.clientX; swiped = false; } });
  window.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { swiped = true; locked = false; carousel.classList.remove('is-locked'); go(Math.round(pos) + (dx < 0 ? 1 : -1)); restart(); }
  });
  track.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);

  // keyboard
  carousel.tabIndex = 0;
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { go(Math.round(pos) + 1); restart(); }
    if (e.key === 'ArrowLeft') { go(Math.round(pos) - 1); restart(); }
  });

  // moves on by itself when nobody is steering it
  let timer;
  const restart = () => {
    clearInterval(timer);
    if (prefersReducedMotion) return;
    timer = setInterval(() => {
      if (!locked && !carousel.matches(':hover') && !carousel.matches(':focus-within')) go(Math.round(pos) + 1);
    }, 3800);
  };

  size();
  layout();
  restart();
  window.addEventListener('resize', () => { size(); layout(); });
  window.addEventListener('load', () => { size(); layout(); });
});

// ===== Beyond gallery: the photo touching the cursor pops up =====
// The rows keep drifting, so each frame we check which photo is under
// the cursor now; it rises, and drops again once it slides away.
document.querySelectorAll('.drift').forEach((drift) => {
  if (!hasCursor) return;
  const items = [...drift.querySelectorAll('.drift__item')];
  let x = 0, y = 0, inside = false, running = false;
  const frame = () => {
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      const hit = inside && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      item.classList.toggle('is-up', hit);
    });
    if (inside) requestAnimationFrame(frame);
    else running = false;
  };
  drift.addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY; inside = true;
    if (!running) { running = true; requestAnimationFrame(frame); }
  });
  drift.addEventListener('mouseleave', () => {
    inside = false;
    items.forEach((item) => item.classList.remove('is-up'));
  });
});

// ===== Tilt: every card and picture leans toward the cursor =====
// Uses the `rotate` property (separate from `transform`), so it adds to
// whatever else a card is already doing (hover lift, reveal, etc.).
// Carousel slides get --rx / --ry instead, which the carousel folds in.
if (hasCursor && !prefersReducedMotion) {
  const TILT_MAX = 9; // degrees
  const selector = [
    '.project-card', '.mcard', '.pcard', '.hl-card', '.strip', '.spotlight',
    '.playlist__cover', '.hero__photo', '.tl__photo', '.media', '.feature .media', '.phone', '.pgallery__item', '.fx',
  ].join(',');

  document.querySelectorAll(selector).forEach((el) => {
    // skip pictures that sit inside a card that already tilts
    if (el.matches('.media') && el.parentElement.closest('.project-card, .mcard, .pcard, .hl-card')) return;
    if (el.matches('.site-preview')) return; // a live website: keep it still so it's easy to use
    const inCarousel = el.parentElement.classList.contains('carousel__track');
    el.classList.add('tilt');

    el.addEventListener('mouseenter', () => {
      if (inCarousel) return;
      // look at it from its own centre, so it doesn't skew
      const parent = el.parentElement;
      const pr = parent.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      parent.style.perspective = '1000px';
      parent.style.perspectiveOrigin = `${r.left - pr.left + r.width / 2}px ${r.top - pr.top + r.height / 2}px`;
    });

    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 → 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      const rx = -py * 2 * TILT_MAX;
      const ry = px * 2 * TILT_MAX;
      el.style.setProperty('--sx', `${(px + 0.5) * 100}%`);
      el.style.setProperty('--sy', `${(py + 0.5) * 100}%`);
      if (inCarousel) {
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      } else {
        const angle = Math.hypot(rx, ry);
        el.style.rotate = angle < 0.01 ? '' : `${rx.toFixed(3)} ${ry.toFixed(3)} 0 ${angle.toFixed(2)}deg`;
      }
      el.classList.add('is-tilting');
    });

    el.addEventListener('mouseleave', () => {
      el.classList.remove('is-tilting');
      el.style.rotate = '';
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

// ===== Race Day playlist + music player: see music.js =====

// ===== Drawing trail =====
// A glowing line follows the cursor and fades behind it, inside one area
// of the page. getZone() returns that area's top and bottom (page px).
// White on dark mode, deep green on light mode.
function makeTrail(getZone) {
  if (!hasCursor || prefersReducedMotion) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const LIFE = 650; // ms each bit of the line stays visible
  let points = [];
  let running = false;
  let zone = { top: 0, bottom: 0 };

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    zone = getZone();
    const w = document.documentElement.clientWidth;
    const h = Math.max(1, zone.bottom - zone.top);
    canvas.style.top = zone.top + 'px';
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);

  // The raw mouse path gets its corners cut off a few times over
  // (Chaikin smoothing) before it's drawn, so even quick zig-zags
  // come out as soft, rounded curves.
  const GAP = 120;     // ms without movement before a new stroke starts
  const ROUNDS = 4;    // more = rounder (3–5 is a good range)
  let stroke = 0;
  let lastMove = 0;

  const smooth = (pts) => {
    let out = pts;
    for (let n = 0; n < ROUNDS; n++) {
      if (out.length < 3) break;
      const next = [out[0]];
      for (let i = 0; i < out.length - 1; i++) {
        const a = out[i], b = out[i + 1];
        next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, t: a.t * 0.75 + b.t * 0.25 });
        next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, t: a.t * 0.25 + b.t * 0.75 });
      }
      next.push(out[out.length - 1]);
      out = next;
    }
    return out;
  };

  const draw = () => {
    const now = performance.now();
    points = points.filter((p) => now - p.t < LIFE);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 12;

    // white on dark mode, a deeper version of the green accent on light mode
    const light = document.documentElement.dataset.theme === 'light';
    const ink = light ? '8, 128, 86' : '255, 255, 255';

    // split into strokes, smooth each one, then draw it fading at the tail
    const strokes = new Map();
    points.forEach((p) => {
      if (!strokes.has(p.s)) strokes.set(p.s, []);
      strokes.get(p.s).push(p);
    });
    strokes.forEach((raw) => {
      const pts = smooth(raw);
      for (let i = 1; i < pts.length; i++) {
        const life = Math.max(0, 1 - (now - pts[i].t) / LIFE);
        const fade = life * life * (3 - 2 * life); // soft fade
        if (fade <= 0.01) continue;
        ctx.strokeStyle = `rgba(${ink}, ${fade * 0.85})`;
        ctx.shadowColor = `rgba(${ink}, ${fade * (light ? 0.5 : 0.9)})`;
        ctx.lineWidth = 0.8 + fade * 2.4;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    });

    if (points.length) requestAnimationFrame(draw);
    else running = false;
  };

  window.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY + window.scrollY - zone.top;   // inside the zone, scrolls with the page
    const now = performance.now();
    if (y < 0 || y > zone.bottom - zone.top) { lastMove = 0; return; } // outside: stop drawing
    if (now - lastMove > GAP) stroke++;
    lastMove = now;
    points.push({ x, y, t: now, s: stroke });
    if (!running) { running = true; requestAnimationFrame(draw); }
  });
}

// Home: from the top of the page down to the "Build · Lead · Learn · Create" strip
const trailStop = document.querySelector('.marquee');
if (document.querySelector('.wheel') && trailStop) {
  makeTrail(() => ({ top: 0, bottom: trailStop.getBoundingClientRect().top + window.scrollY }));
}

// Beyond: across the drifting photo gallery
const galleryZone = document.querySelector('.drift');
if (galleryZone) {
  makeTrail(() => {
    const r = galleryZone.getBoundingClientRect();
    return { top: r.top + window.scrollY - 40, bottom: r.bottom + window.scrollY + 40 };
  });
}

// ===== Phone: your clips play one after another, like scrolling TikTok =====
document.querySelectorAll('.phone[data-clips]').forEach((phone) => {
  const screen = phone.querySelector('.phone__screen');
  const dotsEl = phone.querySelector('.phone__dots');
  const files = phone.dataset.clips.split(',').map((f) => f.trim()).filter(Boolean);
  let videos = [];
  let current = 0;

  const show = (i) => {
    if (!videos.length) return;
    const prev = videos[current];
    current = (i + videos.length) % videos.length;
    videos.forEach((v, k) => {
      v.classList.toggle('is-on', k === current);
      v.classList.toggle('is-past', k !== current && v === prev);
      if (k !== current) v.pause();
    });
    const v = videos[current];
    v.currentTime = 0;
    v.play().catch(() => {});
    [...dotsEl.children].forEach((d, k) => d.classList.toggle('is-on', k === current));
  };

  // load every clip, then play them in the listed order (missing ones are skipped)
  Promise.all(files.map((src) => new Promise((resolve) => {
    const v = document.createElement('video');
    v.className = 'phone__clip';
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('loadeddata', () => resolve(v), { once: true });
    v.addEventListener('error', () => resolve(null), { once: true });
    v.src = src;
  }))).then((loaded) => {
    videos = loaded.filter(Boolean);
    if (!videos.length) return;
    videos.forEach((v) => {
      screen.appendChild(v);
      v.addEventListener('ended', () => show(videos.indexOf(v) + 1));
    });
    phone.classList.add('has-clips');
    dotsEl.innerHTML = videos.map(() => '<i></i>').join('');
    current = 0;
    show(0);
  });

  // tap / click to skip to the next clip
  phone.addEventListener('click', () => show(current + 1));

  // only play while the phone is on screen
  new IntersectionObserver(([entry]) => {
    const v = videos[current];
    if (!v) return;
    if (entry.isIntersecting) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.3 }).observe(phone);
});


// ===== Live website previews (Projects) =====
// A .site-preview shows a cover picture until someone presses "Try the live
// site". Then the real website loads inside it, drawn at desktop size and
// scaled down to fit, so it looks like a little browser window.
// "Full screen" opens the actual website in a new tab.
document.querySelectorAll('.site-preview[data-site]').forEach((box) => {
  const screen = box.querySelector('.site-preview__screen');
  const btn = box.querySelector('.site-preview__load');
  const DESKTOP = 1280; // the width the website thinks it has
  let frame = null;

  const fit = () => {
    if (!frame) return;
    if (box.dataset.fit === 'none') { // things like slide decks size themselves
      frame.style.width = '100%'; frame.style.height = '100%'; frame.style.transform = 'none';
      return;
    }
    const w = screen.clientWidth;
    const narrow = w < 560; // on phones show the site's own phone layout
    const base = narrow ? w : DESKTOP;
    const scale = w / base;
    frame.style.width = `${base}px`;
    frame.style.height = `${screen.clientHeight / scale}px`;
    frame.style.transform = `scale(${scale})`;
  };

  // no cover picture yet? show a plain coloured screen instead of a broken image
  const cover = screen.querySelector('img');
  const noCover = () => { cover?.remove(); box.classList.add('no-cover'); };
  if (cover) { if (cover.complete && cover.naturalWidth === 0) noCover(); else cover.addEventListener('error', noCover); }

  btn?.addEventListener('click', () => {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.src = box.dataset.site;
    frame.title = `Live website: ${box.querySelector('.site-preview__url')?.textContent || ''}`;
    frame.loading = 'eager';
    frame.allow = 'fullscreen';
    frame.allowFullscreen = true;
    frame.addEventListener('load', () => box.classList.add('is-live'));
    screen.appendChild(frame);
    box.classList.add('is-loading');
    fit();
    new ResizeObserver(fit).observe(screen);
  });
});



// ===== Demo videos: play only while they're on screen =====
document.querySelectorAll('video[data-autoplay]').forEach((v) => {
  if (prefersReducedMotion) return; // the play button is still there
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) v.play().catch(() => {});
    else v.pause();
  }, { threshold: 0.35 }).observe(v);
});

// ===== Feature cards: each scene plays once when you reach it, and again on hover =====
const playScene = (card) => {
  card.classList.remove('is-playing');
  card.getBoundingClientRect(); // restart the animations from the beginning
  card.classList.add('is-playing');
};
const fxWatch = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    fxWatch.unobserve(en.target);
    playScene(en.target);
  });
}, { threshold: 0.45 });
document.querySelectorAll('.fx').forEach((card) => {
  fxWatch.observe(card);
  if (hasCursor) card.addEventListener('mouseenter', () => {
    // let a scene finish before it can start again
    if (!card.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.animationName?.startsWith('fx-'))) playScene(card);
  });
});

// ===== KiriShield chat: replays two real answers from testing (translated from Khmer) =====
document.querySelectorAll('[data-kchat]').forEach((box) => {
  const log = box.querySelector('[data-log]');
  const status = box.querySelector('[data-status]');
  const picks = box.querySelectorAll('[data-pick]');
  const hello = '<p>🛡️&nbsp; Hello to all our grandparents, parents, aunts, uncles, brothers and sisters! I\'m KiriShield (<span lang="km">គិរីស៊ាល</span>), your digital safety guardian.</p>';
  const level = '<h5>1. Risk level</h5><p>🔴&nbsp; Scam (High Risk Scam)</p>';
  const percent = '<h5>2. Risk percentage: 95%</h5><div class="kmeter"><i></i></div><p></p>';
  const chats = {
    prize: {
      ask: 'Hello! You\'ve won a $100 prize from Cellcard. Please send your phone number and your OTP code to receive the prize.',
      parts: [hello, level, percent,
        '<h5>3. 💡&nbsp; Reason</h5><p>This message is very high risk, because Cellcard and other official organizations never ask customers for their OTP code to give out a prize. An OTP is the security code for your personal account, and scammers often use fake prizes to trick you into handing it over so they can take control of your account or your bank account.</p>',
        '<h5>4. 📋&nbsp; What to do next</h5><ul><li>Never send your <b>OTP</b> or personal information to anyone</li><li>Delete this message and block the number that sent it</li><li>If you\'re unsure, contact Cellcard\'s official customer service</li><li>If you need more help or still aren\'t sure, just ask KiriShield!</li></ul>'],
    },
    job: {
      ask: 'Hi! We\'re hiring people to work from home and earn $50–$100 a day. No experience needed. If you\'re interested, send us your name and Telegram number.',
      parts: [hello, level, percent,
        '<h5>3. 💡&nbsp; Reason</h5><p>This message is very high risk, because it follows the pattern of an online job scam that promises an unrealistically high income ($50 – $100 a day) without needing any experience. Scammers use this to collect your personal information or to talk you into paying money up front before they cut off contact.</p>',
        '<h5>4. 📋&nbsp; What to do next</h5><ul><li>Don\'t send your name, phone number or personal information to them</li><li>Don\'t reply or click any other links they might send later</li><li><b>Block</b> and <b>Report</b> that account right away</li><li>If you need more help or still aren\'t sure, just ask KiriShield!</li></ul>'],
    },
  };
  let run = 0; // a new pick cancels the one still playing
  const wait = (ms) => new Promise((r) => setTimeout(r, prefersReducedMotion ? 0 : ms));
  const add = (cls, html) => {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    log.appendChild(el);
    return el;
  };
  const down = () => log.scrollTo({ top: log.scrollHeight, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

  const play = async (id) => {
    const mine = ++run;
    picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
    log.innerHTML = '';
    add('kmsg kmsg--me', chats[id].ask);
    await wait(700); if (mine !== run) return;
    status.textContent = 'checking your message…';
    const dots = add('kmsg ktyping', '<i></i><i></i><i></i>');
    await wait(1500); if (mine !== run) return;
    dots.remove();
    const reply = add('kmsg', '');
    for (const html of chats[id].parts) {
      const part = document.createElement('div');
      part.className = 'kpart is-in';
      part.innerHTML = html;
      reply.appendChild(part);
      part.getBoundingClientRect(); // so the fade starts from hidden
      part.classList.remove('is-in');
      down();
      await wait(1100); if (mine !== run) return;
    }
    status.textContent = 'bot';
  };

  picks.forEach((b) => b.addEventListener('click', () => play(b.dataset.pick)));
  // plays the first one by itself when you scroll to it
  const first = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    first.disconnect();
    if (!run) play('prize');
  }, { threshold: 0.4 });
  first.observe(box);
});

// ===== TechFoundation 04: pick a post, then swipe through its slides =====
document.querySelectorAll('[data-posts]').forEach((box) => {
  const step = box.closest('.sstep');
  const picks = step.querySelectorAll('[data-pick]');
  const panes = box.querySelectorAll('[data-pane]');
  const navs = box.querySelectorAll('[data-step]');
  const count = box.querySelector('[data-slide-n]');
  const cap = box.querySelector('[data-cap]');
  const video = box.querySelector('video');
  const open = () => [...panes].find((p) => !p.hidden);
  const at = (t) => Math.round(t.scrollLeft / (t.clientWidth || 1));
  const show = () => {
    const pane = open();
    if (pane === video) {
      count.textContent = '';
      cap.textContent = 'My CapCut splitting tutorial, in Khmer';
      navs.forEach((b) => { b.hidden = true; });
      return;
    }
    const i = at(pane);
    const slides = pane.children;
    count.textContent = `${i + 1} / ${slides.length}`;
    cap.textContent = slides[i].alt;
    navs.forEach((b) => { b.hidden = false; b.disabled = !slides[i + Number(b.dataset.step)]; });
  };
  const go = (d) => {
    const t = open();
    t.scrollTo({ left: (at(t) + d) * t.clientWidth, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };
  picks.forEach((b) => b.addEventListener('click', () => {
    video.pause();
    picks.forEach((p) => p.setAttribute('aria-pressed', String(p === b)));
    panes.forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.pick; });
    if (open() !== video) open().scrollLeft = 0;
    show();
  }));
  navs.forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.step))));
  panes.forEach((p) => p !== video && p.addEventListener('scroll', show, { passive: true }));
  show();
});

// ===== TechFoundation 02: click a side slide to bring it to the front =====
document.querySelectorAll('[data-fan]').forEach((fan) => {
  const cards = [...fan.querySelectorAll('button')];
  cards.forEach((card) => card.addEventListener('click', () => {
    const mid = cards.find((c) => c.dataset.pos === 'mid');
    if (card === mid) return;
    mid.dataset.pos = card.dataset.pos;
    card.dataset.pos = 'mid';
  }));
});

// ===== Go2Uni 04: subscribers slider =====
document.querySelectorAll('[data-calc]').forEach((box) => {
  const price = Number(box.dataset.price);
  const cost = Number(box.dataset.cost);
  const input = box.querySelector('input');
  const even = Math.ceil(cost / price);
  const update = () => {
    const n = Number(input.value);
    const profit = n * price - cost;
    box.querySelector('[data-subs]').textContent = n;
    box.querySelector('[data-out]').textContent = `${profit < 0 ? '-' : '+'}$${Math.abs(profit).toFixed(2)}`;
    box.querySelector('[data-say]').textContent = profit >= 0 ? 'Making a profit' : `${even - n} more to break even`;
    box.classList.toggle('is-profit', profit >= 0);
    input.style.setProperty('--fill', `${(n / Number(input.max)) * 100}%`);
  };
  input.addEventListener('input', update);
  update();
});

// ===== Draft websites (Go2Uni, STUCO): tabs, saving, tracking, sharing =====
document.querySelectorAll('[data-web]').forEach((web) => {
  const all = (s) => [...web.querySelectorAll(s)];
  const one = (s) => web.querySelector(s);
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
  const tabs = all('[data-tab]');
  const openTab = (name) => {
    press(tabs, tabs.find((t) => t.dataset.tab === name));
    all('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
  };
  tabs.forEach((t) => t.addEventListener('click', () => openTab(t.dataset.tab)));

  // Go2Uni: save universities, tick off tasks
  const saves = all('[data-save]');
  saves.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Saved' : 'Save';
    const names = saves.filter((s) => s.getAttribute('aria-pressed') === 'true').map((s) => s.dataset.save);
    one('[data-saved]').textContent = names.length ? `Saved: ${names.join(', ')}` : 'Saved: nothing yet. Save one from Discover.';
  }));
  const ticks = all('.wtrack input');
  ticks.forEach((t) => t.addEventListener('change', () => {
    const pct = `${Math.round((ticks.filter((x) => x.checked).length / ticks.length) * 100)}%`;
    one('[data-pct]').textContent = pct;
    one('.wbar').style.setProperty('--w', pct);
  }));

  // STUCO: filter by major, share a link, approve it
  const majors = all('[data-major]');
  const filter = (m) => {
    press(majors, majors.find((b) => b.dataset.major === m));
    all('[data-m]').forEach((c) => { c.hidden = m !== 'all' && !c.dataset.m.split(' ').includes(m); });
  };
  majors.forEach((b) => b.addEventListener('click', () => filter(b.dataset.major)));
  const scan = one('[data-scan]');
  if (scan) {
    scan.addEventListener('click', () => {
      scan.disabled = true;
      scan.textContent = 'Shared';
      one('[data-found]').classList.add('is-done');
      one('[data-none]').hidden = true;
      one('[data-wait]').hidden = false;
      tabs.find((t) => t.dataset.tab === 'admin').textContent = 'Admin (1)';
    });
    one('[data-approve]').addEventListener('click', () => {
      one('[data-board]').insertAdjacentHTML('afterbegin', '<li class="wcd is-new" data-m="cs med"><small>New · Competition</small><b>Student science fair</b><p>Checked and approved</p></li>');
      one('[data-wait]').hidden = true;
      one('[data-none]').hidden = false;
      one('[data-none]').textContent = 'All done. Nothing else is waiting.';
      tabs.find((t) => t.dataset.tab === 'admin').textContent = 'Admin';
      filter('all');
      openTab('board');
      tabs[0].focus({ preventScroll: true });
    });
  }
});

// ===== Beyond: TikTok profile you can click through =====
document.querySelectorAll('[data-ttk]').forEach((box) => {
  const home = box.querySelector('[data-home]');
  const feed = box.querySelector('[data-feed]');
  const back = box.querySelector('[data-back]');
  const nav = box.querySelector('[data-nav]');
  const hint = box.querySelector('[data-hint]');
  const posts = [...box.querySelectorAll('.ttk__grid button')];
  const avatar = box.querySelector('.ttk__ava').getAttribute('src');
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const HEART = 'M12 21S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15 12 21 12 21Z';
  const TALK = 'M12 3c-5.500 0-10 3.700-10 8.300 0 2.700 1.500 5 3.900 6.500L5.500 21l4-2.100c.8.100 1.600.2 2.500.2 5.500 0 10-3.600 10-8.200S17.500 3 12 3Z';
  const sound = box.querySelector('[data-sound]');
  let current = -1;
  let onScreen = false;
  let muted = false;

  const slides = posts.map((a) => {
    const el = document.createElement('div');
    el.className = 'ttk__v';
    el.innerHTML = `<video loop playsinline preload="none"></video>
      <div class="ttk__rail"><img alt=""><button type="button" aria-pressed="false" aria-label="Like">${icon(HEART)}<span></span></button><span>${icon(TALK)}<span></span></span></div>
      <p class="ttk__cap"><b>amychea_21</b><span></span></p>`;
    const video = el.querySelector('video');
    video.poster = a.querySelector('img').src;
    video.setAttribute('aria-label', a.dataset.cap);
    el.querySelector('img').src = avatar;
    const like = el.querySelector('button');
    like.querySelector('span').textContent = a.dataset.likes;
    like.addEventListener('click', () => like.setAttribute('aria-pressed', String(like.getAttribute('aria-pressed') !== 'true')));
    el.querySelector('.ttk__rail > span span').textContent = a.dataset.comments;
    el.querySelector('.ttk__cap span').textContent = a.dataset.cap;
    video.addEventListener('click', () => { if (video.paused) play(video); else video.pause(); });
    video.addEventListener('play', () => el.classList.remove('is-paused'));
    video.addEventListener('pause', () => el.classList.add('is-paused'));
    feed.appendChild(el);
    return { video, src: a.dataset.src };
  });

  const setMuted = (m) => {
    muted = m;
    slides.forEach((s) => { s.video.muted = m; });
    sound.classList.toggle('is-muted', m);
    sound.setAttribute('aria-label', m ? 'Turn sound on' : 'Mute');
    if (!m) quietOthers();
  };
  // one sound at a time: pause the site music and any other video that's talking
  const quietOthers = () => {
    let music = window.siteMusic;
    try { music = window.parent.siteMusic || music; } catch (e) { /* not ours */ }
    if (music?.state().playing) music.toggle();
    document.querySelectorAll('video').forEach((v) => { if (!feed.contains(v) && !v.muted) v.pause(); });
  };
  const play = (video) => {
    if (!muted) quietOthers();
    video.play().catch((err) => {
      // the browser refused to start with sound, so start silent and show it
      if (err.name === 'NotAllowedError' && !muted) { setMuted(true); video.play().catch(() => {}); }
    });
  };
  // iPhones only allow sound on videos touched by a tap, so one tap unlocks them all
  const unlock = () => slides.forEach((s) => { if (!s.video.src) s.video.load(); });

  const load = (i) => { const s = slides[i]; if (s && !s.video.src) s.video.src = s.src; };
  const sync = () => slides.forEach((s, i) => {
    if (i === current && onScreen && !feed.hidden) { if (s.video.paused) play(s.video); }
    else {
      s.video.pause();
      // stop downloading videos you've left, or they hold up the next one
      if ((i !== current || feed.hidden) && s.video.src) { s.video.removeAttribute('src'); s.video.load(); }
    }
  });
  const settle = () => {
    if (feed.hidden) return;
    const i = Math.round(feed.scrollTop / feed.clientHeight);
    if (i === current) return;
    current = i;
    load(i);
    slides[i].video.currentTime = 0;
    sync();
  };
  const go = (i) => {
    const n = Math.max(0, Math.min(slides.length - 1, i));
    feed.scrollTo({ top: n * feed.clientHeight, behavior: 'instant' });
    settle();
  };
  const toggle = (open) => { home.hidden = open; feed.hidden = !open; back.hidden = !open; nav.hidden = !open; sound.hidden = !open; };

  posts.forEach((a, i) => a.addEventListener('click', () => {
    toggle(true);
    unlock();
    current = -1;
    onScreen = true;
    go(i);
    back.focus({ preventScroll: true });
    hint.textContent = 'Swipe, scroll or use the arrows. Tap to pause.';
  }));
  sound.addEventListener('click', () => { unlock(); setMuted(!muted); });
  back.addEventListener('click', () => {
    const was = posts[current];
    toggle(false);
    sync();
    if (was) was.focus({ preventScroll: true });
    hint.textContent = 'Tap a video to play it, then swipe or use the arrows.';
  });
  nav.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(current + Number(b.dataset.go)); });
  box.addEventListener('keydown', (e) => {
    if (feed.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); go(current + (e.key === 'ArrowDown' ? 1 : -1)); }
    if (e.key === 'Escape') back.click();
  });
  feed.addEventListener('scroll', settle, { passive: true });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }, { threshold: 0.3 }).observe(box);
});

// ===== About: panels that open, and the morning =====
document.querySelectorAll('[data-xp]').forEach((list) => {
  const items = [...list.children];
  const open = (item) => items.forEach((i) => {
    i.toggleAttribute('data-on', i === item);
    i.querySelector('button').setAttribute('aria-expanded', String(i === item));
  });
  items.forEach((i) => i.querySelector('button').addEventListener('click', () => open(i)));
});
document.querySelectorAll('[data-day]').forEach((day) => {
  const steps = [...day.querySelectorAll('button')];
  const show = (n) => {
    day.style.setProperty('--t', n);
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  };
  let timer;
  steps.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); show(i); }));
  if (prefersReducedMotion) return;
  // plays through once the first time it's on screen
  const watch = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    let n = 0;
    timer = setInterval(() => { n += 1; show(n); if (n === steps.length - 1) clearInterval(timer); }, 1100);
  }, { threshold: 0.6 });
  watch.observe(day);
});
