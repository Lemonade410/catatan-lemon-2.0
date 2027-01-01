/* Pembuat elemen, ikon, dan tombol. Tidak menyentuh penyimpanan, jadi halaman yang dibuka keluarga pasien juga memakainya. */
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
  main: 'M7.500 5l11 7-11 7z',
  jeda: 'M8 5.500v13M16 5.500v13',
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

/* ---------- Tombol ---------- */
// tombol('Salin WA', fn, {ikon, kelas, label, judul})
export function tombol(teks, fn, o) {
  o = o || {};
  const b = h('button', { type: 'button', class: 'tb' + (o.kelas ? ' ' + o.kelas : ''), 'aria-label': o.label || (teks ? null : o.judul), title: o.judul, onclick: fn }, o.ikon ? ikon(o.ikon) : null, teks ? h('span', null, teks) : null);
  if (!teks) b.classList.add('tb--ikon');
  return b;
}

/* ---------- Bacaan ---------- */
// isi: [{ j: judul bagian } | { d: butir, n: nomor atau 0 } | { p: paragraf }]. Butir yang berurutan jadi satu daftar
export const kataUlang = t => String(t).replace(/([a-zA-Z])-([a-zA-Z])/g, '$1-\u2060$2');   // kata ulang tidak terpotong di tanda hubungnya
export function susunBacaan(daftar) {
  const el = h('div', { class: 'bacaan' });
  let ul = null;
  daftar.forEach(x => {
    if (x.d != null) { const tag = x.n ? 'OL' : 'UL'; if (!ul || ul.tagName !== tag) { ul = document.createElement(tag); el.append(ul); } ul.append(h('li', null, tebalkan(kataUlang(x.d), true))); return; }
    ul = null;
    el.append(x.j ? h('h3', null, x.j) : h('p', null, tebalkan(kataUlang(x.p), true)));
  });
  return el;
}
// *teks* atau **teks** jadi tebal
export function tebalkan(teks, dua) {
  const re = dua ? /(\*\*[^*]+\*\*|\*[^*\n]+\*)/ : /(\*[^*\n]+\*)/;
  return String(teks).split(re).map((q, i) => (i % 2 ? h(dua && q.slice(0, 2) !== '**' ? 'i' : 'b', null, q.replace(/^\*+|\*+$/g, '')) : q));
}
