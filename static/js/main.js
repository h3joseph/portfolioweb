/* ═══════════════════════════════════════════════════
   JOSEPH HACCANDY : PORTFOLIO JS v4
   Rideaux · Fiches projets · Flip · Dots nav · Carousel
   ═══════════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE_ENTER = 'cubic-bezier(.22,1,.36,1)';

/* ── SCROLL : barre de progression + nav (un seul écouteur, une écriture par frame) ── */
const progressBar = document.getElementById('scroll-progress');
const nav = document.getElementById('nav');
let scrollTicking = false;
function onScrollFrame() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  nav.classList.toggle('scrolled', window.scrollY > 40);
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScrollFrame); }
}, { passive: true });
onScrollFrame();

/* ── REVEAL ── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ── HERO : une seule séquence d'entrée ── */
window.addEventListener('load', () => {
  document.querySelectorAll('#hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), reduceMotion ? 0 : 150 + i * 90);
  });
});

/* ── RIDEAUX : chaque Acte s'ouvre quand il arrive à l'écran ── */
const curtainObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('act-open'); curtainObs.unobserve(e.target); }
  });
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('section[id]:not(#hero)').forEach(s => curtainObs.observe(s));

/* ── Pause des animations en boucle hors de l'écran ── */
const offscreenObs = new IntersectionObserver(entries => {
  entries.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting));
});
['hero', 'projets'].forEach(id => {
  const el = document.getElementById(id);
  if (el) offscreenObs.observe(el);
});

