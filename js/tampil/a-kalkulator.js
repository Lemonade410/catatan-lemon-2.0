/* Kalkulator obat sebagai alat sendiri: cari obatnya, lalu hitung mL, tablet, tetes, atau mL/jam dari sediaannya.
   Tanpa obat pun bisa: sediaannya diketik sendiri. Hitungannya sama dengan kalkulator di dalam tiap obat. */
import { h, isi, taruh, isian, dataPasien, kolomData, papan, numv } from './alat-pakai.js';
import { cariObat, sediaanObat, ringkasObat } from './a-dosis.js';
import { kalkulator } from './kalk-obat.js';
import { slugObat } from '../mesin/obat.js';
import { BB_MAKS } from '../mesin/bb.js';

export function buat(ctx) {
  const st = isian(ctx, 'kalkulator', { q: '', pilih: null, o: {} }), D = dataPasien(ctx), p = papan(ctx.simpan);
  const bb = () => { const v = numv(D.get('bb')); return v > 0 && v <= BB_MAKS ? v : null; };
  const cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari obat, mis. seftriakson', 'aria-label': 'Cari obat untuk dihitung', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', value: st.q });
  const daftar = h('div', { class: 'ob' }), tempat = h('div');
  const pilih = n => { st.pilih = n; st.q = n || ''; cari.value = st.q; ctx.simpan(); gambar(); };
  cari.addEventListener('input', () => { st.q = cari.value; st.pilih = null; ctx.simpan(); gambar(); });
  function gambar() {
    const q = st.q.trim();
    if (st.pilih !== null) { isi(daftar); pasang(); return; }
    isi(tempat);
    if (!q) { isi(daftar, h('button', { type: 'button', class: 'taut', onclick: () => pilih('') }, 'Hitung tanpa memilih obat')); return; }
    const L = cariObat(q).slice(0, 8);
    isi(daftar, L.length ? L.map(({ o }) => h('button', { type: 'button', class: 'ob-pilih', onclick: () => pilih(o.n) }, h('b', null, o.n), h('small', null, sediaanObat(o).map(s => s.t).join(', ') || 'sediaan belum terbaca'))) : h('p', { class: 'kosong-besar' }, 'Tidak ada obat yang cocok. Coba nama generiknya.'));
  }
  function pasang() {
    const o = st.pilih ? (cariObat(st.pilih).find(d => d.o.n === st.pilih) || {}).o : null, k = o ? slugObat(o.n) : '_', q = papan(ctx.simpan);
    taruh(tempat, [o ? h('p', { class: 'ket' }, ringkasObat(o, 'semua', null, null), ' ', h('a', { href: '#alat-dosis' }, 'Lihat dosisnya')) : h('p', { class: 'ket' }, 'Ketik kekuatan sediaannya di "Sediaan lain".'),
      kalkulator(q, st.o[k] || (st.o[k] = {}), { nama: o ? o.n.replace(/ \(.*\)$/, '') : 'Obat', sediaan: o ? sediaanObat(o) : [], bb, masuk: ctx.masuk ? t => ctx.masuk('P', [t], 'Kalkulator obat') : null }),
      h('button', { type: 'button', class: 'taut', onclick: () => pilih(null) }, 'Ganti obat')]);
    p.tambah(() => q.segar());
  }
  gambar();
  return h('div', { class: 'alat alat--obat' }, kolomData(p, D, ['bb', 'umur']), cari, daftar, tempat);
}
