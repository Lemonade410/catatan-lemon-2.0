/* Alat bantu tampilan: pembuat elemen, ikon, pemberitahuan, lembar (dialog), salin, dan isian yang saling segar. */
import { clean } from './mesin/teks.js';
import { laci, K } from './simpan.js';

export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

// h('tag', {atribut}, anak...)
export function h(tag, props, ...anak) {
  const el = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'value' || k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden') el[k] = v;
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  taruh(el, anak);
  return el;
}
export function taruh(el, anak) {
  if (anak == null || anak === false) return el;
  if (Array.isArray(anak)) anak.forEach(a => taruh(el, a)); else el.append(anak.nodeType ? anak : String(anak));
  return el;
}
export const isi = (el, ...anak) => { el.textContent = ''; return taruh(el, anak); };
export const tundaan = (fn, ms) => { let t = 0; const f = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; f.batal = () => clearTimeout(t); return f; };
export const gerakTenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const layarHP = () => matchMedia('(max-width: 759px)').matches;

/* ---------- Ikon (garis, 24px) ---------- */
const IKON = {
  catatan: 'M6 3.5h8.5L19 8v12.5H6zM14 3.5V8.5h5M9 12.5h7M9 16h5',
  tugas: 'M4 6.5l1.5 1.5L8.5 5M4 13l1.5 1.5L8.5 11.5M4 19.5l1.5 1.5 3-3M12 6.8h8M12 13.3h8M12 19.8h8',
  bayi: 'M12 20.5a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9.3 12v.01M14.7 12v.01M9.7 15.6c1.4 1.2 3.2 1.2 4.6 0M10.2 4.8c.2-1.8 2.9-2 3-.2.1 1.300-1.200 1.500-1.700.8',
  edukasi: 'M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500zM12 6.500V20',
  alat: 'M5.500 3.500h13v17h-13zM8.500 7h7v3h-7zM8.700 14v.01M12 14v.01M15.300 14v.01M8.700 17.300v.01M12 17.300v.01M15.300 17.300v.01',
  atur: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.700v4.600M9 14.700v4.600',
  kunci: 'M6 10.500h12v9.500H6zM8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3M12 14.300v2',
  buka: 'M6 10.500h12v9.500H6zM8.500 10.500V7.500a3.500 3.500 0 0 1 6.700-1.400M12 14.300v2',
  salin: 'M8.500 8.500h11v11h-11zM15.500 8.500v-4h-11v11h4',
  sisip: 'M12 5v14M5 12h14',
  undo: 'M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M16 5l4 4-4 4M20 9H10a6 6 0 0 0 0 12h3',
  kiri: 'M14.500 5.500L8 12l6.500 6.500',
  kanan: 'M9.500 5.500L16 12l-6.500 6.500',
  bawah: 'M5.500 9.500L12 16l6.500-6.500',
  jam: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 7v5.300l3.500 2',
  tutup: 'M6 6l12 12M18 6L6 18',
  lagi: 'M5.500 12v.01M12 12v.01M18.500 12v.01',
  cari: 'M10.800 17.600a6.800 6.800 0 1 0 0-13.600 6.800 6.800 0 0 0 0 13.600zM15.800 15.800L20.500 20.500',
  hapus: 'M4.500 6.500h15M9.500 6.500v-2.500h5v2.500M6.500 6.500l1 14h9l1-14M10 10.500v6M14 10.500v6',
  pena: 'M4.500 19.500l1-4.200L16.300 4.500l3.200 3.200L8.700 18.500zM14 6.800l3.200 3.200',
  cek: 'M5 12.500l4.800 4.800L19.500 7',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500z',
  cetak: 'M7 8.500V4h10v4.500M7 16.500H4v-8h16v8h-3M7 14h10v6H7z',
  luar: 'M13.500 4.500h6v6M19.500 4.500L11 13M17 13.500v6H4.500V7h6',
  putar: 'M19.500 11.500a7.500 7.500 0 1 0-1.700 5.300M20 5.500v6h-6',
  tempel: 'M8 5H5.500v15.500h13V5H16M8.500 3.500h7v3.500h-7z',
  orang: 'M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-4.200 3.600-6 7.500-6s6.900 1.800 7.500 6',
  awas: 'M12 4L21 19.500H3zM12 10v4.500M12 17v.01',
  info: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 11v5.300M12 7.800v.01',
  lebar: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  sempit: 'M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5',
  rapikan: 'M4.500 19.500L14 10M13 5.500l.900-2.500.900 2.500 2.500.900-2.500.900-.900 2.500-.900-2.500-2.500-.900zM18.500 12.500l.600-1.500.600 1.500 1.500.600-1.500.600-.600 1.500-.600-1.500-1.500-.600z',
  lab: 'M9.500 3.500h5M10.500 3.500v6L5 18.500c-.700 1.300.100 2 1.200 2h11.600c1.100 0 1.900-.700 1.200-2L13.500 9.500v-6M8 15h8',
  poli: 'M5 20.500v-15h14v15M3.500 20.500h17M12 8v5M9.500 10.500h5M10 20.500v-4h4v4',
  cairan: 'M12 3.500c3.500 4.300 5.700 7.300 5.700 10.500a5.700 5.700 0 0 1-11.400 0c0-3.200 2.200-6.200 5.700-10.500zM9.300 14.500a2.800 2.800 0 0 0 2.300 2.600',
  pompa: 'M4 9.500h11v5H4zM15 12h5M20 9.500v5M8 9.500v5M11.500 9.500V12',
  detak: 'M3.500 12.500h4l2-6 4 11 2.300-5h4.700',
  ekg: 'M3.500 5h17v14h-17zM6 12.500h2.300l1.600-4.500 2.600 8 1.700-3.500h3.800',
  ginjal: 'M10.500 4C6.500 3.500 4 7 4.500 11.500S8 20.500 11 20c2.500-.400 2-3 1-4.500s-.500-2.500.500-3.500 3-1.500 3-4-2-3.700-5-4z',
  timbang: 'M5 20.500h14l-1.500-13h-11zM9.500 7.500a2.500 2.500 0 1 1 5 0M12 7.500V5.700M9 14h6',
  bulan: 'M12 20.500a8.500 8.500 0 0 0 7.500-12.500 7 7 0 0 1-9.700 8A7 7 0 0 1 9 5.500a8.500 8.500 0 0 0 3 15z',
  obat: 'M8.500 20a4.500 4.500 0 0 1-3.200-7.700l7-7a4.500 4.500 0 0 1 6.400 6.400l-7 7A4.500 4.500 0 0 1 8.500 20zM8.800 8.800l6.400 6.400',
  hitung: 'M5 7h6M8 4v6M14 7h6M5.500 15.500l5 5M10.500 15.500l-5 5M14 16h6M14 20h6',
  kartu: 'M3.500 7.500h13v12h-13zM7 7.500v-3h13.500v12h-4M6.500 11.500h7M6.500 15h4',
  oper: 'M4 8.500h13M13.500 5l3.500 3.500-3.500 3.500M20 15.500H7M10.500 12L7 15.500l3.500 3.500'
};
export function ikon(nama, uk) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ikon' + (nama === 'lagi' ? ' ikon--titik' : '')); s.setAttribute('aria-hidden', 'true');
  if (uk) { s.style.width = uk + 'px'; s.style.height = uk + 'px'; }
  p.setAttribute('d', IKON[nama] || '');
  s.append(p);
  return s;
}

