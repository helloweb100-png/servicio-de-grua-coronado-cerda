/* =====================================================================
   Servicio de Grúa Coronado Cerda — comportamiento
   Vanilla JS, sin dependencias. Todo lo visual tiene un estado final
   visible por CSS; este script solo lo mejora y siempre trae respaldos.
   ===================================================================== */

// Número de WhatsApp (lada de país + 10 dígitos). Si queda vacío, se ocultan
// el botón flotante, el formulario y los CTA de WhatsApp.
const WHATSAPP_NUMBER = "528441965114";

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const waOK = /^\d{10,15}$/.test(WHATSAPP_NUMBER);
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  function openWA(msg) {
    if (!waOK) return;
    const u = waUrl(msg);
    const w = window.open(u, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* noop */ } } else { location.href = u; }
  }

  /* ---------- WhatsApp: enlaces data-wa ---------- */
  if (!waOK) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.msg || 'Hola, necesito una grúa.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Cargador: arranque de motor ---------- */
  const ticks = $$('#ldTicks line');
  const ldNum = $('#ldNum');
  const T0 = performance.now();
  (function ldFrame(now) {
    const p = clamp((now - T0) / 1450);
    if (ldNum) ldNum.textContent = String(Math.round(p * 100)).padStart(3, '0');
    ticks.forEach((l, i) => l.classList.toggle('on', i < p * 24));
    if (p < 1) requestAnimationFrame(ldFrame);
  })(T0);
  setTimeout(() => root.classList.add('is-ready'), 1500);
  setTimeout(() => root.classList.add('is-done'), 2300);

  /* ---------- Reloj en vivo ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const clocks = $$('[data-clock]');
  function tickClock() {
    const d = new Date();
    const t = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    clocks.forEach((c) => { c.textContent = t; });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- Estrellas del hero ---------- */
  const starsBox = $('#stars');
  if (starsBox && !reduce) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('i');
      s.style.left = (Math.random() * 100).toFixed(1) + '%';
      s.style.top = (Math.random() * 90).toFixed(1) + '%';
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
      if (Math.random() > .75) { s.style.width = s.style.height = '3px'; }
      frag.appendChild(s);
    }
    starsBox.appendChild(frag);
  }

  /* ---------- Revelados (IntersectionObserver + respaldo por geometría) ---------- */
  $$('[data-delay]').forEach((el) => el.style.setProperty('--d', el.dataset.delay + 'ms'));
  let pending = $$('.reveal, main > section:not(.hero) .line');
  const ioReveal = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); ioReveal.unobserve(e.target); }
    });
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' }) : null;
  if (ioReveal) pending.forEach((el) => ioReveal.observe(el));

  function revealGeo() {
    const vh = innerHeight;
    pending = pending.filter((el) => {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) { el.classList.add('in'); return false; }
      return true;
    });
  }
  setTimeout(revealGeo, 2000);
  setTimeout(revealGeo, 4000);

  /* ---------- Promesa: palabras que se encienden ---------- */
  const bigText = $('[data-words]');
  let words = [];
  if (bigText) {
    const wrapWords = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrapWords(n);
      });
    };
    wrapWords(bigText);
    words = $$('.w', bigText);
    if (reduce) { words.forEach((w) => w.classList.add('on')); $('.hl', bigText)?.classList.add('lit'); }
  }
  let wordsOn = -1;

  /* ---------- Reloj de 24 horas (marcas) ---------- */
  const marksG = $('#clockMarks');
  let marks = [];
  const NS = 'http://www.w3.org/2000/svg';
  if (marksG) {
    for (let i = 0; i < 24; i++) {
      const a = i * 15 * Math.PI / 180;
      const long = i % 6 === 0;
      const r1 = long ? 138 : 150, r2 = 172;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', (200 + r1 * Math.sin(a)).toFixed(2));
      l.setAttribute('y1', (200 - r1 * Math.cos(a)).toFixed(2));
      l.setAttribute('x2', (200 + r2 * Math.sin(a)).toFixed(2));
      l.setAttribute('y2', (200 - r2 * Math.cos(a)).toFixed(2));
      l.setAttribute('class', 'mk24');
      if (reduce) l.classList.add('on');
      marksG.appendChild(l);
      marks.push(l);
      if (long) {
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', (200 + 112 * Math.sin(a)).toFixed(2));
        t.setAttribute('y', (200 - 112 * Math.cos(a)).toFixed(2));
        t.setAttribute('class', 'clock-lbl');
        t.textContent = pad(i);
        marksG.appendChild(t);
      }
    }
    const markNow = () => marks.forEach((m, i) => m.classList.toggle('now', i === new Date().getHours()));
    markNow();
    setInterval(markNow, 60000);
  }
  let marksOn = -1;

  /* ---------- Cómo trabajamos: camino que se dibuja ---------- */
  const pathWrap = $('#pathWrap');
  const pBase = $('#pathBase'), pBorder = $('#pathBorder'), pFill = $('#pathFill'), traveler = $('#traveler');
  const dots = $$('.dot-p');
  const steps = $$('.step');
  let pathLen = 0, cum = [], lastPathP = -1, pathBuilt = false;

  function buildPath() {
    if (!pathWrap || !pBase || dots.length < 2) return;
    const w = pathWrap.getBoundingClientRect();
    const pts = dots.map((d) => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2 - w.left, y: r.top + r.height / 2 - w.top }; });
    const mobile = innerWidth < 768;
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    cum = [0];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dy = b.y - a.y;
      if (mobile) d += ` C${(a.x + 16).toFixed(1)} ${(a.y + dy * .4).toFixed(1)}, ${(b.x - 16).toFixed(1)} ${(b.y - dy * .4).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      else d += ` C${a.x.toFixed(1)} ${(a.y + dy * .55).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - dy * .55).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      pBase.setAttribute('d', d);
      cum.push(pBase.getTotalLength());
    }
    [pBase, pBorder, pFill].forEach((p) => p.setAttribute('d', d));
    pathLen = pBase.getTotalLength();
    pBorder.style.strokeDasharray = pFill.style.strokeDasharray = pathLen;
    pathBuilt = true;
    lastPathP = -1;
  }
  function updatePath(p) {
    if (!pathBuilt) return;
    if (Math.abs(p - lastPathP) < .0005) return;
    lastPathP = p;
    const L = pathLen * p;
    pBorder.style.strokeDashoffset = pFill.style.strokeDashoffset = pathLen - L;
    const a = pFill.getPointAtLength(L);
    const b = pFill.getPointAtLength(Math.min(pathLen, L + 1));
    let ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    if (L < 1) ang = 90;
    const flip = Math.abs(ang) > 90 ? ' scale(1,-1)' : '';
    traveler.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang.toFixed(1)})${flip}`);
    steps.forEach((s, i) => s.classList.toggle('active', L >= (cum[i] || 0) - 2 && p > .004));
  }

  /* ---------- Contadores (count-up) ---------- */
  const counters = $$('[data-count]');
  function countUp(el) {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1600;
    (function step(now) {
      const p = clamp((now - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    const ioC = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { countUp(e.target); ioC.unobserve(e.target); }
    }), { threshold: .6 });
    counters.forEach((c) => ioC.observe(c));
  }

  /* ---------- Bucle de scroll (un solo rAF) ---------- */
  const hero = $('#inicio');
  const header = $('.site-header');
  const unidad = $('#unidad'), uSticky = $('.u-sticky');
  const promesa = $('#promesa');
  const night = $('#disponibilidad');
  const foot = $('#pie');
  const cards = $$('.pc');
  const navLinks = $$('.nav a');
  const navSecs = navLinks.map((a) => $(a.getAttribute('href')));
  const bands = $$('.band-track');
  const roadLine = $('#roadLine');
  const tiltCards = $$('.svc[data-tilt]');
  let bandAnims = null, roadAnim = null;
  let lastY = -1, lastW = 0, dirty = true, impulse = 0, lastHeaderY = 0;

  function update(y, vh) {
    const docH = root.scrollHeight - vh;
    root.style.setProperty('--scroll', docH > 0 ? clamp(y / docH).toFixed(4) : 0);

    // Header: se oculta al bajar y reaparece al subir
    if (!root.classList.contains('menu-open')) {
      if (y > lastHeaderY && y > 240) header.classList.add('hide');
      else if (y < lastHeaderY - 2 || y < 120) header.classList.remove('hide');
    }
    lastHeaderY = y;

    // Enlace activo
    let cur = -1;
    navSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * .4) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle('active', i === cur));

    if (reduce) return;

    // Hero
    const hh = hero.offsetHeight;
    if (y < hh * 1.2) hero.style.setProperty('--hero-p', clamp(y / hh).toFixed(4));

    // Promesa
    if (promesa && words.length) {
      const r = promesa.getBoundingClientRect();
      const p = clamp((vh * .8 - r.top) / (r.height * .72));
      const k = Math.floor(p * (words.length + 1));
      if (k !== wordsOn) {
        wordsOn = k;
        words.forEach((w, i) => w.classList.toggle('on', i < k));
        const hl = $('.hl', bigText);
        if (hl) hl.classList.toggle('lit', k >= words.length);
      }
    }

    // La unidad: foto que se abre
    if (unidad) {
      const r = unidad.getBoundingClientRect();
      if (r.bottom > -50 && r.top < vh + 50) {
        const p = clamp(-r.top / (r.height - vh));
        unidad.style.setProperty('--p', p.toFixed(4));
        uSticky.classList.toggle('show', p > .55);
      }
    }

    // Cómo trabajamos
    if (pathWrap) {
      const r = pathWrap.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) updatePath(clamp((vh * .72 - r.top) / r.height));
    }

    // Siempre en turno
    if (night) {
      const r = night.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        night.style.setProperty('--np', clamp((vh - r.top) / (vh + r.height)).toFixed(3));
        const p = clamp((vh * .9 - r.top) / (vh * .7));
        const k = Math.round(p * 24);
        if (k !== marksOn) { marksOn = k; marks.forEach((m, i) => m.classList.toggle('on', i < k)); }
      }
    }

    // Tarjetas apiladas
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      const a = c.getBoundingClientRect(), n = cards[i + 1].getBoundingClientRect();
      const h = c.offsetHeight;
      const p = clamp((a.top + h - n.top) / h);
      c.style.setProperty('--sc', (1 - .06 * p).toFixed(3));
      c.style.setProperty('--br', (1 - .45 * p).toFixed(3));
    });

    // Pie: relleno del wordmark
    if (foot) {
      const r = foot.getBoundingClientRect();
      if (r.top < vh) foot.style.setProperty('--p', clamp((vh - r.top) / (r.height * .85)).toFixed(3));
    }

    // Inclinación por scroll en pantallas táctiles
    if (!canHover) {
      tiltCards.forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const off = ((r.top + r.height / 2) - vh / 2) / vh;
        const inn = $('.svc-in', c);
        inn.style.setProperty('--rx', (-off * 4).toFixed(2) + 'deg');
      });
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const y = window.scrollY, vh = innerHeight, w = innerWidth;
    const dy = Math.abs(y - lastY);
    if (dirty || y !== lastY || w !== lastW) {
      update(y, vh);
      revealGeo();
      impulse += dy * .035;
      dirty = false;
    }
    lastY = y; lastW = w;

    if (!reduce) {
      impulse = Math.min(impulse, 9);
      impulse *= .93;
      if (impulse < .01) impulse = 0;
      if (!bandAnims) {
        bandAnims = bands.map((b) => b.getAnimations()[0]).filter(Boolean);
        roadAnim = roadLine ? roadLine.getAnimations()[0] : null;
      }
      const rate = 1 + impulse;
      bandAnims.forEach((a) => { a.playbackRate = rate; });
      if (roadAnim) roadAnim.playbackRate = 1 + impulse * .35;
    }
  }
  const mark = () => { dirty = true; };
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', () => { dirty = true; clearTimeout(window.__rz); window.__rz = setTimeout(() => { buildPath(); resizeSparks(); dirty = true; }, 150); });
  addEventListener('load', () => { buildPath(); resizeSparks(); dirty = true; if (reduce) updatePath(1); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildPath(); dirty = true; if (reduce) updatePath(1); });
  buildPath();
  requestAnimationFrame(frame);

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) header.classList.remove('hide');
  }
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 1100px)').addEventListener?.('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Botones magnéticos ---------- */
  if (canHover && !reduce) {
    $$('.mag').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        b.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  /* ---------- Tarjetas de servicio: reflector + inclinación 3D ---------- */
  if (canHover && !reduce) {
    tiltCards.forEach((c) => {
      const inn = $('.svc-in', c);
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (px * r.width).toFixed(0) + 'px');
        c.style.setProperty('--my', (py * r.height).toFixed(0) + 'px');
        inn.style.setProperty('--rx', ((.5 - py) * 12).toFixed(2) + 'deg');
        inn.style.setProperty('--ry', ((px - .5) * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--ry', '0deg'); });
    });
    // Parallax del hero por puntero
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
      hero.style.setProperty('--py', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
    });
  }

  /* ---------- Partículas del hero ---------- */
  const canvas = $('#sparks');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  let parts = [], cw = 0, ch = 0, dpr = 1, heroVisible = true, sparksRunning = false;
  function spawn(p, initial) {
    p.x = Math.random() * cw;
    p.y = initial ? Math.random() * ch : ch * (.72 + Math.random() * .28);
    p.r = .6 + Math.random() * 1.9;
    p.vy = -(.25 + Math.random() * .75);
    p.vx = (Math.random() - .5) * .5;
    p.a = .25 + Math.random() * .6;
    p.dust = Math.random() > .62;
    p.ph = Math.random() * 6.28;
    return p;
  }
  function resizeSparks() {
    if (!ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = hero.clientWidth; ch = hero.clientHeight;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = innerWidth < 768 ? 18 : 40;
    parts = Array.from({ length: n }, () => spawn({}, true));
  }
  function drawSparks() {
    if (!sparksRunning) return;
    ctx.clearRect(0, 0, cw, ch);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin(p.ph += .02) * .25;
      if (p.y < -10 || p.x < -10 || p.x > cw + 10) spawn(p, false);
      const fade = clamp(p.y / (ch * .5)) * p.a;
      ctx.beginPath();
      ctx.fillStyle = p.dust ? `rgba(230,236,245,${(fade * .5).toFixed(3)})` : `rgba(255,${(110 + p.r * 40) | 0},30,${fade.toFixed(3)})`;
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fill();
    }
    requestAnimationFrame(drawSparks);
  }
  function syncSparks() {
    const should = !!ctx && !reduce && heroVisible && !document.hidden;
    if (should && !sparksRunning) { sparksRunning = true; requestAnimationFrame(drawSparks); }
    else if (!should) sparksRunning = false;
  }
  if (ctx && !reduce) {
    resizeSparks();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; syncSparks(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', syncSparks);
    syncSparks();
  }

  /* ---------- FAQ: una abierta a la vez ---------- */
  const faqs = $$('.faq');
  faqs.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Etiqueta flotante de WhatsApp ---------- */
  const tip = $('#waTip');
  if (tip && waOK) {
    setTimeout(() => { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 3000); }, 5000);
  }

  /* ---------- Enviar ubicación ---------- */
  function sendLocation(btn) {
    const label = btn ? $('span', btn) : null;
    const old = label ? label.textContent : '';
    const fallback = () => openWA('Hola, necesito una grúa. Te escribo para compartirte mi ubicación.');
    const done = () => { if (label) label.textContent = old; };
    if (!navigator.geolocation) { fallback(); return; }
    if (label) label.textContent = 'Ubicándote…';
    navigator.geolocation.getCurrentPosition((pos) => {
      done();
      const { latitude, longitude } = pos.coords;
      openWA(`Hola, necesito una grúa. Esta es mi ubicación: https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`);
    }, () => { done(); fallback(); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 });
  }
  $$('[data-send-loc]').forEach((b) => b.addEventListener('click', () => sendLocation(b)));

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#wa-form');
  const card = $('#formCard');
  if (form) {
    const fNombre = $('#f-nombre'), fServ = $('#f-servicio'), fUbic = $('#f-ubic'), fDet = $('#f-det');
    const note = $('#formNote');
    const setInvalid = (input, bad) => input.closest('.field').classList.toggle('invalid', bad);
    [fNombre, fServ].forEach((i) => i.addEventListener('input', () => { if (i.value.trim()) setInvalid(i, false); }));
    fServ.addEventListener('change', () => setInvalid(fServ, !fServ.value));

    $('#useLoc').addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (!navigator.geolocation) { note.textContent = 'Tu navegador no permite ubicarte. Escribe tu dirección.'; return; }
      b.textContent = 'Ubicando…';
      navigator.geolocation.getCurrentPosition((pos) => {
        fUbic.value = `https://maps.google.com/?q=${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
        fUbic.dispatchEvent(new Event('input'));
        b.textContent = 'Listo ✓';
      }, () => { b.textContent = 'Usar mi ubicación'; note.textContent = 'No pudimos ubicarte. Escribe tu dirección o la referencia.'; }, { enableHighAccuracy: true, timeout: 9000 });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const badN = !fNombre.value.trim(), badS = !fServ.value;
      setInvalid(fNombre, badN); setInvalid(fServ, badS);
      if (badN || badS) { note.textContent = 'Revisa los campos marcados.'; (badN ? fNombre : fServ).focus(); return; }
      note.textContent = '';
      const msg = `Hola, soy ${fNombre.value.trim()}. Necesito: ${fServ.value}. Mi ubicación: ${fUbic.value.trim() || 'te la comparto por aquí'}. Detalles: ${fDet.value.trim() || 'sin detalles por ahora'}.`;
      openWA(msg);
      card.classList.add('is-sent');
      $('#sent').setAttribute('aria-hidden', 'false');
    });
    $('#sentReset').addEventListener('click', () => {
      card.classList.remove('is-sent');
      $('#sent').setAttribute('aria-hidden', 'true');
      form.reset();
    });
  }

  /* ---------- Slider "Desliza y pide tu grúa" ---------- */
  const handle = $('#slideHandle');
  const track = handle ? handle.closest('.slide-track') : null;
  if (handle && track) {
    let dragging = false, moved = false, startX = 0, x = 0, max = 1;
    const SLIDE_MSG = 'Hola, necesito una grúa ahora. Te escribo desde la página web.';
    const reset = () => {
      handle.classList.add('back'); x = 0; handle.style.translate = '0px 0'; track.style.setProperty('--sp', 0);
      setTimeout(() => handle.classList.remove('back'), 400);
    };
    handle.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false;
      max = Math.max(1, track.clientWidth - handle.offsetWidth - 8);
      startX = e.clientX - x;
      handle.classList.remove('back');
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      x = clamp(e.clientX - startX, 0, max);
      if (x > 6) moved = true;
      handle.style.translate = `${x}px 0`;
      track.style.setProperty('--sp', (x / max).toFixed(3));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      if (x / max >= .9) { openWA(SLIDE_MSG); }
      reset();
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); moved = false; return; }
      openWA(SLIDE_MSG); // Enter / Espacio / toque simple
    });
  }
})();
