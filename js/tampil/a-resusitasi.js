/* Timer resusitasi: stopwatch RJP, siklus 2 menit sampai cek irama, pengingat epinefrin 3–5 menit, catatan kejadian, dan teks untuk CPPT.
   Waktu dihitung dari jam perangkat, jadi tetap benar setelah layar mati, pindah halaman, atau aplikasi terkunci. Layar dijaga tetap menyala selama RJP berjalan. */
import { h, isi, ikon, tombol, isian, dataPasien, papan, pilihan, medan, hidup, kakiAlat, numv, clean, lipat } from './alat-pakai.js';
import { keadaan, dosis, petunjuk, teksResus, lama, jamDetik, IRAMA, H_T, SIKLUS, EPI_MIN } from '../mesin/resusitasi.js';

/* ---------- Bunyi dan getar, dibuat sendiri tanpa berkas suara ---------- */
let AC = null;
const audio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; };
function bunyi(nada, dur, kali) {
  const a = AC; if (!a) return;
  for (let i = 0; i < (kali || 1); i++) {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * (dur + 0.12);
    o.frequency.value = nada; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
}
const getar = pola => { try { if (navigator.vibrate) navigator.vibrate(pola); } catch (e) { /* tidak didukung */ } };

export function buat(ctx) {
  const D = dataPasien(ctx), st = isian(ctx, 'resus', { usia: D.anak ? 'anak' : 'dewasa', bb: '', log: [], metronom: false, j: '' }), p = papan(ctx.simpan);
  const bb = () => numv(st.bb) || numv(D.get('bb')) || null, S = () => Object.assign({}, st, { bb: bb() });
  const sekarang = () => keadaan(S(), Date.now());
  const catat = (j, x) => { audio(); st.log.push({ t: Date.now(), j, x: x || '' }); if (j === 'kejut') st.j = ''; p.ubah(); tik(true); };

  /* Angka yang berjalan: diperbarui tiap 250 ms tanpa menyimpan */
  const tTotal = h('b', { class: 'rs-total' }), tSiklus = h('span'), bar = h('progress', { class: 'rs-bar', max: String(SIKLUS) }), tEpi = h('p', { class: 'rs-epi' });
  const panel = h('div', { class: 'rs-jalan', 'aria-live': 'off' }, h('div', { class: 'rs-kop' }, h('span', { class: 'ket' }, 'Lama RJP'), tTotal), h('div', { class: 'rs-siklus' }, tSiklus, bar), tEpi);
  const umum = h('p', { class: 'luar-layar', 'aria-live': 'assertive' });   // dibacakan pembaca layar saat waktunya cek irama atau epinefrin
  let bunyiSiklus = -1, bunyiEpi = '', metT = 0, kunci = null, iv = 0;
  function tik(baru) {
    const k = sekarang(), now = Date.now();
    if (!k.mulai) return;
    tTotal.textContent = lama(k.total);
    if (!k.jalan) { isi(tSiklus, k.rosc ? 'ROSC, RJP berhenti' : 'RJP dihentikan'); bar.hidden = true; isi(tEpi); panel.className = 'rs-jalan rs-jalan--henti'; return; }
    bar.hidden = false; bar.value = Math.min(SIKLUS, SIKLUS - Math.max(0, k.sisa));
    isi(tSiklus, h('span', null, 'Siklus ' + k.ke + ' · '), k.habis ? h('b', null, 'Cek irama sekarang' + (k.sisa < -5 ? ' (lewat ' + lama(-k.sisa) + ')' : '')) : 'cek irama ' + lama(k.sisa) + ' lagi');
    panel.className = 'rs-jalan' + (k.habis ? ' rs-jalan--cek' : '');
    const e = k.epi;
    isi(tEpi, e.n === 0 ? 'Epinefrin belum diberikan' : [h('span', null, 'Epinefrin ke-' + e.n + ' ' + lama(e.sejak) + ' lalu. '), e.tahap === 'tunggu' ? 'Boleh lagi ' + lama(EPI_MIN - e.sejak) + ' lagi' : h('b', null, e.tahap === 'boleh' ? 'Sudah boleh dosis berikutnya' : 'Sudah lewat 5 menit')]);
    tEpi.className = 'rs-epi rs-epi--' + e.tahap;
    // Bunyi sekali saat siklus habis, dan saat epinefrin masuk 3 dan 5 menit. Tidak berbunyi ulang setelah dibuka kembali
    if (baru) { bunyiSiklus = k.habis ? k.ke : -1; bunyiEpi = e.n + e.tahap; }
    if (k.habis && bunyiSiklus !== k.ke) { bunyiSiklus = k.ke; bunyi(880, 0.18, 3); getar([300, 120, 300]); umum.textContent = 'Dua menit. Cek irama.'; }
    if ((e.tahap === 'boleh' || e.tahap === 'lewat') && bunyiEpi !== e.n + e.tahap) { bunyiEpi = e.n + e.tahap; bunyi(e.tahap === 'lewat' ? 520 : 660, 0.25, 2); getar([500]); umum.textContent = e.tahap === 'lewat' ? 'Epinefrin sudah lewat lima menit.' : 'Epinefrin sudah boleh diberikan.'; }
    // Metronom 110 kali per menit, di tengah rentang 100–120
    if (st.metronom && now - metT >= 545) { metT = now; bunyi(1200, 0.03); }
  }
  async function jagaLayar(on) {
    try {
      if (on && !kunci && navigator.wakeLock && document.visibilityState === 'visible') { kunci = await navigator.wakeLock.request('screen'); kunci.addEventListener('release', () => { kunci = null; }); }
      if (!on && kunci) { await kunci.release(); kunci = null; }
    } catch (e) { kunci = null; }
  }
  function putar() {
    clearInterval(iv);
    iv = setInterval(() => {
      if (!el.isConnected) { clearInterval(iv); jagaLayar(false); document.removeEventListener('visibilitychange', lihat); return; }
      tik(false);
    }, 250);
  }
  const lihat = () => { const k = sekarang(); if (document.visibilityState === 'visible' && k.mulai && k.jalan) jagaLayar(true); };
  document.addEventListener('visibilitychange', lihat);

  /* ---------- Sebelum mulai. Semua elemen dibuat sekali; yang berubah hanya teks dan tampak-tidaknya, supaya isian tidak kehilangan kursor ---------- */
  const awal = h('div', { class: 'tumpuk' },
    pilihan(p, 'Pasien', [{ l: 'Dewasa', v: 'dewasa' }, { l: 'Anak', v: 'anak' }], () => st.usia, v => { st.usia = v; }, { wajib: true }),
    medan(p, 'BB', () => st.bb, v => { st.bb = clean(v); }, { satuan: 'kg', mode: 'decimal', maks: 6, auto: () => (D.get('bb') ? String(D.get('bb')) : ''), ket: 'Untuk dosis per kg. Boleh kosong, dosis ditulis per kg saja.', bila: () => st.usia === 'anak' }),
    tombol('Mulai RJP', () => { catat('mulai'); jagaLayar(true); }, { kelas: 'tb--utama tb--penuh', ikon: 'main' }),
    h('p', { class: 'ket' }, 'Tekan saat kompresi dimulai. Timer tetap berjalan walau pindah halaman atau layar mati.'));
  p.tambah(() => { awal.hidden = sekarang().mulai; });

  /* ---------- Selama RJP ---------- */
  const tb = (teks, fn, o) => tombol(teks, fn, Object.assign({ kelas: 'rs-tb' }, o)), teks = (b, t) => { const s = b.querySelector ? b.querySelector('span') : null; if (s) s.textContent = t; };
  const saran = h('ul', { class: 'polos rs-saran' }), ketKejut = h('p', { class: 'ket' }), kEpi = h('small'), kAmio = h('small'), kLido = h('small');
  const bIrama = IRAMA.map(([r]) => h('button', { type: 'button', class: 'pil', onclick: () => catat('irama', r) }, r));
  const bKejut = tb('Kejut', () => catat('kejut', numv(st.j) ? numv(st.j) + ' J' : ''), { ikon: 'detak', kelas: 'rs-tb tb--bahaya' });
  const bEpi = tb('Epinefrin', () => catat('epi'), { ikon: 'obat' }), bAmio = tb('Amiodaron', () => catat('amio'), { ikon: 'obat' }), bLido = tb('Lidokain', () => catat('lido'), { ikon: 'obat' });
  const jalan = h('div', { class: 'rs-aksi' }, saran,
    h('section', { class: 'rs-grup' }, h('h3', null, 'Cek irama'), h('div', { class: 'rs-pils' }, bIrama)),
    h('section', { class: 'rs-grup' }, h('h3', null, 'Kejut'), ketKejut, h('div', { class: 'rs-baris' }, medan(p, 'Energi', () => st.j, v => { st.j = clean(v); }, { satuan: 'J', mode: 'decimal', maks: 5, kelas: 'rs-j' }), bKejut)),
    h('section', { class: 'rs-grup' }, h('h3', null, 'Obat'), h('div', { class: 'rs-obat' }, h('div', null, bEpi, kEpi), h('div', null, bAmio, kAmio), h('div', null, bLido, kLido))),
    h('section', { class: 'rs-grup' }, h('h3', null, 'Lainnya'), h('div', { class: 'rs-pils' },
      tb('Jalan napas lanjut', () => catat('napas'), { ikon: 'cek' }), tb('ROSC', () => { catat('rosc'); jagaLayar(false); }, { ikon: 'cek', kelas: 'rs-tb tb--garis' }), tb('Hentikan RJP', () => { catat('henti'); jagaLayar(false); }, { ikon: 'jeda' }))));
  const lagi = h('div', { class: 'rs-aksi' }, tb('RJP dimulai lagi', () => { catat('lanjut'); jagaLayar(true); }, { ikon: 'main', kelas: 'rs-tb tb--utama' }));
  p.tambah(() => {
    const k = sekarang();
    jalan.hidden = !k.mulai || !k.jalan; lagi.hidden = !k.mulai || k.jalan;
    if (!k.mulai) return;
    const d = dosis(S(), { kejut: k.kejut, amio: k.amio, lido: k.lido });
    isi(saran, petunjuk(k).map(x => h('li', null, x))); saran.hidden = !saran.firstChild;
    bIrama.forEach((b, i) => b.setAttribute('aria-pressed', k.irama === IRAMA[i][0] ? 'true' : 'false'));
    ketKejut.textContent = 'Ke-' + (k.kejut + 1) + ': ' + d.kejut; teks(bKejut, 'Kejut ke-' + (k.kejut + 1));
    teks(bEpi, 'Epinefrin ke-' + (k.epi.n + 1)); kEpi.textContent = d.epi + ', tiap 3–5 menit';
    bEpi.classList.toggle('tb--utama', k.epi.tahap === 'boleh' || k.epi.tahap === 'lewat' || (k.epi.n === 0 && k.bisaKejut === false));
    teks(bAmio, 'Amiodaron ke-' + (k.amio + 1)); kAmio.textContent = d.amio;
    teks(bLido, 'Lidokain ke-' + (k.lido + 1)); kLido.textContent = d.lido + ' (pengganti amiodaron)';
  });

  /* ---------- Catatan kejadian ---------- */
  let bebas = '', yakin = false;
  const NM = { mulai: 'RJP mulai', epi: 'Epinefrin', amio: 'Amiodaron', lido: 'Lidokain', napas: 'Jalan napas lanjut', rosc: 'ROSC', henti: 'RJP dihentikan', lanjut: 'RJP dimulai lagi' };
  const daftarLog = hidup(p, () => { const L = st.log, m = L.length ? L[0].t : 0; return L.length ? h('ol', { class: 'rs-log' }, L.map(x => h('li', null, h('time', null, jamDetik(x.t)), h('span', { class: 'ket' }, lama((x.t - m) / 1000)), h('span', null, x.j === 'irama' ? 'Cek irama: ' + x.x : x.j === 'kejut' ? 'Kejut' + (x.x ? ' ' + x.x : '') : x.j === 'catat' ? x.x : NM[x.j])))) : null; });
  const fBebas = medan(p, 'Catatan', () => bebas, v => { bebas = v; }, { contoh: 'mis. akses IO, D40 masuk', maks: 80, kelas: 'rs-catat' });
  const bBatal = h('button', { type: 'button', class: 'taut', onclick: () => { st.log.pop(); p.ubah(); tik(true); } }, 'Batalkan yang terakhir');
  const bHapus = h('button', { type: 'button', class: 'taut taut--bahaya', onclick: () => {
    if (!yakin) { yakin = true; p.segar(); setTimeout(() => { yakin = false; if (el.isConnected) p.segar(); }, 5000); return; }
    yakin = false; st.log = []; st.j = ''; jagaLayar(false); p.ubah(); } });
  const kejadian = h('section', { class: 'rs-grup' }, h('h3', null, 'Catatan kejadian'), daftarLog,
    h('div', { class: 'rs-baris' }, fBebas, tb('Tambah', () => { if (clean(bebas)) { const t = clean(bebas); bebas = ''; fBebas.inp.value = ''; catat('catat', t); } }, { ikon: 'sisip' })),
    h('div', { class: 'rs-baris' }, bBatal, bHapus));
  p.tambah(() => { kejadian.hidden = !st.log.length; bBatal.hidden = st.log.length < 2; bHapus.textContent = yakin ? 'Tekan lagi untuk menghapus semua' : 'Hapus dan mulai baru'; });
  const metro = h('label', { class: 'centang' }, h('input', { type: 'checkbox', onchange: e => { st.metronom = e.target.checked; audio(); ctx.simpan(); } }), h('span', { class: 'centang-t' }, 'Metronom 110 kali/menit', h('small', null, 'Kompresi 100–120 kali/menit')));
  p.tambah(() => { metro.hidden = !sekarang().mulai; metro.firstChild.checked = !!st.metronom; panel.hidden = !sekarang().mulai; });

  const el = h('div', { class: 'alat rs' },
    umum,
    panel, awal, jalan, lagi, metro, kejadian,
    kakiAlat(p, ctx, 'Catatan resusitasi', () => ({ bag: 'P', baris: teksResus(S()) })),
    lipat('Kualitas RJP dan 5H 5T', false,
      h('ul', { class: 'polos' }, ['Tekan 100–120 kali/menit. Dewasa sedalam minimal 5 cm; anak minimal sepertiga tebal dada. Dada mengembang penuh, jeda sesedikit mungkin.',
        'Tanpa jalan napas lanjut: 30:2. Anak sebelum pubertas dengan 2 penolong: 15:2.', 'Dengan jalan napas lanjut: kompresi terus. Dewasa 1 napas tiap 6 detik; anak 1 napas tiap 2–3 detik.',
        'Ganti pemberi kompresi tiap 2 menit, atau lebih cepat bila lelah.', 'ETCO2 rendah atau turun: perbaiki kualitas RJP. Naik mendadak >10 mmHg bisa tanda ROSC.'].map(x => h('li', null, x))),
      h('h4', null, 'Penyebab yang bisa diatasi'), h('p', null, H_T.join(', ') + '.')),
    lipat('Sumber', false, h('ul', { class: 'polos' }, ['American Heart Association. 2025 Adult Cardiac Arrest Algorithm; Part 9: Adult Advanced Life Support, 2025 Guidelines for CPR and ECC.', 'American Heart Association. 2025 Pediatric Cardiac Arrest Algorithm.', 'Dosis sama dengan kartu Resusitasi dewasa (ACLS) dan anak (PALS) di aplikasi ini. Ikuti protokol RS.'].map(x => h('li', null, x)))));
  const k0 = sekarang();
  if (k0.mulai) { tik(true); if (k0.jalan) jagaLayar(true); }
  putar();
  return el;
}
