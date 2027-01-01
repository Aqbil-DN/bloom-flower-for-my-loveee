(function () {
  const d = giftData('mixtape'), $ = (i) => document.getElementById(i);
  const PLAY = '<svg viewBox="0 0 24 24" width="16" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" width="16" fill="currentColor" aria-hidden="true"><path d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/></svg>';
  $('for').textContent = `For ${d.to} · From ${d.from}`;
  document.title = d.title;
  const words = d.title.trim().split(/\s+/), last = document.createElement('em');
  last.textContent = words.pop();
  $('title').append(words.join(' ') + ' ', last);
  $('note').textContent = d.message;
  $('ltitle').textContent = d.letterTitle;
  $('letter').textContent = d.letter;
  $('lfrom').textContent = `From ${d.from}`;

  /* ---------- surat lengkap + foto scrapbook ---------- */
  function snap() {
    const f = document.createElement('figure'), pic = document.createElement('div'), img = new Image(), cap = document.createElement('figcaption');
    f.className = 'snap';
    pic.className = 'pic';
    img.alt = cap.textContent = d.photoCaption || '';
    img.onerror = () => { img.remove(); pic.classList.add('empty'); pic.textContent = 'photo goes here'; };
    img.src = d.photo;
    pic.append(img);
    f.innerHTML = '<i class="kraft"></i><i class="ging"></i>';
    const card = document.createElement('div');
    card.className = 'polaroid';
    card.append(pic, cap);
    f.append(card);
    f.insertAdjacentHTML('beforeend', '<i class="washi"></i><img class="s-bow" src="assets/img/bow.webp" alt="">');
    return f;
  }
  /* foto dan surat dikunci (AES-GCM); kata sandinya tidak disimpan di web ini */
  let opened = false, loading;
  const load = () => (loading ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: d.locked, onload: ok, onerror: no })))
    .then(async () => new Uint8Array(await (await fetch(`data:application/octet-stream;base64,${window.KUNCI}`)).arrayBuffer()))
    .catch((e) => { loading = null; throw e; }));
  async function unlock(pin) {
    const file = await load();
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: file.slice(0, 16), iterations: 1500000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    let raw;
    try { raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: file.slice(16, 28) }, key, file.slice(28))); } catch (e) { return null; }
    let at = 4 + new DataView(raw.buffer).getUint32(0);
    const x = JSON.parse(new TextDecoder().decode(raw.slice(4, at)));
    const [photo, me] = x.sizes.map((n) => URL.createObjectURL(new Blob([raw.slice(at, (at += n))])));
    return { ...x, photo, me };
  }
  /* kunci dihitung begitu 4 angkanya lengkap, jadi saat Open ditekan hampir langsung terbuka */
  let early = {};
  const tryPin = (pin) => {
    if (early.pin !== pin) {
      early = { pin, x: unlock(pin) };
      early.x.catch(() => { early = {}; });
    }
    return early.x;
  };
  function fill(x) {
    d.photo = x.photo;
    d.photoCaption = x.caption;
    $('sto').textContent = `Untuk ${d.to},`;
    $('sfrom').textContent = d.from;
    x.letter.split(/\n\s*\n/).forEach((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      $('stext').append(p);
    });
    /* kolase kertas sobek di kanan bawah surat */
    const me = Object.assign(new Image(), { className: 'me', alt: d.from, src: x.me }), ps = $('stext').children;
    $('stext').insertBefore(me, ps[Math.max(0, ps.length - 2)]);
    $('sphoto').append(snap());
    const img = new Image();
    img.className = 'real';
    img.alt = x.captionWeb;
    img.src = x.photo;
    $('spic').replaceChildren(img);
    $('scap').textContent = x.captionWeb;
    opened = true;
  }
  if (d.locked) {
    const show = () => { document.body.classList.add('reading'); $('surat').showModal(); $('surat').scrollTop = 0; popFlowers($('surat')); };
    const ask = () => {
      if (opened) return show();
      load().catch(() => {});
      $('pin').value = $('gmsg').textContent = '';
      $('gate').showModal();
      $('pin').focus();
    };
    $('secret').hidden = $('read').hidden = false;
    $('secret').onclick = $('read').onclick = ask;
    $('gclose').onclick = () => $('gate').close();
    $('pin').oninput = () => {
      $('gmsg').textContent = '';
      if (/^\d{4}$/.test($('pin').value)) tryPin($('pin').value).catch(() => {});
    };
    $('gform').onsubmit = async (e) => {
      e.preventDefault();
      $('gopen').disabled = true;
      $('gopen').textContent = 'Opening…';
      try {
        const x = await tryPin($('pin').value);
        if (x) {
          /* foto diurai dulu supaya suratnya muncul tanpa tersendat */
          await Promise.all([x.photo, x.me].map((src) => Object.assign(new Image(), { src }).decode().catch(() => {})));
          early = {};
          fill(x);
          $('gate').close();
          show();
        } else {
          $('gmsg').textContent = 'Not quite. Think back to the day we met.';
          $('pin').value = '';
          $('gate').classList.remove('no');
          void $('gate').offsetWidth;
          $('gate').classList.add('no');
        }
      } catch (err) {
        $('gmsg').textContent = 'The letter could not load. Check your internet and try again.';
      }
      $('gopen').disabled = false;
      $('gopen').textContent = 'Open';
      if ($('gate').open) $('pin').focus();
    };
    $('sclose').onclick = () => $('surat').close();
    $('surat').addEventListener('close', () => { if (!$('surat').open) document.body.classList.remove('reading'); });
    /* berkas surat (terkunci) mulai diunduh saat bagian surat mulai terlihat */
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load().catch(() => {}); } }).observe($('secret'));
    for (const m of [$('surat'), $('gate')]) m.addEventListener('click', (e) => e.target === m && m.close());
  } else document.body.classList.add('solo');

  /* ---------- kaset ---------- */
  function cassette() {
    const r = Flowers.rng(5), G = ['var(--leaf)', 'color-mix(in srgb,var(--leaf) 82%,#fff)', 'color-mix(in srgb,var(--leaf) 88%,#000)', 'color-mix(in srgb,var(--leaf) 66%,#fff)'];
    /* ranting botani: batang tampak, daun bergerigi berpasangan */
    const sprig = (x, y, h, a, n = 5) => {
      const bend = (r() - 0.5) * h * 0.16, at = (t) => [bend * 4 * t * (1 - t), -h * t];
      let s = `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0Q${bend * 2} ${-h / 2} 0 ${-h}" stroke="var(--leaf)" stroke-width="2" fill="none"/>`;
      for (let i = 0; i <= n; i++) {
        const [px, py] = at(0.2 + (0.8 * i) / n), k = Math.min(27, h * 0.215) * (1.1 - (i / n) * 0.45);
        for (const m of i === n ? [0] : [-46, 46]) s += `<g transform="translate(${px} ${py + (m > 0 ? -3 : 2)}) rotate(${m + (r() - 0.5) * 16})"><path d="M0 0L0 ${-k * 0.12}C${-k * 0.2} ${-k * 0.16} ${-k * 0.3} ${-k * 0.34} ${-k * 0.25} ${-k * 0.46}L${-k * 0.3} ${-k * 0.5}L${-k * 0.2} ${-k * 0.66}L${-k * 0.22} ${-k * 0.7}Q${-k * 0.08} ${-k * 0.9} 0 ${-k}Q${k * 0.12} ${-k * 0.84} ${k * 0.2} ${-k * 0.7}L${k * 0.18} ${-k * 0.64}L${k * 0.28} ${-k * 0.48}L${k * 0.24} ${-k * 0.42}C${k * 0.28} ${-k * 0.3} ${k * 0.16} ${-k * 0.16} 0 ${-k * 0.12}Z" fill="${G[Math.floor(r() * 4)]}"/><path d="M0 ${-k * 0.12}V${-k * 0.88}M0 ${-k * 0.4}L${-k * 0.15} ${-k * 0.55}M0 ${-k * 0.4}L${k * 0.15} ${-k * 0.55}" stroke="#ddd6b2" stroke-width=".9" opacity=".6" fill="none"/></g>`;
      }
      return s + '</g>';
    };
    const screw = (x, y) => `<g transform="translate(${x} ${y})"><circle r="19" fill="var(--cd)"/><circle r="15" fill="#ad8a6c"/><circle r="15" fill="none" stroke="#5e4c3c" stroke-width="2"/><path d="M-9 -4L9 4M-4 9L4 -9" stroke="#4e3d30" stroke-width="4"/><path d="M-10 -8A13 13 0 0 1 6 -11" stroke="#e3d3bd" stroke-width="2.500" fill="none"/></g>`;
    const reel = (x) => {
      let teeth = '';
      for (let i = 0; i < 8; i++) teeth += `<rect x="-4" y="-46" width="8" height="13" rx="2" fill="var(--cd)" transform="rotate(${i * 45})"/>`;
      return `<circle cx="${x}" cy="240" r="57" fill="var(--c3)"/><circle cx="${x}" cy="240" r="52" fill="var(--cd)"/><g transform="translate(${x} 240)"><g class="reel"><circle r="47" fill="#efdfc0"/>${teeth}<circle r="33" fill="#f3e4c8" stroke="#cfc6a4" stroke-width="2"/><path d="M-22 -10A25 25 0 0 1 4 -24" stroke="#fff" stroke-width="5" fill="none"/></g></g>`;
    };
    const hole = (x, y, round) => (round ? `<circle cx="${x}" cy="${y}" r="20" fill="var(--cd)"/><circle cx="${x + 2}" cy="${y + 2}" r="16" fill="url(#hole)"/>` : `<rect x="${x - 18}" y="${y - 17}" width="36" height="34" rx="6" fill="var(--cd)"/><rect x="${x - 13}" y="${y - 11}" width="28" height="26" rx="4" fill="#5b3a49"/>`);
    let small = '';
    for (let i = 0; i < 46; i++) {
      const x = 60 + r() * 640, y = 60 + r() * 330;
      if (y > 165 && y < 315 && x > 130 && x < 630) continue;
      small += `<path transform="translate(${x} ${y}) rotate(${r() * 360})" d="M0 0Q-4 -6 0 -13Q4 -6 0 0M0 0Q4 -4 11 -4" fill="var(--leaf)" stroke="var(--leaf)"/>`;
    }
    $('cassette').innerHTML = `<svg viewBox="-14 0 788 556" role="img" aria-label="Cassette tape decorated with leaves, flowers and a gingham bow">
      <defs><linearGradient id="body" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="var(--c1)"/><stop offset=".5" stop-color="var(--c2)"/><stop offset="1" stop-color="var(--c3)"/></linearGradient>
      <pattern id="ging" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#fbeeea"/><path d="M0 0h5v10H0zM0 0h10v5H0z" fill="#c9535c" opacity=".55"/></pattern>
      <filter id="lift" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="1" dy="3" stdDeviation="2.4" flood-color="#5b5a3a" flood-opacity=".42"/></filter><linearGradient id="hole" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d2030"/><stop offset=".55" stop-color="#8a4478"/><stop offset="1" stop-color="#a865a0"/></linearGradient>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter></defs>
      <path d="M2 340H16V506H8Q-2 504 0 492ZM758 320H764Q774 326 773 340V488H748Z" fill="var(--c3)"/>
      <rect x="6" y="6" width="748" height="542" rx="26" fill="var(--cd)"/><rect x="6" y="3" width="748" height="540" rx="26" fill="url(#body)" filter="url(#paper)"/>
      <rect x="11" y="8" width="738" height="530" rx="22" fill="none" stroke="#e5e6cd" stroke-width="3" opacity=".7"/>
      <path d="M82 46H678L716 88V350L682 398H78L46 350V88Z" fill="var(--cl)" stroke="var(--c3)" stroke-width="6" filter="url(#paper)"/>
      ${small}${sprig(142, 192, 128, 0, 6)}${sprig(104, 306, 118, -8, 6)}${sprig(246, 140, 92, -6, 5)}${sprig(326, 166, 78, 6, 4)}${sprig(382, 84, 34, 0, 3)}${sprig(432, 164, 62, 4, 4)}${sprig(488, 154, 86, -4, 5)}${sprig(546, 158, 82, 12, 5)}${sprig(656, 216, 140, -4, 7)}${sprig(646, 366, 146, 14, 7)}${sprig(162, 392, 58, 0, 4)}${sprig(236, 380, 56, -10, 3)}${sprig(424, 384, 60, 6, 3)}${sprig(568, 386, 66, 0, 4)}
      <rect x="218" y="78" width="310" height="38" rx="14" fill="#f6f1df" opacity=".96"/><text x="373" y="105" text-anchor="middle" class="tape-title"></text>
      <rect x="142" y="172" width="482" height="140" rx="70" fill="var(--cd)"/><rect x="146" y="170" width="474" height="136" rx="68" fill="url(#body)" stroke="#dfe1c4" stroke-width="2"/>
      <rect x="284" y="184" width="196" height="108" rx="5" fill="var(--cd)"/><rect x="290" y="190" width="184" height="96" fill="#f2f1ea"/>
      <path d="M290 190H350Q366 238 350 286H290Z" fill="#4e3a31"/><path d="M474 190H414Q398 238 414 286H474Z" fill="#4e3a31"/><path d="M302 190V286M318 190V286M334 190V286M430 190V286M446 190V286M462 190V286" stroke="#5f483f" stroke-width="3"/>
      ${reel(212)}${reel(552)}
      <g filter="url(#lift)"><image href="assets/img/sprig.webp" x="212" y="304" width="112" height="100"/><image href="assets/img/patch.webp" x="324" y="306" width="102" height="102"/><image href="assets/img/bow.webp" x="424" y="304" width="112" height="101"/></g>
      <path d="M158 412H610L650 542H122Z" fill="var(--c2)" stroke="var(--cd)" stroke-width="3"/><path d="M160 414H608" stroke="#e3e5ca" stroke-width="3"/>
      ${hole(212, 512, 1)}${hole(284, 496)}${hole(500, 490)}${hole(574, 504, 1)}
      ${screw(36, 38)}${screw(718, 38)}${screw(36, 508)}${screw(718, 502)}${screw(392, 446)}</svg>`;
    $('cassette').querySelector('.tape-title').textContent = d.title;
  }

  /* ---------- pemutar lagu ---------- */
  const status = $('status'), buttons = [], players = [];
  let current = -1, playing = false, waitTimer;
  const THEMES = { senja: '#a57fc4', peach: '#f08a62', madu: '#eab53a' }, themeOf = (i) => d.tracks[i]?.theme || 'senja';
  function theme(i) {
    for (const t of Object.keys(THEMES)) document.body.classList.toggle(`t-${t}`, t === themeOf(i));
  }
  theme(0);
  function paint(prefix) {
    buttons.forEach((b, i) => {
      const on = i === current && playing;
      b.innerHTML = on ? PAUSE : PLAY;
      b.classList.toggle('on', on);
      b.closest('li').classList.toggle('now', i === current);
      $('embeds').children[i]?.classList.toggle('now', i === current);
      $('film').children[i]?.classList.toggle('now', i === current);
      b.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${d.tracks[i].title}`);
    });
    document.body.classList.toggle('spinning', playing && prefix === 'Playing');
    status.textContent = current < 0 ? '' : `${prefix}: ${d.tracks[current].title}`;
  }
  const songUrl = (t) => (t.source === 'youtube' ? `https://www.youtube.com/watch?v=${t.id}` : `https://open.spotify.com/track/${t.id}`);
  function unavailable(i) {
    if (i !== current) return;
    clearTimeout(waitTimer);
    playing = false;
    paint('Paused');
    const a = document.createElement('a');
    a.href = songUrl(d.tracks[i]);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = `Open ${d.tracks[i].title} on ${d.tracks[i].source === 'youtube' ? 'YouTube' : 'Spotify'}`;
    status.replaceChildren(a);
  }
  /* dipanggil oleh pemutar YouTube/Spotify */
  function report(i, on) {
    if (on) {
      if (current !== i && current >= 0) players[current]?.pause();
      clearTimeout(waitTimer);
      current = i;
      playing = true;
      theme(i);
      paint('Playing');
    } else if (i === current && playing && !waitTimer) {
      playing = false;
      paint('Paused');
    }
    if (on) waitTimer = null;
  }
  function toggle(i) {
    if (i === current && playing) {
      clearTimeout(waitTimer);
      waitTimer = null;
      players[i]?.pause();
      playing = false;
      return paint('Paused');
    }
    if (stopVoice) stopVoice();
    if (current >= 0 && current !== i) players[current]?.pause();
    current = i;
    playing = true;
    theme(i);
    paint('Starting');
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => { waitTimer = null; unavailable(i); }, 12000);
    loadPlayers();
    if (players[i]) players[i].play();
  }
  d.tracks.forEach((t, i) => {
    /* foto scrapbook di rol film, tautan ke lagunya */
    const a = document.createElement('a');
    a.className = `frame fr-${themeOf(i)}`;
    a.href = songUrl(t);
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', `Open ${t.title} by ${t.artist} on ${t.source === 'youtube' ? 'YouTube' : 'Spotify'}`);
    a.innerHTML = `<span class="fr-pic">${d.solo || !t.photo ? '<img src="assets/img/rose1.webp" alt=""><img src="assets/img/magnolia.webp" alt="">' : `<img class="real" data-src="${t.photo}" alt="">`}</span><span class="fr-cap"><span><b></b><small></small></span><em>${PLAY}listen</em></span>${Stickers.on(themeOf(i))}<span class="notes" aria-hidden="true"><i style="--x:22%;--w:0s">♪</i><i style="--x:52%;--w:-.9s">♫</i><i style="--x:78%;--w:-1.7s">♪</i></span>`;
    a.querySelector('b').textContent = t.title;
    a.querySelector('small').textContent = t.artist;
    a.addEventListener('click', () => { if (current >= 0 && playing) toggle(current); });
    $('film').appendChild(a);
    const li = document.createElement('li');
    li.innerHTML = `<i class="disc" style="--dot:${THEMES[themeOf(i)]}"></i><div><strong></strong><span></span></div><button></button>`;
    li.querySelector('strong').textContent = t.title;
    li.querySelector('span').textContent = t.artist;
    buttons[i] = li.querySelector('button');
    buttons[i].onclick = () => toggle(i);
    if (!i && d.tracks.length > 1) li.querySelector('div').prepend(Object.assign(document.createElement('small'), { textContent: 'main song' }));
    $('tracks').appendChild(li);
  });
  paint('');

  let loaded = false;
  function loadPlayers() {
    if (loaded) return;
    loaded = true;
    const script = (src) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      document.head.appendChild(s);
    };
    const slots = d.tracks.map((t) => {
      const box = document.createElement('div'), el = document.createElement('div');
      box.className = `m-card embed ${t.source}`;
      box.appendChild(el);
      $('embeds').appendChild(box);
      return el;
    });
    const each = (src, fn) => d.tracks.forEach((t, i) => t.source === src && fn(t, i));
    const ready = (i, p) => {
      players[i] = p;
      if (current === i && playing) p.play();
    };
    window.onYouTubeIframeAPIReady = () => each('youtube', (t, i) => {
      const p = new YT.Player(slots[i], {
        videoId: t.id, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => ready(i, { play: () => p.playVideo(), pause: () => p.pauseVideo() }),
          onStateChange: (e) => { if (e.data === 1) report(i, true); else if (e.data === 2) report(i, false); else if (e.data === 0) { report(i, false); if (i === current && d.tracks[i + 1]) toggle(i + 1); } },
          onError: () => unavailable(i)
        }
      });
    });
    window.onSpotifyIframeApiReady = (api) => each('spotify', (t, i) => {
      api.createController(slots[i], { uri: `spotify:track:${t.id}`, width: '100%', height: 80 }, (ctl) => {
        let was = null;
        ctl.addListener('ready', () => ready(i, { play: () => ctl.resume(), pause: () => ctl.pause() }));
        ctl.addListener('playback_update', ({ data }) => {
          const on = !data.isPaused && !data.isBuffering;
          if (on !== was) report(i, (was = on));
        });
      });
    });
    if (d.tracks.some((t) => t.source === 'youtube')) script('https://www.youtube.com/iframe_api');
    if (d.tracks.some((t) => t.source === 'spotify')) script('https://open.spotify.com/embed/iframe-api/v1');
  }

  /* ---------- tombol hati: turun ke surat ---------- */
  $('heart').onclick = $('pill').onclick = () => $('isi').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  new IntersectionObserver(([e]) => $('dock').classList.toggle('away', e.isIntersecting), { rootMargin: '99999px 0px -25% 0px' }).observe($('isi'));

  /* ---------- kelopak jatuh ---------- */
  $('petals').innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--s:${11 + (i * 7) % 13}px;--d:${13 + (i * 5) % 11}s;--w:-${(i * 3.7) % 20}s"></i>`).join('');

  /* ---------- pesan suara (atau melodi kotak musik) ---------- */
  const DUR = (d.voiceNote && d.voiceLength) || 15, bars = 30, r2 = Flowers.rng(8), shape = (d.voiceNote && d.voiceWave) || [];
  $('wave').innerHTML = Array.from({ length: bars }, (_, i) => `<b style="height:${4 + Math.round((shape[i] ?? r2()) * 12)}px"></b>`).join('');
  $('voice').innerHTML = PLAY;
  let stopVoice = null;
  const fmt = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, '0')}`;
  $('vtime').textContent = fmt(DUR);
  $('voice').onclick = async () => {
    if (stopVoice) return stopVoice();
    if (current >= 0 && playing) toggle(current);
    let time, length = DUR, end;
    if (d.voiceNote) {
      const a = new Audio(d.voiceNote);
      try { await a.play(); } catch (e) { return toast('The voice note could not be played'); }
      length = a.duration || DUR;
      time = () => a.currentTime;
      end = () => a.pause();
    } else {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const tune = [67, 72, 76, 79, 76, 72, 65, 69, 72, 77, 72, 69, 67, 71, 74, 79, 74, 71, 64, 67, 72, 76, 72, 67, 65, 69, 72, 71, 74, 72];
      tune.forEach((n, i) => {
        const at = ac.currentTime + 0.05 + i * 0.46;
        [[1, 0.16], [3, 0.035]].forEach(([h, v]) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = 440 * 2 ** ((n - 69) / 12) * h;
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(v, at + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
          o.connect(g).connect(ac.destination);
          o.start(at);
          o.stop(at + 1.5);
        });
      });
      time = () => ac.currentTime;
      end = () => ac.close();
    }
    $('voice').innerHTML = PAUSE;
    const tick = setInterval(() => {
      const t = time();
      $('vtime').textContent = fmt(length - t);
      [...$('wave').children].forEach((b, i) => b.classList.toggle('on', i / bars < t / length));
      if (t >= length - 0.05) stopVoice();
    }, 100);
    stopVoice = () => {
      clearInterval(tick);
      end();
      stopVoice = null;
      $('voice').innerHTML = PLAY;
      $('vtime').textContent = fmt(length);
      [...$('wave').children].forEach((b) => b.classList.remove('on'));
    };
  };

  /* ---------- dialog ---------- */
  const say = (t) => {
    $('dlg').querySelector('p').textContent = t;
    $('dlg').showModal();
  };
  $('help').onclick = () => say("Pick a song and the colours of the page will change with it. Tap the heart to go to the letter, photos and bouquet. Tap a photo to open its song.");

  cassette();

  startGift({
    /* nama yang ditulis lebih dari sekali muncul lebih sering */
    images: ['sunflower', 'sunflower', 'sunflower2', 'sunflower2', 'gerbera', 'gerbera', 'gerbera2', 'daisy', 'daisy', 'sakura', 'sakura', 'anemone', 'anemone', 'corn', 'corn', 'dahlia2', 'dahlia2', 'orange', 'lily3', 'lily1', 'lily2', 'rose1', 'rose2', 'rose3', 'bigpink', 'white1', 'white2', 'magnolia', 'plum1', 'hyd1', 'hyd2', 'red'],
    size: () => Math.max(210, Math.min(400, innerWidth * 0.245)),
    density: 0.34,
    sway: 0.75,
    waitTap: true,
    onOpen() {
      $('dock').hidden = $('help').hidden = false;
    },
    onWarm() {
      document.querySelectorAll('#film img[data-src]').forEach((i) => { i.src = i.dataset.src; });
      document.fonts.load('500 20px Caveat').catch(() => {});
    },
    /* pemutar YouTube berat, jadi dimuat setelah bunganya habis */
    onDone() {
      setTimeout(loadPlayers, 300);
      /* huruf dan emoji surat disiapkan sekarang, supaya suratnya nanti terbuka tanpa jeda */
      const w = Object.assign(document.createElement('div'), { className: 's-text warmup', innerHTML: '<p>Aa Bb, 290 😄🥰😘💜🙏</p>' });
      w.setAttribute('aria-hidden', 'true');
      document.body.append(w);
      setTimeout(() => w.remove(), 4000);
    }
  });
})();
