/* Adegan pembuka bersama: amplop -> bunga memenuhi layar -> halaman terbuka */
(function () {
  const envelope = (open) => `<img class="env env-${open ? 'open' : 'closed'}" src="assets/img/env${open ? 'open' : 'closed'}.webp" alt="">`;

  const easeOut = (t) => 1 - Math.pow(1 - t, 2.4);
  const clamp = (v) => Math.max(0, Math.min(1, v));

  /* jam animasi yang tidak melompat kalau browser sempat tersendat */
  const clock = () => {
    let t = 0, last = 0;
    return (now) => {
      t += last ? Math.min(0.09, Math.max(0, now - last) / 1000) : 0;
      last = now;
      return t;
    };
  };
  const nextFrame = () => new Promise((f) => requestAnimationFrame(f));
  const layer = (W, H, dpr) => {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    c.scale(dpr, dpr);
    return [cv, c];
  };

  function burst({ set, size, origin, onReveal, onDone, onCovered, waitTap, density = 0.45, sway = 3.14 }) {
    const W = innerWidth, H = innerHeight;
    let dpr = Math.min(1.5, devicePixelRatio || 1), frames = 0, first = 0;
    /* dua lapis: bunga yang sudah mekar ditempel sekali di bawah, hanya yang masih bergerak digambar ulang */
    const box = document.createElement('div'), [still, sc] = layer(W, H, dpr), [cv, c] = layer(W, H, dpr);
    box.className = 'bloom-canvas';
    box.append(still, cv);
    document.body.appendChild(box);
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
    const GROW = 2.75, LIVE = 12, start = performance.now();
    let HOLD = waitTap ? Infinity : 5.1, pasted = 0, covered = false;
    if (waitTap) {
      const b = document.createElement('button');
      b.className = 'reveal-btn';
      b.innerHTML = '<span>Tap to reveal</span>';
      setTimeout(() => {
        document.body.appendChild(b);
        b.focus({ preventScroll: true });
      }, 3100);
      b.onclick = () => {
        HOLD = 0;
        b.remove();
      };
    }
    const draw = (g, q, t) => {
      const u = t - q.t0;
      if (u <= 0) return;
      const gt = clamp(t / GROW), k = 0.05 + 0.95 * (gt * gt * (3 - 2 * gt) * 0.55 + gt * 0.45);
      const p = clamp(u / GROW), sharp = clamp((u - 0.12) / 0.75), a = clamp(u / 0.4), s = q.s * (0.35 + 0.65 * easeOut(clamp(u / 0.8))) * (0.5 + 0.5 * k);
      const x = origin.x + k * (q.bx * (1 - k) + (q.tx - origin.x) * k), y = origin.y + k * (q.by * (1 - k) + (q.ty - origin.y) * k) + Math.sin(t * 1.3 + q.ph) * 1.6;
      if (x < -s * 0.7 || y < -s * 0.7 || x > W + s * 0.7 || y > H + s * 0.7) return;
      const r = q.rot + q.spin * (1 - p) + Math.sin(t * 0.9 + q.ph) * 0.025;
      q.at = { x, y, r, s };
      const cos = Math.cos(r) * dpr, sin = Math.sin(r) * dpr;
      g.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
      if (sharp < 1) {
        g.globalAlpha = a * (1 - sharp * sharp);
        g.drawImage(q.f.soft, -s / 2, -s / 2, s, s);
      }
      if (sharp > 0) {
        g.globalAlpha = a * sharp;
        g.drawImage(q.f.img, -s / 2, -s / 2, s, s);
      }
    };
    /* semua bunga berjatuhan ke bawah dan halaman terlihat di baliknya */
    async function leave() {
      const t = (performance.now() - start) / 1000;
      for (; pasted < items.length; pasted++) draw(sc, items[pasted], t);
      cv.style.visibility = 'hidden';
      /* halaman disiapkan dulu di balik bunga yang diam, supaya jedanya tidak terlihat */
      onReveal();
      await nextFrame();
      await nextFrame();
      const G = H * 2.3, pieces = items.filter((q) => q.at).map((q) => ({
        ...q.at, img: q.f.img, h: q.s * 0.62,
        /* yang di bawah lepas lebih dulu, lalu menyusul ke atas */
        wait: 0.16 * (1 - clamp(q.at.y / H)) + Math.random() ** 1.6 * 0.5, vx: (Math.random() - 0.5) * W * 0.16, vy: -H * Math.random() * 0.12, turn: (Math.random() - 0.5) * 2.6
      }));
      const time = clock();
      requestAnimationFrame(function fall(now) {
        const t = time(now);
        let alive = false;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = 1;
        c.clearRect(0, 0, cv.width, cv.height);
        for (const q of pieces) {
          const u = Math.max(0, t - q.wait), y = q.y + q.vy * u + 0.5 * G * u * u;
          if (y > H + q.h) continue;
          alive = true;
          const r = q.r + q.turn * u, cos = Math.cos(r) * dpr, sin = Math.sin(r) * dpr;
          c.setTransform(cos, sin, -sin, cos, (q.x + q.vx * u) * dpr, y * dpr);
          c.drawImage(q.img, -q.s / 2, -q.s / 2, q.s, q.s);
        }
        if (still.isConnected) {
          cv.style.visibility = '';
          still.remove();
        }
        if (alive) return requestAnimationFrame(fall);
        box.remove();
        onDone && onDone();
      });
    }
    (function frame(now) {
      const t = Math.max(0, (now - start) / 1000);
      if (t > HOLD) return leave();
      /* HP yang lambat: gambar dengan resolusi lebih rendah supaya tetap mulus */
      if (++frames === 12) first = t;
      if (frames === 24 && (t - first) / 12 > 0.024 && !pasted) {
        dpr = Math.min(dpr, 1) * 0.8;
        for (const k of [still, cv]) {
          k.width = Math.round(W * dpr);
          k.height = Math.round(H * dpr);
        }
      }
      if (t > GROW) {
        for (let n = 0; n < 5 && pasted < items.length - (waitTap ? LIVE : 0) && t - items[pasted].t0 > GROW; n++) draw(sc, items[pasted++], t);
        if (!covered && pasted >= items.length - LIVE) {
          covered = true;
          onCovered && onCovered();
        }
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, cv.width, cv.height);
      for (let i = pasted; i < items.length; i++) draw(c, items[i], t);
      requestAnimationFrame(frame);
    })(start);
  }

  /* gambar bunga jadi + versi kabur (dibuat dengan mengecilkan lalu membesarkan) */
  const loaded = {}, loadOne = async (n) => {
    const img = new Image();
    img.src = `assets/img/${n}.webp`;
    await img.decode();
    /* bitmap: sudah terurai, jadi tidak ada jeda saat pertama kali digambar */
    const bmp = window.createImageBitmap ? await createImageBitmap(img).catch(() => img) : img;
    const mk = (s) => Object.assign(document.createElement('canvas'), { width: s, height: s });
    const a = mk(64), b = mk(20), soft = mk(128);
    a.getContext('2d').drawImage(bmp, 0, 0, 64, 64);
    b.getContext('2d').drawImage(a, 0, 0, 20, 20);
    const c = soft.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(b, 0, 0, 128, 128);
    return { type: n.replace(/\d/, ''), img: bmp, soft };
  };
  const loadSet = (names) => Promise.all(names.map((n) => (loaded[n] ||= loadOne(n))));

  /* ---------- bunga meledak dari surat lalu jatuh ke bawah. Kecil dan cepat lewat, supaya suratnya tetap terbaca ---------- */
  const idle = window.requestIdleCallback ? () => new Promise((f) => requestIdleCallback(f, { timeout: 400 })) : () => new Promise((f) => setTimeout(f, 40));
  const PETAL = ['#f6b6c4', '#fbd257', '#c9b0ee', '#f79a4c', '#fff3e4', '#9db2ee', '#ef7f9d'], CELL = 160, COLS = 6;
  let flowers = null, stopPop = null, sheet = null;
  /* semua bunga kecil dan kelopak di satu lembar gambar, dicicil saat browser senggang */
  const makeSheet = () => (sheet ||= (async () => {
    const all = [...new Set(await flowers)], cv = document.createElement('canvas'), n = all.length;
    cv.width = COLS * CELL;
    cv.height = Math.ceil((n + PETAL.length) / COLS) * CELL;
    const g = cv.getContext('2d'), at = (i) => [(i % COLS) * CELL, Math.floor(i / COLS) * CELL];
    g.imageSmoothingQuality = 'high';
    for (let i = 0; i < n + PETAL.length; i++) {
      await idle();
      const [x, y] = at(i);
      g.save();
      g.translate(x, y);
      if (i < n) {
        g.shadowColor = 'rgba(70,25,45,.35)';
        g.shadowBlur = 6;
        g.shadowOffsetY = 4;
        g.drawImage(all[i].img, 9, 7, 142, 142);
      } else {
        g.translate(CELL / 2, CELL / 2);
        g.fillStyle = PETAL[i - n];
        g.beginPath();
        g.moveTo(0, -72);
        g.bezierCurveTo(65, -36, 43, 50, 0, 72);
        g.bezierCurveTo(-43, 50, -65, -36, 0, -72);
        g.fill();
      }
      g.restore();
    }
    return { cv, at, n };
  })().catch((e) => { sheet = null; throw e; }));

  window.popFlowers = async function (dialog) {
    if (!flowers || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const art = await makeSheet().catch(() => null);
    /* biarkan suratnya tampil dulu, baru bunganya meledak */
    await nextFrame();
    await nextFrame();
    if (!art || !dialog.open) return;
    stopPop && stopPop();
    const W = innerWidth, H = innerHeight, small = W < 640, dpr = Math.min(1.5, devicePixelRatio || 1), [cv, c] = layer(W, H, dpr);
    cv.className = 'pop-canvas';
    dialog.appendChild(cv);
    /* popover: tampil di atas dialog tanpa ikut tergulir */
    if (cv.showPopover) {
      cv.popover = 'manual';
      cv.showPopover();
    }
    const rnd = (a, b) => a + Math.random() * (b - a), order = Array.from({ length: art.n }, (_, i) => i).sort(() => Math.random() - 0.5);
    const G = H * 0.72, cx = W / 2, cy = H * 0.46, wide = Math.min(W * 0.5, 620), items = [];
    /* tiga letupan: tengah, lalu kiri dan kanan */
    [[0, 0, small ? 18 : 32], [0.3, -0.24, small ? 9 : 16], [0.5, 0.24, small ? 9 : 16]].forEach(([t0, off, n]) => {
      for (let i = 0; i < n * 2; i++) {
        const petal = i >= n, up = rnd(0.62, 1.12), [sx, sy] = art.at(petal ? art.n + Math.floor(Math.random() * PETAL.length) : order[items.length % art.n]);
        items.push({
          t0: t0 + Math.random() * 0.16, x: cx + off * wide, y: cy, vx: rnd(-1, 1) * wide * 0.95, vy: -H * up * 0.76, rot: rnd(0, 6.28), spin: rnd(-3.4, 3.4), ph: rnd(0, 6.28),
          s: petal ? rnd(20, 38) : rnd(small ? 34 : 44, small ? 66 : 92), petal, sx, sy, drag: petal ? 0.72 : 1
        });
      }
    });
    let on = true;
    const time = clock();
    const closed = () => { if (!dialog.open) stop(); };
    const stop = (stopPop = () => {
      if (!on) return;
      on = false;
      stopPop = null;
      cv.remove();
      dialog.removeEventListener('close', closed);
    });
    dialog.addEventListener('close', closed);
    requestAnimationFrame(function frame(now) {
      if (!on) return;
      const t = time(now);
      let alive = false;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      for (const q of items) {
        const u = t - q.t0;
        if (u < 0) { alive = true; continue; }
        /* meluncur cepat lalu melambat ke samping, jatuh oleh gravitasi */
        const x = q.x + q.vx * (1 - Math.exp(-1.5 * u)) + Math.sin(u * 2.2 + q.ph) * (q.petal ? 20 : 7), y = q.y + q.vy * u + 0.5 * G * u * u * q.drag;
        if (y > H + q.s) continue;
        alive = true;
        if (y < -q.s) continue;
        const s = q.s * Math.min(1, 0.25 + u * 3.2), r = q.rot + q.spin * u, cos = Math.cos(r) * dpr, sin = Math.sin(r) * dpr, flip = q.petal ? Math.cos(u * 5 + q.ph) : 0.82 + 0.18 * Math.cos(u * 2.6 + q.ph);
        c.globalAlpha = Math.min(1, u * 7);
        c.setTransform(cos, sin, -sin * flip, cos * flip, x * dpr, y * dpr);
        c.drawImage(art.cv, q.sx, q.sy, CELL, CELL, -s / 2, -s / 2, s, s);
      }
      if (alive && t < 9) requestAnimationFrame(frame);
      else stop();
    });
  };

  /* opts: images atau palette, size(), onOpen (saat diketuk), onWarm (halaman disiapkan di balik bunga), onReveal (halaman tampil), onDone (bunga sudah habis) */
  window.startGift = function ({ palette, images, size, onOpen, onWarm, onReveal, onDone, ...look }) {
    const intro = document.createElement('div');
    intro.className = 'intro';
    intro.innerHTML = `<button class="env-btn" aria-label="Open the envelope">${envelope(false)}${envelope(true)}</button><p class="tap">Tap to open</p>`;
    document.body.appendChild(intro);
    document.body.classList.add('locked');
    const page = document.querySelector('.page'), btn = intro.querySelector('button');
    if (page) page.inert = true;
    /* amplop diunduh lebih dulu, bunganya menyusul */
    const envs = Promise.race([Promise.all([...intro.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))), new Promise((f) => setTimeout(f, 1500))]);
    const ready = images ? envs.then(() => loadSet(images)) : Flowers.makeSet(palette, 380);
    ready.catch(() => {});
    if (images) flowers = ready;
    let warmed = false;
    const warm = () => {
      if (warmed) return;
      warmed = true;
      document.body.classList.add('warm');
      onWarm && onWarm();
    };
    const reveal = () => {
      warm();
      intro.remove();
      document.body.classList.remove('locked', 'warm');
      document.body.classList.add('revealed');
      if (page) page.inert = false;
      scrollTo(0, 0);
      onReveal && onReveal();
    };
    btn.addEventListener('click', async () => {
      intro.classList.add('opening');
      onOpen && onOpen();
      const done = () => {
        if (images) makeSheet().catch(() => {});
        onDone && onDone();
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTimeout(() => { reveal(); done(); }, 700);
      const [set] = await Promise.all([ready.catch(() => null), new Promise((f) => setTimeout(f, 780))]);
      if (!set) { reveal(); return done(); }
      const b = btn.getBoundingClientRect();
      setTimeout(() => intro.classList.add('gone'), 450);
      burst({ ...look, set, size: size(), origin: { x: b.left + b.width / 2, y: b.top + b.height / 2 }, onCovered: warm, onReveal: reveal, onDone: done });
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
