import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/anek-tamil/wdth.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { divisions, inr } from './estimates';

gsap.registerPlugin(ScrollTrigger, SplitText);
// Phone browsers resize the page when the address bar hides; don't recalculate every scroll scene for that
ScrollTrigger.config({ ignoreMobileResize: true });

const WA = '918870388692';
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll(s)) as T[];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const waLink = (msg: string) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

/* ---------- WhatsApp links ---------- */
$$<HTMLAnchorElement>('[data-wa]').forEach((a) => {
  a.href = waLink(a.dataset.wa!);
  a.target = '_blank';
  a.rel = 'noopener';
});

/* ---------- Smooth scroll ---------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target: string | HTMLElement) => {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView();
};
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href')!;
  if (id.length < 2) return;
  const el = $(id);
  if (!el) return;
  e.preventDefault();
  closeMenu();
  scrollTo(el);
  history.replaceState(null, '', id);
});

/* ---------- Nav + mobile menu ---------- */
const nav = $('[data-nav]')!;
const toggle = $<HTMLButtonElement>('.nav__toggle')!;
const menu = $('#menu')!;
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
  lenis?.start();
}
toggle.addEventListener('click', () => {
  const open = menu.hidden;
  if (!open) return closeMenu();
  menu.hidden = false;
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Close menu');
  lenis?.stop();
  if (!reduced) gsap.from($$('#menu nav a'), { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.6, ease: 'power3.out' });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

let navAway = false;
let navPeek = false;
const navKeyFocus = () => { const a = document.activeElement; return !!a && nav.contains(a) && a.matches(':focus-visible'); };
const syncNav = () => nav.classList.toggle('is-hidden', navAway && !navPeek && menu.hidden === true && !navKeyFocus());
// Clicking a link in the bar jumps to that section; the bar then gets out of the way
nav.addEventListener('click', (e) => {
  const link = (e.target as Element).closest('a');
  if (!link || !link.getAttribute('href')?.startsWith('#')) return;
  navPeek = false;
  requestAnimationFrame(() => { (link as HTMLElement).blur(); syncNav(); });
});
// Desktop: bring the bar back when the mouse goes to the top edge of the window
window.addEventListener('mousemove', (e) => {
  const peek = e.clientY < 24 || (navPeek && e.clientY < nav.offsetHeight);
  if (peek !== navPeek) { navPeek = peek; syncNav(); }
}, { passive: true });
nav.addEventListener('focusin', syncNav);
nav.addEventListener('focusout', () => requestAnimationFrame(syncNav));
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-solid', y > 60);
    // The bar stays at the top of the page only; it does not slide back in while scrolling
    navAway = y > 400;
    syncNav();
  },
});

// The floating WhatsApp button stays out of the way on the hero (the nav has one) and on the contact form
const waFloat = $('.wa-float')!;
const floatAway = { hero: true, contact: false, cards: false };
const syncFloat = () => waFloat.classList.toggle('is-away', floatAway.hero || floatAway.contact || floatAway.cards);
// On phones the round button would sit on top of each company card's own button
ScrollTrigger.create({ trigger: '.companies', start: 'top 60%', end: 'bottom 40%', onToggle: (s) => { floatAway.cards = s.isActive && window.innerWidth <= 900; syncFloat(); } });
syncFloat();
ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom 30%', onToggle: (s) => { floatAway.hero = s.isActive; syncFloat(); } });
ScrollTrigger.create({ trigger: '#contact', start: 'top 70%', end: 'bottom top', onToggle: (s) => { floatAway.contact = s.isActive; syncFloat(); } });

/* ---------- Hero orbit ---------- */
const hero = $('.hero')!;
const system = $('.hero__system')!;
const beads = $$<HTMLAnchorElement>('.bead');

// Matches the main ellipse in the SVG: viewBox 1000x700, rx 460, ry 225, rotated -14deg
const TILT = (-14 * Math.PI) / 180;
const orbitState = { angle: Math.PI * 0.35, speed: reduced ? 0 : 0.0018, intro: reduced ? 1 : 0 };
let orbitGeom = { cx: 0, cy: 0, rx: 0, ry: 0 };
function measureOrbit() {
  const k = system.offsetWidth / 1000;
  orbitGeom = { cx: system.offsetWidth / 2, cy: system.offsetHeight / 2, rx: 460 * k, ry: 225 * k };
}
measureOrbit();
window.addEventListener('resize', measureOrbit);

