/* Alat bantu tampilan: pemberitahuan, lembar (dialog), salin, dan isian yang saling segar. Pembuat elemen dan ikon ada di elemen.js. */
import { clean } from './mesin/teks.js';
import { laci, K } from './simpan.js';
import { $, h, isi, ikon, tombol, layarHP } from './elemen.js';
export * from './elemen.js';

// Lambang aplikasi: gambar yang sama dengan ikonnya
export const lambang = () => h('img', { class: 'lambang', src: new URL('../ikon/pensil.svg', import.meta.url).href, alt: '', width: '32', height: '32' });
export const tombolBeranda = () => h('a', { class: 'kop-lemon', href: '#beranda', 'aria-label': 'Beranda', title: 'Beranda' }, lambang());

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
