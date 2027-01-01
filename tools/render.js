/* Merender bunga & buket 3D menjadi PNG.  node tools/render.js <folder keluaran> [nama] */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const OUT = process.argv[2] || 'out', ONLY = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });

/* ---------- util ---------- */
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TAU = Math.PI * 2, D = Math.PI / 180, GOLD = 2.399963;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const noise1 = (x, s) => { /* noise halus 1D */
  const h = (n) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), t) * 2 - 1;
};
const noise2 = (x, y, s) => {
  const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 269.5 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
  return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b) * 2 - 1;
};
const M = {
  id: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  mul(a, b) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]); return o; },
  x(t) { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; },
  y(t) { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
  z(t) { const c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
  ap(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
};

/* ---------- PNG ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const chunk = (t, d) => {
    const b = Buffer.concat([Buffer.from(t), d]);
    let c = 0xffffffff;
    for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8);
    const l = Buffer.alloc(4), e = Buffer.alloc(4);
    l.writeUInt32BE(d.length);
    e.writeUInt32BE((c ^ 0xffffffff) >>> 0);
    return Buffer.concat([l, b, e]);
  };
  const hd = Buffer.alloc(13);
  hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------- rasterizer ---------- */
const LIGHT = (() => { const v = [-0.42, 0.55, 0.72], l = Math.hypot(...v); return v.map((q) => q / l); })();
class Scene {
  /* scale: piksel per unit; pusat di tengah kanvas */
  constructor(w, h, scale, ss = 3, view = M.id, oy = 0) {
    this.w = w; this.h = h; this.ss = ss; this.W = w * ss; this.H = h * ss; this.k = scale * ss; this.view = view; this.oy = oy;
    const n = this.W * this.H;
    this.z = new Float32Array(n).fill(-1e9);
    this.c = new Float32Array(n * 3); /* warna terang */
    this.d = new Float32Array(n * 3); /* warna bayangan */
    this.s = new Float32Array(n);     /* pencahayaan */
  }
  put(i, z, lit, dark, s) {
    this.z[i] = z;
    this.c[i * 3] = lit[0]; this.c[i * 3 + 1] = lit[1]; this.c[i * 3 + 2] = lit[2];
    this.d[i * 3] = dark[0]; this.d[i * 3 + 1] = dark[1]; this.d[i * 3 + 2] = dark[2];
    this.s[i] = s;
  }
  proj(p) { const q = M.ap(this.view, p); return [this.W / 2 + q[0] * this.k, this.H / 2 - q[1] * this.k + this.oy * this.ss, q[2]]; }
  /* fn(u,v)->[x,y,z] u,v di 0..1 ; col(u,v)->[lit,dark,extra] ; mask(u,v)->bool */
  surf(fn, col, nu = 30, nv = 34, mask) {
    const P = [], N = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(this.proj(fn(i / nu, j / nv)));
    const at = (i, j) => P[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), K = this.k;
      const e = [(b[0] - a[0]) / K, (a[1] - b[1]) / K, b[2] - a[2]], f = [(d[0] - c[0]) / K, (c[1] - d[1]) / K, d[2] - c[2]];
      let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const l = Math.hypot(...n) || 1, s = n[2] < 0 ? -1 / l : 1 / l;
      N.push([n[0] * s, n[1] * s, n[2] * s]);
    }
    const tri = (A, B, C) => {
      const [a, b, c] = [P[A.k], P[B.k], P[C.k]];
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(this.W - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(this.H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(ar) < 1e-6) return;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + 0.5, Y = y + 0.5;
        const w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / ar, w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / ar, w0 = 1 - w1 - w2;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = w0 * a[2] + w1 * b[2] + w2 * c[2], i = y * this.W + x;
        if (z <= this.z[i]) continue;
        const u = w0 * A.u + w1 * B.u + w2 * C.u, v = w0 * A.v + w1 * B.v + w2 * C.v;
        if (mask && !mask(u, v)) continue;
        const na = N[A.k], nb = N[B.k], nc = N[C.k];
        const nx = w0 * na[0] + w1 * nb[0] + w2 * nc[0], ny = w0 * na[1] + w1 * nb[1] + w2 * nc[1], nz = w0 * na[2] + w1 * nb[2] + w2 * nc[2];
        const q = Math.hypot(nx, ny, nz) || 1;
        const dif = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / q;
        const [lit, dark, ex] = col(u, v);
        this.put(i, z, lit, dark, 0.5 + 0.5 * dif + (ex || 0));
      }
    };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const V = (a, b) => ({ k: b * (nu + 1) + a, u: a / nu, v: b / nv });
      const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1);
      tri(a, b, d); tri(a, d, c);
    }
  }
  ball(p, r, lit, dark, sx = 1, ang = 0) {
    const [cx, cy, cz] = this.proj(p), R = r * this.k, ca = Math.cos(ang), sa = Math.sin(ang), Q = R * Math.max(1, sx);
    for (let y = Math.max(0, Math.floor(cy - Q)); y <= Math.min(this.H - 1, cy + Q); y++) for (let x = Math.max(0, Math.floor(cx - Q)); x <= Math.min(this.W - 1, cx + Q); x++) {
      const dx = (x + 0.5 - cx) / R, dy = -(y + 0.5 - cy) / R, a = (dx * ca + dy * sa) / sx, b = -dx * sa + dy * ca, q = a * a + b * b;
      if (q > 1) continue;
      const nz = Math.sqrt(1 - q), z = cz + nz * r, i = y * this.W + x;
      if (z <= this.z[i]) continue;
      this.put(i, z, lit, dark, 0.5 + 0.5 * (dx * LIGHT[0] + dy * LIGHT[1] + nz * LIGHT[2]));
    }
  }
  tube(pts, r, lit, dark, step = 0.35) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (r * step)));
      for (let k = 0; k < n; k++) { const t = k / n; this.ball([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], r, lit, dark); }
    }
  }
  blur(src, rad) {
    const { W, H } = this, a = Float32Array.from(src), b = new Float32Array(W * H), n = rad * 2 + 1;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -rad; x <= rad; x++) s += a[o + clamp(x, 0, W - 1)]; for (let x = 0; x < W; x++) { b[o + x] = s / n; s += a[o + Math.min(W - 1, x + rad + 1)] - a[o + Math.max(0, x - rad)]; } }
      for (let x = 0; x < W; x++) { let s = 0; for (let y = -rad; y <= rad; y++) s += b[clamp(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[Math.min(H - 1, y + rad + 1) * W + x] - b[Math.max(0, y - rad) * W + x]; } }
    }
    return a;
  }
  /* oklusi ambient dari kedalaman -> warna -> perkecil */
  finish({ ao = 1.25, seed = 1, grain = 1, paint = 0 } = {}) {
    const { W, H, w, h, ss, z } = this, n = W * H;
    let lo = 1e9;
    for (let i = 0; i < n; i++) if (z[i] > -1e8 && z[i] < lo) lo = z[i];
    const cov = new Float32Array(n), dz = new Float32Array(n);
    for (let i = 0; i < n; i++) { cov[i] = z[i] > -1e8 ? 1 : 0; dz[i] = cov[i] ? z[i] - lo : 0; }
    const occ = new Float32Array(n);
    for (const [f, k] of [[0.014, 1.9], [0.04, 2.5], [0.1, 1.7]]) {
      const r = Math.max(1, Math.round(f * this.k * 1.0)), bz = this.blur(dz, r), bc = this.blur(cov, r);
      for (let i = 0; i < n; i++) if (cov[i]) occ[i] += clamp((bz[i] / Math.max(0.05, bc[i]) - dz[i]) * k, -0.12, 0.6);
    }
    const out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let q = 0; q < ss; q++) for (let p = 0; p < ss; p++) {
        const i = (y * ss + q) * W + x * ss + p;
        if (!cov[i]) continue;
        let s = clamp((this.s[i] - 0.36) / 0.6) - occ[i] * ao;
        s += grain * (noise2(x / 26, y / 26, seed) * 0.055 + noise2(x / 9, y / 5, seed + 3) * 0.022);
        s = clamp(s, -0.35, 1.12);
        const t = s < 0 ? 0 : s, dk = s < 0 ? 1 + s * 0.75 : 1, hi = s > 0.86 ? (s - 0.86) * 0.75 : 0;
        const c = (o) => lerp(lerp(this.d[i * 3 + o], this.c[i * 3 + o], Math.pow(Math.min(1, t), 0.95)) * dk, 255, hi);
        r += c(0); g += c(1); b += c(2); a++;
      }
      const o = (y * w + x) * 4;
      if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = (a / (ss * ss)) * 255; }
    }
    return paint ? kuwahara({ w, h, data: out }, paint) : { w, h, data: out };
  }
}
/* filter Kuwahara: meratakan detail menjadi sapuan kuas, tepi tetap tegas */
function kuwahara(im, R) {
  const { w, h, data: d } = im, o = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] < 250) continue;
    let best = 1e9, br = 0, bg = 0, bb = 0, tw = 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      let n = 0, r = 0, g = 0, b = 0, q = 0;
      for (let a = 0; a <= R; a++) for (let c = 0; c <= R; c++) {
        const X = x + a * sx, Y = y + c * sy;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const j = (Y * w + X) * 4;
        if (d[j + 3] < 250) continue;
        const l = d[j] + d[j + 1] + d[j + 2];
        n++; r += d[j]; g += d[j + 1]; b += d[j + 2]; q += l * l;
      }
      if (n < 3) continue;
      const m = (r + g + b) / n, v = q / n - m * m, wt = 1 / (1 + Math.pow(Math.max(0, v) / 30, 2));
      tw += wt; br += (r / n) * wt; bg += (g / n) * wt; bb += (b / n) * wt; best = Math.min(best, v);
    }
    if (tw > 0) { o[i] = br / tw; o[i + 1] = bg / tw; o[i + 2] = bb / tw; }
  }
  return { w, h, data: o };
}
const save = (name, im) => { fs.writeFileSync(path.join(OUT, name + '.png'), png(im.w, im.h, im.data)); console.log(name); };
const img = (w, h) => ({ w, h, data: new Uint8ClampedArray(w * h * 4) });
/* tempel dengan skala & rotasi (bilinear, supersample 2x) + bayangan */
function paste(dst, src, cx, cy, size, rot = 0, shadow = 0) {
  const k = src.w / size, c = Math.cos(-rot), s = Math.sin(-rot), R = size * 0.75;
  const sample = (x, y) => {
    const dx = x - cx, dy = y - cy, u = (dx * c - dy * s) * k + src.w / 2 - 0.5, v = (dx * s + dy * c) * k + src.h / 2 - 0.5;
    const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = [0, 0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - f) * (1 - g)], [1, 0, f * (1 - g)], [0, 1, (1 - f) * g], [1, 1, f * g]]) {
      const X = i + a, Y = j + b;
      if (X < 0 || Y < 0 || X >= src.w || Y >= src.h) continue;
      const q = (Y * src.w + X) * 4, A = (src.data[q + 3] / 255) * w;
      o[0] += src.data[q] * A; o[1] += src.data[q + 1] * A; o[2] += src.data[q + 2] * A; o[3] += A;
    }
    return o;
  };
  const over = (q, col, A) => {
    if (A <= 0) return;
    const d = dst.data, B = d[q + 3] / 255, O = A + B * (1 - A);
    for (let t = 0; t < 3; t++) d[q + t] = (col[t] * A + d[q + t] * B * (1 - A)) / O;
    d[q + 3] = O * 255;
  };
  const X0 = Math.max(0, Math.floor(cx - R)), X1 = Math.min(dst.w - 1, Math.ceil(cx + R)), Y0 = Math.max(0, Math.floor(cy - R)), Y1 = Math.min(dst.h - 1, Math.ceil(cy + R));
  if (shadow) for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const q = (y * dst.w + x) * 4;
    if (!dst.data[q + 3]) continue;
    let a = 0;
    for (let i = 0; i < 8; i++) a += sample(x - 1 + Math.cos(i * 0.785) * size * 0.04, y - size * 0.03 + Math.sin(i * 0.785) * size * 0.04)[3] / 8;
    if (a < 0.004) continue;
    const m = 1 - a * shadow;
    dst.data[q] *= m; dst.data[q + 1] *= m * (1 - 0.04 * a); dst.data[q + 2] *= m * (1 - 0.04 * a);
  }
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const o = [0, 0, 0, 0];
    for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const p = sample(x + a, y + b); for (let t = 0; t < 4; t++) o[t] += p[t] / 4; }
    if (o[3] > 0.002) over((y * dst.w + x) * 4, [o[0] / o[3], o[1] / o[3], o[2] / o[3]], o[3]);
  }
}

