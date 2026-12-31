/* Stiker scrapbook untuk foto lagu, semuanya digambar sendiri */
(function () {
  const s = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const face = (x, y, k = 1, c = '#5a2c33') => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-11" r="3.4" fill="${c}"/><circle cx="11" r="3.4" fill="${c}"/><circle cx="-10" cy="-1.200" r="1.100" fill="#fff"/><circle cx="12" cy="-1.200" r="1.100" fill="#fff"/><path d="M-5 4Q0 10 5 4" fill="none" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="-19" cy="6" rx="5" ry="3.200" fill="#ff7f8e" opacity=".55"/><ellipse cx="19" cy="6" rx="5" ry="3.200" fill="#ff7f8e" opacity=".55"/></g>`;
  const petals = (n, body) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i} 50 50)">${body}</g>`).join('');
  const ART = {
    heart: s('<path d="M50 88C18 64 8 46 12 30C16 12 40 10 50 28C60 10 84 12 88 30C92 46 82 64 50 88Z" fill="#f2577f"/><path d="M22 36C22 26 29 21 36 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'),
    star: s(`<path d="M50 12L61 37L88 40L68 58L74 85L50 71L26 85L32 58L12 40L39 37Z" fill="#ffd964" stroke="#ffd964" stroke-width="10" stroke-linejoin="round"/>${face(50, 50, 0.9)}`),
    moon: s('<path d="M62 9A42 42 0 1 0 91 66A35 35 0 0 1 62 9Z" fill="#ffe08a"/><circle cx="25" cy="66" r="5" fill="#f2c55f"/><circle cx="58" cy="83" r="4" fill="#f2c55f"/><path d="M26 47Q31 52 36 47M44 54Q49 59 54 54M36 61Q39 66 44 63" fill="none" stroke="#6b4a63" stroke-width="3" stroke-linecap="round"/><ellipse cx="25" cy="54" rx="5" ry="3" fill="#ff8f9d" opacity=".6"/><ellipse cx="54" cy="63" rx="5" ry="3" fill="#ff8f9d" opacity=".6"/>'),
    cloud: s(`<path d="M26 76A18 18 0 0 1 24 40A24 24 0 0 1 68 32A22 22 0 0 1 78 76Z" fill="#dcd2f5"/><path d="M30 44A20 20 0 0 1 48 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${face(50, 56, 0.9)}`),
    peach: s(`<path d="M50 27C30 14 9 29 10 55C11 80 35 93 50 91C65 93 89 80 90 55C91 29 70 14 50 27Z" fill="#ffab88"/><path d="M50 27C66 17 89 29 90 55C90 80 66 92 52 91C78 76 74 42 50 27Z" fill="#ff8a78" opacity=".7"/><path d="M50 27Q42 36 45 47" fill="none" stroke="#e8705f" stroke-width="3" stroke-linecap="round"/><path d="M50 25Q48 14 54 8" fill="none" stroke="#8b5a3c" stroke-width="4" stroke-linecap="round"/><path d="M52 20Q66 2 86 13Q74 30 52 20Z" fill="#7fb58a"/><path d="M54 19Q68 13 80 14" fill="none" stroke="#5c946b" stroke-width="2"/>${face(48, 60)}`),
    daisy: s(`${petals(9, '<ellipse cx="50" cy="24" rx="10.500" ry="18" fill="#fffaf0" stroke="#eedfc8" stroke-width="1.500"/>')}<circle cx="50" cy="50" r="17" fill="#ffcb45"/>${face(50, 48, 0.62)}`),
    bee: s('<ellipse cx="44" cy="30" rx="13" ry="20" fill="#e2f1fb" stroke="#b7d3e4" stroke-width="2" transform="rotate(-24 44 30)"/><ellipse cx="64" cy="29" rx="12" ry="18" fill="#e2f1fb" stroke="#b7d3e4" stroke-width="2" transform="rotate(16 64 29)"/><clipPath id="beeb"><ellipse cx="52" cy="60" rx="36" ry="25"/></clipPath><g clip-path="url(#beeb)"><rect width="100" height="100" fill="#ffcf4a"/><path d="M50 30h11v60H50zM71 30h11v60H71z" fill="#59382a"/></g><circle cx="30" cy="57" r="3.600" fill="#59382a"/><path d="M25 66Q30 71 35 66" fill="none" stroke="#59382a" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="40" cy="65" rx="4.500" ry="3" fill="#ff8a78" opacity=".7"/><path d="M27 39Q22 28 14 28M35 36Q33 25 26 21" fill="none" stroke="#59382a" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="28" r="3.500" fill="#59382a"/><circle cx="26" cy="21" r="3.500" fill="#59382a"/>'),
    jar: s('<path d="M20 34Q12 40 12 52V78Q12 92 27 92H73Q88 92 88 78V52Q88 40 80 34Z" fill="#ffc13d"/><path d="M21 48V76" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M18 36H82V44Q82 54 74 54Q67 54 67 46Q67 64 57 64Q48 64 48 48Q48 56 40 56Q33 56 33 46Q18 46 18 36Z" fill="#f29a1f"/><rect x="16" y="14" width="68" height="22" rx="7" fill="#e8756a"/><path d="M28 14V36M42 14V36M58 14V36M72 14V36" stroke="#fff" stroke-width="5" opacity=".45"/><path d="M50 86C38 78 35 73 37 68C39 63 47 63 50 69C53 63 61 63 63 68C65 73 62 78 50 86Z" fill="#fff6dd"/>'),
    spark: s('<path d="M50 6Q55 45 94 50Q55 55 50 94Q45 55 6 50Q45 45 50 6Z" fill="#ffe9a6"/>')
  };
  /* [stiker, posisi]. Wajah ada di tengah, jadi semuanya di tepi dan sudut */
  const DECO = {
    senja: { tag: 'worth the wait', set: [['moon', 'top:-9%;left:-6%;width:21%;--r:-10deg'], ['star', 'top:-7%;right:6%;width:13%;--r:14deg'], ['spark', 'top:13%;right:-4%;width:9%;--r:0deg'], ['cloud', 'bottom:27%;right:-8%;width:21%;--r:7deg'], ['heart', 'bottom:22%;left:-5%;width:12%;--r:-16deg']] },
    peach: { tag: 'my peach', set: [['peach', 'bottom:27%;right:-8%;width:22%;--r:10deg'], ['heart', 'top:-6%;left:-4%;width:13%;--r:-14deg'], ['heart', 'top:7%;left:6%;width:7%;--r:12deg'], ['spark', 'top:-7%;right:3%;width:13%;--r:0deg'], ['spark', 'top:11%;right:-3%;width:7%;--r:0deg']] },
    madu: { tag: 'sweet as honey', set: [['bee', 'top:-10%;right:-5%;width:20%;--r:8deg'], ['jar', 'bottom:28%;right:-7%;width:19%;--r:9deg'], ['daisy', 'top:-8%;left:-6%;width:17%;--r:-8deg'], ['heart', 'bottom:21%;left:-4%;width:10%;--r:-14deg']] }
  };
  window.Stickers = {
    on(theme) {
      const d = DECO[theme] || DECO.senja;
      return `<i class="washi"></i><q class="tag">${d.tag}</q>` + d.set.map(([n, p]) => `<i class="stk k-${n}" style="${p}">${ART[n]}</i>`).join('');
    }
  };
})();
