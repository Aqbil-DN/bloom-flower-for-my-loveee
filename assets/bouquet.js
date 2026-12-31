(function () {
  const d = giftData('bouquet'), $ = (i) => document.getElementById(i);
  $('title').textContent = document.title = `A Bouquet for ${d.to}`;
  $('to').textContent = d.to;
  $('from').textContent = d.from;
  $('msg').textContent = d.message;
  $('fname').textContent = d.flower;
  $('fmean').textContent = d.meaning;
  $('days').textContent = d.daysLeft;
  $('share').onclick = () => shareLink(location.href, document.title);

  const red = ['#7f1518', '#bd3230', '#df6a5c'];

  function backdrop() {
    const cv = $('backdrop'), c = cv.getContext('2d'), r = Flowers.rng(21);
    const W = (cv.width = 1600), H = (cv.height = 1000);
    c.fillStyle = '#fafaf6';
    c.fillRect(0, 0, W, H);
    [[100, 700, 420, '#f3d3d6'], [60, 180, 300, '#f6ecc0'], [1500, 200, 420, '#f8e6cb'], [1450, 800, 460, '#f2d5cd'], [900, 900, 400, '#dfe9dc'], [560, 420, 420, '#e8eaf2']].forEach(([x, y, q, col]) => {
      const g = c.createRadialGradient(x, y, 0, x, y, q);
      g.addColorStop(0, Flowers.rgba(col, 0.6));
      g.addColorStop(1, Flowers.rgba(col, 0));
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    });
    c.globalAlpha = 0.25;
    const put = (img, x, y, s, a = 0) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.drawImage(img, -s / 2, -s / 2, s, s);
      c.restore();
    };
    put(Flowers.flower('pansy', [], 3, 500), 230, 440, 330, -0.1);
    /* aster besar */
    const sun = Flowers.canvas(700), s = sun.getContext('2d');
    s.translate(350, 350);
    for (let i = 0; i < 26; i++) Flowers.petal(s, r, (i / 26) * 6.283, 330, 46, 'point', ['#e8dcc0', '#cfdcd8', '#a9bcc6'], { shadow: 0.1 });
    s.fillStyle = '#ecdccb';
    s.beginPath();
    s.arc(0, 0, 155, 0, 7);
    s.fill();
    put(sun, 560, 170, 560);
    const vine = (pts, L, n) => {
      c.strokeStyle = '#7d9a72';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(pts[0], pts[1]);
      c.bezierCurveTo(...pts.slice(2));
      c.stroke();
      for (let i = 1; i <= n; i++) {
        const t = i / n, m = 1 - t;
        const B = (o) => m * m * m * pts[o] + 3 * m * m * t * pts[2 + o] + 3 * m * t * t * pts[4 + o] + t * t * t * pts[6 + o];
        Flowers.leaf(c, r, B(0), B(1), (i % 2 ? 1 : -1) * (0.9 + r() * 0.7), L, ['#5f8a5a', '#8fb082', '#bcd0a8']);
      }
    };
    vine([1600, 560, 1300, 420, 1240, 700, 1130, 240], 84, 7);
    vine([1130, 240, 1060, 90, 880, 40, 900, 170], 60, 4);
    vine([1300, 500, 1290, 260, 1380, 140, 1320, 20], 78, 5);
    vine([30, 980, 60, 820, 150, 760, 240, 700], 80, 7);
    put(Flowers.flower('lily', ['#e2a45c', '#f4d3a0', '#fbeacb'], 5), 1440, 110, 360, 0.4);
    put(Flowers.flower('hibiscus', ['#d98078', '#efb3a4', '#f8d9c9'], 6), 1420, 860, 380);
    put(Flowers.flower('rose', ['#d99aa0', '#edc3c3', '#f8e2dc'], 8), 60, 760, 330);
    c.globalAlpha = 1;
  }

  setTimeout(() => {
    backdrop();
    $('bouquet').appendChild(Flowers.bouquet([
      ['rose', red, 196, 84, 138], ['rose', red, 92, 142, 156], ['rose', red, 308, 140, 156],
      ['rose', red, 176, 124, 134], ['rose', red, 200, 196, 150]
    ]));
    const mini = Flowers.canvas(96, 160), m = mini.getContext('2d'), r = Flowers.rng(2);
    m.strokeStyle = '#3f8a78';
    m.lineWidth = 7;
    m.beginPath();
    m.moveTo(48, 60);
    m.lineTo(48, 156);
    m.stroke();
    Flowers.leaf(m, r, 48, 132, 1, 44, ['#2f7a68', '#4f9c88', '#86c0ac']);
    Flowers.leaf(m, r, 48, 120, -1, 40, ['#2f7a68', '#4f9c88', '#86c0ac']);
    m.drawImage(Flowers.flower('rose', ['#8d1024', '#c1213c', '#dd5468'], 12), 6, 0, 84, 84);
    $('mini').appendChild(mini);
    $('stamp').appendChild(Flowers.flower('rose', ['#b03a6c', '#df76a0', '#f3aec5'], 14));
  }, 60);

  startGift({ palette: 'mixed', size: () => Math.max(92, Math.min(150, innerWidth * 0.088)) });
})();