/* ---------- kelopak ----------
 L panjang, W setengah lebar, t0/t1 sudut buka dari vertikal (derajat), curl tambahan di ujung,
 cup lengkung melintang, tip pembulatan ujung, notch, point (0..1), ruf gelombang tepi */
function petal(sc, r, o) {
  const { L, W, t0, t1, curl = 0, cup = 0.8, tip = 0.22, notch = 0, point = 0, ruf = 0, r0 = 0.02, z0 = 0, az = 0, frame, base = 0.16, twist = 0, wide = 0.62 } = o;
  const seed = r() * 1000, prof = [];
  let x = r0, z = z0;
  for (let i = 0; i <= 80; i++) {
    const v = i / 80, th = (t0 + (t1 - t0) * Math.pow(v, 0.8) + curl * Math.pow(v, 5)) * D;
    prof.push([x, z, th]);
    x += (Math.sin(th) * L) / 80; z += (Math.cos(th) * L) / 80;
  }
  const rot = M.z(az), sk = (r() - 0.5) * 0.16;
  const width = (v) => {
    const round = base + (1 - base) * Math.sin(Math.min(1, v / wide) * Math.PI / 2) ** 1.15;
    const end = v > wide ? 1 - (0.2 + point * 0.75) * ((v - wide) / (1 - wide)) ** 2 : 1;
    return W * round * Math.max(0.02, end);
  };
  const fn = (uu, vv) => {
    const u = uu * 2 - 1;
    let v = vv * (1 - tip * Math.pow(Math.abs(u), 2.4) - notch * Math.exp(-((u / 0.3) ** 2)) * vv * vv);
    v *= 1 + ruf * 0.35 * noise1(u * 3 + 7, seed) * vv;
    const f = clamp(v) * 80, i = Math.min(79, Math.floor(f)), g = f - i, p = prof[i], q = prof[i + 1];
    const px = lerp(p[0], q[0], g), pz = lerp(p[1], q[1], g), th = lerp(p[2], q[2], g), w = width(v);
    const ph = u * cup, lat = cup > 0.01 ? (w * Math.sin(ph)) / cup : w * u;
    let up = cup > 0.01 ? (w * (1 - Math.cos(ph))) / cup : 0;
    up += ruf * W * (noise1(u * 2.6 + v * 1.5, seed + 1) * 0.55 + noise1(u * 3.6, seed + 2) * 0.12) * vv * vv * (0.4 + Math.abs(u));
    up += W * 0.05 * Math.exp(-((u / 0.16) ** 2)) * (o.rib || 0) * -1;
    /* arah "dalam/atas" kelopak */
    const P = [px - Math.cos(th) * up, lat + sk * v * L * 0.4 + twist * v * v * L, pz + Math.sin(th) * up];
    const Q = M.ap(rot, P);
    if (!frame) return Q;
    const R = M.ap(frame.m, Q);
    return [R[0] + frame.p[0], R[1] + frame.p[1], R[2] + frame.p[2]];
  };
  const [cb, cm, ct] = o.cols, dk = o.dark, tone = (r() - 0.5) * 0.16;
  const col = (uu, vv) => {
    const u = uu * 2 - 1, md = o.mid ?? 0.45;
    let c = vv < md ? mix(cb, cm, smooth(0, md, vv)) : mix(cm, ct, smooth(md, 1, vv));
    const st = noise1(u * 7 + noise1(vv * 3, seed) * 0.6, seed + 5) * 0.55 + noise1(u * 17 + vv, seed + 6) * 0.2;
    const edge = Math.min((1 - Math.abs(u)) * 1.1, 1 - vv);
    const lip = Math.exp(-edge * (o.lipW || 15)) * (o.lip ?? 0.2);
    c = mix(c, [255, 251, 244], clamp(lip * 0.9 + tone * 0.5 + Math.max(0, st) * 0.09));
    if (o.stripe) c = mix(c, o.stripe, Math.exp(-((u / 0.14) ** 2)) * (1 - vv * 0.75) * 0.55);
    if (o.spots && vv < 0.55 && vv > 0.08) { const q = noise2(u * 11, vv * 26, seed); if (q > 0.62) c = mix(c, o.spots, 0.7); }
    return [c, mix(dk, c, 0.2 + vv * 0.12), lip * 0.6 + tone + st * 0.045 - (1 - smooth(0, 0.35, vv)) * 0.16];
  };
  sc.surf(fn, col, o.nu || 44, o.nu ? 22 : 48);
}

