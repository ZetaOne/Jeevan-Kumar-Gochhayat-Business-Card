/* Jeevan Kumar Gochhayat · card: interactions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast */
  const toastEl = $('.toast');
  let toastT;
  const toast = msg => {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1800);
  };

  /* ---------- ticker: endless scroll, pauses on hover */
  const track = $('.track');
  if (track) {
    track.innerHTML += track.innerHTML;               // two copies for a seamless loop
    let x = 0, paused = false, last = performance.now();
    track.addEventListener('pointerenter', () => paused = true);
    track.addEventListener('pointerleave', () => paused = false);
    const tick = now => {
      const dt = Math.min(64, now - last); last = now;
      if (!paused && !still) {
        x -= dt * 0.035;
        const half = track.scrollWidth / 2;
        if (-x >= half) x += half;
        track.style.transform = `translateX(${x}px)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- flow field: particles following the van der Pol oscillator */
  const cv = $('.flow');
  if (cv) {
    const ctx = cv.getContext('2d');
    const MU = 0.55, N = 260;
    let W, H, S, P = [];
    const seed = () => ({ x: (Math.random() - .5) * 6, y: (Math.random() - .5) * 6, age: Math.random() * 400 | 0 });
    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      cv.width = r.width * d; cv.height = r.height * d; W = cv.width; H = cv.height;
      S = Math.min(W, H) / 7.2;
      ctx.fillStyle = '#0b0b0a'; ctx.fillRect(0, 0, W, H);
    };
    resize(); addEventListener('resize', resize);
    P = Array.from({ length: N }, seed);
    const toPx = p => [W / 2 + p.x * S, H / 2 - p.y * S * 0.82];
    const step = (n) => {
      ctx.fillStyle = 'rgba(11,11,10,0.075)'; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = Math.max(1, W / 1400); ctx.strokeStyle = 'rgba(226,180,106,0.55)';
      ctx.beginPath();
      for (const p of P) {
        const [x0, y0] = toPx(p);
        for (let k = 0; k < n; k++) {                 // Euler is fine for a picture
          const dx = p.y, dy = MU * (1 - p.x * p.x) * p.y - p.x, h = 0.012;
          p.x += h * dx; p.y += h * dy;
        }
        const [x1, y1] = toPx(p);
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
        if (++p.age > 520 || Math.abs(p.x) > 6 || Math.abs(p.y) > 6) Object.assign(p, seed(), { age: 0 });
      }
      ctx.stroke();
    };
    if (still) { for (let i = 0; i < 200; i++) step(1); }
    else {
      let vis = true;
      new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
      const loop = () => { if (vis && !document.hidden) step(1); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  /* ---------- the card: tilt, drag to turn, click / keys to flip */
  const c3 = $('.card3d'), count = $('.count');
  let flipped = false, flip = 0;
  const setFlip = f => {
    flipped = f; flip = f ? 180 : 0;
    c3.style.setProperty('--flip', flip + 'deg'); c3.style.setProperty('--ry', '0deg');
    c3.setAttribute('aria-pressed', String(f));
    if (count) count.textContent = f ? 'back' : 'front';
  };
  const doFlip = () => setFlip(!flipped);

  let down = null, moved = false;
  c3.addEventListener('pointerdown', e => {
    if (e.target.closest('a')) return;               // let links on the card work
    down = { x: e.clientX, y: e.clientY }; moved = false;
    c3.setPointerCapture(e.pointerId);
  });
  c3.addEventListener('pointermove', e => {
    const r = c3.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c3.style.setProperty('--gx', `${px * 100}%`); c3.style.setProperty('--gy', `${py * 100}%`);
    $$('.face', c3).forEach(f => { f.style.setProperty('--gx', `${(flipped ? 1 - px : px) * 100}%`); f.style.setProperty('--gy', `${py * 100}%`); });
    if (down) {
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 6) { moved = true; c3.classList.add('drag'); }
      c3.style.setProperty('--ry', `${dx * 0.45}deg`);
      c3.style.setProperty('--rx', `${-(e.clientY - down.y) * 0.08}deg`);
    } else if (!still && e.pointerType === 'mouse') {
      c3.classList.add('tilting');
      c3.style.setProperty('--ry', `${(px - .5) * 14}deg`);
      c3.style.setProperty('--rx', `${-(py - .5) * 10}deg`);
    }
  });
  const end = e => {
    if (!down) return;
    const dx = e.clientX - down.x;
    down = null; c3.classList.remove('drag', 'tilting');
    c3.style.setProperty('--rx', '0deg');
    if (!moved) doFlip();
    else if (Math.abs(dx * 0.45) > 70) setFlip(!flipped);
    else c3.style.setProperty('--ry', '0deg');
  };
  c3.addEventListener('pointerup', end);
  c3.addEventListener('pointercancel', end);
  c3.addEventListener('pointerleave', () => {
    if (down) return;
    c3.classList.remove('tilting');
    c3.style.setProperty('--rx', '0deg'); c3.style.setProperty('--ry', '0deg');
  });
  if (location.hash === '#back') {                  // shareable: ...#back opens on the links side
    c3.classList.add('instant'); setFlip(true);
    requestAnimationFrame(() => requestAnimationFrame(() => c3.classList.remove('instant')));
  }
  c3.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doFlip(); }
  });

  /* ---------- keyboard: arrows / F flip, C W A jump */
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'arrowright' || k === 'f') { e.preventDefault(); doFlip(); return; }
    const nav = $(`.topnav a[data-key="${k}"]`);
    if (nav) { e.preventDefault(); $(nav.getAttribute('href')).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
  });

  /* ---------- action pills */
  $$('[data-act]').forEach(b => b.addEventListener('click', async () => {
    if (b.dataset.act === 'flip') return doFlip();
    if (b.dataset.act === 'share') {
      const url = location.href.split('#')[0];
      if (navigator.share) { try { await navigator.share({ title: 'Jeevan Kumar Gochhayat', url }); } catch (_) {} return; }
      try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (_) { prompt('Copy this link', url); }
    }
  }));

  /* ---------- shelf: on touch, first tap takes the book out, second opens it */
  const touch = matchMedia('(hover: none)').matches;
  const shelf = $('.shelf');
  if (!touch && shelf && shelf.firstElementChild) {   // one book out by default on desktop
    shelf.firstElementChild.classList.add('open');
    shelf.addEventListener('pointerenter', () => $$('.sb.open').forEach(o => o.classList.remove('open')), { once: true });
  }
  $$('.sb').forEach(sb => sb.addEventListener('click', e => {
    if (!touch || sb.classList.contains('open')) return;
    e.preventDefault();
    $$('.sb.open').forEach(o => o.classList.remove('open'));
    sb.classList.add('open');
  }));

  /* ---------- ticker links highlight the matching spine */
  $$('.tk').forEach(t => t.addEventListener('click', () => {
    const sb = $(t.getAttribute('href'));
    if (!sb) return;
    $$('.sb.open').forEach(o => o.classList.remove('open'));
    setTimeout(() => sb.classList.add('open'), still ? 0 : 500);
    setTimeout(() => sb.classList.remove('open'), 4500);
  }));
})();
