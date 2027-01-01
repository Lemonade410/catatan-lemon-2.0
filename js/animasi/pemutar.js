/* Pemutar animasi edukasi. Dipakai di aplikasi dan di halaman yang dibuka keluarga, jadi tidak boleh mengimpor modul catatan pasien.

   Satu adegan: {
     id, judul, kotak: [x, y, lebar, tinggi] bagian yang terlihat, dokter: hanya untuk dokter, diam: tidak ada gerakan berulang
     opsi:    [{ k, l: nama, p: [[nilai, tulisan], …], geser: pilihannya satu baris yang bisa digeser, diam: namanya tidak ditulis }], awal: { k: nilai }
     langkah: [{ id, j: judul, t: teks atau (o) => teks, dok: true bila hanya dibuka dokter }]
     rinci(o): keterangan tambahan di bawah teks (untuk dokter)
     lukis({ pilih(k, nilai) }): { el, nilai(id langkah, o) -> angka-angka tujuan, gambar(v, o), hidup(detik, v, o) bila ada yang bergerak terus, ekstra: tombol tambahan }
   }
   Pemutar mengubah angka lama ke angka tujuan sedikit demi sedikit, dan adegan hanya menggambar angkanya. Jadi maju, mundur, dan ganti pilihan memakai jalan yang sama. */
import { h, isi, ikon, kataUlang, gerakTenang } from '../elemen.js';
import { s } from './lukis.js';

const HALUS = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// Pilihan yang tidak dikenal diganti bawaannya
export function rapikanPilihan(A, p) { const o = {}; (A.opsi || []).forEach(q => { const v = p && p[q.k]; o[q.k] = q.p.some(x => x[0] === v) ? v : A.awal[q.k]; }); return o; }
const isiTeks = (x, o) => kataUlang(typeof x === 'function' ? x(o) : x);
let nomor = 0;

