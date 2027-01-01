/* Adegan pembuka bersama: amplop -> bunga memenuhi layar -> halaman terbuka */
(function () {
  const envelope = (open) => `<img class="env env-${open ? 'open' : 'closed'}" src="assets/img/env${open ? 'open' : 'closed'}.webp" alt="">`;

  const easeOut = (t) => 1 - Math.pow(1 - t, 2.4);
  const clamp = (v) => Math.max(0, Math.min(1, v));

  function burst({ set, size, origin, onReveal, onDone, waitTap, density = 0.45, sway = 3.14 }) {
    const cv = document.createElement('canvas');
    cv.className = 'bloom-canvas';
    document.body.appendChild(cv);
    const c = cv.getContext('2d'), dpr = Math.min(1.5, devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    c.scale(dpr, dpr);
    const step = size * density, items = [];
    let last = -1;
    for (let y = -step; y < H + step * 1.5; y += step) {
      for (let x = -step; x < W + step * 1.5; x += step) {
        const tx = x + (Math.random() - 0.5) * step * 0.9, ty = y + (Math.random() - 0.5) * step * 0.9;
        const dx = tx - origin.x, dy = ty - origin.y, d = Math.hypot(dx, dy) || 1;
        /* a: seberapa dekat ke tepi layar (0-1), untuk memulai sebagai gumpalan bulat */
        const a = Math.min(1, Math.max(Math.abs(dx) / (W / 2 + step), Math.abs(dy) / (H / 2 + step)));
        let k;
        do k = Math.floor(Math.random() * set.length); while (set[k].type === last);
        last = set[k].type;
        items.push({
          tx, ty, bx: (dx / d) * a * H * 0.62, by: (dy / d) * a * H * 0.62, f: set[k], rot: (Math.random() - 0.5) * 2 * sway, spin: (Math.random() - 0.5) * 0.9,
          s: size * (0.82 + Math.random() * 0.42), t0: Math.random() ** 1.15 * 2.2, ph: Math.random() * 6.28
        });
      }
    }
    items.sort((a, b) => a.t0 - b.t0);
    const GROW = 2.75, OUT = 1.7, start = performance.now();
    let revealed = false, HOLD = waitTap ? Infinity : 5.1;
    if (waitTap) {
      const b = document.createElement('button');
      b.className = 'reveal-btn';
      b.innerHTML = '<span>Tap to reveal</span>';
      setTimeout(() => {
        document.body.appendChild(b);
        b.focus({ preventScroll: true });
      }, 3100);
      b.onclick = () => {
        HOLD = (performance.now() - start) / 1000 + 0.05;
        b.remove();
      };
    }
    (function frame(now) {
      const t = Math.max(0, (now - start) / 1000), out = clamp((t - HOLD) / OUT);
      c.clearRect(0, 0, W, H);
      const gt = clamp(t / GROW), g = 0.05 + 0.95 * (gt * gt * (3 - 2 * gt) * 0.55 + gt * 0.45);
      for (const q of items) {
        const u = t - q.t0;
        if (u <= 0) continue;
        const p = clamp(u / GROW), sharp = clamp((u - 0.12) / 0.75) * (1 - clamp(out * 2.2));
        const a = clamp(u / 0.4), s = q.s * (0.35 + 0.65 * easeOut(clamp(u / 0.8))) * (0.5 + 0.5 * g) * (1 + out * 0.22);
        c.save();
        c.translate(origin.x + g * (q.bx * (1 - g) + (q.tx - origin.x) * g), origin.y + g * (q.by * (1 - g) + (q.ty - origin.y) * g) + Math.sin(t * 1.3 + q.ph) * 1.6);
        c.rotate(q.rot + q.spin * (1 - p) + Math.sin(t * 0.9 + q.ph) * 0.025);
        if (sharp < 1) {
          c.globalAlpha = a * (1 - sharp * sharp);
          c.drawImage(q.f.soft, -s / 2, -s / 2, s, s);
        }
        if (sharp > 0) {
          c.globalAlpha = a * sharp;
          c.drawImage(q.f.img, -s / 2, -s / 2, s, s);
        }
        c.restore();
      }
      cv.style.opacity = 1 - out * out * (3 - 2 * out);
      if (!revealed && t > HOLD - 0.3) {
        revealed = true;
        onReveal();
      }
      if (out < 1) requestAnimationFrame(frame);
      else {
        cv.remove();
        onDone && onDone();
      }
    })(start);
  }

  /* gambar bunga jadi + versi kabur (dibuat dengan mengecilkan lalu membesarkan) */
  const loadSet = (names) => Promise.all(names.map((n) => (loaded[n] ||= loadOne(n))));
  const loaded = {}, loadOne = async (n) => {
    const img = new Image();
    img.src = `assets/img/${n}.webp`;
    await img.decode();
    const mk = (s) => Object.assign(document.createElement('canvas'), { width: s, height: s });
    const a = mk(64), b = mk(20), soft = mk(128);
    a.getContext('2d').drawImage(img, 0, 0, 64, 64);
    b.getContext('2d').drawImage(a, 0, 0, 20, 20);
    const c = soft.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(b, 0, 0, 128, 128);
    return { type: n.replace(/\d/, ''), img, soft };
  };

  /* bunga meledak dari surat lalu jatuh ke bawah. Kecil dan cepat lewat, supaya suratnya tetap terbaca */
  let flowers = null, stopPop = null;
  window.popFlowers = async function (dialog) {
    if (!flowers || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const set = await flowers.catch(() => null);
    if (!set || !dialog.open) return;
    stopPop && stopPop();
    const cv = document.createElement('canvas');
    cv.className = 'pop-canvas';
    dialog.appendChild(cv);
    /* popover: tampil di atas dialog tanpa ikut tergulir */
    if (cv.showPopover) {
      cv.popover = 'manual';
      cv.showPopover();
    }
    const c = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, small = W < 640;
    cv.width = W * dpr;
    cv.height = H * dpr;
    c.scale(dpr, dpr);
    /* tiap jenis bunga dikecilkan sekali, dengan bayangan lembut */
    const sprites = [...new Map(set.map((f) => [f.img.src, f.img])).values()].map((img) => {
      const s = Object.assign(document.createElement('canvas'), { width: 220, height: 220 }), g = s.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.shadowColor = 'rgba(70,25,45,.35)';
      g.shadowBlur = 9;
      g.shadowOffsetY = 5;
      g.drawImage(img, 12, 10, 196, 196);
      return s;
    }).sort(() => Math.random() - 0.5);
    const PETAL = ['#f6b6c4', '#fbd257', '#c9b0ee', '#f79a4c', '#fff3e4', '#9db2ee', '#ef7f9d'], rnd = (a, b) => a + Math.random() * (b - a);
    const G = H * 0.72, cx = W / 2, cy = H * 0.46, wide = Math.min(W * 0.5, 620), items = [];
    /* tiga letupan: tengah, lalu kiri dan kanan */
    [[0, 0, small ? 18 : 32], [0.3, -0.24, small ? 9 : 16], [0.5, 0.24, small ? 9 : 16]].forEach(([t0, off, n]) => {
      for (let i = 0; i < n * 2; i++) {
        const petal = i >= n, up = rnd(0.62, 1.12);
        items.push({
          t0: t0 + Math.random() * 0.16, x: cx + off * wide, y: cy, vx: rnd(-1, 1) * wide * 0.95, vy: -H * up * 0.76, rot: rnd(0, 6.28), spin: rnd(-3.4, 3.4), ph: rnd(0, 6.28),
          s: petal ? rnd(9, 17) : rnd(small ? 34 : 44, small ? 66 : 92), img: petal ? null : sprites[items.length % sprites.length], col: PETAL[Math.floor(Math.random() * PETAL.length)], drag: petal ? 0.72 : 1
        });
      }
    });
    const start = performance.now();
    let on = true;
    const closed = () => { if (!dialog.open) stop(); };
    const stop = (stopPop = () => {
      if (!on) return;
      on = false;
      stopPop = null;
      cv.remove();
      dialog.removeEventListener('close', closed);
    });
    dialog.addEventListener('close', closed);
    (function frame(now) {
      if (!on) return;
      const t = Math.max(0, (now - start) / 1000);
      let alive = false;
      c.clearRect(0, 0, W, H);
      for (const q of items) {
        const u = t - q.t0;
        if (u < 0) { alive = true; continue; }
        /* meluncur cepat lalu melambat ke samping, jatuh oleh gravitasi */
        const x = q.x + q.vx * (1 - Math.exp(-1.5 * u)) + Math.sin(u * 2.2 + q.ph) * (q.img ? 7 : 20), y = q.y + q.vy * u + 0.5 * G * u * u * q.drag;
        if (y > H + q.s) continue;
        alive = true;
        const s = q.s * Math.min(1, 0.25 + u * 3.2);
        c.save();
        c.globalAlpha = Math.min(1, u * 7);
        c.translate(x, y);
        c.rotate(q.rot + q.spin * u);
        c.scale(1, q.img ? 0.82 + 0.18 * Math.cos(u * 2.6 + q.ph) : Math.cos(u * 5 + q.ph));
        if (q.img) c.drawImage(q.img, -s / 2, -s / 2, s, s);
        else {
          c.fillStyle = q.col;
          c.beginPath();
          c.moveTo(0, -s);
          c.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.6, s * 0.7, 0, s);
          c.bezierCurveTo(-s * 0.6, s * 0.7, -s * 0.9, -s * 0.5, 0, -s);
          c.fill();
        }
        c.restore();
      }
      if (alive && t < 9) requestAnimationFrame(frame);
      else stop();
    })(start);
  };

  /* opts: images atau palette, size(), onOpen (saat diketuk), onReveal (halaman tampil) */
  window.startGift = function ({ palette, images, size, onOpen, onReveal, ...look }) {
    const intro = document.createElement('div');
    intro.className = 'intro';
    intro.innerHTML = `<button class="env-btn" aria-label="Open the envelope">${envelope(false)}${envelope(true)}</button><p class="tap">Tap to open</p>`;
    document.body.appendChild(intro);
    document.body.classList.add('locked');
    const ready = images ? loadSet(images) : Flowers.makeSet(palette, 380);
    if (images) flowers = ready;
    const btn = intro.querySelector('button');
    const reveal = () => {
      intro.remove();
      document.body.classList.remove('locked');
      document.body.classList.add('revealed');
      scrollTo(0, 0);
      onReveal && onReveal();
    };
    btn.addEventListener('click', async () => {
      intro.classList.add('opening');
      onOpen && onOpen();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTimeout(reveal, 700);
      const [set] = await Promise.all([ready.catch(() => null), new Promise((f) => setTimeout(f, 780))]);
      if (!set) return reveal();
      const b = btn.getBoundingClientRect();
      setTimeout(() => intro.classList.add('gone'), 450);
      burst({ ...look, set, size: size(), origin: { x: b.left + b.width / 2, y: b.top + b.height / 2 }, onReveal: reveal });
    }, { once: true });
  };

  /* data kado: config.js, bisa ditimpa lewat #to=..&from=..&msg=.. */
  window.giftData = function (kind) {
    const d = { ...GIFTS[kind] }, h = new URLSearchParams(location.hash.slice(1));
    if (h.get('to')) d.to = h.get('to');
    if (h.get('from')) d.from = h.get('from');
    if (h.get('msg')) d.message = h.get('msg');
    else if (h.get('from') && d.signedMessage) d.message = d.signedMessage(d.from);
    /* kado untuk orang lain (lewat tautan) tidak ikut membawa surat, suara, dan foto pribadi */
    if (h.get('to') || h.get('from') || h.get('msg')) Object.assign(d, { solo: true, locked: '', voiceNote: '' });
    return d;
  };
  window.toast = function (text) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  };
  window.shareLink = async function (url, title) {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }); } catch (e) { /* dibatalkan */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch (e) {
      prompt('Copy this link:', url);
    }
  };
  window.envelopeSVG = envelope;
})();
