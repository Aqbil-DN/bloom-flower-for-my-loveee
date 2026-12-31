// Server lokal sederhana: node server.js  ->  http://localhost:5273
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const PORT = process.env.PORT || 5273;
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  const file = path.join(__dirname, p.endsWith('/') ? p + 'index.html' : p);
  if (!file.startsWith(__dirname + path.sep) || /^[\\/]?rahasia/i.test(path.relative(__dirname, file))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