/* ── COMPTEURS ── */
function animCount(el, target) {
  let s = 0;
  const step = ts => {
    if (!s) s = ts;
    const p = Math.min((ts - s) / 1200, 1);
    el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target) + (el.dataset.suffix || '');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if (!reduceMotion) {
  const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const val = parseFloat(e.target.textContent.replace(/\D/g, ''));
        e.target.dataset.suffix = e.target.textContent.includes('+') ? '+' : '';
        if (!isNaN(val)) animCount(e.target, val);
        statObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-num').forEach(el => statObs.observe(el));
}

/* ── NAV ACTIVE + DOTS : la section au milieu de l'écran, quelle que soit sa hauteur ── */
const navLinks = document.querySelectorAll('.nav-links a');
const dots = document.querySelectorAll('.cdot');
const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const href = '#' + e.target.id;
    navLinks.forEach(a => {
      if (a.getAttribute('href') === href) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    dots.forEach(d => {
      const on = d.getAttribute('href') === href;
      d.classList.toggle('active', on);
      if (on) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

/* ══════════════════════════════════════════════════
   EFFETS AU POINTEUR (souris uniquement, animations autorisées)
══════════════════════════════════════════════════ */
if (canHover && !reduceMotion) {
  /* Halo doré : la boucle ne tourne que pendant le mouvement */
  const glow = document.createElement('div');
  glow.setAttribute('aria-hidden', 'true');
  glow.style.cssText = `position:fixed;pointer-events:none;z-index:9999;
    width:380px;height:380px;border-radius:50%;top:0;left:0;
    background:radial-gradient(circle,rgba(201,168,76,.065) 0%,transparent 70%);`;
  document.body.appendChild(glow);
  let tx = 0, ty = 0, cx = 0, cy = 0, glowRunning = false;
  const glowLoop = () => {
    cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
    glow.style.transform = `translate(${cx - 190}px, ${cy - 190}px)`;
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5) requestAnimationFrame(glowLoop);
    else glowRunning = false;
  };
  document.addEventListener('mousemove', e => {
    tx = e.clientX; ty = e.clientY;
    if (!glowRunning) { glowRunning = true; requestAnimationFrame(glowLoop); }
  }, { passive: true });

  /* Parallaxe du portrait */
  const heroSection = document.getElementById('hero');
  const portraitFrame = document.getElementById('portrait-frame');
  if (heroSection && portraitFrame) {
    heroSection.addEventListener('mousemove', e => {
      const r = heroSection.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      portraitFrame.style.transform = `translate(${x * 22}px, ${y * 12}px)`;
    });
    heroSection.addEventListener('mouseleave', () => { portraitFrame.style.transform = ''; });
  }

  /* Boutons magnétiques */
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .18}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.5s cubic-bezier(.4,0,.2,1)';
      btn.style.transform = '';
      setTimeout(() => btn.style.transition = '', 510);
    });
    btn.addEventListener('mouseenter', () => btn.style.transition = 'transform 0.1s ease');
  });

  /* Inclinaison et reflet des cartes Loisirs */
  document.querySelectorAll('.lcard').forEach(card => {
    const top = card.querySelector('.lcard-top');
    const shine = card.querySelector('.lcard-shine');
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `translateY(-14px) scale(1.03) perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
      if (top && shine) {
        const t = top.getBoundingClientRect();
        const sx = ((e.clientX - t.left) / t.width * 100).toFixed(1);
        const sy = ((e.clientY - t.top) / t.height * 100).toFixed(1);
        shine.style.background = `radial-gradient(ellipse at ${sx}% ${sy}%, rgba(255,255,255,.22) 0%, transparent 60%)`;
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      if (shine) shine.style.background = '';
    });
  });

  /* Scramble du nom */
  class Scramble {
    constructor(el) {
      this.el = el;
      this.chars = '!<>_\\/[]{}=+*^?#@§';
      this.update = this.update.bind(this);
    }
    set(text) {
      const old = this.el.innerText;
      const len = Math.max(old.length, text.length);
      if (this.resolve) this.resolve();
      const p = new Promise(r => this.resolve = r);
      this.queue = Array.from({ length: len }, (_, i) => ({
        from: old[i] || '', to: text[i] || '',
        start: Math.floor(Math.random() * 10),
        end: Math.floor(Math.random() * 10) + 12, char: ''
      }));
      cancelAnimationFrame(this.req);
      this.frame = 0; this.update();
      return p;
    }
    update() {
      let out = '', done = 0;
      this.queue.forEach(q => {
        if (this.frame >= q.end) { done++; out += q.to; }
        else if (this.frame >= q.start) {
          if (!q.char || Math.random() < .28) q.char = this.chars[Math.floor(Math.random() * this.chars.length)];
          out += `<span style="color:var(--gold-dim)">${q.char.replace('<', '&lt;').replace('>', '&gt;')}</span>`;
        } else { out += q.from; }
      });
      this.el.innerHTML = out;
      if (done === this.queue.length) this.resolve();
      else { this.req = requestAnimationFrame(this.update); this.frame++; }
    }
  }
  const scrambleEl = document.getElementById('scramble-target');
  if (scrambleEl) {
    const fx = new Scramble(scrambleEl);
    const orig = scrambleEl.innerText;
    let busy = false;
    document.getElementById('hero').addEventListener('mouseenter', () => {
      if (!busy) { busy = true; fx.set(orig).then(() => busy = false); }
    });
  }
}

/* ══════════════════════════════════════════════════
   CARTES FORMATION : au toucher (survol et focus clavier gérés en CSS)
══════════════════════════════════════════════════ */
if (!canHover) {
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });
}

/* ══════════════════════════════════════════════════
   CAROUSEL LOISIRS : glisser à la souris (le tactile est natif)
══════════════════════════════════════════════════ */
const carousel = document.getElementById('loisirs-carousel');
const carouselFill = document.getElementById('carousel-fill');
if (carousel) {
  let isDown = false, startX = 0, scrollLeft = 0;
  const updateFill = () => {
    const max = carousel.scrollWidth - carousel.clientWidth;
    if (carouselFill) carouselFill.style.width = (max > 0 ? (carousel.scrollLeft / max) * 100 : 0) + '%';
  };
  carousel.addEventListener('mousedown', e => {
    isDown = true; carousel.classList.add('grabbing');
    startX = e.pageX - carousel.offsetLeft;
    scrollLeft = carousel.scrollLeft;
    e.preventDefault();
  });
  window.addEventListener('mouseup', () => { isDown = false; carousel.classList.remove('grabbing'); });
  carousel.addEventListener('mousemove', e => {
    if (!isDown) return;
    carousel.scrollLeft = scrollLeft - (e.pageX - carousel.offsetLeft - startX) * 1.8;
  });
  carousel.addEventListener('scroll', updateFill, { passive: true });
}

/* ══════════════════════════════════════════════════
   CONTACT : apparition en cascade
══════════════════════════════════════════════════ */
const cItems = document.querySelectorAll('.contact-item');
if (!reduceMotion && cItems.length) {
  const cObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      cItems.forEach((item, i) => setTimeout(() => {
        item.style.opacity = '1'; item.style.transform = 'translateX(0)';
        setTimeout(() => { item.style.transform = ''; item.style.transition = ''; }, 500);
      }, i * 50));
      cObs.disconnect();
    }
  }, { threshold: 0.2 });
  cItems.forEach(item => {
    item.style.opacity = '0'; item.style.transform = 'translateX(-18px)';
    item.style.transition = 'opacity .45s ease, transform .45s ' + EASE_ENTER;
  });
  cObs.observe(cItems[0]);
}

/* ══════════════════════════════════════════════════
   PROJETS : bulles, fiches, fermeture
══════════════════════════════════════════════════ */
const bubbles = [...document.querySelectorAll('.bubble')];
const stage = document.querySelector('.project-stage');
const panelOf = b => document.getElementById(b.getAttribute('aria-controls'));
let openBubble = bubbles.find(b => b.getAttribute('aria-expanded') === 'true') || null;
let stageAnim = null, closingTimer = null, closingPanel = null;
let typingTimer = null, typingPanel = null, firstTypeDone = false;

/* Le texte reste en place (lisible par les lecteurs d'écran, hauteur stable).
   Seule la couche tapée est décorative. */
document.querySelectorAll('.pd-pitch').forEach(p => {
  const text = p.textContent.trim();
  p.textContent = '';
  const full = document.createElement('span');
  full.className = 'pd-full';
  full.textContent = text;
  const typed = document.createElement('span');
  typed.className = 'pd-typed';
  typed.setAttribute('aria-hidden', 'true');
  p.append(full, typed);
});

function stopTyping() {
  clearTimeout(typingTimer);
  if (!typingPanel) return;
  typingPanel.classList.remove('typing');
  typingPanel.querySelector('.pd-typed').textContent = '';
  typingPanel = null;
}

function typePitch(panel) {
  stopTyping();
  if (reduceMotion) return;
  const typed = panel.querySelector('.pd-typed');
  const text = panel.querySelector('.pd-full').textContent;
  const perTick = Math.max(1, Math.ceil(text.length / 110)); // environ 2 secondes, quelle que soit la longueur
  let i = 0;
  typingPanel = panel;
  panel.classList.add('typing');
  const step = () => {
    i = Math.min(text.length, i + perTick);
    typed.textContent = text.slice(0, i);
    if (i < text.length) typingTimer = setTimeout(step, 18);
    else stopTyping();
  };
  step();
}

/* La hauteur de la scène suit le contenu, sans saut pour ce qui se trouve dessous */
function animateStage(mutate) {
  if (reduceMotion || !stage.animate) { mutate(); return; }
  const from = stage.offsetHeight;
  if (stageAnim) stageAnim.cancel();
  mutate();
  const to = stage.offsetHeight;
  if (from === to) return;
  stage.style.overflow = 'hidden';
  stageAnim = stage.animate(
    [{ height: from + 'px' }, { height: to + 'px' }],
    { duration: to > from ? 340 : 240, easing: EASE_ENTER }
  );
  stageAnim.onfinish = () => { stage.style.overflow = ''; stageAnim = null; };
  stageAnim.oncancel = () => { stage.style.overflow = ''; };
}

function flushClosing() {
  if (!closingPanel) return;
  clearTimeout(closingTimer);
  closingPanel.classList.remove('closing', 'active');
  closingPanel = null;
}

function setBubbleState(bubble, open) {
  bubble.classList.toggle('active', open);
  bubble.setAttribute('aria-expanded', String(open));
}

function openProject(bubble) {
  flushClosing();
  if (openBubble === bubble) return;
  firstTypeDone = true;
  stopTyping();
  const panel = panelOf(bubble);
  animateStage(() => {
    if (openBubble) { setBubbleState(openBubble, false); panelOf(openBubble).classList.remove('active'); }
    setBubbleState(bubble, true);
    panel.classList.add('active');
  });
  openBubble = bubble;
  typePitch(panel);
  // Sur petit écran, la fiche peut s'ouvrir sous la ligne de flottaison
  const r = panel.getBoundingClientRect();
  if (r.top > window.innerHeight - 120) {
    panel.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }
}

function closeProject(focusBubble) {
  if (!openBubble) return;
  const bubble = openBubble;
  const panel = panelOf(bubble);
  stopTyping();
  setBubbleState(bubble, false);
  openBubble = null;
  if (focusBubble) bubble.focus();
  if (reduceMotion) { panel.classList.remove('active'); return; }
  closingPanel = panel;
  panel.classList.add('closing');
  closingTimer = setTimeout(() => {
    closingPanel = null;
    animateStage(() => panel.classList.remove('closing', 'active'));
  }, 150);
}

if (stage && bubbles.length) {
  bubbles.forEach(b => b.addEventListener('click', () => {
    if (openBubble === b) closeProject(false);
    else openProject(b);
  }));

  stage.querySelectorAll('.pd-close').forEach(btn => {
    btn.addEventListener('click', () => closeProject(true));
  });

  // Échap : seulement si la section est à l'écran, pour ne rien refermer à l'aveugle
  const projets = document.getElementById('projets');
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !openBubble || projets.classList.contains('is-off')) return;
    const a = document.activeElement;
    const focusInside = a === document.body || stage.contains(a) || bubbles.includes(a);
    closeProject(focusInside);
  });

  // Liens du programme de salle vers une fiche précise
  document.querySelectorAll('[data-open-project]').forEach(link => {
    link.addEventListener('click', () => {
      const b = bubbles.find(x => x.getAttribute('aria-controls') === link.dataset.openProject);
      if (b) { if (openBubble !== b) openProject(b); }
    });
  });

  // Première frappe : quand la fiche ouverte par défaut arrive à l'écran
  if (openBubble && !reduceMotion) {
    panelOf(openBubble).classList.add('typing');
    const stageObs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      stageObs.disconnect();
      if (firstTypeDone || !openBubble) return;
      firstTypeDone = true;
      typePitch(panelOf(openBubble));
    }, { threshold: 0.2 });
    stageObs.observe(stage);
  }
}