/* ---------- jenis bunga ---------- */
const C = (...a) => a.map(hex);
function stamens(sc, r, { n, len, t, stem, tip, size, z0 = 0, spread = 0.3, ell = 2, frame }) {
  for (let i = 0; i < n; i++) {
    const a = i * GOLD, th = t * (0.45 + 0.6 * Math.sqrt((i + 0.5) / n)) * D, l = len * (1 - spread * r()), P = [];
    for (let k = 0; k <= 8; k++) { const v = k / 8, q = th * (0.6 + 0.5 * v); let p = [Math.cos(a) * Math.sin(q) * l * v, Math.sin(a) * Math.sin(q) * l * v, z0 + Math.cos(q) * l * v]; if (frame) p = M.ap(frame, p); P.push(p); }
    sc.tube(P, size * 0.36, stem[0], stem[1]);
    sc.ball(P[8], size, tip[0], tip[1], ell, r() * 3);
  }
}
const FLOWER = {
  /* mawar taman: puluhan kelopak dari pusat rapat ke luar */
  rose(sc, r, { cols, dark, n = 44, open = 1, ruf = 0.07 }) {
    sc.ball([0, 0, 0.02], 0.16, mix(cols[0], dark, 0.5), dark);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), s = Math.pow(t, 0.85);
      petal(sc, r, {
        L: lerp(0.3, 0.86, s), W: lerp(0.14, 0.47, s), t0: lerp(3, 38, s) * open, t1: lerp(5, 84, Math.pow(t, 1.15)) * open, curl: lerp(12, 48, s),
        cup: lerp(1.35, 0.95, s), r0: lerp(0.015, 0.15, s), z0: lerp(0.3, -0.12, s), az: i * GOLD + (r() - 0.5) * 0.25, ruf: ruf * (0.3 + s * 0.7), tip: 0.3, notch: 0,
        cols: [mix(cols[0], cols[1], s * 0.3), mix(cols[1], cols[2], s * 0.25), cols[2]], dark, lip: 0.42, lipW: 11, base: 0.55, mid: 0.6, wide: 0.55
      });
    }
  },
  peony(sc, r, { cols, dark, stem, n = 17 }) {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), inner = 1 - t;
      petal(sc, r, {
        L: lerp(0.7, 1.02, t), W: lerp(0.38, 0.54, t), t0: lerp(34, 66, t), t1: lerp(20, 78, t), curl: lerp(-34, 4, t), cup: lerp(1.3, 1.05, t), r0: lerp(0.14, 0.05, t), z0: 0.1 * inner - 0.06,
        az: i * GOLD + (r() - 0.5) * 0.3, ruf: 0.15, tip: 0.26, notch: r() < 0.35 ? 0.07 : 0, cols, dark, lip: 0.36, lipW: 10, base: 0.45, mid: 0.45
      });
    }
    stamens(sc, r, { n: 62, len: 0.36, t: 46, stem: stem || C('#d9a640', '#8a5a14'), tip: C('#e9b648', '#8c5c14'), size: 0.017 });
  },
  lily(sc, r, { cols, dark, stripe, spots, green }) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) petal(sc, r, {
      L: 1.12, W: k ? 0.24 : 0.31, t0: 22, t1: 88, curl: 46, cup: 0.95, r0: 0.03, z0: k ? 0.015 : 0, az: ((i * 2 + k) / 6) * TAU + (r() - 0.5) * 0.12, point: 0.95, tip: 0.02, ruf: 0.09,
      cols, dark, stripe, spots, lip: 0.24, base: 0.36, wide: 0.5, mid: 0.4, rib: 1, twist: (r() - 0.5) * 0.12
    });
    stamens(sc, r, { n: 6, len: 0.74, t: 38, stem: green || C('#c9cf98', '#76804a'), tip: C('#9a4a2c', '#4e1c10'), size: 0.03, spread: 0.1, ell: 2.8 });
    sc.tube([[0, 0, 0], [0.04, 0, 0.3], [0.1, 0.02, 0.62]], 0.02, ...C('#c4cf96', '#6f7c42'));
    sc.ball([0.1, 0.02, 0.64], 0.04, ...C('#b9c386', '#66733c'));
  },
  magnolia(sc, r, { cols, dark }) {
    for (let i = 0; i < 9; i++) { const t = i / 8; petal(sc, r, { L: lerp(0.86, 1.2, t), W: lerp(0.3, 0.41, t), t0: lerp(26, 44, t), t1: lerp(48, 86, t), curl: 10, cup: 1.05, az: i * (TAU / 3 + 0.38), point: 0.62, tip: 0.05, ruf: 0.12, cols, dark, lip: 0.42, base: 0.36, wide: 0.55 }); }
    for (let i = 0; i < 70; i++) { const t = i / 70, a = i * GOLD, q = 0.075 * Math.sin(Math.PI * (0.25 + 0.72 * t)); sc.ball([Math.cos(a) * q, Math.sin(a) * q, 0.05 + t * 0.32], 0.022, ...C('#dccb5e', '#7f7a2a')); }
  },
  plumeria(sc, r, { cols, dark }) {
    sc.ball([0, 0, -0.03], 0.05, cols[0], dark);
    for (let i = 0; i < 5; i++) petal(sc, r, { L: 1.02, W: 0.42, t0: 46, t1: 80, curl: 26, cup: 1.05, r0: 0.015, az: (i / 5) * TAU, tip: 0.14, point: 0.42, cols, dark, lip: 0.28, lipW: 11, base: 0.24, wide: 0.66, mid: 0.42, twist: 0.16, ruf: 0.05 });
  },
  hydrangea(sc, r, { cols, dark, n = 66 }) {
    sc.ball([0, 0, 0], 0.7, mix(cols[0], dark, 0.6), dark);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, ph = Math.acos(1 - t * 1.12), a = i * GOLD, R = 0.74;
      const m = M.mul(M.mul(M.z(a), M.y(ph + (r() - 0.5) * 0.3)), M.z(r() * TAU)), nn = M.ap(M.mul(M.z(a), M.y(ph)), [0, 0, 1]);
      const p = nn.map((q) => q * R * (0.98 + r() * 0.12)), sh = r(), c = [mix(cols[0], cols[1], sh), mix(cols[1], cols[2], sh), cols[2]];
      for (let k = 0; k < 4; k++) petal(sc, r, { L: 0.215, W: 0.118, t0: 76, t1: 88, cup: 0.45, az: k * (TAU / 4), tip: 0.2, cols: c, dark, lip: 0.2, lipW: 9, nu: 9, frame: { m, p }, base: 0.4 });
      const q = nn.map((s, j) => p[j] + s * 0.02);
      sc.ball(q, 0.018, ...C('#fbf0d2', '#c08a8a'));
    }
  },
  dahlia(sc, r, { cols, dark, n = 74 }) {
    for (let i = 0; i < n; i++) { const t = i / (n - 1); petal(sc, r, { L: lerp(0.2, 0.94, Math.pow(t, 0.8)), W: lerp(0.05, 0.135, t), t0: lerp(4, 60, t), t1: lerp(10, 86, t), curl: 12, cup: 1.25, r0: 0.04 * t, z0: 0.2 * (1 - t), az: i * GOLD, point: 0.5, tip: 0.1, cols, dark, lip: 0.24, lipW: 8, nu: 12, base: 0.45 }); }
  },
  sunflower(sc, r) {
    for (let i = 0; i < 34; i++) petal(sc, r, { L: 0.72 + r() * 0.1, W: 0.115, t0: 72, t1: 86, curl: 14, cup: 0.8, r0: 0.28, z0: i % 2 ? 0.03 : 0, az: (i / 34) * TAU + (r() - 0.5) * 0.08, point: 0.85, tip: 0.02, cols: C('#d98a14', '#f2b42c', '#fbd257'), dark: hex('#9c4f0a'), lip: 0.1, nu: 12, base: 0.4 });
    for (let i = 0; i < 420; i++) { const t = i / 420, a = i * GOLD, q = 0.36 * Math.sqrt(t); sc.ball([Math.cos(a) * q, Math.sin(a) * q, 0.07 + 0.05 * Math.sin(t * 3)], 0.016, ...(t > 0.72 ? C('#a86a26', '#4a260e') : C('#6b3d1c', '#28130a'))); }
  },
  daisy(sc, r, { cols = C('#f1ead6', '#fdfaf0', '#ffffff'), dark = hex('#b9ad92'), eye = C('#f3bd35', '#a8660c'), n = 21 } = {}) {
    for (let i = 0; i < n; i++) petal(sc, r, { L: 0.8 + r() * 0.08, W: 0.125, t0: 74, t1: 85, curl: 10, cup: 0.7, r0: 0.16, z0: i % 2 ? 0.02 : 0, az: (i / n) * TAU + (r() - 0.5) * 0.07, tip: 0.13, cols, dark, lip: 0.08, nu: 12, base: 0.45 });
    for (let i = 0; i < 170; i++) { const t = i / 170, a = i * GOLD, q = 0.22 * Math.sqrt(t); sc.ball([Math.cos(a) * q, Math.sin(a) * q, 0.09 - t * 0.05], 0.018, ...eye); }
  },
  sakura(sc, r, { cols, dark }) {
    for (let i = 0; i < 5; i++) petal(sc, r, { L: 0.98, W: 0.43, t0: 62, t1: 82, curl: 12, cup: 0.9, r0: 0.04, z0: i % 2 ? 0.02 : 0, az: (i / 5) * TAU + (r() - 0.5) * 0.08, tip: 0.24, notch: 0.13, cols, dark, lip: 0.2, lipW: 9, base: 0.2, wide: 0.66, mid: 0.4, ruf: 0.08 });
    stamens(sc, r, { n: 20, len: 0.4, t: 44, stem: C('#f6c9d2', '#b8546f'), tip: C('#f0c04c', '#9a5f12'), size: 0.022 });
  },
  leaf(sc, r, { cols = C('#5c7f4a', '#7b9b5c', '#a3b97a'), dark = hex('#2f4a2c') } = {}) {
    petal(sc, r, { L: 1.7, W: 0.36, t0: 78, t1: 92, r0: -0.85, cup: 0.7, point: 0.95, tip: 0, cols, dark, stripe: hex('#c5d19c'), lip: 0.06, base: 0.1, wide: 0.42, rib: 1.2 });
  }
};

