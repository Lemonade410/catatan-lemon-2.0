/* Tugas jaga: seperti obrolan. Satu kiriman = satu bubble, boleh beberapa baris (Enter = baris baru).
   Ceklis utama di kiri langsung menyelesaikan tugas. Dua ceklis kecil di pojok kanan atas hanya penanda: sudah konsul, advis sudah ada. */
import { h, isi, ikon, tombol, toast, lembar, tombolBeranda } from '../ui.js';
import { S, simpan, MAKS_TUGAS, MAKS_ISI_TUGAS } from '../simpan.js';
import { clean, uid, jamTitik, jamKini } from '../mesin/teks.js';
import { ke } from '../rute.js';
import { bukaOperan, tugasBed } from './operan.js';

const jamDari = t => { const d = new Date(t); return jamTitik(jamKini(d)); };
const KECIL = [['konsul', 'Sudah konsul'], ['advis', 'Advis sudah ada']];
export function buat() {
  const T = () => S.data.tugas, daftar = h('ul', { class: 'tg' }), ringkasan = h('p', { class: 'tg-jml', 'aria-live': 'polite', tabindex: '-1' }), jam = h('input', { type: 'time', class: 'in tg-jam', 'aria-label': 'Jam, boleh kosong', title: 'Jam, boleh kosong' });
  const inp = h('textarea', { id: 'tg-in', class: 'in tg-in', rows: '1', maxlength: String(MAKS_ISI_TUGAS), placeholder: 'mis. Bed 3 konsul jantung', 'aria-label': 'Tugas baru', enterkeyhint: 'enter', autocomplete: 'off' });
  let selesaiBuka = false;
  const kabar = () => dispatchEvent(new Event('lemon:tugas'));
  const tinggi = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight + 2, 160) + 'px'; };
  function tambah() {
    const v = clean(inp.value);
    if (!v) { inp.focus(); return; }
    if (T().length >= MAKS_TUGAS) { toast('Tugas sudah penuh. Hapus yang selesai dulu.', { galat: true }); return; }
    const t = { id: uid('t'), isi: v, selesai: 0, konsul: 0, advis: 0, jam: jam.value || '', dibuat: Date.now() };
    T().push(t); inp.value = ''; jam.value = ''; tinggi(); simpan(); gambar(); kabar();
    const el = daftar.querySelector('[data-id="' + t.id + '"]'); if (el) el.scrollIntoView({ block: 'nearest' });
  }
  function ubah(t) {
    const a = h('textarea', { class: 'in in--panjang', rows: String(Math.min(12, Math.max(4, t.isi.split('\n').length + 1))), maxlength: String(MAKS_ISI_TUGAS), 'aria-label': 'Isi tugas', value: t.isi }), j = h('input', { type: 'time', class: 'in', value: t.jam, 'aria-label': 'Jam' });
    const D = lembar('Ubah tugas', h('div', { class: 'satu-kolom' }, a, h('label', { class: 'medan-l' }, 'Jam, boleh kosong'), j), { fokus: a, kaki: [
      tombol('Hapus', () => { const i = T().indexOf(t); T().splice(i, 1); simpan(); D.tutup(); gambar(); kabar(); toast('Tugas dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; T().splice(Math.min(i, T().length), 0, t); simpan(); gambar(); kabar(); } } }); }, { ikon: 'hapus', kelas: 'tb--bahaya' }),
      tombol('Simpan', () => { const v = clean(a.value); if (!v) { a.focus(); return; } t.isi = v; t.jam = j.value || ''; simpan(); D.tutup(); gambar(); kabar(); }, { kelas: 'tb--utama' })] });
  }
  function selesaikan(t, ya) {
    t.selesai = ya ? Date.now() : 0; simpan(); gambar(); kabar();
    // daftar digambar ulang: fokus papan ketik pindah ke tugas berikutnya, bukan hilang
    (daftar.querySelector('.tg-cek input') || ringkasan).focus({ preventScroll: true });
    if (ya) toast('Selesai ' + jamDari(t.selesai), { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; t.selesai = 0; simpan(); gambar(); kabar(); } } });
  }
  function keterangan(t) {
    const bed = S.data.bed.find(b => tugasBed(t, b));   // nama bed di dalam teks bisa diketuk untuk membuka catatannya
    const lewat = !t.selesai && t.jam && t.jam < jamKini() && jamKini() < '23:59' && Date.now() - t.dibuat < 12 * 3600e3 && jamKini(new Date(t.dibuat)) <= t.jam;
    return [t.jam ? h('b', { class: lewat ? 'tg-lewat' : null }, 'pukul ' + jamTitik(t.jam) + (lewat ? ', lewat' : '')) : null,
      h('span', null, ['ditulis ' + jamDari(t.dibuat), t.konsul && 'konsul ' + jamDari(t.konsul), t.advis && 'advis ' + jamDari(t.advis), t.selesai && 'selesai ' + jamDari(t.selesai)].filter(Boolean).join(', ')),
      bed ? h('button', { type: 'button', class: 'taut', onclick: () => { S.data.aktif = bed.id; simpan(); ke('cppt'); } }, 'Buka ' + bed.nama) : null];
  }
  function brs(t) {
    const cek = h('input', { type: 'checkbox', checked: !!t.selesai, 'aria-label': (t.selesai ? 'Selesai: ' : 'Tandai selesai: ') + t.isi, onchange: () => selesaikan(t, cek.checked) }), ket = h('div', { class: 'tg-ket' }, keterangan(t));
    const kecil = ([k, judul]) => { const c = h('input', { type: 'checkbox', checked: !!t[k], 'aria-label': k + ', ' + t.isi, onchange: () => { t[k] = c.checked ? Date.now() : 0; simpan(); isi(ket, keterangan(t)); hitung(); } }); return h('label', { class: 'tg-k', title: judul }, c, h('span', null, k)); };
    return h('li', { class: 'tg-b' + (t.selesai ? ' tg-b--selesai' : ''), 'data-id': t.id }, h('label', { class: 'tg-cek' }, cek),
      h('div', { class: 'tg-isi' }, t.selesai ? null : h('div', { class: 'tg-kecil', role: 'group', 'aria-label': 'Penanda konsul' }, KECIL.map(kecil)), h('p', { class: 'tg-teks' }, t.isi), h('div', { class: 'tg-bawah' }, ket, tombol('', () => ubah(t), { ikon: 'pena', judul: 'Ubah tugas', kelas: 'tb--polos' }))));
  }
  function hitung() {
    const A = T().filter(t => !t.selesai), n = T().length - A.length, w = A.filter(t => t.konsul && !t.advis).length;
    ringkasan.textContent = A.length ? [A.length + ' belum selesai', w && w + ' menunggu advis', n && n + ' selesai'].filter(Boolean).join(', ') : n ? 'Semua ' + n + ' tugas selesai' : '';
  }
  function gambar() {
    const A = T().filter(t => !t.selesai).sort((a, b) => (a.jam && b.jam ? (a.jam < b.jam ? -1 : 1) : a.jam ? -1 : b.jam ? 1 : a.dibuat - b.dibuat)), B = T().filter(t => t.selesai).sort((a, b) => b.selesai - a.selesai);
    hitung();
    isi(daftar, A.map(brs), !A.length && !B.length ? h('li', { class: 'kosong-besar' }, 'Belum ada tugas. Tulis di bawah, boleh beberapa baris; sekali Tambah jadi satu tugas.') : null,
      B.length ? h('li', { class: 'tg-lipat' }, h('button', { type: 'button', class: 'taut', 'aria-expanded': selesaiBuka ? 'true' : 'false', onclick: () => { selesaiBuka = !selesaiBuka; gambar(); } }, selesaiBuka ? 'Sembunyikan yang selesai' : 'Lihat ' + B.length + ' yang selesai'), selesaiBuka ? h('button', { type: 'button', class: 'taut', onclick: () => { const lama = T().slice(); S.data.tugas = A.slice(); simpan(); gambar(); toast(B.length + ' tugas selesai dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; S.data.tugas = lama; simpan(); gambar(); } } }); } }, 'Hapus yang selesai') : null) : null,
      selesaiBuka ? B.map(brs) : null);
  }
  inp.addEventListener('input', tinggi);
  // Enter = baris baru (seperti kotak tulis biasa); Ctrl+Enter = Tambah
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) { e.preventDefault(); tambah(); } });
  const f = h('form', { class: 'tg-tulis' }, inp, jam, h('button', { type: 'submit', class: 'tb tb--utama', 'aria-label': 'Tambah tugas', title: 'Tambah tugas (Ctrl+Enter)' }, ikon('sisip'), h('span', null, 'Tambah')));
  f.addEventListener('submit', e => { e.preventDefault(); tambah(); });
  const el = h('section', { class: 'hl hl--putih tgs' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Tugas jaga'), tombol('Operan', bukaOperan, { ikon: 'oper', judul: 'Salin operan jaga' })), h('div', { class: 'tgs-isi' }, ringkasan, daftar), f);
  gambar();
  let tJ = 0;
  // Tiap menit hanya keterangannya yang disegarkan (jam yang lewat), supaya ceklis yang sedang dipegang tidak hilang
  const segarkan = () => daftar.querySelectorAll('.tg-b').forEach(b => { const t = T().find(x => x.id === b.dataset.id), k = b.querySelector('.tg-ket'); if (t && k && !k.contains(document.activeElement)) isi(k, keterangan(t)); });
  return { el, masuk() { tJ = setInterval(segarkan, 60000); }, keluar() { clearInterval(tJ); } };
}
