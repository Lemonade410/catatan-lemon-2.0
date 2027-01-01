/* Halaman keluarga pasien (edukasi/index.html), dibuka dari QR: ?t=kode,kode&a=animasi
   Terbuka tanpa password, jadi TIDAK BOLEH mengimpor apa pun yang menyentuh catatan pasien: simpan.js, setelan.js, awan.js, ui.js. */
import { $, $$, h, isi, ikon, tombol, susunBacaan } from './elemen.js';
import { bacaEdukasi, bagianTopik, ambilDoc, DOC_EDUKASI } from './mesin/edukasi.js';
import { animasiDari, animasiById, bacaKode } from './animasi/daftar.js';
import { pemutar } from './animasi/pemutar.js';
import { gambarQR } from './qr.js';

const P = new URLSearchParams(location.search), wadah = $('#isi'), tunda = ms => new Promise(ok => setTimeout(ok, ms));
const pesan = (judul, teks, aksi) => isi(wadah, h('div', { class: 'kg-pesan', role: aksi ? 'alert' : null }, h('h1', null, judul), h('p', null, teks), aksi || null));

/* ---------- Peramban lama ---------- */
if (!(window.CSS && CSS.supports && CSS.supports('color', 'light-dark(#000, #fff)') && CSS.supports('color', 'color-mix(in oklab, red, blue)')) || P.has('warnalama')) {
  document.documentElement.style.colorScheme = 'light';
  import('./warna.js').then(({ warnaLama }) => $$('link[rel=stylesheet]').forEach(l => fetch(l.href).then(r => r.text()).then(t => l.replaceWith(h('style', null, warnaLama(t)))).catch(() => {})), () => {});
}

/* ---------- Materi ----------
   Doc didahulukan supaya isinya yang terbaru. Kalau lebih dari 2,5 detik belum datang, salinan bawaan ditampilkan dulu, lalu diganti diam-diam bila ternyata berbeda */