// Pause while the pointer is on a logo, or while a logo has keyboard focus.
// A mouse click also focuses the link, but that focus must not keep the orbit stopped.
const pause = { pointer: false, keyboard: false };
beads.forEach((b) => {
  b.addEventListener('pointerenter', () => (pause.pointer = true));
  b.addEventListener('pointerleave', () => (pause.pointer = false));
  b.addEventListener('focus', () => (pause.keyboard = b.matches(':focus-visible')));
  b.addEventListener('blur', () => (pause.keyboard = false));
  b.addEventListener('click', () => { pause.pointer = false; pause.keyboard = false; });
});

function placeBeads() {
  const { cx, cy, rx, ry } = orbitGeom;
  beads.forEach((b, i) => {
    const a = orbitState.angle + (i / beads.length) * Math.PI * 2;
    const ex = rx * Math.cos(a), ey = ry * Math.sin(a);
    const x = cx + ex * Math.cos(TILT) - ey * Math.sin(TILT);
    const y = cy + ex * Math.sin(TILT) + ey * Math.cos(TILT);
    const depth = (Math.sin(a) + 1) / 2; // 0 = behind the logo, 1 = in front
    const s = (0.78 + depth * 0.3) * orbitState.intro;
    b.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    b.style.zIndex = depth > 0.5 ? '3' : '1';
    b.style.opacity = String((0.6 + depth * 0.4) * Math.min(1, orbitState.intro * 1.5));
  });
}
placeBeads();
let heroVisible = true;
ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => (heroVisible = s.isActive) });
gsap.ticker.add((_, dt) => {
  if (!heroVisible) return;
  if (!pause.pointer && !pause.keyboard) orbitState.angle += orbitState.speed * (dt / 16.7);
  placeBeads();
});

/* ---------- Load sequence ---------- */
const loader = $('.loader')!;
const heroTitle = $('[data-hero-title]')!;
const heroLines = $$('.hero__title .line > span');
const ring = $<SVGEllipseElement>('.hero__ring-main')!;
const seen = sessionStorage.getItem('am-seen') === '1';

