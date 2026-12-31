/* Catatan Lemon 2.0. Titik mulai: menu, kunci, dan pergantian halaman. */
import { $, h, isi, ikon, lambang, toast, tutupToast, lembar, tutupSemuaLembar, layarHP } from './ui.js';
import { K, S, laci, bukaKunci, kunciLagi, simpanSegera, buangKedaluwarsa, buangRusak, bisaSandi, DIAM } from './simpan.js';
import { setelan, saatSetelan, terapkanSetelan, HURUF } from './setelan.js';
import { bayiBaru } from './mesin/bayi.js';
import { MENU, kini, ke } from './rute.js';
import { mulaiAwan } from './awan.js';
import { jagaVersi } from './versi.js';

const akar = document.documentElement, wadah = $('#isi'), rel = $('#rel');
const MUAT = {
  beranda: () => import('./tampil/beranda.js'), cppt: () => import('./tampil/cppt.js'), tugas: () => import('./tampil/tugas.js'), bayi: () => import('./tampil/bayi.js'),
  edukasi: () => import('./tampil/edukasi.js'), alat: () => import('./tampil/alat.js'), atur: () => import('./tampil/atur.js')
};
const JUDUL = { cppt: 'CPPT', tugas: 'Tugas jaga', bayi: 'Lapor bayi', edukasi: 'Edukasi', alat: 'Alat', atur: 'Atur' };
const DI_ALAT = ['kartu', 'obat', 'ekg'];   // dibuka di halaman Alat
let hal = null, urut = 0, alasanKunci = '';

/* ---------- Tema, ukuran huruf ---------- */
function pasangTema() {
  if (setelan.tema === 'ikut') akar.removeAttribute('data-tema'); else akar.setAttribute('data-tema', setelan.tema);
  akar.style.setProperty('--fs', HURUF[setelan.huruf][1] + 'px');
}
pasangTema();
saatSetelan(dari => { pasangTema(); if (hal && hal.saatSetelan) hal.saatSetelan(dari); });

/* ---------- Menu utama: rel kiri di komputer, bilah bawah di HP ---------- */
function gambarRel() {
  const r = kini(), v = DI_ALAT.indexOf(r.v) >= 0 ? 'alat' : r.v;
  rel.hidden = S.terkunci;
  document.body.classList.toggle('buka', !S.terkunci);
  if (S.terkunci) { rel.textContent = ''; return; }
  const belum = S.data.tugas.filter(t => !t.selesai).length, jml = { tugas: belum };
  isi(rel,
    h('a', { class: 'rel-logo', href: '#beranda', 'aria-label': 'Beranda', title: 'Beranda' }, lambang()),
    h('ul', { class: 'rel-menu' }, MENU.map(m => h('li', null, h('a', { href: '#' + m.id, class: 'rel-a rel-a--' + m.warna, 'aria-current': v === m.id ? 'page' : null }, h('span', { class: 'rel-i' }, ikon(m.ikon), jml[m.id] ? h('b', { class: 'lencana', 'aria-label': jml[m.id] + ' belum selesai' }, jml[m.id]) : null), h('span', null, m.pendek || m.nama))))),
    hal && hal.rel ? hal.rel() : null,
    h('div', { class: 'rel-bawah' },
      h('a', { href: '#atur', class: 'rel-a', 'aria-current': v === 'atur' ? 'page' : null }, h('span', { class: 'rel-i' }, ikon('atur')), h('span', null, 'Atur')),
      h('button', { type: 'button', class: 'rel-a', onclick: () => kunci('') }, h('span', { class: 'rel-i' }, ikon('kunci')), h('span', null, 'Kunci'))));
  const on = $('.rel-h[aria-pressed=true]', rel);   // bed banyak: halaman yang terbuka tetap terlihat di rel
  if (on) on.parentNode.scrollTop = on.offsetTop - on.parentNode.offsetTop - (on.parentNode.clientHeight - on.offsetHeight) / 2;
}
addEventListener('lemon:tugas', gambarRel);