// Lambang aplikasi: gambar yang sama dengan ikonnya
export const lambang = () => h('img', { class: 'lambang', src: new URL('../ikon/pensil.svg', import.meta.url).href, alt: '', width: '32', height: '32' });
export const tombolBeranda = () => h('a', { class: 'kop-lemon', href: '#beranda', 'aria-label': 'Beranda', title: 'Beranda' }, lambang());

/* ---------- Tombol ---------- */
// tombol('Salin WA', fn, {ikon, kelas, label, judul})
export function tombol(teks, fn, o) {
  o = o || {};
  const b = h('button', { type: 'button', class: 'tb' + (o.kelas ? ' ' + o.kelas : ''), 'aria-label': o.label || (teks ? null : o.judul), title: o.judul, onclick: fn }, o.ikon ? ikon(o.ikon) : null, teks ? h('span', null, teks) : null);
  if (!teks) b.classList.add('tb--ikon');
  return b;
}

/* ---------- Pemberitahuan ---------- */
let tT = 0;
export function toast(teks, o) {
  o = o || {};
  const box = $('#toast');
  clearTimeout(tT);
  isi(box, h('div', { class: 'toast' + (o.galat ? ' toast--galat' : '') }, h('span', { class: 'toast-t' }, teks),
    o.aksi ? h('button', { type: 'button', class: 'toast-b', onclick: () => { tutupToast(); o.aksi.fn(); } }, o.aksi.label) : null,
    h('button', { type: 'button', class: 'toast-x', 'aria-label': 'Tutup pesan', onclick: tutupToast }, ikon('tutup', 16))));
  tT = setTimeout(tutupToast, o.ms || (o.aksi ? 9000 : o.galat ? 7000 : 3600));
}
export function tutupToast() { clearTimeout(tT); $('#toast').textContent = ''; }