function heroIntro(delay = 0) {
  const tl = gsap.timeline({ delay });
  const len = ring.getTotalLength?.() || 3000;
  gsap.set(ring, { strokeDasharray: len, strokeDashoffset: len });
  tl.to(ring, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
    .from(heroLines, { yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'power4.out' }, 0.15)
    .from('.hero__core', { scale: 0.6, opacity: 0, duration: 1.1, ease: 'back.out(1.6)' }, 0.3)
    .to(orbitState, { intro: 1, duration: 1.4, ease: 'power3.out' }, 0.6)
    .from(['.hero__hello', '.hero__lede', '.hero__actions', '.hero__reg'], { opacity: 0, y: 20, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.55);
  return tl;
}

if (reduced) {
  document.documentElement.classList.add('no-loader');
} else if (seen) {
  loader.remove();
  heroIntro(0.05);
} else {
  sessionStorage.setItem('am-seen', '1');
  lenis?.stop();
  const lo = $<SVGEllipseElement>('.loader__orbit ellipse')!;
  const len = lo.getTotalLength();
  gsap.set(lo, { strokeDasharray: len, strokeDashoffset: len });
  gsap.timeline({ onComplete: () => { loader.remove(); lenis?.start(); } })
    .to(lo, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
    .from('.loader__word span', { yPercent: 110, duration: 0.8, stagger: 0.08, ease: 'power4.out' }, 0.25)
    .to('.loader__word span', { yPercent: -110, duration: 0.6, stagger: 0.05, ease: 'power3.in' }, '+=0.25')
    .to(lo, { scale: 2.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'power3.in' }, '<')
    .to(loader, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.35')
    .add(() => { heroIntro(0); }, '-=0.55');
}

/* ---------- Scroll scenes ---------- */
const mm = gsap.matchMedia();

mm.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 901px)' }, (ctx) => {
  const { motion } = ctx.conditions as { motion: boolean };
  if (!motion) return;

  // Hero exit: headline condenses, orbit swings away
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    .to(heroTitle, { fontStretch: '75%', yPercent: -12, ease: 'none' }, 0)
    .to(system, { yPercent: 18, rotate: 6, scale: 0.92, ease: 'none' }, 0);

  // Statement: words light up as you read
  const text = $('[data-words]')!;
  const split = new SplitText(text, { type: 'words', wordsClass: 'w' });
  gsap.fromTo(split.words, { opacity: 0.16 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: text, start: 'top 80%', end: 'bottom 45%', scrub: true },
  });

  // Companies: each panel settles back as the next one slides over it
  const panels = $$('.panel');
  {
    panels.forEach((panel, i) => {
      const next = panels[i + 1];
      if (next) {
        gsap.fromTo(panel.querySelector('.panel__inner'), { scale: 1, filter: 'brightness(1)' }, {
          scale: 0.94, filter: 'brightness(0.7)', ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`, scrub: true, invalidateOnRefresh: true },
        });
      }
    });
  }
  panels.forEach((panel) => {
    gsap.fromTo(panel.querySelector('.panel__media img'), { yPercent: -8 }, {
      yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    const name = panel.querySelector('.panel__name')!;
    const s = new SplitText(name, { type: 'words,chars', charsClass: 'ch' });
    gsap.from(s.chars, {
      yPercent: 100, opacity: 0, stagger: 0.02, duration: 0.8, ease: 'power4.out',
      scrollTrigger: { trigger: panel, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  });

  // Weddings: the arch opens to full screen
  const arch = $('[data-arch]')!;
  gsap.timeline({ scrollTrigger: { trigger: arch, start: 'top top', end: '+=130%', scrub: true, pin: true } })
    .to('.arch__frame', { width: '100vw', height: '100svh', borderRadius: 0, ease: 'power1.inOut' }, 0)
    .to('.arch__frame img', { scale: 1, ease: 'none' }, 0)
    .from('.arch__copy > *', { opacity: 0, y: 60, stagger: 0.1, ease: 'power2.out', duration: 0.4 }, 0.45);

  // Car names roll past
  const row = $('[data-cars]')!;
  gsap.fromTo(row, { x: () => window.innerWidth * 0.1 }, {
    x: () => -(row.scrollWidth - window.innerWidth * 0.9), ease: 'none',
    scrollTrigger: { trigger: '.cars', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });

  // One call: the event pass fills in, one company at a time, then gets its "Booked" stamp
  {
    const pass = $('[data-pass]')!;
    const card = $('.pass__card', pass)!;
    const rows = $$('.pass__row', pass);
    const tl = gsap.timeline({ scrollTrigger: { trigger: pass, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 } });
    tl.from(card, { y: 60, rotateX: 12, opacity: 0, duration: 0.6, ease: 'power2.out' });
    rows.forEach((row) => {
      const tick = $('.pass__tick path', row)! as unknown as SVGPathElement;
      const len = tick.getTotalLength();
      tl.from(row, { x: 40, opacity: 0, duration: 0.4, ease: 'power2.out' }, '>-0.15')
        .fromTo(tick, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.25 }, '>-0.1')
        .to(row, { '--on': 1, duration: 0.1 }, '<');
    });
    tl.from('.pass__stamp', { scale: 2.4, opacity: 0, rotate: -40, duration: 0.35, ease: 'back.out(2)' })
      .to(card, { '--shine': '-60%', duration: 0.6, ease: 'none' }, '<');
    // Desktop: the card leans gently toward the pointer
    if (window.matchMedia('(hover: hover)').matches) {
      const rx = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3' });
      pass.addEventListener('pointermove', (e) => {
        const r = pass.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - 0.5) * -6);
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
      });
      pass.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  }

  // Gallery: horizontal strip on desktop
  {
    const track = $('[data-track]')!;
    gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth), ease: 'none',
      scrollTrigger: { trigger: '.gallery__pin', start: 'top top', end: () => `+=${track.scrollWidth - window.innerWidth}`, scrub: true, pin: true, invalidateOnRefresh: true },
    });
  }

  // Footer wordmark fills with marigold
  const mark = $('[data-mark]')!;
  const ms = new SplitText(mark, { type: 'words,chars' });
  gsap.fromTo(ms.chars, { yPercent: 40, color: 'rgba(245,165,36,0)' }, {
    yPercent: 0, color: 'rgba(245,165,36,1)', stagger: 0.04, ease: 'power2.out',
    scrollTrigger: { trigger: mark, start: 'top 95%', end: 'bottom 75%', scrub: true },
  });

  return () => { split.revert(); };
});

/* ---------- Estimator ---------- */
(() => {
  const root = $('[data-estimator]');
  if (!root) return;
  const divBox = $('[data-divisions]', root)!, tierBox = $('[data-tiers]', root)!, addBox = $('[data-addons]', root)!;
  const priceEl = $('[data-price]', root)!, timeEl = $('[data-timeline]', root)!, delEl = $('[data-deliver]', root)!;
  const waBtn = $<HTMLAnchorElement>('[data-estimate-wa]', root)!;
  const state = { d: 0, t: 1, add: new Set<number>() };
  const shown = { min: 0, max: 0 };

  divBox.innerHTML = divisions.map((d, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === 0}">${d.name}</button>`).join('');

  function renderTiers() {
    const d = divisions[state.d];
    tierBox.innerHTML = d.tiers.map((t, i) => `<button type="button" class="tier" data-i="${i}" aria-pressed="${i === state.t}"><b>${t.size}</b><span>${t.title}</span></button>`).join('');
    addBox.innerHTML = d.addons.map((a, i) => `<label class="addon"><input type="checkbox" data-i="${i}" ${state.add.has(i) ? 'checked' : ''}/><span>${a.label}<small>+ ${inr(a.cost)}</small></span></label>`).join('');
  }

  function summary() {
    const d = divisions[state.d], t = d.tiers[state.t];
    const extra = [...state.add].reduce((s, i) => s + d.addons[i].cost, 0);
    const extras = [...state.add].map((i) => d.addons[i].label);
    return { d, t, min: t.min + extra, max: t.max + extra, extras };
  }

  function update() {
    const { d, t, min, max, extras } = summary();
    gsap.to(shown, {
      min, max, duration: reduced ? 0 : 0.7, ease: 'power3.out',
      onUpdate: () => { priceEl.textContent = `${inr(shown.min)} – ${inr(shown.max)}`; },
    });
    timeEl.textContent = t.timeline;
    delEl.textContent = t.deliver + (extras.length ? ` + ${extras.length} extra${extras.length > 1 ? 's' : ''}` : '');
    const msg = `Hello AM Global Groups, I used the estimate on your website.\nCompany: ${d.name}\nPlan: ${t.title}\nRange: ${inr(min)} – ${inr(max)}\nTimeline: ${t.timeline}${extras.length ? `\nExtras: ${extras.join(', ')}` : ''}\nPlease send me a quote.`;
    waBtn.href = waLink(msg);
    waBtn.target = '_blank';
    waBtn.rel = 'noopener';
    return msg;
  }

  divBox.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.chip');
    if (!b) return;
    state.d = Number(b.dataset.i); state.t = 1; state.add.clear();
    $$('.chip', divBox).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    renderTiers(); update();
    if (!reduced) gsap.from([...tierBox.children, ...addBox.children], { opacity: 0, y: 12, stagger: 0.03, duration: 0.4, ease: 'power2.out' });
  });
  tierBox.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.tier');
    if (!b) return;
    state.t = Number(b.dataset.i);
    $$('.tier', tierBox).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    update();
  });
  addBox.addEventListener('change', (e) => {
    const inp = e.target as HTMLInputElement;
    const i = Number(inp.dataset.i);
    inp.checked ? state.add.add(i) : state.add.delete(i);
    update();
  });

  $('[data-estimate-form]', root)!.addEventListener('click', () => {
    const { d, t, min, max, extras } = summary();
    const sel = $<HTMLSelectElement>('#f-company')!;
    const opt = Array.from(sel.options).find((o) => o.text.startsWith(d.id === 'bundle' ? 'More than one' : d.name));
    if (opt) sel.value = opt.value;
    $<HTMLTextAreaElement>('#f-msg')!.value = `${t.title}, estimated ${inr(min)} – ${inr(max)}, ${t.timeline}.${extras.length ? ` Extras: ${extras.join(', ')}.` : ''}\n\nMy details: `;
    scrollTo('#contact');
    setTimeout(() => $<HTMLInputElement>('#f-name')!.focus({ preventScroll: true }), 1400);
  });

  renderTiers(); update();
})();

/* ---------- Reviews loop ---------- */
(() => {
  const track = $('[data-reviews-track]');
  if (!track) return;
  const originals = Array.from(track.children);
  // Two hidden copies make the loop seamless; screen readers and keyboards only meet the originals
  for (let k = 0; k < 2; k++) {
    originals.forEach((card) => {
      const copy = card.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('inert', '');
      track.appendChild(copy);
    });
  }
  // Keep a steady reading speed (about 40px a second) whatever the screen size
  const setSpeed = () => { track.style.setProperty('--duration', `${Math.round(track.scrollWidth / 3 / 40)}s`); };
  setSpeed();
  window.addEventListener('resize', setSpeed);

})();

/* ---------- Gallery lightbox ---------- */
const box = $<HTMLDialogElement>('[data-lightbox]')!;
$$<HTMLButtonElement>('.shot').forEach((b) => b.addEventListener('click', () => {
  const img = box.querySelector('img')!;
  img.src = b.dataset.full!;
  img.alt = b.querySelector('img')!.alt;
  box.querySelector('p')!.textContent = b.dataset.caption!;
  box.showModal();
  lenis?.stop();
  if (!reduced) gsap.fromTo(img, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' });
}));
box.querySelector('.lightbox__close')!.addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.addEventListener('close', () => lenis?.start());

/* ---------- Certificate tilt ---------- */
const cert = $('[data-tilt]');
if (cert && !reduced && matchMedia('(hover: hover)').matches) {
  const inner = cert.querySelector<HTMLElement>('.cert__inner')!;
  cert.addEventListener('pointermove', (e) => {
    const r = cert.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    inner.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  });
  cert.addEventListener('pointerleave', () => { inner.style.transform = ''; });
}

/* ---------- FAQ open animation ---------- */
$$<HTMLDetailsElement>('.faq__list details').forEach((d) => {
  const summary = d.querySelector('summary')!, body = d.querySelector<HTMLElement>('div')!;
  summary.addEventListener('click', (e) => {
    if (reduced) return;
    e.preventDefault();
    if (d.open) {
      gsap.to(body, { height: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { d.open = false; body.style.height = ''; } });
    } else {
      d.open = true;
      gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.5, ease: 'power3.out', onComplete: () => { body.style.height = ''; ScrollTrigger.refresh(); } });
    }
  });
});