// o: { dokter, pilih, saatPilih(o), navLuar, tanpaOpsi } navLuar: tombol langkah dipasang sendiri oleh pemakainya (P.nav). tanpaOpsi: pilihannya sudah ditentukan dokter, jadi tidak ditampilkan
export function pemutar(A, o) {
  o = o || {};
  const id = 'an' + (++nomor), pilih = rapikanPilihan(A, o.pilih), gb = A.lukis({ pilih: (k, n) => ubah(k, n) }), satu = A.langkah.length === 1, tenang = gerakTenang(), K = A.kotak || [0, 0, 360, 300];
  let rahasia = false, i = 0, v = null, dari = null, tuju = null, mulai = 0, lama = 0, kala = 0, akhir = 0, jeda = tenang, tampak = true, jalan = 0;
  const L = () => A.langkah.filter(x => !x.dok || rahasia);

  const svg = s('svg', { class: 'an-svg', viewBox: K.join(' '), role: 'img', 'aria-labelledby': id + '-j' }, gb.el);
  const tbJeda = h('button', { type: 'button', class: 'an-jeda', onclick: () => { jeda = !jeda; segarJeda(); mulaiLagi(); } });
  const pg = h('div', { class: 'an-pg' }, svg), maju = h('ol', { class: 'an-maju', 'aria-label': 'Langkah' }), teks = h('div', { class: 'an-teks' }), kabar = h('p', { class: 'luar-layar', role: 'status' });
  const kiri = h('button', { type: 'button', class: 'tb an-mundur', onclick: () => ke(i - 1) }, ikon('kiri'), h('span', null, 'Kembali')), kanan = h('button', { type: 'button', class: 'tb tb--utama an-lanjut', onclick: () => ke(i >= L().length - 1 ? 0 : i + 1) });
  const nav = h('div', { class: 'an-nav' }, kiri, kanan), opsi = h('div', { class: 'an-opsi' }), rinci = A.rinci ? h('div', { class: 'an-rinci' }) : null;
  const atur = h('div', { class: 'an-atur' }, satu ? null : maju, tbJeda);
  // satu langkah saja: yang dipilih-pilih adalah pilihannya, jadi pilihannya di atas dan tombol langkahnya tidak ada
  const el = h('section', { class: 'an' + (satu ? ' an--satu' : '') + (jeda ? ' an--jeda' : ''), 'aria-label': 'Animasi ' + A.judul }, satu ? [opsi, atur, pg] : [pg, atur], teks, kabar, rinci, satu || o.navLuar ? null : nav, satu ? null : opsi);
  if (!satu) svg.addEventListener('click', () => { if (i < L().length - 1) ke(i + 1); });
  el.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || /^(?:INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' && i < L().length - 1) { ke(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft' && i) { ke(i - 1); e.preventDefault(); } });

  /* ---------- Gerak ---------- */
  function bingkai(t) {
    jalan = 0;
    if (!el.isConnected || !tampak || document.hidden) { akhir = 0; return; }
    const dt = akhir ? Math.min(80, t - akhir) : 16;
    akhir = t;
    if (!jeda) kala += dt / 1000;
    if (tuju) {
      const k = lama ? Math.max(0, Math.min(1, (t - mulai) / lama)) : 1, e = HALUS(k);
      for (const q in tuju) v[q] = dari[q] + (tuju[q] - dari[q]) * e;
      gb.gambar(v, pilih);
      if (k >= 1) tuju = null;
    }
    if (gb.hidup) gb.hidup(kala, v, pilih);
    if (tuju || (gb.hidup && !jeda)) jalan = requestAnimationFrame(bingkai); else akhir = 0;
  }
  const mulaiLagi = () => { if (!jalan) jalan = requestAnimationFrame(bingkai); };
  function arah(langsung) {
    const t = gb.nilai(L()[i].id, pilih), ms = L()[i].ms || 1100;
    if (!v) v = Object.assign({}, t);
    dari = Object.assign({}, v); tuju = t; mulai = performance.now(); lama = langsung || tenang ? 0 : ms;
    if (!lama) { Object.assign(v, t); gb.gambar(v, pilih); if (gb.hidup) gb.hidup(kala, v, pilih); tuju = null; }
    mulaiLagi();
  }
  function segarJeda() { el.classList.toggle('an--jeda', jeda); tbJeda.setAttribute('aria-label', jeda ? 'Jalankan gerakan' : 'Jeda gerakan'); tbJeda.title = jeda ? 'Jalankan gerakan' : 'Jeda gerakan'; isi(tbJeda, ikon(jeda ? 'main' : 'jeda', 18)); }

  /* ---------- Langkah dan pilihan ----------
     Tombolnya dibuat sekali lalu hanya ditandai ulang, supaya fokus papan ketik dan letak geserannya tidak hilang */
  const tandai = (b, k, v) => { if (v == null) b.removeAttribute(k); else b.setAttribute(k, v); };
  function segarTeks() {
    // semua langkah ditumpuk di satu petak, jadi tinggi teksnya tidak berubah-ubah saat diketuk
    isi(teks, L().map((x, n) => h('div', { class: 'an-l', 'aria-hidden': n === i ? null : 'true' }, h('h3', { id: n === i ? id + '-j' : null }, isiTeks(x.j, pilih)), h('p', null, isiTeks(x.t, pilih)))));
    if (maju.children.length !== L().length) isi(maju, L().map((x, n) => h('li', null, h('button', { type: 'button', class: 'an-titik', onclick: () => ke(n) }))));
    L().forEach((x, n) => { const b = maju.children[n].firstChild; tandai(b, 'aria-label', 'Langkah ' + (n + 1) + ': ' + isiTeks(x.j, pilih)); tandai(b, 'aria-current', n === i ? 'step' : null); tandai(b, 'data-lewat', n < i ? '' : null); });
    if (rinci) isi(rinci, A.rinci(pilih));
    const habis = i >= L().length - 1;
    kiri.disabled = i === 0;
    isi(kanan, h('span', null, habis ? 'Ulangi' : 'Lanjut'), ikon(habis ? 'putar' : 'kanan'));
  }
  const pil = [], dok = o.dokter && A.langkah.find(x => x.dok);   // pil: [kunci, nilai, tombol]
  const tbDok = dok && h('button', { type: 'button', class: 'pil an-dok', onclick: () => { const kini = L()[i].id; rahasia = !rahasia; i = Math.max(0, L().findIndex(x => (rahasia ? x.dok : x.id === kini))); segarOpsi(); segarTeks(); arah(); }, title: dok.j });
  isi(opsi, (o.tanpaOpsi ? [] : A.opsi || []).map(q => h('div', { class: 'an-o', role: 'group', 'aria-label': q.l }, q.diam ? null : h('span', { class: 'an-ol' }, q.l), h('div', { class: 'pils' + (q.geser ? ' pils--geser' : '') }, q.p.map(([n, l]) => { const b = h('button', { type: 'button', class: 'pil', onclick: () => ubah(q.k, n) }, l); pil.push([q.k, n, b]); return b; })))), tbDok, gb.ekstra);   // ekstra: tombol milik adegan, mis. bunyi tempo
  opsi.hidden = !opsi.children.length;
  function segarOpsi() {
    pil.forEach(([k, n, b]) => {
      const on = pilih[k] === n; tandai(b, 'aria-pressed', on ? 'true' : 'false');
      const g = b.parentNode; if (on && g.scrollWidth > g.clientWidth) g.scrollLeft = Math.max(0, Math.min(b.offsetLeft - g.offsetLeft - 12, Math.max(g.scrollLeft, b.offsetLeft - g.offsetLeft + b.offsetWidth + 12 - g.clientWidth)));   // yang terpilih tetap terlihat di baris yang bisa digeser
    });
    if (tbDok) { tandai(tbDok, 'aria-pressed', rahasia ? 'true' : 'false'); tbDok.textContent = rahasia ? 'Sembunyikan langkah lanjutan' : 'Langkah lanjutan (dokter)'; }   // nama langkahnya tidak ditulis, karena layarnya bisa sedang dilihat keluarga
  }
  function ubah(k, n) { pilih[k] = n; segarOpsi(); segarTeks(); arah(); if (satu) kabar.textContent = isiTeks(L()[i].j, pilih); if (o.saatPilih) o.saatPilih(Object.assign({}, pilih)); }
  function ke(n) {
    i = Math.max(0, Math.min(L().length - 1, n));
    segarTeks(); arah();
    kabar.textContent = isiTeks(L()[i].j, pilih) + '. ' + isiTeks(L()[i].t, pilih);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(x => { tampak = x[x.length - 1].isIntersecting; el.classList.toggle('an--diam', !tampak); if (tampak) mulaiLagi(); }).observe(pg);
  const kembali = () => { if (!el.isConnected) document.removeEventListener('visibilitychange', kembali); else if (!document.hidden) mulaiLagi(); };
  document.addEventListener('visibilitychange', kembali);
  if (A.diam || (tenang && !gb.hidup)) tbJeda.hidden = true;   // tidak ada yang bergerak terus
  segarJeda(); segarTeks(); segarOpsi(); arah(true);
  requestAnimationFrame(segarOpsi);   // lebarnya baru diketahui sesudah dipasang
  return { el, nav, ke, get langkah() { return L()[i].id; }, get pilihan() { return Object.assign({}, pilih); }, tutup() { cancelAnimationFrame(jalan); jalan = 0; document.removeEventListener('visibilitychange', kembali); } };
}