/* ---------- Lembar: dialog bawaan peramban, jadi fokus terjaga dan Esc menutup ---------- */
// bentuk: '' (tengah; di HP naik dari bawah), 'laci' (di komputer menempel di kanan)
const tumpuk = [];
export function lembar(judul, badan, o) {
  o = o || {};
  const id = 'lb' + (tumpuk.length + 1), jd = h('h2', { id: id + '-j', tabindex: '-1' }, judul);
  const d = h('dialog', { class: 'lembar' + (o.bentuk ? ' lembar--' + o.bentuk : '') + (o.kelas ? ' ' + o.kelas : ''), 'aria-labelledby': id + '-j' });
  const bd = h('div', { class: 'lembar-isi' }, badan), kaki = h('div', { class: 'lembar-kaki' }, o.kaki);
  if (!o.kaki) kaki.hidden = true;
  const kepala = h('div', { class: 'lembar-kop' }, o.balik ? tombol('', o.balik, { ikon: 'kiri', label: 'Kembali', kelas: 'tb--polos' }) : null, jd, o.alat || null, tombol('', () => tutup(), { ikon: 'tutup', label: 'Tutup', kelas: 'tb--polos' }));
  d.append(h('div', { class: 'lembar-kotak' }, kepala, bd, kaki));
  const balik = document.activeElement;
  let selesai = false;
  function tutup(alasan) {
    if (selesai) return;
    selesai = true;
    const i = tumpuk.indexOf(L); if (i >= 0) tumpuk.splice(i, 1);
    if (d.open) d.close();
    d.remove();
    if (o.saatTutup) o.saatTutup(alasan);
    if (balik && balik.isConnected && alasan !== 'senyap' && !(balik.tagName === 'TEXTAREA' && layarHP())) balik.focus({ preventScroll: true });
  }
  d.addEventListener('cancel', e => { e.preventDefault(); if (o.tahan) return; tutup('batal'); });
  // ketuk di luar kotak = tutup (tekan dan lepas harus sama-sama di luar)
  let luar = false;
  d.addEventListener('pointerdown', e => { luar = e.target === d; });
  d.addEventListener('click', e => { if (luar && e.target === d && !o.tahan) tutup('batal'); });
  const L = { el: d, badan: bd, kaki, judul: t => { jd.textContent = t; }, tutup };
  tumpuk.push(L);
  document.body.append(d);
  d.showModal();
  const f = o.fokus ? (typeof o.fokus === 'string' ? $(o.fokus, d) : o.fokus) : null;
  (f || jd).focus({ preventScroll: true });
  return L;
}
export const tutupSemuaLembar = () => { while (tumpuk.length) tumpuk[tumpuk.length - 1].tutup('senyap'); };
export const adaLembar = () => tumpuk.length > 0;
// Pertanyaan ya/tidak
export function tanya(judul, ket, label, fn, o) {
  o = o || {};
  const L = lembar(judul, h('p', { class: 'tanya' }, ket), { kaki: [tombol('Batal', () => L.tutup(), {}), tombol(label, () => { L.tutup(); fn(); }, { kelas: o.bahaya ? 'tb--bahaya' : 'tb--utama' })] });
  return L;
}