/* ---------- Pergantian halaman ---------- */
async function tampil() {
  const r = kini(), no = ++urut;
  if (r.v !== 'beranda' && S.terkunci) { await ganti({ v: 'beranda', arg: '' }, no); mintaPassword(r.v + (r.arg ? '-' + r.arg : '')); return; }
  await ganti(r, no);
}
async function ganti(r, no) {
  if (DI_ALAT.indexOf(r.v) >= 0) r = { v: 'alat', arg: r.v + '-' + r.arg };
  if (hal && hal.v === r.v && hal.arahkan) { hal.arahkan(r.arg); gambarRel(); return; }
  if (hal && hal.v === 'beranda' && r.v === 'beranda') { tutupSemuaLembar(); tutupToast(); return; }   // memilih menu saat terkunci: beranda tetap di tempat, password muncul di atasnya
  let m;
  try { m = await MUAT[r.v](); } catch (e) { toast('Halaman tidak termuat. Periksa internet, lalu coba lagi.', { galat: true, aksi: { label: 'Coba lagi', fn: tampil } }); return; }
  if (no !== urut || (r.v !== 'beranda' && S.terkunci)) return;
  if (hal && hal.keluar) hal.keluar();
  tutupSemuaLembar(); tutupToast();
  const baru = m.buat(r.arg);
  hal = Object.assign(baru, { v: r.v });
  isi(wadah, baru.el);
  document.body.dataset.v = r.v;
  document.title = (JUDUL[r.v] ? JUDUL[r.v] + ', ' : '') + 'Catatan Lemon 2.0';
  gambarRel();
  if (baru.masuk) baru.masuk();
  const jd = $('h1', baru.el);
  if (jd && no > 1) { jd.setAttribute('tabindex', '-1'); jd.focus({ preventScroll: true }); }
  if (r.v === 'beranda' && alasanKunci) { toast(alasanKunci); alasanKunci = ''; }
}
addEventListener('hashchange', tampil);

