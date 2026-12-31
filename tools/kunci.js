// Mengunci surat + foto dengan kata sandi:  node tools/kunci.js KATASANDI
// Sumber: rahasia/surat.txt, rahasia/keterangan.txt, rahasia/foto.jpg, rahasia/bibil.webp  ->  assets/kunci.js
const fs = require('fs'), path = require('path'), { webcrypto: w } = require('crypto');
const root = path.join(__dirname, '..'), src = (f) => path.join(root, 'rahasia', f), pass = process.argv[2];
if (!pass) { console.error('Tulis kata sandinya: node tools/kunci.js KATASANDI'); process.exit(1); }
(async () => {
  const pics = ['foto.jpg', 'bibil.webp'].map((f) => fs.readFileSync(src(f)));
  /* baris 1: keterangan foto di surat, baris 2: di halaman web */
  const [caption, captionWeb = caption] = fs.readFileSync(src('keterangan.txt'), 'utf8').trim().split(/\r?\n/);
  const head = Buffer.from(JSON.stringify({ letter: fs.readFileSync(src('surat.txt'), 'utf8').trim(), caption, captionWeb, sizes: pics.map((p) => p.length) }));
  const len = Buffer.alloc(4);
  len.writeUInt32BE(head.length);
  const salt = w.getRandomValues(new Uint8Array(16)), iv = w.getRandomValues(new Uint8Array(12));
  const base = await w.subtle.importKey('raw', Buffer.from(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await w.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1500000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = await w.subtle.encrypt({ name: 'AES-GCM', iv }, key, Buffer.concat([len, head, ...pics]));
  fs.writeFileSync(path.join(root, 'assets/kunci.js'), `window.KUNCI = '${Buffer.concat([salt, iv, Buffer.from(ct)]).toString('base64')}';\n`);
  console.log('Selesai: assets/kunci.js');
})();