/* ---------- Contact form → WhatsApp ---------- */
const form = $<HTMLFormElement>('[data-form]')!;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const err = $('[data-error]', form)!;
  const fields = ['name', 'phone', 'message'].map((n) => form.elements.namedItem(n) as HTMLInputElement);
  const missing = fields.filter((f) => !f.value.trim());
  fields.forEach((f) => f.setAttribute('aria-invalid', String(missing.includes(f))));
  if (missing.length) {
    const names: Record<string, string> = { name: 'your name', phone: 'a phone or WhatsApp number', message: 'what you need' };
    const labels = missing.map((f) => names[f.name]);
    err.textContent = `Add ${labels.join(', ').replace(/, ([^,]*)$/, ' and $1')} so we can reply.`;
    err.hidden = false;
    missing[0].focus();
    return;
  }
  err.hidden = true;
  const data = new FormData(form);
  const msg = `Hello AM Global Groups,\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nCompany: ${data.get('company')}\n\n${data.get('message')}`;
  window.open(waLink(msg), '_blank', 'noopener');
});

/* ---------- Cursor ---------- */
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const cur = $('.cursor')!, label = $('.cursor__label', cur)!;
  const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  const big: [string, string][] = [['.shot', 'View'], ['.panel__media', 'Look'], ['.bead', 'Open']];
  big.forEach(([sel, text]) => $$(sel).forEach((el) => {
    el.addEventListener('pointerenter', () => { label.textContent = text; cur.classList.add('is-big'); });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
  }));
  $$('input, textarea, select, iframe').forEach((el) => {
    el.addEventListener('pointerenter', () => cur.classList.add('is-hidden'));
    el.addEventListener('pointerleave', () => cur.classList.remove('is-hidden'));
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
