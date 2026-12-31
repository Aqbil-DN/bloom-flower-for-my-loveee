/* Amplop cat air. open=false: 640x498, open=true: 640x760 (sisi bawah amplop sama-sama 38 px dari tepi) */
function paintEnvelope(open, k = 1.5) {
  const W = 640, H = open ? 760 : 498, cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = W * k; cv.height = H * k;
  c.scale(k, k);
  let sd = open ? 5 : 21;
  const r = () => { sd = (sd + 0x6d2b79f5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = (a, b) => a + (b - a) * r(), soft = (p) => (c.filter = p ? `blur(${p * k}px)` : 'none');
  /* garis tepi kertas tidak rata */
  const rough = (pts, amp = 3, close = true) => {
    const o = [];
    const n = close ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 13)), p = R(0, 6);
      for (let j = 0; j < m; j++) { const t = j / m, w = Math.sin(t * Math.PI) ** 0.3 * amp * (Math.sin(t * L * 0.045 + p) * 0.7 + (r() - 0.5) * 0.7); o.push([a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / L) * w, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / L) * w]); }
    }
    if (!close) o.push(pts[pts.length - 1]);
    return o;
  };
  const trace = (o, close = true) => { c.beginPath(); c.moveTo((o[0][0] + o[1][0]) / 2, (o[0][1] + o[1][1]) / 2); const n = o.length; for (let i = 1; i < (close ? n + 1 : n - 1); i++) { const a = o[i % n], b = o[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } close ? c.closePath() : c.lineTo(...o[n - 1]); };
  const blot = (x, y, q, col, a, sq = 0.6) => { /* noda cat air: isi tipis, tepi lebih gelap */
    const o = []; const p = R(0, 6);
    for (let i = 0; i < 26; i++) { const t = (i / 26) * 6.283, d = q * (0.82 + 0.16 * Math.sin(t * 3 + p) + 0.1 * Math.sin(t * 7 + p) + R(-0.04, 0.04)); o.push([x + Math.cos(t) * d, y + Math.sin(t) * d * sq]); }
    c.globalAlpha = a; c.fillStyle = col; soft(1.2); trace(o); c.fill(); soft(5); trace(o); c.fill();
    c.globalAlpha = a * 0.7; c.strokeStyle = col; c.lineWidth = 1.6; soft(0.8); trace(o); c.stroke(); c.globalAlpha = 1; soft(0);
  };
  const sheet = (pts, cols, { amp = 3, edge = 0.5, sh = 0, blots = 5, tone = '#c39c6e' } = {}) => {
    const o = rough(pts, amp), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    c.save();
    if (sh) { c.shadowColor = `rgba(128,88,48,${sh})`; c.shadowBlur = 9 * k; c.shadowOffsetY = 3 * k; }
    const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q));
    c.fillStyle = g; trace(o); c.fill(); c.shadowColor = 'transparent'; c.clip();
    for (let i = 0; i < 22; i++) { c.globalAlpha = R(0.05, 0.13); c.fillStyle = r() < 0.5 ? '#fff6e0' : tone; soft(11); c.beginPath(); c.ellipse(R(x0, x1), R(y0, y1), R(20, 80), R(12, 40), R(0, 3), 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < blots; i++) blot(R(x0, x1), R(y0, y1), R(30, 80), tone, R(0.07, 0.15));
    soft(4); c.globalAlpha = edge; c.strokeStyle = '#ab8456'; c.lineWidth = 7; trace(o); c.stroke();
    soft(0.7); c.globalAlpha = edge * 0.8; c.strokeStyle = '#9b7449'; c.lineWidth = 1.5; trace(o); c.stroke();
    c.restore(); c.globalAlpha = 1; soft(0);
    return o;
  };
  const crease = (pts, w = 1) => { /* lipatan: bayangan lebar + garis */
    const o = rough(pts, 2.2, false);
    c.lineCap = 'round'; c.strokeStyle = '#a8794a';
    soft(6); c.globalAlpha = 0.34 * w; c.lineWidth = 15; c.save(); c.translate(0, 5); trace(o, false); c.stroke(); c.restore();
    soft(1.8); c.globalAlpha = 0.5 * w; c.lineWidth = 5; trace(o, false); c.stroke();
    soft(0.5); c.globalAlpha = 0.7 * w; c.strokeStyle = '#94683d'; c.lineWidth = 1.5; trace(o, false); c.stroke(); c.globalAlpha = 1; soft(0);
  };

  /* ---------- bunga di amplop ---------- */
  const drop = (x, y, a, L, w, cols, vein) => {
    c.save(); c.translate(x, y); c.rotate(a);
    const g = c.createLinearGradient(-w, 0, w, -L); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * 0.8, -L * 0.2, -w * 0.75, -L * 0.72, 0, -L); c.bezierCurveTo(w * 0.85, -L * 0.66, w * 0.7, -L * 0.18, 0, 0); c.fill();
    c.globalAlpha = 0.45; c.strokeStyle = vein; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * 0.86); c.stroke(); c.restore();
  };
  const line = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); p.length === 6 ? c.quadraticCurveTo(...p.slice(2)) : c.bezierCurveTo(...p.slice(2)); c.stroke(); };
  const bell = (x, y, a, s) => {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    const g = c.createLinearGradient(-9, 0, 10, 4); g.addColorStop(0, '#c96a77'); g.addColorStop(0.45, '#eaa6aa'); g.addColorStop(1, '#d27a85'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-3, 0); c.bezierCurveTo(-9, 5, -7, 15, -12, 24); c.lineTo(-6, 22); c.lineTo(-2, 28); c.lineTo(2, 22); c.lineTo(7, 27); c.lineTo(8, 21); c.lineTo(13, 22); c.bezierCurveTo(7, 14, 9, 4, 3, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,62,80,.5)'; c.lineWidth = 0.9; [-4, 1, 5].forEach((q) => { c.beginPath(); c.moveTo(q * 0.4, 3); c.quadraticCurveTo(q, 12, q * 1.3, 21); c.stroke(); });
    c.fillStyle = '#7d8f5a'; c.beginPath(); c.ellipse(0, 0, 4, 2.6, 0, 0, 7); c.fill(); c.restore();
  };
  const berry = (x, y, q, col) => {
    const g = c.createRadialGradient(x - q * 0.35, y - q * 0.4, 1, x, y, q); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill();
    c.fillStyle = 'rgba(52,34,62,.7)'; c.beginPath(); c.arc(x + 1.5, y - q * 0.72, 2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - q * 0.35, y - q * 0.3, q * 0.24, 0, 7); c.fill();
  };
  const art = (dx, dy) => {
    c.save(); c.translate(dx, dy); soft(0.35);
    const P = ['#8d72a8', '#57407c'], K = ['#d19ab4', '#a8648a'], V = ['#8579b4', '#4e4a8c'];
    line('#8b9270', 2, 287, 266, 268, 222, 216, 168);
    [[264, 236, 254, 238], [250, 214, 258, 194], [238, 200, 232, 214], [226, 180, 212, 188], [234, 188, 238, 172]].forEach(([a, b, x, y]) => line('#8b9270', 1.6, a, b, (a + x) / 2 + 2, (b + y) / 2, x, y));
    drop(276, 248, -0.1, 34, 7, ['#6f8a62', '#a0b189'], '#5a7350');
    [[215, 162, 11, P], [239, 168, 10, K], [257, 187, 10.5, P], [213, 189, 10, K], [229, 215, 10.5, V], [252, 237, 9, K]].forEach((q) => berry(...q));
    line('#6d8a58', 3, 314, 278, 326, 190, 300, 130, 306, 104); line('#6d8a58', 2.2, 306, 106, 312, 88, 330, 80);
    line('#6d8a58', 1.6, 313, 150, 300, 134, 292, 142); line('#6d8a58', 1.6, 317, 172, 322, 156, 328, 160); line('#6d8a58', 1.5, 308, 108, 314, 106, 318, 116);
    drop(305, 112, 0.1, 32, 8, ['#7d9a63', '#a5b987'], '#5f7d4a'); drop(311, 178, 0.35, 30, 7, ['#7d9a63', '#a5b987'], '#5f7d4a');
    drop(315, 246, -0.78, 52, 15, ['#5f8150', '#8da873', '#a9bf8c'], '#4b6a40'); drop(316, 248, 0.6, 72, 16, ['#66875a', '#8da873', '#b2c594'], '#4b6a40');
    bell(289, 140, 0.12, 0.98); bell(318, 116, 0.02, 0.98); bell(327, 158, -0.32, 1.02); bell(348, 106, -0.1, 1.08); bell(329, 92, 0, 1); bell(338, 86, -0.85, 0.95);
    const E = [['#6f8c8a', '#8fa9a2', '#b3c4b8'], ['#7b958f', '#9db2a6', '#8ba79f'], ['#89a29a', '#64827f', '#9fb5ab']];
    line('#8a9c8c', 2, 350, 262, 366, 214, 446, 144);
    [[358, 240, 1.35, 48, 14], [360, 238, -0.02, 46, 13], [372, 214, 1.4, 58, 14], [375, 210, -0.02, 54, 13], [396, 190, 1.45, 56, 14], [402, 184, 0.05, 44, 13], [414, 172, 0.72, 50, 14]].forEach(([x, y, a, L, w], i) => drop(x, y, a, L, w, E[i % 3], '#5f7c78'));
    c.restore(); soft(0);
  };
  const wax = (o, x, y) => {
    c.save(); c.shadowColor = 'rgba(80,50,90,.4)'; c.shadowBlur = 5 * k; c.shadowOffsetY = 2 * k;
    const g = c.createRadialGradient(x - 9, y - 10, 3, x, y, 42); g.addColorStop(0, '#c3aacb'); g.addColorStop(0.55, '#a88bb6'); g.addColorStop(1, '#8c6f9f'); c.fillStyle = g; trace(o); c.fill(); c.shadowColor = 'transparent'; c.clip();
    soft(2.5); c.globalAlpha = 0.6; c.strokeStyle = '#dccbe2'; c.lineWidth = 4; c.save(); c.translate(1, 3); trace(o); c.stroke(); c.restore();
    c.strokeStyle = '#76588c'; c.lineWidth = 4; c.save(); c.translate(-1, -2); trace(o); c.stroke(); c.restore(); c.restore(); c.globalAlpha = 1; soft(0);
  };
  const ringPts = (x, y, q, a0 = 0, a1 = 6.283, sq = 1) => { const o = []; for (let i = 0; i < 22; i++) { const t = a0 + ((a1 - a0) * i) / 22; o.push([x + Math.cos(t) * q * (1 + 0.07 * Math.sin(t * 5 + x) + R(-0.02, 0.02)), y + Math.sin(t) * q * sq * (1 + 0.06 * Math.sin(t * 4 + 1))]); } return o; };
  const stampIn = (x, y, q) => { soft(1.6); const g = c.createRadialGradient(x + 3, y + 4, 2, x, y, q); g.addColorStop(0, '#9b7dab'); g.addColorStop(1, '#836497'); c.globalAlpha = 0.85; c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.globalAlpha = 0.6; c.strokeStyle = '#d5c2dc'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 1, q, 0.3, 2.6); c.stroke(); c.globalAlpha = 1; soft(0); };

  const BODY = ['#dfcba6', '#d9c29a', '#e2d0ad', '#d6bc92'], FLAP = ['#e8d9b8', '#ecdfc3', '#e9dab9'];
  if (!open) {
    sheet([[45, 56], [585, 54], [586, 458], [50, 460]], BODY, { sh: 0.22, blots: 3 });
    blot(425, 392, 100, '#c39561', 0.26, 0.62); blot(500, 235, 64, '#c39561', 0.2, 0.9); blot(192, 262, 34, '#b98a56', 0.2, 1); blot(110, 410, 60, '#c39561', 0.17, 0.6);
    crease([[52, 448], [140, 352], [226, 262]], 0.9); crease([[584, 450], [500, 352], [410, 262]], 0.9);
    c.save(); c.shadowColor = 'rgba(120,78,38,.6)'; c.shadowBlur = 12 * k; c.shadowOffsetY = 5 * k; c.fillStyle = '#e6d6b4'; trace(rough([[48, 62], [290, 314], [317, 330], [344, 314], [582, 62]], 1.5)); c.fill(); c.restore();
    sheet([[47, 58], [582, 56], [500, 142], [344, 312], [317, 332], [290, 312], [132, 150]], FLAP, { edge: 0.26, blots: 2, amp: 2 });
    crease([[47, 64], [132, 152], [212, 232], [290, 312]], 0.85); crease([[584, 62], [500, 144], [420, 232], [344, 312]], 0.85);
    soft(3); c.globalAlpha = 0.3; c.fillStyle = '#c9ad7f'; c.fillRect(56, 56, 520, 20); c.globalAlpha = 1; soft(0);
    art(0, 0);
    wax(ringPts(317, 326, 36), 317, 326); stampIn(317, 323, 25);
  } else {
    const y0 = 12; /* geser agar sisi bawah sejajar versi tertutup */
    c.translate(5, y0);
    /* tutup belakang */
    sheet([[40, 346], [178, 208], [262, 132], [312, 104], [362, 136], [456, 210], [588, 346]], ['#d3c19b', '#d9c8a4', '#cfbb92'], { amp: 2, blots: 2 });
    wax([[262, 132], [264, 100], [284, 84], [306, 78], [330, 86], [350, 98], [349, 118], [330, 108], [308, 106], [288, 118], [274, 134]].map((p) => [p[0] + R(-1, 1), p[1] + R(-1, 1)]), 305, 100);
    wax([[290, 158], [312, 154], [322, 144], [336, 148], [344, 138], [357, 140], [358, 156], [346, 170], [326, 174], [304, 168]], 326, 156);
    sheet([[42, 350], [58, 288], [76, 282], [100, 420], [540, 420], [562, 284], [578, 292], [586, 350], [560, 560], [70, 560]], ['#c8a478', '#cba87c', '#c39c6d'], { blots: 0, amp: 1.5 });
    /* surat */
    sheet([[72, 214], [562, 216], [558, 470], [78, 470]], ['#f3ecdc', '#f1e8d5', '#eee3cd'], { amp: 3.4, edge: 0.3, sh: 0.25, blots: 2, tone: '#d3bf9c' });
    c.save(); c.globalAlpha = 0.72; c.fillStyle = '#7d6d60'; soft(0.3); c.font = '500 33px "Dancing Script", cursive';
    c.fillText('Dear you, a little song for', 132, 268); c.fillText('every day we have, and', 130, 302); c.fillText('then', 132, 336); c.restore();
    /* bagian depan tutup yang sobek */
    sheet([[136, 388], [160, 362], [222, 338], [226, 306], [510, 306], [516, 390], [420, 478], [318, 562], [222, 478]], FLAP, { amp: 3.4, edge: 0.32, sh: 0.35, blots: 2 });
    blot(190, 372, 36, '#b98f58', 0.36, 0.6);
    /* saku depan */
    c.save(); c.shadowColor = 'rgba(120,78,38,.45)'; c.shadowBlur = 8 * k; c.shadowOffsetY = -2 * k; c.fillStyle = '#decaa4'; trace(rough([[42, 346], [136, 422], [226, 494], [306, 556], [330, 556], [402, 496], [494, 420], [584, 344], [584, 708], [44, 710]], 2)); c.fill(); c.restore();
    sheet([[42, 346], [136, 422], [226, 494], [306, 558], [330, 558], [402, 496], [494, 420], [584, 344], [583, 706], [44, 710]], BODY, { blots: 3 });
    blot(420, 650, 88, '#c39561', 0.2, 0.55); blot(505, 470, 56, '#c39561', 0.17, 0.9); blot(188, 505, 30, '#b98a56', 0.18, 1); blot(150, 640, 56, '#c39561', 0.18, 0.6);
    crease([[44, 702], [140, 600], [226, 506]], 0.9); crease([[582, 700], [494, 596], [402, 504]], 0.9);
    crease([[44, 350], [136, 424], [226, 496], [302, 554]], 0.6); crease([[584, 348], [494, 422], [402, 498], [334, 554]], 0.6);
    art(-3, 250);
    c.save(); c.translate(385, 366); c.rotate(-0.72); c.translate(0, -12); bell(0, 0, 0, 0.9); c.restore();
    /* segel pecah dua */
    wax([[320, 552], [306, 546], [288, 548], [279, 562], [278, 582], [286, 600], [302, 612], [318, 612], [322, 600], [317, 590], [324, 578], [319, 566]], 300, 580);
    wax([[332, 566], [350, 556], [367, 566], [375, 584], [370, 606], [356, 624], [340, 630], [332, 616], [337, 604], [330, 592], [336, 580]], 352, 592);
  }
  return cv;
}
