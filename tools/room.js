/* Lukisan kamar merah muda, bidang gambar 1186 x 670 */
function paintRoom(W, H) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), k = W / 1186;
  cv.width = W;
  cv.height = H;
  c.scale(k, k);
  let sd = 11;
  const r = () => { sd = (sd + 0x6d2b79f5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = (a, b) => a + (b - a) * r(), pick = (a) => a[Math.floor(r() * a.length)];
  const soft = (px) => (c.filter = px ? `blur(${px * k}px)` : 'none');
  const grad = (x0, y0, x1, y1, cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); return g; };
  const poly = (pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };

  /* dinding */
  c.fillStyle = grad(0, 0, 1186, 0, ['#ead0b8', '#efdac3', '#efdcc6', '#eedbc5', '#e4c8b0']);
  c.fillRect(0, 0, 1186, 670);
  soft(30);
  [[1000, 40, 170, '#dfbca5', .5], [1170, 330, 130, '#cfa78c', .4], [900, 330, 150, '#f1e1cd', .8], [1010, 560, 120, '#e4b9a2', .55], [1160, 620, 140, '#c79f85', .5], [1070, 200, 80, '#e6bfa9', .6], [960, 420, 120, '#f0dec8', .7]].forEach(([x, y, q, col, a]) => {
    c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, q, q * 0.75, 0, 0, 7); c.fill();
  });
  c.globalAlpha = 1;

  /* jendela */
  soft(1.6);
  c.fillStyle = grad(0, 0, 0, 520, ['#f0e0c6', '#f7ead5', '#f6e7d1', '#ead3b3']);
  c.fillRect(50, -10, 84, 530);
  c.fillStyle = 'rgba(214,182,150,.42)'; c.fillRect(94, -5, 11, 530); c.fillRect(54, 74, 78, 13);
  c.fillStyle = 'rgba(255,248,232,.5)'; c.fillRect(92, -5, 2.5, 530); c.fillRect(54, 88, 78, 2);
  soft(9);
  for (let i = 0; i < 30; i++) { c.fillStyle = pick(['rgba(205,190,146,.3)', 'rgba(190,176,130,.24)', 'rgba(255,248,232,.5)']); c.beginPath(); c.ellipse(R(56, 128), R(230, 430), R(8, 22), R(8, 26), 0, 0, 7); c.fill(); }

  /* tirai: lipatan lebar yang jatuh lembut */
  const fold = (x0, x1, w, col, a, blur, y1 = 690) => {
    soft(blur); c.globalAlpha = a; c.fillStyle = col;
    const b1 = R(-5, 5), b2 = R(-7, 7);
    c.beginPath(); c.moveTo(x0, -10);
    c.bezierCurveTo(x0 + b1, 190, x1 + b2, 380, x1, y1);
    c.lineTo(x1 + w * 1.7, y1);
    c.bezierCurveTo(x1 + w + b2, 380, x0 + w + b1, 190, x0 + w, -10);
    c.fill(); c.globalAlpha = 1;
  };
  soft(1.2);
  c.fillStyle = grad(0, 0, 56, 0, ['#d3ac94', '#e6c4ae', '#ecccb6']); poly([[-10, -10], [54, -10], [60, 520], [-10, 520]]); c.fill();
  c.fillStyle = grad(128, 0, 292, 0, ['#f1d6c0', '#f4dcc8', '#eecab4', '#f0d2bc', '#ecccb5']);
  poly([[129, -10], [262, -10], [270, 240], [300, 690], [128, 690], [131, 300]]); c.fill();
  [[10, 12, 9, '#c99f88', .4], [30, 32, 7, '#d8ad96', .5], [44, 48, 6, '#f3dac6', .6], [22, 22, 5, '#f0d4c0', .5]].forEach((q) => fold(q[0], q[1], q[2], q[3], q[4], 3, 520));
  [[134, 134, 9, '#f8e6d4', .8, 3], [150, 150, 13, '#edc7b1', .55, 4], [168, 172, 10, '#f8e4d2', .85, 3], [176, 196, 16, '#e2ad97', .5, 5], [186, 222, 11, '#dda590', .5, 4], [200, 236, 8, '#f5dcc9', .8, 2.6], [206, 254, 8, '#d79e88', .42, 3], [218, 270, 16, '#efcdb7', .7, 5], [238, 284, 14, '#e4b49d', .42, 5], [250, 296, 8, '#f3dbc7', .7, 3], [142, 140, 2.4, '#cf9d86', .4, 1.4], [174, 184, 2.2, '#c98f79', .42, 1.3], [203, 240, 2, '#c88d77', .45, 1.1], [228, 268, 1.8, '#d3a28b', .4, 1.2]].forEach((q) => fold(...q));
  /* bidang krem + motif bunga samar di kanan tirai */
  soft(8); for (let i = 0; i < 34; i++) { c.fillStyle = pick(['rgba(206,176,146,.2)', 'rgba(222,178,156,.2)', 'rgba(248,236,216,.4)']); c.beginPath(); c.ellipse(R(292, 350), R(60, 640), R(6, 16), R(6, 18), 0, 0, 7); c.fill(); }

  /* daun: ujung runcing, tulang tengah */
  const LV = [['#8a7a55', '#a89670'], ['#988761', '#b5a47c'], ['#a18f6c', '#c0ad88']];
  const leaf = (x, y, a, L, w, cols = pick(LV), al = 0.86) => {
    c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= al;
    c.fillStyle = grad(0, 0, 0, -L, cols);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -L * 0.25, -w * 0.75, -L * 0.7, R(-1, 1), -L); c.bezierCurveTo(w * 0.7, -L * 0.72, w, -L * 0.28, 0, 0); c.fill();
    c.strokeStyle = 'rgba(255,240,215,.28)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(0, -L * 0.1); c.lineTo(0, -L * 0.85); c.stroke();
    c.restore();
  };
  const vine = (x, y0, len, a = 0.9, s = 1) => {
    c.globalAlpha = a;
    const am = R(4, 12), ph = R(0, 6), at = (y) => x + Math.sin(y / 46 + ph) * am * Math.min(1, y / 70);
    c.strokeStyle = '#94805e'; c.lineWidth = 0.9; c.beginPath();
    for (let y = 0; y <= len; y += 5) c.lineTo(at(y), y0 + y);
    c.stroke();
    for (let y = 6; y < len - 6; y += R(16, 22) * s) for (const side of [-1, 1]) { const q = (1.12 - 0.42 * (y / len)) * s, yy = y + R(-3, 3); if (r() < 0.93) leaf(at(yy), y0 + yy, side * R(1.5, 2.3), R(14, 19) * q, R(6.4, 8.6) * q); }
    leaf(at(len), y0 + len, Math.PI + R(-0.3, 0.3), 12 * s, 4.5 * s);
    c.globalAlpha = 1;
  };
  /* bayangan tanaman di belakang */
  soft(3.2);
  [[40, 80], [96, 70], [186, 60], [222, 80]].forEach(([x, l]) => vine(x, -8, l, 0.32, 1.2));
  soft(0.45);
  [[6, 26], [22, 74], [62, 48], [80, 138], [100, 40], [164, 40], [184, 72], [208, 34], [218, 72], [238, 272], [246, 58], [270, 116]].forEach(([x, l]) => vine(x + R(-4, 4), -8, l));

  /* bunga kecil lima kelopak */
  const PK = [['#b97f6d', '#d7a392'], ['#c48d7a', '#e2b5a3'], ['#b27463', '#cf988a']];
  const bloom = (x, y, s, a = 0.9) => {
    c.save(); c.translate(x, y); c.rotate(R(0, 6)); c.scale(1, R(0.62, 1)); c.globalAlpha *= a;
    const p = pick(PK);
    for (let i = 0; i < 5; i++) {
      c.rotate(1.2566 + R(-0.1, 0.1)); c.fillStyle = grad(0, 0, 0, -s, p);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * 0.55, -s * 0.35, -s * 0.5, -s, 0, -s * 0.9); c.bezierCurveTo(s * 0.5, -s, s * 0.55, -s * 0.35, 0, 0); c.fill();
    }
    c.fillStyle = '#a35d48'; c.beginPath(); c.arc(0, 0, s * 0.15, 0, 7); c.fill(); c.restore();
  };
  const bud = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); const p = pick(PK); c.fillStyle = grad(0, 0, 0, -s, p); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-s * 0.5, -s * 0.55, 0, -s); c.quadraticCurveTo(s * 0.5, -s * 0.55, 0, 0); c.fill(); c.restore(); };
  const vase = (x, y, w, h, cols) => {
    c.save(); c.shadowColor = 'rgba(120,66,46,.45)'; c.shadowBlur = 16 * k; c.shadowOffsetX = 4 * k; c.shadowOffsetY = 4 * k;
    c.fillStyle = grad(x - w, 0, x + w, 0, cols);
    c.beginPath(); c.moveTo(x - w * 0.4, y); c.bezierCurveTo(x - w * 0.34, y + h * 0.16, x - w, y + h * 0.2, x - w, y + h * 0.54); c.bezierCurveTo(x - w * 0.98, y + h * 0.88, x - w * 0.6, y + h, x - w * 0.45, y + h);
    c.lineTo(x + w * 0.45, y + h); c.bezierCurveTo(x + w * 0.6, y + h, x + w * 0.98, y + h * 0.88, x + w, y + h * 0.54); c.bezierCurveTo(x + w, y + h * 0.2, x + w * 0.34, y + h * 0.16, x + w * 0.4, y); c.closePath(); c.fill();
    c.shadowColor = 'transparent'; c.clip(); soft(4);
    for (let i = 0; i < 26; i++) { c.fillStyle = pick(['rgba(255,246,230,.3)', 'rgba(190,136,112,.18)', 'rgba(228,190,164,.3)']); c.beginPath(); c.ellipse(x + R(-w, w), y + R(0, h), R(4, 16), R(2, 6), 0, 0, 7); c.fill(); }
    c.restore(); soft(0.4);
    c.fillStyle = 'rgba(150,96,74,.6)'; c.beginPath(); c.ellipse(x, y + 1, w * 0.4, w * 0.1, 0, 0, 7); c.fill();
  };

  /* lemari: tampak agak dari atas, sisi kanan di x=198 */
  soft(0.7);
  c.fillStyle = grad(0, 480, 0, 530, ['#c69c7e', '#b0815f']);
  poly([[-5, 482], [70, 482], [190, 499], [198, 503], [-5, 540]]); c.fill();
  c.fillStyle = grad(0, 500, 198, 670, ['#8e624b', '#9d7155', '#8a5e48']);
  c.beginPath(); c.moveTo(-5, 540); c.lineTo(192, 500); c.quadraticCurveTo(199, 499, 198, 508); c.lineTo(197, 680); c.lineTo(-5, 680); c.fill();
  c.strokeStyle = 'rgba(222,178,144,.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 541); c.lineTo(192, 501.5); c.stroke();
  c.fillStyle = grad(0, 520, 0, 670, ['#4f3127', '#6b4636']);
  poly([[-5, 560], [184, 518], [184, 655], [-5, 676]]); c.fill();
  const rec = (x0, x1, lean) => {
    for (let x = x0; x < x1; x += R(2.6, 4.2)) {
      const t = 566 - x * 0.215 + R(-3, 5), l = lean * (x - x0) / (x1 - x0), w = R(2.2, 3.6);
      c.fillStyle = grad(x, 0, x + w, 0, pick([['#d9b697', '#b38c70'], ['#c49b7f', '#94694f'], ['#e4cdb1', '#b8967a'], ['#a5786a', '#7a5247'], ['#b7a48b', '#85705c'], ['#cf9f8c', '#a06f5f']]));
      c.globalAlpha = 0.92; poly([[x - l, t], [x + w - l, t - 0.6], [x + w, 680], [x, 680]]); c.fill();
    }
    c.globalAlpha = 1;
  };
  rec(-4, 34, 5); rec(48, 88, 6); rec(102, 118, 7); rec(131, 166, 0);
  soft(5); c.fillStyle = 'rgba(58,30,22,.42)'; poly([[-5, 556], [184, 514], [184, 532], [-5, 578]]); c.fill();
  soft(0.6); c.fillStyle = grad(0, 520, 0, 670, ['#a3765a', '#84594a']);
  [[41, 47], [95, 100], [126, 130]].forEach(([a, b]) => { poly([[a, 551 - a * 0.215], [b, 551 - b * 0.215], [b, 680], [a, 680]]); c.fill(); });
  poly([[-5, 676], [184, 653], [184, 680], [-5, 690]]); c.fill();
  /* taplak merah muda di atas lemari */
  c.save(); c.shadowColor = 'rgba(90,48,34,.4)'; c.shadowBlur = 5 * k; c.shadowOffsetY = 2 * k;
  c.fillStyle = grad(0, 484, 60, 535, ['#dbaa98', '#cd9584', '#d8a493']);
  c.beginPath(); c.moveTo(-5, 486); c.lineTo(84, 487); c.quadraticCurveTo(112, 490, 142, 499);
  for (let x = 142; x > -5; x -= 10.5) c.quadraticCurveTo(x - 4, 507 + (142 - x) * 0.21 + R(0, 5), x - 10.5, 501 + (142 - x) * 0.2 + R(-1, 3));
  c.fill(); c.restore();
  c.strokeStyle = 'rgba(248,218,204,.45)'; c.lineWidth = 0.9; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(R(0, 90), 490); c.quadraticCurveTo(R(0, 90), 502, R(-5, 60), R(505, 524)); c.stroke(); }

  /* rangkaian kiri: tangkai halus dengan kuncup */
  const spray = (x, y, a, L, s, dens) => {
    const bend = R(-0.35, 0.35), P = (t) => [x + Math.sin(a + bend * t) * L * t, y - Math.cos(a + bend * t) * L * t];
    c.strokeStyle = pick(['#8f7a5a', '#9a8468', '#87785a']); c.lineWidth = 0.9; c.beginPath();
    for (let t = 0; t <= 1.01; t += 0.1) c.lineTo(...P(t));
    c.stroke();
    for (let t = 0.32; t < 1; t += dens) {
      const [px, py] = P(t), d = r() < 0.5 ? -1 : 1, q = a + d * R(0.45, 1.1), l = R(7, 17) * (1.15 - t * 0.5) * s, ex = px + Math.sin(q) * l, ey = py - Math.cos(q) * l;
      c.lineWidth = 0.6; c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke();
      r() < 0.6 ? leaf(px, py, q, l * 1.05, l * 0.42) : bud(ex, ey, q + R(-0.4, 0.4), R(5, 9) * s);
      if (r() < 0.5) bud(ex + R(-4, 4), ey + R(-4, 4), q, R(4, 7) * s);
    }
    const [ex, ey] = P(1); bud(ex, ey, a, 8 * s); if (r() < 0.6) bloom(ex, ey, 7 * s);
  };
  soft(2.4); c.globalAlpha = 0.45;
  for (let i = 0; i < 12; i++) spray(62, 440, R(-0.85, 0.85), R(80, 150), 1, 0.07);
  c.globalAlpha = 1; soft(0.4);
  for (let i = 0; i < 26; i++) spray(62 + R(-8, 8), 438, -0.92 + i * 0.074 + R(-0.06, 0.06), R(84, 160) * (1 - Math.abs(i - 13) * 0.012), 1.05, 0.075);
  soft(1.4); /* gumpalan bunga pucat di tengah */
  for (let i = 0; i < 70; i++) { const a = R(-1.25, 1.25), q = R(24, 96); c.globalAlpha = R(0.25, 0.6); c.fillStyle = pick(['#ecd3c0', '#e6c3b1', '#dfb3a0', '#f2e0cd', '#c2ab85']); c.beginPath(); c.ellipse(63 + Math.sin(a) * q, 424 - Math.cos(a) * q, R(3, 7), R(2.5, 5), R(0, 3), 0, 7); c.fill(); }
  c.globalAlpha = 1; soft(0.4);
  vase(65, 427, 34, 77, ['#c3a48c', '#e6d3bd', '#dcc5ae', '#cbad95', '#a98670']);

  /* mawar samar di dinding */
  const ghost = (x, y, s, a) => {
    soft(1.6); c.save(); c.translate(x, y); c.globalAlpha = a;
    for (let i = 26; i > 0; i--) { const q = i * 2.4, d = s * 0.62 * Math.sqrt(i / 26); c.fillStyle = pick(['#d3a08c', '#dcb29e', '#c79280', '#e8c9b5']); c.beginPath(); c.ellipse(Math.cos(q) * d, Math.sin(q) * d, s * 0.3, s * 0.17, q + 1.57, 0, 7); c.fill(); }
    c.restore();
  };
  c.globalAlpha = 1;
  ghost(936, 30, 30, 0.13); ghost(1000, 10, 28, 0.12); ghost(1130, 16, 30, 0.1); ghost(1050, 150, 34, 0.09); ghost(1030, 520, 40, 0.08);
  soft(1.3);
  [[960, 60, 75], [1010, 20, 60], [1080, -4, 70], [1140, 10, 56], [905, 10, 70], [985, 50, 48]].forEach(([x, y, l]) => vine(x, y, l, 0.24, 1.2));

  /* bingkai */
  c.globalAlpha = 1; soft(0.6);
  c.save(); c.shadowColor = 'rgba(120,66,46,.5)'; c.shadowBlur = 16 * k; c.shadowOffsetX = -4 * k; c.shadowOffsetY = 6 * k;
  c.fillStyle = grad(1088, 84, 1100, 320, ['#bd977a', '#cfab8c', '#a98468']); c.fillRect(1088, 85, 110, 235); c.restore();
  c.fillStyle = '#a8755a'; c.fillRect(1096, 93, 100, 219);
  c.fillStyle = grad(1098, 95, 1186, 310, ['#ead6bd', '#e4cbb0', '#d8b99d']); c.fillRect(1098, 95, 100, 215);
  soft(0.9); c.globalAlpha = 0.62;
  c.fillStyle = 'rgba(205,170,142,.5)'; c.fillRect(1119, 112, 80, 182); c.fillStyle = '#e2c8ad'; c.fillRect(1121, 114, 80, 178);
  for (let i = 0; i < 6; i++) spray(1168, 288, -0.4 + i * 0.1, R(60, 110), 1.3, 0.12);
  c.strokeStyle = '#8d7a5c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(1168, 288); c.quadraticCurveTo(1172, 220, 1164, 152); c.stroke();
  bloom(1164, 147, 23, 1); bloom(1184, 188, 15, 0.9); bloom(1150, 214, 12, 0.8);
  c.globalAlpha = 1;

  /* dahan kanan: jarang, bunga terpisah */
  const twig = (pts, w, blooms, leaves = 5) => {
    c.strokeStyle = '#8f705a'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); c.bezierCurveTo(...pts.slice(2)); c.stroke();
    const at = (t) => { const m = 1 - t; return [0, 1].map((o) => m * m * m * pts[o] + 3 * m * m * t * pts[2 + o] + 3 * m * t * t * pts[4 + o] + t * t * t * pts[6 + o]); };
    for (let i = 0; i < leaves; i++) { const p = at(R(0.3, 0.95)); leaf(...p, R(-1.6, 1.6), R(11, 19), R(3.4, 5)); }
    blooms.forEach(([t, dx, dy, s]) => { const p = at(t); c.lineWidth = 0.7; c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(p[0] + dx * 0.3, p[1] + dy * 0.7, p[0] + dx, p[1] + dy); c.stroke(); s > 6 ? bloom(p[0] + dx, p[1] + dy, s) : bud(p[0] + dx, p[1] + dy, Math.atan2(dx, -dy), s * 1.8); });
  };
  soft(2.4); c.globalAlpha = 0.35;
  twig([1150, 520, 1120, 420, 1040, 380, 960, 330], 1.6, [[1, 0, 0, 12], [0.7, -8, -16, 10]], 6);
  twig([1150, 520, 1130, 420, 1130, 340, 1080, 240], 1.6, [[1, 0, 0, 12]], 6);
  c.globalAlpha = 1; soft(0.35);
  twig([1146, 512, 1120, 440, 1060, 360, 1012, 272], 1.9, [[1, 0, 0, 12.5], [0.93, 12, -14, 10], [0.9, -14, 4, 9], [0.8, -16, -4, 11], [0.72, 16, -8, 5], [0.6, -16, -8, 9], [0.45, 14, -14, 5]], 9);
  twig([1140, 508, 1100, 470, 1070, 430, 1010, 412], 1.4, [[1, 0, 0, 10], [0.86, -4, -14, 9], [0.7, 2, 14, 5], [0.6, 6, -16, 9]], 7);
  twig([1150, 512, 1136, 430, 1100, 330, 1066, 286], 1.6, [[1, 0, 0, 12], [0.92, 13, -4, 10], [0.8, -13, -4, 8], [0.66, 12, -10, 9], [0.5, -10, -10, 5]], 8);
  twig([1156, 512, 1150, 430, 1150, 360, 1130, 300], 1.5, [[1, 0, 0, 11], [0.85, -12, -8, 9], [0.8, 13, -4, 9], [0.6, 12, -10, 5]], 8);
  twig([1162, 512, 1170, 430, 1176, 370, 1184, 330], 1.4, [[0.95, -6, 0, 11], [0.7, -14, -8, 9], [0.5, 10, -10, 9]], 7);
  twig([1130, 506, 1110, 490, 1096, 450, 1084, 398], 1.3, [[1, 0, 0, 10], [0.8, -10, 2, 5], [0.6, 12, -6, 5]], 6);
  twig([890, 690, 884, 670, 896, 660, 892, 646], 1.2, [[1, 0, 0, 11], [0.5, 12, -4, 8], [0.3, -11, -5, 7]], 3);
  vase(1146, 503, 48, 136, ['#c4a088', '#e8d5be', '#dfc7ae', '#cba88e', '#a88068']);
  soft(2); c.globalAlpha = 0.22; for (let i = -3; i < 4; i++) { c.fillStyle = i % 2 ? '#fff0dc' : '#a37c64'; c.fillRect(1146 + i * 12, 540, 5, 96); } c.globalAlpha = 1; soft(0.4);

  /* bantal berenda */
  const pillow = (x, y, w, h, rot, a, b) => {
    c.save(); c.translate(x, y); c.rotate(rot); soft(0.7);
    const N = 74, edge = (i, o) => { const t = (i / N) * Math.PI * 2, q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.5); return [q(Math.cos(t)) * (w + o), q(Math.sin(t)) * (h + o)]; };
    c.shadowColor = 'rgba(110,56,40,.4)'; c.shadowBlur = 12 * k; c.fillStyle = b; c.beginPath();
    for (let i = 0; i <= N; i++) c.lineTo(...edge(i, i % 2 ? 11 : 6 + R(0, 2)));
    c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,226,210,.4)'; c.lineWidth = 0.9;
    for (let i = 0; i < N; i++) { c.beginPath(); c.moveTo(...edge(i, 0)); c.lineTo(...edge(i, 9)); c.stroke(); }
    const g = c.createRadialGradient(-w * 0.2, -h * 0.3, 4, 0, 0, w * 1.15); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath();
    for (let i = 0; i <= N; i++) c.lineTo(...edge(i, 0));
    c.fill(); soft(5);
    for (let i = 0; i < 12; i++) { c.fillStyle = pick(['rgba(255,226,208,.28)', 'rgba(190,110,92,.16)']); c.beginPath(); c.ellipse(R(-w, w) * 0.8, R(-h, h) * 0.7, R(10, 34), R(3, 8), R(-0.6, 0.6), 0, 7); c.fill(); }
    c.restore();
  };
  pillow(1062, 660, 80, 52, 0.12, '#e0b09c', '#c68d7a');
  pillow(1172, 676, 62, 46, -0.16, '#d9a58f', '#bb806c');

  /* kabut hangat + tekstur kertas cat air */
  soft(0); c.globalAlpha = 1;
  c.fillStyle = 'rgba(243,216,194,.13)'; c.fillRect(0, 0, 1186, 670);
  soft(7);
  for (let i = 0; i < 240; i++) { c.fillStyle = pick(['rgba(255,244,226,.075)', 'rgba(188,122,100,.05)', 'rgba(232,190,160,.08)']); c.beginPath(); c.ellipse(R(0, 1186), R(0, 670), R(14, 60), R(5, 18), R(-0.6, 0.6), 0, 7); c.fill(); }
  soft(0);
  const im = c.getImageData(0, 0, W, H), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  c.putImageData(im, 0, 0);
  return cv;
}