async function muatMateri(ids, saatBaru) {
  const doc = ambilDoc(DOC_EDUKASI).then(bacaEdukasi).then(T => { if (!T.length) throw new Error('kosong'); return T; }), bawaan = fetch(new URL('../data/edukasi.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('bawaan'); return r.json(); }).then(x => x.topik);
  doc.catch(() => {}); bawaan.catch(() => {});
  const cepat = await Promise.race([doc, tunda(2500)]).catch(() => null);
  if (cepat) return cepat;
  const B = await bawaan.catch(() => null);
  if (!B || ids.some(id => !B.some(t => t.id === id))) { const T = await doc.catch(() => null); if (T || B) return T || B; throw new Error('tidak termuat'); }   // ada topik baru yang belum ada di salinan
  doc.then(saatBaru, () => {});
  return B;
}

/* ---------- Susunan halaman ---------- */
function teksTopik(t, terbuka) {
  let pertama = !terbuka;   // bagian pertama terbuka, sisanya dibuka sendiri. terbuka: judul yang sudah dibuka pembaca
  return bagianTopik(t).map(b => {
    if (!b.judul) return h('div', { class: 'kg-antar' }, susunBacaan(b.isi));
    if (b.bahaya) return h('section', { class: 'kg-segera' }, h('h3', null, ikon('awas'), h('span', null, b.judul)), susunBacaan(b.isi));
    const buka = terbuka ? terbuka.indexOf(b.judul) >= 0 : pertama;
    pertama = false;
    return h('details', { class: 'kg-b', open: buka || null, ontoggle: segarBuka }, h('summary', null, h('h3', null, b.judul), ikon('bawah')), susunBacaan(b.isi));
  });
}
async function pasangAnimasi(tempat, a, topik, pilih) {
  let A;
  try { A = (await a.muat()).default; } catch (e) { tempat.remove(); return; }
  const ada = !!pilih && Object.keys(pilih).length > 0;
  isi(tempat, pemutar(A, { pilih: Object.assign({}, A.awal, a.awal && a.awal[topik], pilih), tanpaOpsi: ada }).el, h('p', { class: 'ket' }, 'Gambarnya disederhanakan. Keadaan pasien yang sebenarnya dijelaskan oleh dokter.'));
}
const lipatan = () => $$('.kg-b'), tbBuka = tombol('Buka semua', () => { const buka = !lipatan().every(d => d.open); lipatan().forEach(d => { d.open = buka; }); });
function segarBuka() { const L = lipatan(), semua = L.length > 0 && L.every(d => d.open); tbBuka.hidden = !L.length; tbBuka.firstChild.textContent = semua ? 'Tutup semua' : 'Buka semua'; }

function susun(ids, T) {
  const kode = P.has('a') ? bacaKode(P.get('a')) : null, AN = animasiDari(ids).filter(({ a }) => (kode ? kode.has(a.id) : !a.khusus)), animasi = id => AN.find(x => x.topik === id);
  const topik = ids.map(id => T.find(t => t.id === id) || (animasi(id) ? { id, judul: animasiById(animasi(id).a.id).nama, untuk: '', isi: [] } : null)).filter(Boolean), hilang = ids.length - topik.length;
  if (!topik.length) { pesan('Materi tidak ditemukan', 'Link ini mungkin terpotong atau salah ketik. Silakan minta QR atau link baru ke dokter atau perawat.'); return null; }
  document.title = topik.map(t => t.judul).join(', ') + ', Edukasi Pasien';
  const teks = new Map();
  const artikel = t => {
    const x = animasi(t.id), tempat = x ? h('div', { class: 'kg-an' }) : null, isiTeks = h('div', { class: 'kg-teks' }, teksTopik(t));
    teks.set(t.id, isiTeks);
    if (x) pasangAnimasi(tempat, x.a, t.id, kode ? kode.get(x.a.id) : null);
    return h('article', { class: 'kg-topik', id: 't-' + t.id, 'aria-labelledby': 'j-' + t.id }, h('h2', { id: 'j-' + t.id }, t.judul), t.untuk === 'keluarga' ? h('p', { class: 'kg-label' }, 'Untuk keluarga pasien') : null, tempat, isiTeks);
  };
  const cetak = h('div', { class: 'kg-cetak' });
  isi(wadah, cetak, h('h1', { class: 'kg-sapa' }, 'Materi untuk Bapak/Ibu'),
    topik.length > 1 ? h('nav', { class: 'kg-daftar', 'aria-label': 'Daftar materi' }, h('p', null, 'Ada ' + topik.length + ' materi. Ketuk untuk langsung ke materinya:'), h('ol', null, topik.map(t => h('li', null, h('a', { href: '#t-' + t.id }, t.judul))))) : null,
    h('div', { class: 'kg-alat', role: 'group', 'aria-label': 'Pengaturan tampilan' }, tombol('A−', () => huruf(-1), { label: 'Perkecil huruf' }), tombol('A+', () => huruf(1), { label: 'Perbesar huruf' }), tbBuka, tombol('Cetak', () => siapCetak.then(() => print()), { ikon: 'cetak' })),
    hilang ? h('p', { class: 'awas', role: 'note' }, hilang + ' materi di link ini tidak ditemukan. Materi lain tetap bisa dibaca di bawah.') : null,
    topik.map(artikel),
    h('footer', { class: 'kg-kaki' }, h('p', null, 'Materi ini membantu Bapak/Ibu memahami kondisi dan perawatan. Materi ini bukan pengganti pemeriksaan dan nasihat langsung dari dokter.')));
  segarBuka();
  // QR di versi cetak, supaya kertasnya bisa dipindai lagi
  const alamat = location.href.split(/[?#]/)[0] + '?t=' + topik.map(t => t.id).join(',') + (P.has('a') ? '&a=' + P.get('a') : '');
  const siapCetak = gambarQR(alamat).then(s => isi(cetak, s, h('div', null, h('p', null, h('b', null, 'Pindai kode ini dengan kamera HP'), ' untuk membuka materi yang sama.'), h('p', null, topik.map(t => t.judul).join(', ')))), () => cetak.remove());
  return { teks, siapCetak };
}

/* ---------- Ukuran huruf dan cetak ---------- */
const SKALA = [1, 1.125, 1.25, 1.4], K_SKALA = 'edukasi.skala';
let sk = 0;
try { sk = Math.max(0, Math.min(SKALA.length - 1, +localStorage.getItem(K_SKALA) || 0)); } catch (e) { /* tidak tersedia */ }
function huruf(n) { sk = Math.max(0, Math.min(SKALA.length - 1, sk + n)); wadah.style.setProperty('--skala', SKALA[sk]); if (n) try { localStorage.setItem(K_SKALA, String(sk)); } catch (e) { /* tidak tersedia */ } }
huruf(0);
let dulu = null;
addEventListener('beforeprint', () => { dulu = lipatan().map(d => d.open); lipatan().forEach(d => { d.open = true; }); });
addEventListener('afterprint', () => { if (dulu) lipatan().forEach((d, i) => { d.open = dulu[i]; }); dulu = null; });

/* ---------- Mulai ---------- */
async function mulai() {
  const ids = [...new Set((P.get('t') || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean))];
  if (!ids.length) { pesan('Pindai QR dari dokter atau perawat', 'Halaman ini menampilkan materi edukasi yang dipilihkan untuk Bapak/Ibu. Silakan pindai kode QR yang ditunjukkan petugas, atau buka link yang dikirimkan.'); return; }
  let H = null, lama = null;
  try {
    lama = await muatMateri(ids, baru => {
      if (H) ids.forEach(id => { const b = baru.find(t => t.id === id), l = lama.find(t => t.id === id), el = H.teks.get(id); if (b && el && JSON.stringify(b.isi) !== JSON.stringify(l && l.isi)) { isi(el, teksTopik(b, $$('.kg-b[open] h3', el).map(x => x.textContent))); segarBuka(); } });
    });
  } catch (e) { pesan('Materi belum bisa dibuka', 'Periksa sinyal internet, lalu coba lagi. Kalau tetap tidak bisa, minta materi ke dokter atau perawat.', tombol('Coba lagi', () => location.reload(), { kelas: 'tb--utama' })); return; }
  H = susun(ids, lama);
  if (H && P.has('cetak')) H.siapCetak.then(() => tunda(400)).then(() => print());
}
mulai();
