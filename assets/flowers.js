/* Bunga cat air prosedural: setiap bunga digambar ke canvas, tanpa file gambar. */
(function () {
  const TAU = Math.PI * 2;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h || w;
    return c;
  }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  function petalPath(c, L, W, kind, w1, w2) {
    c.beginPath();
    c.moveTo(0, 0);
    if (kind === 'point') {
      c.bezierCurveTo(-W * 0.75, -L * 0.3, -W * 0.5 * w1, -L * 0.78, 0, -L);
      c.bezierCurveTo(W * 0.5 * w2, -L * 0.78, W * 0.75, -L * 0.3, 0, 0);
    } else {
      const dip = kind === 'notch' ? 0.88 : 1.02;
      c.bezierCurveTo(-W * 0.3, -L * 0.15, -W * 0.72 * w1, -L * 0.62, -W * 0.36, -L * 0.93);
      c.bezierCurveTo(-W * 0.22, -L * 1.05 * w1, -W * 0.1, -L * dip, 0, -L * dip);
      c.bezierCurveTo(W * 0.1, -L * dip, W * 0.22, -L * 1.05 * w2, W * 0.36, -L * 0.93);
      c.bezierCurveTo(W * 0.72 * w2, -L * 0.62, W * 0.3, -L * 0.15, 0, 0);
    }
    c.closePath();
  }

  /* cols: [pangkal, tengah, ujung] */
  function petal(c, r, rot, L, W, kind, cols, o = {}) {
    const w1 = 0.92 + r() * 0.16, w2 = 0.92 + r() * 0.16;
    c.save();
    c.rotate(rot);
    if (o.off) c.translate(0, -o.off);
    c.shadowColor = rgba(o.shadowColor || mix(cols[0], '#2a0b12', 0.5), o.shadow ?? 0.4);
    c.shadowBlur = L * 0.11;
    c.shadowOffsetY = L * 0.025;
    const g = c.createLinearGradient(0, 0, 0, -L);
    const j = (r() - 0.5) * 0.14;
    g.addColorStop(0, cols[0]);
    g.addColorStop(Math.min(0.9, (o.mid ?? 0.5) + j), cols[1]);
    g.addColorStop(1, cols[2]);
    petalPath(c, L, W, kind, w1, w2);
    c.fillStyle = g;
    c.fill();
    c.shadowColor = 'transparent';
    c.clip();

    const dir = r() < 0.5 ? -1 : 1;
    const s = c.createLinearGradient(-W * 0.55 * dir, 0, W * 0.55 * dir, 0);
    s.addColorStop(0, rgba(mix(cols[0], '#3a1020', 0.2), 0.42));
    s.addColorStop(0.45, rgba(cols[1], 0));
    s.addColorStop(1, 'rgba(255,255,255,.17)');
    c.fillStyle = s;
    c.fillRect(-W, -L * 1.1, W * 2, L * 1.2);

    const n = o.veins ?? 9;
    c.lineWidth = Math.max(0.5, L * 0.007);
    for (let i = 0; i < n; i++) {
      const u = (i / Math.max(1, n - 1) - 0.5) * 2;
      c.strokeStyle = r() < 0.6 ? rgba(cols[0], 0.13 + r() * 0.13) : `rgba(255,255,255,${0.08 + r() * 0.14})`;
      c.beginPath();
      c.moveTo(u * W * 0.05, -L * 0.05);
      c.quadraticCurveTo(u * W * 0.58, -L * 0.5, u * W * 0.4, -L * (0.82 + r() * 0.16));
      c.stroke();
    }
    petalPath(c, L, W, kind, w1, w2);
    c.strokeStyle = rgba(mix(cols[2], '#ffffff', 0.45), (o.rim ?? 0.5) * 0.5);
    c.lineWidth = L * 0.045;
    c.stroke();
    c.strokeStyle = rgba(mix(cols[0], '#40101c', 0.2), 0.28);
    c.lineWidth = L * 0.008;
    c.stroke();
    c.restore();
  }

  function ring(c, r, n, L, W, kind, cols, o = {}) {
    const start = o.start ?? r() * TAU;
    for (let i = 0; i < n; i++) {
      const k = 1 + (r() - 0.5) * (o.jit ?? 0.14);
      petal(c, r, start + (i / n) * TAU + (r() - 0.5) * (o.rjit ?? 0.16), L * k, W * k, kind, cols, o);
    }
  }
  function dots(c, r, n, rad, size, colors) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, d = Math.sqrt(i / n) * rad;
      c.fillStyle = colors[Math.floor(r() * colors.length)];
      c.beginPath();
      c.arc(Math.cos(a) * d, Math.sin(a) * d, size * (0.7 + r() * 0.6), 0, TAU);
      c.fill();
    }
  }
  function stamens(c, r, n, L, stem, tip, size) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r() * 0.3, l = L * (0.55 + r() * 0.45);
      const x = Math.cos(a) * l, y = Math.sin(a) * l;
      c.strokeStyle = stem;
      c.lineWidth = size * 0.45;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(x * 0.5 + y * 0.12, y * 0.5 - x * 0.12, x, y);
      c.stroke();
      c.fillStyle = tip;
      c.beginPath();
      c.ellipse(x, y, size * 1.25, size * 0.7, a + 1.2, 0, TAU);
      c.fill();
    }
  }

  /* R = jari-jari bunga */
  const DRAW = {
    rose(c, r, R, [deep, mid, light]) {
      const Ls = [1, 0.88, 0.76, 0.64, 0.52, 0.41, 0.31, 0.22];
      const ns = [6, 6, 5, 5, 5, 4, 4, 3];
      Ls.forEach((l, i) => {
        const t = i / Ls.length;
        ring(c, r, ns[i], R * l, R * l * 1.2, i % 3 ? 'round' : 'notch',
          [mix(deep, '#3a0812', 0.1 + t * 0.12), mix(mid, deep, t * 0.4), mix(light, mid, t * 0.45)],
          { mid: 0.62, shadow: 0.5, rim: 0.6 - t * 0.2, rjit: 0.3 });
      });
      c.strokeStyle = rgba(mix(deep, '#3a0812', 0.3), 0.6);
      c.lineWidth = R * 0.018;
      c.beginPath();
      for (let a = 0; a < 11; a += 0.2) c.lineTo(Math.cos(a) * a * R * 0.012, Math.sin(a) * a * R * 0.012);
      c.stroke();
    },
    peony(c, r, R, [deep, mid, light]) {
      [[8, 1, 0.8], [7, 0.84, 0.72], [7, 0.67, 0.6], [6, 0.5, 0.48]].forEach(([n, l, w]) =>
        ring(c, r, n, R * l, R * w, 'notch', [deep, mid, light], { shadow: 0.36, mid: 0.42, rim: 0.7, jit: 0.24 }));
      stamens(c, r, 34, R * 0.27, '#d9a53a', '#c98a1d', R * 0.024);
      dots(c, r, 16, R * 0.09, R * 0.024, ['#b9b35a', '#8f8d3c', '#e0c65a']);
    },
    ruffle(c, r, R, [deep, mid, light]) {
      for (let i = 0; i < 8; i++) {
        const l = 1 - i * 0.115;
        ring(c, r, 13 - i, R * l, R * l * 0.52, 'notch',
          [deep, mix(mid, deep, i * 0.05), light], { shadow: 0.42, mid: 0.6, jit: 0.26, veins: 5, rjit: 0.35 });
      }
    },
    hydrangea(c, r, R, [deep, mid, light]) {
      const N = 52;
      for (let i = N; i >= 0; i--) {
        const a = i * 2.39996, d = Math.sqrt(i / N) * R * 0.8, t = d / R;
        c.save();
        c.translate(Math.cos(a) * d, Math.sin(a) * d);
        const tone = mix(mix(light, mid, r()), deep, t * t * 0.75);
        ring(c, r, 4, R * 0.2, R * 0.235, 'round', [mix(tone, deep, 0.45), tone, mix(tone, '#ffffff', 0.28)],
          { shadow: 0.4, veins: 3, rim: 0.35 });
        c.fillStyle = mix(light, '#fff6d8', 0.6);
        c.beginPath();
        c.arc(0, 0, R * 0.02, 0, TAU);
        c.fill();
        c.restore();
      }
    },
    lily(c, r, R, [deep, mid, light]) {
      const st = r() * TAU;
      for (const k of [0, 1]) {
        for (let i = 0; i < 3; i++) {
          const a = st + ((i * 2 + k) / 6) * TAU;
          petal(c, r, a, R, R * (k ? 0.52 : 0.42), 'point', [deep, mid, light], { shadow: 0.36, mid: 0.4, veins: 11 });
          c.save();
          c.rotate(a);
          c.strokeStyle = rgba(deep, 0.35);
          c.lineWidth = R * 0.02;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(0, -R * 0.82);
          c.stroke();
          c.fillStyle = rgba(mix(deep, '#7a1830', 0.6), 0.45);
          for (let s = 0; s < 14; s++) {
            c.beginPath();
            c.arc((r() - 0.5) * R * 0.2, -R * (0.15 + r() * 0.35), R * 0.009, 0, TAU);
            c.fill();
          }
          c.restore();
        }
      }
      stamens(c, r, 6, R * 0.5, '#e6d9a4', '#7b3520', R * 0.034);
    },
    plumeria(c, r, R, [deep, mid, light]) {
      const st = r() * TAU;
      for (let i = 0; i < 5; i++) {
        petal(c, r, st + (i / 5) * TAU, R, R * 0.82, 'round', [deep, mid, light], { shadow: 0.42, mid: 0.48, veins: 11, rim: 0.65, shadowColor: '#8a2f3c' });
      }
    },
    daisy(c, r, R, [deep, mid, light]) {
      ring(c, r, 15, R, R * 0.27, 'round', [deep, mid, light], { shadow: 0.3, veins: 4, rjit: 0.1 });
      ring(c, r, 14, R * 0.88, R * 0.26, 'round', [deep, mid, light], { shadow: 0.32, veins: 4, rjit: 0.1 });
      c.fillStyle = '#e39a12';
      c.beginPath();
      c.arc(0, 0, R * 0.25, 0, TAU);
      c.fill();
      dots(c, r, 110, R * 0.25, R * 0.02, ['#ffd23f', '#f7b81c', '#d98a0c', '#ffe27a']);
    },
    sunflower(c, r, R, [deep, mid, light]) {
      ring(c, r, 17, R, R * 0.32, 'point', [deep, mid, light], { shadow: 0.42, veins: 5 });
      ring(c, r, 16, R * 0.88, R * 0.3, 'point', [deep, mid, light], { shadow: 0.42, veins: 5 });
      c.fillStyle = '#3a1f10';
      c.beginPath();
      c.arc(0, 0, R * 0.36, 0, TAU);
      c.fill();
      dots(c, r, 200, R * 0.36, R * 0.018, ['#5b3218', '#7b4a20', '#2a150b', '#9a6428']);
    },
    anemone(c, r, R, [deep, mid, light]) {
      ring(c, r, 7, R, R * 0.8, 'round', [deep, mid, light], { shadow: 0.34, veins: 13 });
      ring(c, r, 6, R * 0.8, R * 0.72, 'round', [deep, mid, light], { shadow: 0.34, veins: 13 });
      stamens(c, r, 34, R * 0.31, '#3b2438', '#21121f', R * 0.02);
      c.fillStyle = '#24141f';
      c.beginPath();
      c.arc(0, 0, R * 0.13, 0, TAU);
      c.fill();
    },
    hibiscus(c, r, R, [deep, mid, light]) {
      ring(c, r, 5, R, R * 1.05, 'notch', [deep, mid, light], { shadow: 0.42, veins: 15, mid: 0.34 });
      c.save();
      c.rotate(r() * TAU);
      c.strokeStyle = '#f3c9a0';
      c.lineWidth = R * 0.05;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -R * 0.52);
      c.stroke();
      c.translate(0, -R * 0.43);
      dots(c, r, 26, R * 0.11, R * 0.024, ['#f6cf52', '#e8a92d']);
      c.restore();
    },
    iris(c, r, R, [deep, mid, light]) {
      ring(c, r, 5, R, R * 0.74, 'notch', [deep, mid, light], { shadow: 0.42, veins: 11 });
      ring(c, r, 3, R * 0.62, R * 0.52, 'round', [deep, mid, light], { shadow: 0.42 });
      dots(c, r, 16, R * 0.1, R * 0.028, ['#f6cf52', '#e8a92d']);
    },
    pansy(c, r, R) {
      const v = ['#3a2350', '#5c3d78', '#8468a0'], y = ['#4a2a18', '#f0d64a', '#f7ea9a'];
      petal(c, r, -0.5, R, R * 1.05, 'round', v, { veins: 13 });
      petal(c, r, 0.5, R, R * 1.05, 'round', v, { veins: 13 });
      petal(c, r, -1.65, R * 0.88, R * 0.95, 'round', y, { mid: 0.6, veins: 13 });
      petal(c, r, 1.65, R * 0.88, R * 0.95, 'round', y, { mid: 0.6, veins: 13 });
      petal(c, r, Math.PI, R * 0.86, R * 1.2, 'notch', y, { mid: 0.6, veins: 15 });
      dots(c, r, 10, R * 0.06, R * 0.03, ['#e8a92d', '#fff3b0']);
    }
  };

  /* bercak + sapuan kuas supaya terasa seperti lukisan */
  function painterly(c, r, S) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 26; i++) {
      const x = r() * S, y = r() * S, q = S * (0.05 + r() * 0.13);
      const g = c.createRadialGradient(x, y, 0, x, y, q);
      const lit = r() < 0.55;
      g.addColorStop(0, lit ? 'rgba(255,248,232,.17)' : 'rgba(110,30,50,.11)');
      g.addColorStop(1, lit ? 'rgba(255,248,232,0)' : 'rgba(110,30,50,0)');
      c.fillStyle = g;
      c.fillRect(x - q, y - q, q * 2, q * 2);
    }
    const l = c.createLinearGradient(0, 0, S, S);
    l.addColorStop(0, 'rgba(255,250,235,.2)');
    l.addColorStop(0.5, 'rgba(255,250,235,0)');
    l.addColorStop(1, 'rgba(90,20,45,.17)');
    c.fillStyle = l;
    c.fillRect(0, 0, S, S);
    c.restore();
  }

  function flower(type, cols, seed, S = 380) {
    const r = rng(seed), cv = canvas(S), c = cv.getContext('2d');
    c.translate(S / 2, S / 2);
    DRAW[type](c, r, S * 0.44, cols);
    painterly(c, r, S);
    return cv;
  }
  function blurred(src) {
    const s = 128, cv = canvas(s), c = cv.getContext('2d');
    c.filter = 'blur(5px)';
    c.drawImage(src, 5, 5, s - 10, s - 10);
    return cv;
  }

  const PALETTES = {
    mixed: [
      ['rose', ['#b3423f', '#de8078', '#f6c1b0']], ['rose', ['#8f1f28', '#c74440', '#e98573']],
      ['ruffle', ['#c2503f', '#ea8d74', '#f9c5ab']], ['ruffle', ['#a93b55', '#db7890', '#f3b6c0']],
      ['ruffle', ['#a86a14', '#dfa237', '#f6d488']], ['daisy', ['#d8d3bd', '#fbf8ee', '#ffffff']],
      ['daisy', ['#d8d3bd', '#fbf8ee', '#ffffff']], ['sunflower', ['#b8690c', '#eda91c', '#fbd355']],
      ['hydrangea', ['#4a66a8', '#7f9fd8', '#b8cdf2']], ['hydrangea', ['#5470b4', '#8cabdf', '#c4d6f5']],
      ['anemone', ['#c05a86', '#eba4bf', '#fbdbe2']], ['iris', ['#2c2470', '#4f45a8', '#8d86d6']],
      ['hibiscus', ['#a3212f', '#e0605f', '#f59d8c']], ['lily', ['#e3b06a', '#f8e3c0', '#fff6e6']],
      ['rose', ['#c4676c', '#eda89f', '#fbdccd']], ['peony', ['#e6cfa0', '#fbf3e0', '#ffffff']]
    ],
    pink: [
      ['rose', ['#b0346a', '#e0709b', '#f2a6bf']], ['rose', ['#bf5560', '#e88f92', '#f8c6bd']],
      ['rose', ['#c9486e', '#ea829d', '#f7bac3']], ['peony', ['#dcc08a', '#f6e9cb', '#fffaec']],
      ['peony', ['#dcc08a', '#f6e9cb', '#fffaec']], ['peony', ['#6d0a12', '#ad2024', '#d44a42']],
      ['hydrangea', ['#a4506f', '#de8296', '#f5b9b9']], ['lily', ['#e58a92', '#f7c3bd', '#fdeadd']],
      ['lily', ['#e9cf9e', '#f8ead0', '#fffaf0']], ['plumeria', ['#f8d29a', '#f4a097', '#e8788c']],
      ['ruffle', ['#c24c6c', '#ea8c9b', '#f8c2bf']], ['ruffle', ['#dfb98e', '#f6e0c4', '#fff6e8']]
    ]
  };

  /* dibuat bertahap agar halaman tidak macet */
  async function makeSet(name, S) {
    const out = [];
    let seed = name === 'pink' ? 900 : 100;
    for (const [type, cols] of PALETTES[name]) {
      for (let v = 0; v < 2; v++) {
        const img = flower(type, cols, seed++, S);
        out.push({ type, img, soft: blurred(img) });
        await new Promise((f) => setTimeout(f, 0));
      }
    }
    return out;
  }

  function leaf(c, r, x, y, rot, L, cols = ['#2f5a34', '#5d8a4a', '#94b56f']) {
    c.save();
    c.translate(x, y);
    petal(c, r, rot, L, L * 0.5, 'point', cols, { shadow: 0.25, veins: 7, rim: 0.2 });
    c.restore();
  }

  /* buket berbungkus kertas kraft. list: [type, cols, x, y, diameter] pada bidang 400x720 */
  function bouquet(list, ribbon = ['#2d6a68', '#4f9490', '#86bdb6']) {
    const k = 1.6, cv = canvas(400 * k, 720 * k), c = cv.getContext('2d'), r = rng(77);
    c.scale(k, k);
    const shape = (pts, cols, x0, x1) => {
      c.beginPath();
      pts.forEach((p, i) => (i ? (p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p)) : c.moveTo(...p)));
      c.closePath();
      const g = c.createLinearGradient(x0, 0, x1, 0);
      cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q));
      c.fillStyle = g;
      c.shadowColor = 'rgba(90,55,20,.32)';
      c.shadowBlur = 9 * k;
      c.shadowOffsetY = 3 * k;
      c.fill();
      c.shadowColor = 'transparent';
      c.save();
      c.clip();
      for (let i = 0; i < 30; i++) {
        const x = r() * 400, y = r() * 720, q = 20 + r() * 60;
        const b = c.createRadialGradient(x, y, 0, x, y, q);
        const t = r() < 0.5 ? '255,238,205' : '140,90,45';
        b.addColorStop(0, `rgba(${t},.17)`);
        b.addColorStop(1, `rgba(${t},0)`);
        c.fillStyle = b;
        c.fillRect(x - q, y - q, q * 2, q * 2);
      }
      c.restore();
      c.strokeStyle = 'rgba(120,78,38,.45)';
      c.lineWidth = 1.2;
      c.stroke();
    };
    shape([[200, 14], [252, 60, 318, 118], [352, 250], [296, 330], [104, 330], [48, 250], [82, 118], [148, 60, 200, 14]], ['#c69a66', '#e0bd8c', '#c0925c'], 60, 340);
    [[52, 235, -2.1], [70, 258, -2.5], [348, 235, 2.1], [330, 258, 2.5], [140, 258, -2.8], [262, 260, 2.8]].forEach(([x, y, a]) => leaf(c, r, x, y, a, 62));
    list.forEach(([type, cols, x, y, d], i) => c.drawImage(flower(type, cols, 300 + i * 7, 340), x - d / 2, y - d / 2, d, d));
    shape([[66, 238], [90, 262, 120, 268], [166, 300, 200, 296], [238, 300, 282, 268], [312, 262, 334, 238], [318, 380, 226, 508], [174, 508], [84, 380, 66, 238]],
      ['#bd8f58', '#dfbb88', '#cfa570', '#ecce9f', '#c39660'], 70, 330);
    c.strokeStyle = 'rgba(120,78,38,.3)';
    c.lineWidth = 2;
    [[112, 285, 150, 410, 184, 500], [166, 304, 182, 410, 196, 500], [240, 302, 222, 410, 206, 500], [292, 280, 258, 400, 216, 500]].forEach((q) => {
      c.beginPath();
      c.moveTo(q[0], q[1]);
      c.quadraticCurveTo(...q.slice(2));
      c.stroke();
    });
    shape([[172, 500], [228, 500], [240, 600, 268, 698], [228, 690, 208, 704], [160, 706, 132, 694], [160, 600, 172, 500]], ['#b98a54', '#e2c08e', '#c99f69'], 130, 270);
    const loop = (pts) => shape(pts, [ribbon[0], ribbon[2], ribbon[1]], 110, 290);
    loop([[196, 506], [168, 560, 150, 636], [166, 626], [180, 640], [196, 570, 204, 508]]);
    loop([[204, 506], [236, 560, 250, 628], [234, 620], [220, 636], [208, 570, 198, 508]]);
    loop([[200, 502], [140, 446, 110, 478], [104, 528, 200, 508]]);
    loop([[200, 502], [260, 446, 290, 478], [296, 528, 200, 508]]);
    loop([[186, 490], [214, 490], [216, 518], [184, 518]]);
    return cv;
  }

  window.Flowers = { rng, canvas, flower, makeSet, petal, leaf, bouquet, mix, rgba, PALETTES };
})();
