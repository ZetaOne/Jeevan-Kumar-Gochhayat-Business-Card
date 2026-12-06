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

  /* ---------- odour plumes: puffs released intermittently from a source, carried
     by the wind, meandering and spreading as they go (as an insect meets them).
     Moving the pointer over the stage releases puffs of your own. */
  const cv = $('.flow');
  if (cv) {
    const ctx = cv.getContext('2d');
    const MAX = 1400;
    const SRC = [{ x: 0.03, y: 0.15, on: true, flip: 0 }, { x: 0.03, y: 0.85, on: false, flip: 0 }];   // two odour sources
    let W, H, D, t = 0, P = [];
    const resize = () => {
      const r = cv.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 2);
      cv.width = r.width * D; cv.height = r.height * D; W = cv.width; H = cv.height;
    };
    resize(); addEventListener('resize', resize);
    const puff = (x, y, hue = 0, vx = 0, vy = 0) => {
      if (P.length < MAX) P.push({ x, y, vx, vy, age: 0, life: 260 + Math.random() * 260, r0: 0.6 + Math.random() * 1.2, hue });
    };
    const step = () => {
      t += 1;
      // intermittent source: on/off bursts make the plume patchy, like real odour filaments
      for (const s of SRC) {
        if (--s.flip <= 0) { s.on = !s.on; s.flip = s.on ? 20 + Math.random() * 50 : 10 + Math.random() * 40; }
        if (s.on) for (let k = 0; k < 3; k++) puff(s.x, s.y + (Math.random() - .5) * 0.01);
      }
      const gust = 1 + 0.25 * Math.sin(t * 0.011);
      for (const p of P) {
        const ph = p.y < .5 ? 0 : 2.1;                    // the two plumes meander out of step
        const meander = 0.0022 * Math.sin(4.2 * p.x - 0.017 * t + ph) + 0.0011 * Math.sin(11 * p.x + 0.031 * t + 1.3 + ph);
        p.vx = p.vx * 0.94 + 0.06 * 0.0024 * gust;
        p.vy = p.vy * 0.94 + 0.06 * meander;
        p.x += p.vx + (Math.random() - .5) * 0.0009;      // turbulent diffusion
        p.y += p.vy + (Math.random() - .5) * (0.0016 + 0.0042 * p.x);   // spreads downstream
        p.age++;
      }
      P = P.filter(p => p.age < p.life && p.x < 1.08 && p.y > -0.1 && p.y < 1.1);
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        const f = p.age / p.life, r = (p.r0 + 34 * f) * D * (W / 1400 + .4);
        const a = 0.15 * Math.sin(Math.PI * Math.min(1, f * 1.6 + .05)) * (1 - f);
        ctx.fillStyle = p.hue ? `rgba(254,91,81,${a * 1.3})` : `rgba(226,180,106,${a})`;
        ctx.beginPath(); ctx.arc(p.x * W, p.y * H, r, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    const stage = $('.stage');
    stage.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      for (let k = 0; k < 2; k++) puff(x, y, 1, (Math.random() - .5) * 0.002, (Math.random() - .5) * 0.002);
    });
    if (still) { for (let i = 0; i < 420; i++) step(); draw(); }
    else {
      let vis = true;
      new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
      for (let i = 0; i < 300; i++) step();               // start with a plume already in the air
      const loop = () => { if (vis && !document.hidden) { step(); draw(); } requestAnimationFrame(loop); };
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

  /* ---------- repository cards: tilt and shine follow the pointer */
  $$('.rc').forEach(rc => {
    rc.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || still) return;
      const r = rc.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      rc.classList.add('tilting');
      rc.style.setProperty('--gx', `${px * 100}%`); rc.style.setProperty('--gy', `${py * 100}%`);
      rc.style.setProperty('--ty', `${(px - .5) * 16}deg`); rc.style.setProperty('--tx', `${-(py - .5) * 12}deg`);
    });
    rc.addEventListener('pointerleave', () => {
      rc.classList.remove('tilting');
      rc.style.setProperty('--ty', '0deg'); rc.style.setProperty('--tx', '0deg');
    });
  });

  /* ---------- ticker links to a repository card: bring that card up for a moment */
  $$('.tk').forEach(t => t.addEventListener('click', () => {
    const rc = $(t.getAttribute('href'));
    if (!rc || !rc.classList.contains('rc')) return;
    setTimeout(() => rc.focus({ preventScroll: true }), still ? 0 : 600);
  }));
})();