const SETS = {
  rose1: ['rose', { cols: C('#d2838d', '#e6a5aa', '#f6cfcb'), dark: hex('#b45a68') }, 38],
  rose2: ['rose', { cols: C('#cf5f8f', '#e58fb1', '#f5bccb'), dark: hex('#ab3a6d'), n: 30 }, 32],
  rose3: ['rose', { cols: C('#cf7a84', '#e39ca3', '#f4c6c4'), dark: hex('#a94f60'), n: 38 }, 16],
  bigpink: ['rose', { cols: C('#cc5f88', '#e487a6', '#f2b0c2'), dark: hex('#a23f68'), n: 24, ruf: 0.1 }, 30],
  white1: ['peony', { cols: C('#eadcb4', '#f5ecd2', '#fffbee'), dark: hex('#c0aa76') }, 34],
  white2: ['peony', { cols: C('#f2dcc0', '#faf0de', '#fffbf2'), dark: hex('#cda988'), n: 21 }, 44],
  red: ['peony', { cols: C('#9d1a1e', '#c93430', '#e0604f'), dark: hex('#6b0a12'), n: 15 }, 34],
  lily1: ['lily', { cols: C('#f3c3b4', '#f2a5a6', '#f9cfc6'), dark: hex('#c4606c'), stripe: hex('#dd6f80'), spots: hex('#b5485a') }, 32],
  lily2: ['lily', { cols: C('#efd9b0', '#f8e6cf', '#fdf4e6'), dark: hex('#c69d7c'), stripe: hex('#ecc6a4'), spots: hex('#c58a6a') }, 24],
  magnolia: ['magnolia', { cols: C('#dba98f', '#ecd0b2', '#f8ead2'), dark: hex('#b27d66') }, 34],
  plum1: ['plumeria', { cols: C('#f6bd84', '#ef9591', '#f3a9ac'), dark: hex('#cf5c68') }, 22],
  plum2: ['plumeria', { cols: C('#f9cfa0', '#f0a096', '#ea828e'), dark: hex('#c9525f') }, 34],
  hyd1: ['hydrangea', { cols: C('#d97c86', '#ec9da0', '#f7c1ba'), dark: hex('#a8506a') }, 20],
  hyd2: ['hydrangea', { cols: C('#bb6c8c', '#d98fa4', '#efb5bd'), dark: hex('#7f4a76') }, 30],
  /* variasi bunga pembuka dan surat */
  sunflower2: ['sunflower', {}, 40],
  gerbera: ['daisy', { cols: C('#d94a7c', '#f0779c', '#fbb3c4'), dark: hex('#9c2856'), eye: C('#f0c25a', '#8a4a14'), n: 30 }, 26],
  gerbera2: ['daisy', { cols: C('#e8792c', '#f79a4c', '#fdc68a'), dark: hex('#ab4712'), eye: C('#7a4322', '#35170b'), n: 30 }, 34],
  corn: ['dahlia', { cols: C('#4f68bd', '#7c95dd', '#b9c9f4'), dark: hex('#33407f'), n: 60 }, 30],
  dahlia2: ['dahlia', { cols: C('#7d4fae', '#a67cd0', '#d9bdf0'), dark: hex('#553080') }, 34],
  anemone: ['peony', { cols: C('#6c62bb', '#948ade', '#c9c2f5'), dark: hex('#443a8c'), n: 9, stem: C('#4a3a66', '#1f1633') }, 22],
  sakura: ['sakura', { cols: C('#ec8fa8', '#f9c3d0', '#fff0f2'), dark: hex('#cc6a88') }, 24],
  /* untuk buket */
  orange: ['peony', { cols: C('#d4754e', '#ec9c74', '#f9ccaa'), dark: hex('#a94f30'), n: 24 }, 42],
  lily3: ['lily', { cols: C('#eeb458', '#f8dc9e', '#fdf0cd'), dark: hex('#c98a3e'), stripe: hex('#eaa84e'), spots: hex('#b0703a') }, 40],
  carn: ['peony', { cols: C('#cf5277', '#ea86a0', '#f9c3cc'), dark: hex('#a83968'), n: 26 }, 46],
  sunflower: ['sunflower', {}, 24],
  daisy: ['daisy', {}, 18],
  dahlia: ['dahlia', { cols: C('#cf6a4c', '#ea9878', '#f9cbae'), dark: hex('#a03f2c') }, 24],
  tiny1: ['daisy', { cols: C('#efd3a8', '#f8e8cb', '#fff7e6'), dark: hex('#b98a60'), eye: C('#b9602f', '#6e2f14'), n: 13 }, 12],
  tiny2: ['daisy', { cols: C('#d9764f', '#eb9d78', '#f8c8a6'), dark: hex('#a04c2c'), eye: C('#8c3f22', '#4e1d0e'), n: 13 }, 16],
  leaf: ['leaf', {}, 8],
  euca: ['leaf', { cols: C('#7d8a5c', '#9aa57a', '#c0c7a2'), dark: hex('#4d5a3a') }, 8]
};
const cache = {};
function make(name, size = 420) {
  if (cache[name]) return cache[name];
  const [type, o, tilt] = SETS[name], seed = [...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0;
  const sc = new Scene(size, size, size * 0.455, 3, M.x(-tilt * D), size * (tilt / 420));
  FLOWER[type](sc, rng(seed), o);
  return (cache[name] = sc.finish({ seed: Math.abs(seed) % 97, paint: 3 }));
}

/* ---------- buket bulat: kertas berlapis, pita satin ---------- */
function bouquet() {
  /* koordinat bunga ditulis untuk kanvas 1040 lebar, lalu digeser OX/OY */
  const w = 1160, h = 1340, OX = 60, OY = 90, dst = img(w, h), r = rng(21), WAIST = -1.42;
  const paper = (lo, hi, dk) => (u, v, s, ex = 0) => {
    const f = noise2(u * 5, v * 7, s) * 0.5 + noise2(u * 40, v * 70, s + 1) * 0.14;
    return [mix(hex(lo), hex(hi), clamp(0.5 + f)), hex(dk), f * 0.05 + ex];
  };
  const kraft = paper('#d9b184', '#edd2a9', '#8f643c'), cream = paper('#f6e6d8', '#fffaf2', '#c79f8d'), blush = paper('#efb9bd', '#fbdcd8', '#b06a7c');
  const full = (draw, sh, ao = 0.8) => {
    const sc = new Scene(w, h, 225, 2, M.id, OY - (h - 1240) / 2);
    draw(sc);
    const im = sc.finish({ ao, seed: 9 }), d = dst.data, q = im.data;
    if (sh) for (let y = 26; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      if (!d[o + 3]) continue;
      let a = 0;
      for (let k = 1; k < 27; k++) a += (q[(Math.min(h - 1, y + k) * w + x) * 4 + 3] / 255) * (27 - k) / 351;
      if (a) { const m = 1 - a * sh; d[o] *= m; d[o + 1] *= m; d[o + 2] *= m; }
    }
    for (let i = 0; i < d.length; i += 4) { const A = q[i + 3] / 255, B = d[i + 3] / 255, O = A + B * (1 - A); if (!A) continue; for (let t = 0; t < 3; t++) d[i + t] = (q[i + t] * A + d[i + t] * B * (1 - A)) / O; d[i + 3] = O * 255; }
  };
  /* lembar belakang: kipas berlipit dari ikatan ke atas */
  const fan = (a0, a1, len, pl, s, z) => (u, v) => {
    const a = lerp(a0, a1, u) * D, R = v * (len(u) + 0.05 * noise1(u * 11, s)), fold = Math.asin(Math.sin(u * pl + s)) / 1.57;
    return [Math.sin(a) * R, WAIST + Math.cos(a) * R, z + fold * 0.13 * v];
  };
  const bump = (u, k) => Math.sin(Math.PI * u) * k;
  full((sc) => {
    sc.surf(fan(-39, 39, (u) => 3.62 + bump(u, 0.62), 34, 1, -1.5), (u, v) => cream(u, v, 3), 150, 40);
    sc.surf(fan(-37, 37, (u) => 3.42 + bump(u, 0.6), 27, 2.2, -1.15), (u, v) => blush(u, v, 5), 130, 40);
  }, 0, 0.9);
  /* tangkai di bawah ikatan */
  full((sc) => {
    for (let i = 0; i < 17; i++) { const t = (i / 16) * 2 - 1, g = mix(hex('#6f9152'), hex('#9ab873'), r()); sc.tube([[t * 0.16, WAIST + 0.1, -0.1 + r() * 0.2], [t * 0.34, WAIST - 0.6, r() * 0.2], [t * 0.56 + (r() - 0.5) * 0.06, -2.5 - r() * 0.13, r() * 0.2]], 0.036 + r() * 0.012, g, hex('#38552c'), 0.1); }
  }, 0);
  const L = (n, x, y, s, a = 0, sh = 0.42) => paste(dst, make(n), x + OX, y + OY, s, a, sh);
  /* bunga kabut: titik putih kecil di ujung ranting halus */
  const mist = (x, y, ang, len) => {
    const sc = new Scene(260, 260, 110, 2), q = rng((x * 7 + y) | 0);
    for (let i = 0; i < 11; i++) {
      const a = (q() - 0.5) * 1.5, R = 0.5 + q() * 0.6, p = [Math.sin(a) * R, Math.cos(a) * R - 0.2, q() * 0.2];
      sc.tube([[0, -1.1, 0], [p[0] * 0.35, p[1] * 0.3 - 0.35, 0], p], 0.009, ...C('#a9bd86', '#5f7748'));
      for (let k = 0; k < 4; k++) sc.ball([p[0] + (q() - 0.5) * 0.13, p[1] + (q() - 0.5) * 0.13, p[2] + 0.04], 0.042, ...C('#ffffff', '#cdbfc8'));
    }
    paste(dst, sc.finish({}), x + OX, y + OY, len, ang, 0.2);
  };
  /* daun dan ranting mengintip di tepi */
  for (const [n, x, y, s, a] of [['euca', 120, 300, 190, 2.75], ['euca', 92, 392, 170, 3.05], ['leaf', 148, 500, 220, 2.95], ['leaf', 206, 158, 220, 2.35], ['euca', 300, 92, 180, 2.0], ['leaf', 410, 62, 190, 1.75], ['euca', 560, 48, 170, 1.45], ['leaf', 668, 76, 200, 1.2], ['euca', 772, 118, 190, 0.95], ['leaf', 858, 196, 220, 0.7], ['euca', 930, 308, 190, 0.35], ['leaf', 918, 420, 220, 0.1], ['euca', 900, 512, 180, -0.15]]) L(n, x, y, s, -a, 0.2);
  for (const q of [[150, 214, -0.85, 210], [352, 66, -0.3, 210], [498, 40, 0, 190], [724, 74, 0.45, 210], [884, 236, 0.9, 210], [106, 446, -1.3, 180], [936, 468, 1.35, 180]]) mist(...q);
  /* kubah bunga: dari baris belakang ke depan, miringnya mengikuti arah keluar */
  const F = [
    ['hyd1', 268, 190, 250], ['rose2', 408, 132, 250], ['dahlia2', 540, 106, 260], ['white1', 672, 140, 260], ['hyd2', 800, 212, 240],
    ['gerbera', 186, 300, 250], ['lily1', 878, 320, 280], ['orange', 332, 262, 280], ['daisy', 470, 226, 240], ['rose1', 604, 232, 260], ['gerbera2', 744, 298, 250],
    ['white2', 176, 424, 270], ['corn', 300, 376, 230], ['sakura', 862, 440, 240], ['anemone', 818, 386, 220],
    ['sunflower', 430, 356, 330], ['bigpink', 612, 372, 300], ['daisy', 730, 420, 230], ['lily3', 262, 500, 280],
    ['rose3', 376, 500, 270], ['dahlia2', 808, 496, 210], ['sunflower2', 700, 516, 300], ['carn', 536, 500, 290], ['gerbera', 356, 590, 210], ['white1', 446, 620, 250], ['plum1', 644, 612, 230], ['corn', 560, 660, 190], ['tiny1', 704, 634, 120]
  ];
  F.forEach(([n, x, y, s], i) => {
    L(n, x, y, s, clamp((x - 520) / 560, -0.7, 0.7) + (r() - 0.5) * 0.25);
    /* daun kecil di sela bunga */
    if (i % 3 === 1) L('leaf', x + (x < 520 ? -1 : 1) * s * 0.3, y + s * 0.36, 130, (x < 520 ? 0.5 : 2.6) + r() * 0.3, 0.3);
  });
  for (const [n, x, y, s] of [['tiny1', 352, 190, 110], ['tiny2', 690, 226, 104], ['tiny1', 236, 336, 100], ['tiny2', 520, 304, 96], ['tiny1', 790, 470, 110], ['tiny2', 322, 444, 104], ['tiny1', 622, 480, 96], ['tiny2', 462, 548, 92]]) L(n, x, y, s, r() * 6);
  /* kertas depan: dua lembar bersilang, leher berbentuk V */
  const rad = (y) => lerp(0.3, 1.9, Math.pow(clamp((y - WAIST) / 2.5, 0, 1.2), 0.7));
  const sheet = (a0, a1, top, pl, s, dz) => (u, v) => {
    const a = lerp(a0, a1, u) * D, y = lerp(top(u) + 0.025 * noise1(u * 9, s), WAIST, v), R = rad(y) * (1 + 0.075 * (Math.asin(Math.sin(u * pl + s)) / 1.57) * (0.35 + 0.65 * (1 - v)));
    return [Math.sin(a) * R, y, Math.cos(a) * R * 0.5 + dz];
  };
  const edge = (fn) => (u, v, s) => { const k = fn(u, v, s); return [k[0], k[1], k[2] + 0.16 * Math.exp(-v * 55)]; };
  full((sc) => {
    sc.surf(sheet(-97, 26, (u) => lerp(0.86, -0.62, Math.pow(u, 1.25)), 15, 0.6, -0.05), (u, v) => edge(blush)(u, v, 8), 90, 90);
    sc.surf(sheet(-26, 97, (u) => lerp(-0.62, 0.86, Math.pow(u, 0.8)), 15, 2.4, 0), (u, v) => edge(blush)(u, v, 12), 90, 90);
  }, 0.42);
  full((sc) => {
    sc.surf(sheet(-96, 34, (u) => lerp(0.56, -0.95, Math.pow(u, 1.2)), 13, 1.5, 0.05), (u, v) => edge(kraft)(u, v, 7), 90, 90);
    sc.surf(sheet(-30, 96, (u) => lerp(-0.9, 0.56, Math.pow(u, 0.84)), 13, 3.1, 0.1), (u, v) => { const k = edge(kraft)(u, v, 11); return [k[0], k[1], k[2] + 0.2 * Math.exp(-u * 60)]; }, 90, 90);
    /* rok kertas pendek di bawah ikatan */
    sc.surf((u, v) => { const a = lerp(-95, 95, u) * D, R = lerp(0.3, 0.66, Math.pow(v, 0.8)) * (1 + 0.09 * (Math.asin(Math.sin(u * 24)) / 1.57) * v); return [Math.sin(a) * R, WAIST - v * (0.56 + 0.07 * Math.sin(u * 7 + 1)), Math.cos(a) * R * 0.5]; }, (u, v) => kraft(u, v, 15), 90, 30);
  }, 0.4);
  /* pita satin */
  full((sc) => {
    const silk = (u, v, k = 0) => [mix(hex('#c94f7d'), hex('#ee9db6'), clamp(0.5 + 0.5 * Math.sin(u * 7 + v * 3 + k))), hex('#7f2149'), 0.03 * Math.sin(u * 23 + v * 5)];
    sc.surf((u, v) => { const a = lerp(-95, 95, u) * D; return [Math.sin(a) * 0.335, WAIST + 0.1 - v * 0.2 + 0.015 * Math.sin(u * 9), Math.cos(a) * 0.2 + 0.1]; }, (u, v) => silk(v * 0.6, u), 40, 8);
    for (const s of [-1, 1]) {
      sc.surf((u, v) => { const t = v * 1.9; const W = lerp(0.07, 0.15, v); return [s * (0.05 + 0.34 * Math.sin(t * 0.75) + v * 0.12) + (u - 0.5) * W * 2, WAIST - 0.02 - v * 1.02 + (u - 0.5) * s * 0.16 - (Math.abs(u - 0.5) * 2 - 1) * -0.1 * Math.pow(v, 12), 0.34 + 0.07 * Math.sin(v * 7 + s)]; }, (u, v) => silk(u * 0.7, v, s), 14, 50);
      sc.surf((u, v) => { const t = v * Math.PI, W = lerp(0.06, 0.25, Math.sin(t) ** 1.3); const q = Math.sin(t); return [s * (q * 0.6 + q ** 3 * 0.17 * Math.cos((u - 0.5) * 3)), WAIST + 0.01 + q ** 2 * 0.15 + (v < 0.5 ? 0.05 : -0.03) * q * (1 - q) * 4 + (u - 0.5) * W * 2, 0.4 + (v < 0.5 ? -1 : 1) * Math.sin(t) * 0.16 + 0.03 * Math.cos(u * 9) * (1 - Math.sin(t))]; }, (u, v) => silk(u, v * 1.5, s * 2), 24, 60);
    }
    sc.surf((u, v) => { const a = (u - 0.5) * 2.7; return [Math.sin(a) * 0.12, WAIST + 0.01 + (v - 0.5) * 0.25, 0.56 + Math.cos(a) * 0.09]; }, (u, v) => silk(u, v * 0.4, 1), 16, 10);
  }, 0.38);
  return dst;
}

/* ---------- stiker kaset ---------- */
function outline(im, px, col = [250, 245, 232]) { /* tepi putih stiker */
  const o = img(im.w, im.h), R = Math.ceil(px);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    let m = 0;
    for (let a = 0; a < 16; a++) { const X = Math.round(x + Math.cos(a * 0.3927) * R), Y = Math.round(y + Math.sin(a * 0.3927) * R); if (X >= 0 && Y >= 0 && X < im.w && Y < im.h) m = Math.max(m, im.data[(Y * im.w + X) * 4 + 3]); }
    const q = (y * im.w + x) * 4, A = im.data[q + 3] / 255;
    for (let t = 0; t < 3; t++) o.data[q + t] = im.data[q + t] * A + col[t] * (1 - A);
    o.data[q + 3] = Math.max(m, im.data[q + 3]);
  }
  return o;
}
function patch() {
  const d = img(300, 300);
  const sc = new Scene(300, 300, 120, 2);
  sc.surf((u, v) => { const a = u * TAU, R = v * (1.02 + 0.03 * Math.sin(a * 9)); return [Math.cos(a) * R, Math.sin(a) * R, 0.18 * (1 - v * v * v)]; }, (u, v) => [mix(hex('#e3b586'), hex('#eccaa0'), noise2(u * 40, v * 20, 2) * 0.5 + 0.5), hex('#a8703f')], 60, 20);
  paste(d, sc.finish({}), 150, 150, 300);
  [['tiny2', 212, 92, 88], ['tiny1', 100, 96, 100], ['tiny2', 84, 178, 96], ['tiny1', 196, 158, 104], ['tiny2', 146, 224, 92], ['tiny1', 220, 218, 70], ['tiny1', 150, 60, 60], ['tiny2', 146, 134, 64]].forEach(([n, x, y, s], i) => paste(d, make(n), x, y, s, i, 0.3));
  return d;
}
function sprigSticker() {
  const d = img(360, 320);
  const sc = new Scene(360, 320, 100, 2), g = C('#a09a66', '#6b663c'), r = rng(3);
  [[-1.3, 0.9], [-0.7, 1.35], [0.1, 1.3], [0.9, 1.1], [1.35, 0.5]].forEach(([x, y]) => sc.tube([[-0.2, -1.2, 0], [x * 0.35 - 0.1, y * 0.2 - 0.3, 0], [x, y, 0]], 0.022, ...g));
  paste(d, { ...sc.finish({}), w: 360, h: 320 }, 180, 180 - 20, 360);
  const E = (x, y, s, a, n = 'euca') => paste(d, make(n), x, y, s, a, 0.3);
  [[64, 96, 82, 2.6], [100, 60, 80, 1.9], [150, 48, 84, 1.4], [120, 120, 92, 2.3], [186, 84, 90, 1.2], [160, 160, 96, 1.7], [220, 60, 78, 0.9], [92, 170, 80, 2.9]].forEach(([x, y, s, a]) => E(x, y, s, -a));
  const b = new Scene(360, 320, 100, 2);
  [[0.55, 0.85], [0.95, 0.6], [1.25, 0.95], [1.3, 0.25], [0.75, 0.2], [1.05, -0.12], [0.35, 0.35], [1.5, 0.6]].forEach(([x, y]) => b.ball([x, y, r() * 0.1], 0.165, ...C('#d3d2b0', '#8a865a')));
  paste(d, b.finish({}), 180, 160, 360);
  const t = new Scene(360, 320, 100, 2);
  t.surf((u, v) => [-0.2 + (u - 0.5) * 0.62, -1.02 + (v - 0.5) * 0.3 + u * 0.12, 0.3], (u, v) => [mix(hex('#dfa893'), hex('#eec4b0'), noise2(u * 9, v * 6, 4) * 0.5 + 0.5), hex('#a9705c')], 20, 10);
  paste(d, t.finish({}), 180, 160, 360);
  return outline(d, 4);
}
function bow() {
  const sc = new Scene(420, 380, 120, 3);
  const g = (a, b) => { const p = Math.floor(a) & 1, q = Math.floor(b) & 1, c = p && q ? '#c23f47' : p || q ? '#e59a97' : '#fdf1ea'; return [hex(c), mix(hex(c), hex('#7c2a30'), 0.6)]; };
  for (const s of [-1, 1]) {
    sc.surf((u, v) => { const t = v * Math.PI, w = lerp(0.1, 0.5, Math.sin(t) ** 1.6); return [s * Math.sin(t) * 1.2, 0.42 + Math.sin(t) ** 2 * 0.26 + (u - 0.5) * w * 2, 0.15 + (v < 0.5 ? -1 : 1) * Math.sin(t) * 0.24 + 0.06 * Math.cos(u * 9) * (1 - Math.sin(t))]; }, (u, v) => g(u * 7, v * 22), 24, 50);
    sc.surf((u, v) => { const w = lerp(0.1, 0.26, v); return [s * (0.08 + v * 0.62) + (u - 0.5) * w * 2, 0.32 - v * 1.5 + (u - 0.5) * s * 0.34 * v - (Math.abs(u - 0.5) * 2 - 1) * 0.12 * Math.pow(v, 10), 0.05 + 0.1 * Math.sin(v * 6 + s)]; }, (u, v) => g(u * 5, v * 14), 20, 40);
  }
  sc.surf((u, v) => { const a = (u - 0.5) * 2.6; return [Math.sin(a) * 0.2, 0.42 + (v - 0.5) * 0.46, 0.35 + Math.cos(a) * 0.16]; }, (u, v) => g(u * 4, v * 4), 20, 12);
  return outline(sc.finish({}), 3);
}

/* ---------- jalankan ---------- */
const extra = { bouquet2: bouquet, patch, sprig: sprigSticker, bow };
for (const n of Object.keys(SETS)) if (!ONLY || ONLY.split(',').includes(n)) save(n, make(n));
for (const n of Object.keys(extra)) if (!ONLY || ONLY.split(',').includes(n)) save(n, extra[n]());