/* ---------- Salin ---------- */
export async function salin(teks, ket) {
  let ok = false;
  try { await navigator.clipboard.writeText(teks); ok = true; } catch (e) { ok = false; }
  if (!ok) {
    const t = h('textarea', { class: 'luar-layar', readonly: true, 'aria-hidden': 'true', value: teks }), induk = tumpuk.length ? tumpuk[tumpuk.length - 1].el : document.body, dulu = document.activeElement;
    induk.append(t); t.select(); t.setSelectionRange(0, teks.length);
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    if (dulu && dulu.focus && !layarHP()) dulu.focus({ preventScroll: true });
  }
  if (ok) { if (ket) toast(ket); return true; }
  const ta = h('textarea', { class: 'salin-manual', rows: '12', readonly: true, value: teks, 'aria-label': 'Teks untuk disalin' });
  lembar('Salin manual', [h('p', null, 'Peramban ini tidak mengizinkan salin otomatis. Teks di bawah sudah terpilih; tekan lama lalu Salin, atau Ctrl+C.'), ta], { fokus: ta });
  ta.select();
  return false;
}

/* ---------- Isian yang saling segar: satu perubahan menyegarkan semua bagian yang terdaftar ---------- */
export function papan(saatUbah) {
  const U = [];
  const p = { tambah(f) { U.push(f); f(); return p; }, segar() { U.forEach(f => f()); }, ubah() { p.segar(); if (saatUbah) saatUbah(); } };
  return p;
}
let nId = 0;
export const idBaru = () => 'i' + (++nId);
// Pilih satu (ketuk lagi = kosong lagi bila boleh). opsi: teks atau {l, k (keterangan kecil), v}
export function pilihan(p, label, opsi, get, set, o) {
  o = o || {};
  const id = idBaru(), B = opsi.map((q, i) => {
    const v = q && q.v !== undefined ? q.v : i, b = h('button', { type: 'button', class: 'pil' + (o.w && o.w(i) ? ' pil--w' + o.w(i) : ''), title: q && q.t ? q.t : null, onclick: () => { set(get() === v && !o.wajib ? null : v); p.ubah(); } }, q && q.l != null ? q.l : q, q && q.k ? h('small', null, q.k) : null);
    p.tambah(() => { const on = get() === v; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('pil--auto', !on && !!o.auto && o.auto() === v); });
    return b;
  });
  const el = h('div', { class: 'baris' + (o.kelas ? ' ' + o.kelas : ''), role: 'group', 'aria-labelledby': label ? id : null, 'aria-label': label ? null : o.label }, label ? h('div', { class: 'baris-l', id }, label) : null, h('div', { class: 'pils' }, B));
  if (o.ket) { const k = h('p', { class: 'ket' }); p.tambah(() => { const t = typeof o.ket === 'function' ? o.ket() : o.ket; k.textContent = t || ''; k.hidden = !t; }); el.append(k); }
  if (o.bila) p.tambah(() => { el.hidden = !o.bila(); });
  return el;
}
// Centang; poin ditulis di kanan
export function centang(p, label, get, set, o) {
  o = o || {};
  const inp = h('input', { type: 'checkbox', onchange: () => { set(inp.checked); p.ubah(); } });
  p.tambah(() => { inp.checked = !!get(); });
  const el = h('label', { class: 'centang' }, inp, h('span', { class: 'centang-t' }, label, o.ket ? h('small', null, o.ket) : null), o.poin != null ? h('span', { class: 'centang-p' }, o.poin) : null);
  if (o.bila) p.tambah(() => { el.hidden = !o.bila(); });
  return el;
}
// Kolom isian. o: {satuan, mode ('decimal'|'text'|...), tipe, lebar, contoh, auto()}
export function medan(p, label, get, set, o) {
  o = o || {};
  const id = idBaru(), inp = h('input', { id, class: 'in', type: o.tipe || 'text', inputmode: o.mode || null, autocomplete: 'off', spellcheck: 'false', placeholder: o.contoh || null, maxlength: o.maks || null, enterkeyhint: o.enter || null });
  inp.addEventListener('input', () => { set(inp.value); p.ubah(); });
  p.tambah(() => { const v = get() == null ? '' : String(get()); if (inp.value !== v && document.activeElement !== inp) inp.value = v; if (o.auto) { const a = o.auto(); inp.placeholder = clean(a) || o.contoh || ''; } });
  const el = h('div', { class: 'medan' + (o.kelas ? ' ' + o.kelas : '') }, h('label', { for: id, class: 'medan-l' }, label), h('div', { class: 'medan-k' }, inp, o.satuan ? h('span', { class: 'medan-s' }, o.satuan) : null));
  if (o.ket) el.append(h('p', { class: 'ket' }, o.ket));
  if (o.bila) p.tambah(() => { el.hidden = !o.bila(); });
  el.inp = inp;
  return el;
}
export function medanPanjang(p, label, get, set, o) {
  o = o || {};
  const id = idBaru(), t = h('textarea', { id, class: 'in in--panjang', rows: o.baris || '3', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', placeholder: o.contoh || null });
  const tinggi = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, o.tinggi || 320) + 'px'; };
  t.addEventListener('input', () => { set(t.value); tinggi(); p.ubah(); });
  p.tambah(() => { const v = get() || ''; if (t.value !== v && document.activeElement !== t) t.value = v; requestAnimationFrame(() => { if (t.isConnected && t.scrollHeight) tinggi(); }); });
  const el = h('div', { class: 'medan medan--penuh' }, h('label', { for: id, class: 'medan-l' }, label), t, o.ket ? h('p', { class: 'ket' }, o.ket) : null);
  el.inp = t;
  return el;
}
/* Isian di dalam kalimat: lebarnya mengikuti isinya, jadi paragrafnya tetap terbaca sebagai kalimat.
   Biru = belum diisi, pink = tidak normal, sama seperti di catatan CPPT. */
