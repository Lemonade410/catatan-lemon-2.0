/* Tugas jaga: seperti obrolan. Tiap tugas satu teks bebas, statusnya hanya selesai atau belum. */
import { $, h, isi, ikon, tombol, toast, lembar, tombolBeranda } from '../ui.js';
import { S, simpan, MAKS_TUGAS } from '../simpan.js';
import { clean, uid, jamTitik, jamKini } from '../mesin/teks.js';
import { ke } from '../rute.js';
import { bukaOperan, tugasBed } from './operan.js';

const jamDari = t => { const d = new Date(t); return jamTitik(jamKini(d)); };
export function buat() {
  const T = () => S.data.tugas, daftar = h('ul', { class: 'tg' }), ringkasan = h('p', { class: 'tg-jml', 'aria-live': 'polite' }), inp = h('textarea', { id: 'tg-in', class: 'in tg-in', rows: '1', placeholder: 'mis. Bed 3 konsul jantung', 'aria-label': 'Tugas baru', enterkeyhint: 'send', autocomplete: 'off' }), jam = h('input', { type: 'time', class: 'in tg-jam', 'aria-label': 'Jam, boleh kosong', title: 'Jam, boleh kosong' });
  let selesaiBuka = false;
  const kabar = () => dispatchEvent(new Event('lemon:tugas'));
  const tinggi = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight + 2, 160) + 'px'; };
  function tambah() {
    const L = inp.value.split('\n').map(clean).filter(Boolean);
    if (!L.length) { inp.focus(); return; }
    if (T().length + L.length > MAKS_TUGAS) { toast('Tugas sudah penuh. Hapus yang selesai dulu.', { galat: true }); return; }
    L.forEach(x => T().push({ id: uid('t'), isi: x, selesai: 0, jam: jam.value || '', dibuat: Date.now() }));
    inp.value = ''; jam.value = ''; tinggi(); simpan(); gambar(); kabar();
    const b = $('#isi'); b.scrollTop = b.scrollHeight;
  }
  function ubah(t) {
    const a = h('textarea', { class: 'in in--panjang', rows: '3', 'aria-label': 'Isi tugas', value: t.isi }), j = h('input', { type: 'time', class: 'in', value: t.jam, 'aria-label': 'Jam' });
    const D = lembar('Ubah tugas', h('div', { class: 'satu-kolom' }, a, h('label', { class: 'medan-l' }, 'Jam, boleh kosong'), j), { fokus: a, kaki: [
      tombol('Hapus', () => { const i = T().indexOf(t); T().splice(i, 1); simpan(); D.tutup(); gambar(); kabar(); toast('Tugas dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; T().splice(Math.min(i, T().length), 0, t); simpan(); gambar(); kabar(); } } }); }, { ikon: 'hapus', kelas: 'tb--bahaya' }),
      tombol('Simpan', () => { const v = clean(a.value); if (!v) { a.focus(); return; } t.isi = v; t.jam = j.value || ''; simpan(); D.tutup(); gambar(); kabar(); }, { kelas: 'tb--utama' })] });
  }
  function brs(t) {
    const cek = h('input', { type: 'checkbox', checked: !!t.selesai, 'aria-label': (t.selesai ? 'Selesai: ' : 'Tandai selesai: ') + t.isi, onchange: () => { t.selesai = cek.checked ? Date.now() : 0; simpan(); gambar(); kabar(); if (t.selesai) toast('Selesai ' + jamDari(t.selesai), { aksi: { label: 'Urungkan', fn: () => { t.selesai = 0; simpan(); gambar(); kabar(); } } }); } });
    // nama bed di dalam teks bisa diketuk untuk membuka catatannya
    const bed = S.data.bed.find(b => tugasBed(t, b));
    const lewat = !t.selesai && t.jam && t.jam < jamKini() && jamKini() < '23:59' && Date.now() - t.dibuat < 12 * 3600e3 && jamKini(new Date(t.dibuat)) <= t.jam;
    return h('li', { class: 'tg-b' + (t.selesai ? ' tg-b--selesai' : '') }, h('label', { class: 'tg-cek' }, cek), h('div', { class: 'tg-isi' }, h('p', null, t.isi), h('p', { class: 'tg-ket' }, t.jam ? h('b', { class: lewat ? 'tg-lewat' : null }, 'pukul ' + jamTitik(t.jam) + (lewat ? ', lewat' : '')) : null, t.selesai ? 'selesai ' + jamDari(t.selesai) : 'ditulis ' + jamDari(t.dibuat), bed ? h('button', { type: 'button', class: 'taut', onclick: () => { S.data.aktif = bed.id; simpan(); ke('cppt'); } }, 'Buka ' + bed.nama) : null)),
      tombol('', () => ubah(t), { ikon: 'pena', judul: 'Ubah tugas', kelas: 'tb--polos' }));
  }
  function gambar() {
    const A = T().filter(t => !t.selesai).sort((a, b) => (a.jam && b.jam ? (a.jam < b.jam ? -1 : 1) : a.jam ? -1 : b.jam ? 1 : a.dibuat - b.dibuat)), B = T().filter(t => t.selesai).sort((a, b) => b.selesai - a.selesai);
    ringkasan.textContent = A.length ? A.length + ' belum selesai' + (B.length ? ', ' + B.length + ' selesai' : '') : B.length ? 'Semua ' + B.length + ' tugas selesai' : '';
    isi(daftar, A.map(brs), !A.length && !B.length ? h('li', { class: 'kosong-besar' }, 'Belum ada tugas. Tulis satu per baris, misalnya konsul yang menunggu jawaban atau lab yang harus dicek ulang.') : null,
      B.length ? h('li', { class: 'tg-lipat' }, h('button', { type: 'button', class: 'taut', 'aria-expanded': selesaiBuka ? 'true' : 'false', onclick: () => { selesaiBuka = !selesaiBuka; gambar(); } }, selesaiBuka ? 'Sembunyikan yang selesai' : 'Lihat ' + B.length + ' yang selesai'), selesaiBuka ? h('button', { type: 'button', class: 'taut', onclick: () => { const lama = T().slice(); S.data.tugas = A.slice(); simpan(); gambar(); toast(B.length + ' tugas selesai dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; S.data.tugas = lama; simpan(); gambar(); } } }); } }, 'Hapus yang selesai') : null) : null,
      selesaiBuka ? B.map(brs) : null);
  }
  inp.addEventListener('input', tinggi);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); tambah(); } });
  const f = h('form', { class: 'tg-tulis' }, inp, jam, h('button', { type: 'submit', class: 'tb tb--utama', 'aria-label': 'Tambah tugas' }, ikon('sisip'), h('span', null, 'Tambah')));
  f.addEventListener('submit', e => { e.preventDefault(); tambah(); });
  const el = h('section', { class: 'hl hl--putih tgs' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Tugas jaga'), tombol('Operan', bukaOperan, { ikon: 'oper', judul: 'Salin operan jaga' })), h('div', { class: 'tgs-isi' }, ringkasan, daftar), f);
  gambar();
  let tJ = 0;
  return { el, masuk() { tJ = setInterval(gambar, 60000); }, keluar() { clearInterval(tJ); } };
}