/* ---------- Kunci ---------- */
let mintaan = null;
function mintaPassword(tujuan) {
  if (mintaan) return;
  const m = MENU.find(x => tujuan.split('-')[0] === x.id) || { nama: tujuan === 'atur' ? 'Atur' : 'Alat', warna: 'tinta' };
  const galat = h('p', { class: 'galat', role: 'alert', id: 'pw-galat' }), pw = h('input', { id: 'pw', class: 'in in--pw', type: 'password', name: 'password', autocomplete: 'current-password', autocapitalize: 'off', spellcheck: 'false', required: true, 'aria-describedby': 'pw-galat', enterkeyhint: 'go' });
  const lihat = h('button', { type: 'button', class: 'pw-lihat', 'aria-pressed': 'false', onclick: () => { const t = pw.type === 'password'; pw.type = t ? 'text' : 'password'; lihat.setAttribute('aria-pressed', t ? 'true' : 'false'); lihat.textContent = t ? 'Sembunyikan' : 'Lihat'; pw.focus(); } }, 'Lihat');
  const tb = h('button', { type: 'submit', class: 'tb tb--utama tb--penuh' }, h('span', null, 'Buka ' + m.nama));
  const f = h('form', { class: 'kunci', novalidate: true }, h('label', { for: 'pw' }, 'Password'), h('div', { class: 'pw' }, pw, lihat), galat, tb,
    h('p', { class: 'ket' }, bisaSandi ? 'Catatan tersimpan terenkripsi di perangkat ini dan terhapus sendiri 12 jam setelah terakhir diedit.' : 'Peramban ini tidak mendukung enkripsi, jadi catatan tidak bisa dibuka. Pakai Chrome atau Safari versi terbaru.'));
  const salah = (t, lagi) => { isi(galat, t, lagi || null); f.classList.remove('goyang'); void f.offsetWidth; f.classList.add('goyang'); pw.setAttribute('aria-invalid', 'true'); pw.focus(); pw.select(); };
  let sibuk = false;
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (sibuk) return;
    const v = pw.value.trim();
    galat.textContent = ''; pw.removeAttribute('aria-invalid');
    if (!v) { salah('Password belum diisi.'); return; }
    if (!bisaSandi) { salah('Peramban ini tidak mendukung enkripsi.'); return; }
    sibuk = true; tb.disabled = true; tb.classList.add('tb--sibuk');
    let r;
    try { r = await bukaKunci(v, bayiBaru); } catch (err) { r = 'gagal'; }
    sibuk = false; tb.disabled = false; tb.classList.remove('tb--sibuk');
    if (r === 'ok') { pw.value = ''; mintaan = null; L.tutup('senyap'); kapan = Date.now(); if (kini().v + (kini().arg ? '-' + kini().arg : '') === tujuan) tampil(); else ke(tujuan); return; }
    if (r === 'salah') salah('Password salah. Coba lagi.');
    else if (r === 'rusak') salah('Catatan yang tersimpan tidak bisa dibuka. ', h('button', { type: 'button', class: 'taut', onclick: () => { buangRusak(); galat.textContent = 'Catatan lama dihapus. Tekan Buka sekali lagi untuk mulai kosong.'; } }, 'Hapus dan mulai kosong'));
    else salah('Gagal membuka. Coba lagi.');
  });
  const peta = $('.map[href="#' + m.id + '"]');   // map yang dipilih tetap terangkat selama password ditanyakan
  if (peta) peta.classList.add('map--naik');
  const L = lembar('Buka ' + m.nama, f, { kelas: 'lembar--kunci lembar--' + m.warna, fokus: pw, saatTutup: a => { mintaan = null; if (peta) peta.classList.remove('map--naik'); if (a !== 'senyap' && S.terkunci && kini().v !== 'beranda') ke('beranda', true); } });
  mintaan = L;
}
export function kunci(alasan, buang) {
  if (S.terkunci) return;
  if (hal && hal.keluar) hal.keluar();
  hal = null;
  tutupSemuaLembar(); tutupToast();
  kunciLagi(buang);
  dispatchEvent(new Event('lemon:kunci'));
  wadah.textContent = '';
  alasanKunci = alasan;
  gambarRel();
  ke('beranda', true);
}
// Terkunci sendiri setelah 15 menit tanpa sentuhan
let kapan = Date.now();
['pointerdown', 'keydown', 'input', 'wheel'].forEach(e => addEventListener(e, () => { kapan = Date.now(); }, { passive: true, capture: true }));
const periksaDiam = () => { if (!S.terkunci && Date.now() - kapan > DIAM) kunci('Terkunci setelah 15 menit tidak dipakai'); if (S.terkunci) buangKedaluwarsa(); };
setInterval(periksaDiam, 20000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (hal && hal.simpan) hal.simpan(); simpanSegera(); } else periksaDiam(); });
addEventListener('pagehide', () => { if (hal && hal.simpan) hal.simpan(); simpanSegera(); });
// Catatan diubah di jendela lain: kunci tanpa menyimpan supaya yang lebih baru tidak tertimpa
addEventListener('storage', e => {
  if (e.key === K.data && !S.terkunci) kunci('Catatan diubah di jendela lain. Buka lagi untuk memuat yang terbaru.', true);
  if (e.key === K.setelan) { const x = laci.baca(K.setelan); if (x && x.t > setelan.t) terapkanSetelan(x, 'awan'); }   // pengaturan dari jendela lain langsung dipakai
});

/* ---------- Papan ketik HP terbuka: bilah bawah disembunyikan ---------- */
let tinggiPenuh = innerHeight;
const ukur = () => {
  const vv = window.visualViewport, H = vv ? vv.height : innerHeight;
  if (innerWidth !== ukur.w) { ukur.w = innerWidth; tinggiPenuh = innerHeight; }
  tinggiPenuh = Math.max(tinggiPenuh, innerHeight);
  const a = document.activeElement, ketik = layarHP() && a && /^(?:TEXTAREA|INPUT)$/.test(a.tagName) && a.type !== 'checkbox' && H < tinggiPenuh * 0.78;
  document.body.classList.toggle('mengetik', !!ketik);
  akar.style.setProperty('--vh', H + 'px');
};
if (window.visualViewport) visualViewport.addEventListener('resize', ukur);
addEventListener('resize', ukur);
document.addEventListener('focusin', () => setTimeout(ukur, 60));
document.addEventListener('focusout', () => setTimeout(ukur, 120));
ukur();

$('#lewati').addEventListener('click', e => { e.preventDefault(); wadah.focus(); });
buangKedaluwarsa();
tampil();
mulaiAwan();
jagaVersi({ diam: () => S.terkunci && !mintaan && kini().v === 'beranda', simpan: () => { if (hal && hal.simpan) hal.simpan(); return simpanSegera(); } });