const kelasKata = (el, kosong, abn) => { el.classList.toggle('kata--kosong', !!kosong); el.classList.toggle('kata--abn', !!abn); };
// opsi: daftar teks. get() null = belum dipilih. o: {abn(i), wajib (tidak ada pilihan kosong)}
export function kataPilih(p, label, opsi, get, set, o) {
  o = o || {};
  const s = h('select', { class: 'kata kata--pilih', 'aria-label': label, onchange: () => { set(s.value === '' ? null : +s.value); p.ubah(); } }, o.wajib ? null : h('option', { value: '' }, '…'), opsi.map((q, i) => h('option', { value: String(i) }, q)));
  p.tambah(() => { const v = get(); s.value = v == null ? '' : String(v); kelasKata(s, v == null, v != null && o.abn && o.abn(v)); });
  return s;
}
// Dua keadaan, diketuk untuk membalik. teks(nyala) = tulisannya
export function kataBalik(p, label, teks, get, set, o) {
  o = o || {};
  const b = h('button', { type: 'button', class: 'kata' + (o.kelas ? ' ' + o.kelas : ''), 'aria-label': label, onclick: () => { set(!get()); p.ubah(); } });
  p.tambah(() => { const n = !!get(); b.textContent = teks(n); b.setAttribute('aria-pressed', n ? 'true' : 'false'); kelasKata(b, false, n && !o.netral); });
  return b;
}
// o: {contoh, mode, tipe, maks, wajib (biru selama kosong), lebar (huruf)}
export function kataIsi(p, label, get, set, o) {
  o = o || {};
  const inp = h('input', { class: 'kata kata--isi', type: o.tipe || 'text', inputmode: o.mode || null, 'aria-label': label, placeholder: o.contoh || null, maxlength: o.maks || null, autocomplete: 'off', spellcheck: 'false', style: '--lebar:' + (o.lebar || 3) + 'ch' });
  inp.addEventListener('input', () => { set(inp.value); p.ubah(); });
  p.tambah(() => { const v = get() == null ? '' : String(get()); if (inp.value !== v && document.activeElement !== inp) inp.value = v; kelasKata(inp, o.wajib && !clean(v)); });
  return inp;
}
// Bagian yang digambar ulang tiap ada perubahan
export function hidup(p, fn, kelas) { const el = h('div', { class: kelas || null }); p.tambah(() => { isi(el, fn()); }); return el; }
export const gugus = (judul, ...anak) => h('section', { class: 'gugus' }, judul ? h('h3', null, judul) : null, anak);
export const gugusUtama = (judul, ...anak) => h('section', { class: 'gugus' }, h('h2', null, judul), anak);   // langsung di bawah judul halaman
export const lipat = (judul, buka, ...anak) => h('details', { class: 'lipat', open: buka || null }, h('summary', null, h('span', null, judul), ikon('bawah', 18)), h('div', { class: 'lipat-isi' }, anak));
/* ---------- Garis pembatas dua kolom ---------- */
// Digeser, atau panah kiri dan kanan. Klik dua kali atau Enter = lebar awal. Lebarnya diingat di perangkat ini.
// o: {awal (bagian kiri, 0..1), kiri dan kanan (lebar terkecil, px), label}
export function pembatas(wadah, nama, o) {
  const TEBAL = 14, b = h('div', { class: 'batas', role: 'separator', tabindex: '0', 'aria-orientation': 'vertical', 'aria-label': o.label, 'aria-valuemin': '0', 'aria-valuemax': '100', title: 'Geser untuk mengatur lebar, klik dua kali untuk kembali ke semula' }, h('i'));
  let f = +(laci.baca(K.tata) || {})[nama] || o.awal, px = 0;
  const ruang = () => wadah.clientWidth - TEBAL, jepit = v => Math.max(o.kiri, Math.min(ruang() - o.kanan, v));
  function pasang() { const r = ruang(); if (r <= 0) return; px = Math.round(jepit(f * r)); wadah.style.setProperty('--kiri', px + 'px'); b.setAttribute('aria-valuenow', Math.round(px / r * 100)); }
  function ingat() { const t = laci.baca(K.tata) || {}; t[nama] = Math.round(f * 1000) / 1000; laci.tulis(K.tata, t); }
  const atur = v => { f = jepit(v) / ruang(); pasang(); }, semula = () => { f = o.awal; pasang(); ingat(); };
  b.addEventListener('pointerdown', e => {
    if (e.button) return;
    const x0 = e.clientX, k0 = px, gerak = ev => atur(k0 + ev.clientX - x0);
    const lepas = () => { b.removeEventListener('pointermove', gerak); b.removeEventListener('pointerup', lepas); b.removeEventListener('pointercancel', lepas); document.body.classList.remove('menggeser'); if (px !== k0) ingat(); };
    b.setPointerCapture(e.pointerId); document.body.classList.add('menggeser');
    b.addEventListener('pointermove', gerak); b.addEventListener('pointerup', lepas); b.addEventListener('pointercancel', lepas);
  });
  b.addEventListener('mousedown', e => e.preventDefault());   // tanpa ini peramban bisa ikut menyeret tautan di sebelahnya
  b.addEventListener('dblclick', semula);
  b.addEventListener('keydown', e => {
    const d = { ArrowLeft: px - 32, ArrowRight: px + 32, Home: 0, End: 1e5 }[e.key];
    if (d !== undefined) { atur(d); ingat(); } else if (e.key === 'Enter') semula(); else return;
    e.preventDefault();
  });
  new ResizeObserver(pasang).observe(wadah);
  return b;
}
// *teks* atau **teks** jadi tebal
export function tebalkan(teks, dua) {
  const re = dua ? /(\*\*[^*]+\*\*|\*[^*\n]+\*)/ : /(\*[^*\n]+\*)/;
  return String(teks).split(re).map((q, i) => (i % 2 ? h(dua && q.slice(0, 2) !== '**' ? 'i' : 'b', null, q.replace(/^\*+|\*+$/g, '')) : q));
}
