// Menyiapkan folder untuk di-online-kan:  node tools/siapkan.js  ->  siap-online/
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'siap-online');
/* hanya berkas ini yang ikut; folder rahasia/ tidak pernah disalin */
const FILES = { 'mixtape.html': 'index.html', 'config.js': 'config.js', 'assets/voice.wav': 'assets/voice.wav' };
for (const f of ['style.css', 'mixtape.css', 'mixtape.js', 'bloom.js', 'flowers.js', 'stickers.js', 'kunci.js']) FILES['assets/' + f] = 'assets/' + f;
/* foto asli (.jpg) tetap di laptop, yang online versi ringannya (.webp) */
for (const d of ['img', 'foto']) for (const f of fs.readdirSync(path.join(root, 'assets', d)).filter((f) => f.endsWith('.webp'))) FILES[`assets/${d}/${f}`] = `assets/${d}/${f}`;
fs.rmSync(path.join(out, 'assets'), { recursive: true, force: true });
for (const [a, b] of Object.entries(FILES)) {
  fs.mkdirSync(path.dirname(path.join(out, b)), { recursive: true });
  fs.copyFileSync(path.join(root, a), path.join(out, b));
}
/* periksa: surat dan foto asli tidak boleh terbaca di hasilnya */
const letter = fs.readFileSync(path.join(root, 'rahasia/surat.txt'), 'utf8').trim().split('\n').filter(Boolean), photos = fs.readdirSync(path.join(root, 'rahasia')).filter((f) => /\.(jpg|webp)$/.test(f)).map((f) => fs.readFileSync(path.join(root, 'rahasia', f)));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name)));
const all = walk(out);
for (const f of all) {
  const b = fs.readFileSync(f);
  if (letter.some((l) => b.includes(l)) || photos.some((p) => b.includes(p.subarray(2000, 2200)) || b.includes(p.subarray(3000, 3300).toString('base64')))) throw new Error('Isi rahasia ditemukan di ' + f);
}
console.log(all.length + ' berkas siap di siap-online/, surat dan foto asli tidak ikut');
