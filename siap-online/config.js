/* UBAH ISI KADO DI SINI */
const mixtapeNote = (from) => `Hey love,

You're the someone I'll wait for, through every mile between us. One look from those peach eyes and I'm home. Life is just sweeter with you, honey.

Press play.
${from}`;

const GIFTS = {
  /* Video 1 */
  bouquet: {
    to: 'Zoey',
    from: 'Jim',
    message: 'I love you',
    flower: 'Rose',
    meaning: 'Love & passion',
    daysLeft: '1 day'
  },
  /* Video 2 */
  mixtape: {
    to: 'Awen',
    from: 'Bibil',
    title: 'Songs for you',
    message: mixtapeNote('Bibil'),
    signedMessage: mixtapeNote,
    letterTitle: 'A letter for you',
    letter: 'A small soundtrack for a moment worth keeping.',
    /* surat + foto terkunci. Isinya ada di folder rahasia/, dikunci ulang dengan: node tools/kunci.js KATASANDI */
    locked: 'assets/kunci.js',
    /* isi dengan file rekaman suara, misalnya 'assets/voice.mp3'. Kosong = melodi kotak musik 15 detik */
    voiceNote: 'assets/voice.wav',
    voiceLength: 10.25, /* detik */
    voiceWave: [0.04, 0.01, 1, 0.96, 0.61, 0.25, 0.29, 0.33, 0.02, 0.44, 0.7, 0.31, 0.52, 0.73, 0.49, 0.41, 0.84, 0.77, 0.37, 0.34, 0.22, 0.73, 0.75, 0.49, 0.65, 0.47, 0.38, 0.37, 0.43, 0.32],
    /* lagu pertama = lagu utama. theme: senja, peach, atau madu (warna halaman saat lagu diputar)
       id lagu: bagian setelah /track/ (Spotify) atau setelah v= (YouTube) */
    tracks: [
      { title: "Someone i'll wait", artist: 'Mhir', source: 'youtube', id: 'mUAgO-dwDmI', theme: 'senja', photo: 'assets/foto/lagu1.webp' },
      { title: 'peach eyes', artist: 'wave to earth', source: 'youtube', id: 'Q-UZygeboOc', theme: 'peach', photo: 'assets/foto/lagu2.webp' },
      { title: 'honey', artist: 'boy pablo', source: 'youtube', id: 'glVIdLeLmvo', theme: 'madu', photo: 'assets/foto/lagu3.webp' }
    ]
  }
};
