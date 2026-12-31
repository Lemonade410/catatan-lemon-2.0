/* Laci "Sisip" di CPPT: template dan semua alat, dengan data pasien yang sudah terbaca dari catatannya. */
import { h, isi, ikon, tombol, lembar, lipat } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { setelan, tplIsi } from '../setelan.js';
import { JENIS } from '../data/template.js';
import { normTeks, clean, jamKini, jamTitik } from '../mesin/teks.js';
import { ALAT } from './alat-daftar.js';

/* o = { bed, teks(), ttv(), template(t, ganti), masuk(bag, baris, nama) } */
export function bukaSisip(o) {
  const b = o.bed, badan = h('div', { class: 'sisip' });
  const D = lembar('Sisip ke ' + b.nama, badan, { bentuk: 'laci', saatTutup: () => simpan() });
  const ctx = { teks: o.teks, alat: b.alat, simpan, bed: b.nama, masuk: (bag, baris, nama) => { D.tutup('senyap'); o.masuk(bag, baris, nama); } };
  const balik = () => tombol('Semua', daftar, { ikon: 'kiri', kelas: 'tb--polos sisip-balik' });
  function daftar() {
    D.judul('Sisip ke ' + b.nama);
    const cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari template, skor, obat…', 'aria-label': 'Cari', autocomplete: 'off', enterkeyhint: 'search' }), kotak = h('div', { class: 'tumpuk' });
    const T = setelan.tpl.list.filter(t => t.jenis !== 'catatan'), P = setelan.tpl.list.filter(t => t.jenis === 'catatan');
    const brsT = t => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => { D.tutup('senyap'); o.template({ nama: t.nama, isi: tplIsi(t.isi), bag: t.bag }, false); } }, h('span', null, h('b', null, t.nama), h('small', null, t.ket || clean(t.isi).split('\n').slice(0, 2).join(', ').slice(0, 80)))));
    const brsA = a => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => alat(a) }, ikon(a.ikon), h('span', null, h('b', null, a.nama), h('small', null, a.ket))));
    let K = null, O = null, E = null;
    const gambar = () => {
      const q = normTeks(cari.value).trim(), cocok = t => !q || q.split(' ').every(w => t.indexOf(w) >= 0);
      const t1 = T.filter(t => cocok(normTeks(t.nama + ' ' + t.ket + ' ' + JENIS[t.jenis]))), a1 = ALAT.filter(a => cocok(normTeks(a.nama + ' ' + a.ket + ' ' + a.kata))), o1 = q && O ? O.cariObat(cari.value).slice(0, 6) : [], e1 = q && E ? E.cariEkg(cari.value).slice(0, 5) : [], ringkas = o1.length ? O.peringkas(ctx) : null, k1 = q && K ? K.filter(k => cocok(k.cari)).slice(0, 14) : K ? K.filter(k => setelan.sematan.indexOf(k.kode) >= 0) : [];
      const ttv = cocok('ttv tanda vital jam sekarang'), brsV = h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => { D.tutup('senyap'); o.ttv(); } }, h('span', null, h('b', null, 'TTV jam sekarang'), h('small', null, 'TTV ' + jamTitik(jamKini()) + ' WIB, BP, HR, RR, Temp, SpO2'))));
      isi(kotak, a1.length ? [h('h3', null, 'Alat'), h('ul', { class: 'menu-l menu-l--dua' }, a1.map(brsA))] : null,
        o1.length ? [h('h3', null, 'Dosis obat'), h('ul', { class: 'menu-l' }, o1.map(d => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => alat(ALAT.find(a => a.id === 'dosis'), d.slug) }, ikon('obat'), h('span', null, h('b', null, d.o.n), h('small', null, ringkas(d.o)))))))] : null,
        e1.length ? [h('h3', null, 'Topik EKG'), h('ul', { class: 'menu-l' }, e1.map(e => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => alat(ALAT.find(a => a.id === 'ekg'), e.id) }, ikon('ekg'), h('span', null, h('b', null, e.n), h('small', null, e.i))))))] : null,
        k1.length ? [h('h3', null, q ? 'Kartu' : 'Kartu disematkan'), h('ul', { class: 'menu-l' }, k1.map(k => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => kartu(k) }, ikon(k.jenis === 'obat' ? 'obat' : 'kartu'), h('span', null, h('b', null, k.judul), h('small', null, k.kat))))))] : null,
        t1.length || ttv ? [h('h3', null, 'Template'), h('ul', { class: 'menu-l menu-l--dua' }, ttv ? brsV : null, t1.map(brsT))] : null,
        !q ? lipat('Ganti seluruh isi catatan', false, h('p', { class: 'ket' }, 'Isi ' + b.nama + ' sekarang diganti; bisa diurungkan.'), h('ul', { class: 'menu-l' }, P.map(t => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => { D.tutup('senyap'); o.template({ nama: t.nama, isi: tplIsi(t.isi) }, true); } }, ikon('catatan'), h('span', null, h('b', null, t.nama), h('small', null, t.ket || 'isi catatan'))))))) : null,
        !a1.length && !o1.length && !e1.length && !k1.length && !t1.length && !ttv ? h('p', { class: 'kosong-besar' }, 'Tidak ada yang cocok dengan “' + cari.value.trim() + '”.') : null);
    };
    cari.addEventListener('input', gambar);
    isi(badan, cari, kotak);
    gambar();
    import('./kartu.js').then(m => m.daftarKartu()).then(x => { K = x; gambar(); }, () => {});
    import('./a-dosis.js').then(m => { O = m; if (cari.value) gambar(); }, () => {});
    import('./a-ekg.js').then(m => { E = m; if (cari.value) gambar(); }, () => {});
    D.badan.scrollTop = 0;
  }
  async function alat(a, pilih) {   // pilih: satu obat atau satu topik EKG
    D.judul(a.nama);
    isi(badan, balik(), h('p', { class: 'kosong-besar' }, 'Memuat…'));
    const m = await a.muat();
    if (!badan.isConnected || S.terkunci) return;
    D.badan.scrollTop = 0;
    const tp = a.id === 'ekg' && pilih ? m.topikEkg(pilih) : null;
    if (tp) D.judul(tp.n);
    isi(badan, tp ? tombol('Semua topik EKG', () => alat(a), { ikon: 'kiri', kelas: 'tb--polos sisip-balik' }) : balik(), m.buat(Object.assign({}, ctx, { obat: a.id === 'dosis' ? pilih || '' : '', ekg: tp ? tp.id : '' })));
  }
  async function kartu(k) { const m = await import('./kartu.js'); D.judul(k.judul); isi(badan, balik(), m.isiKartu(k, ctx)); D.badan.scrollTop = 0; }
  daftar();
  // tautan ke alat atau kartu lain dari dalam laci dibuka di laci ini juga
  badan.addEventListener('click', async e => {
    const l = e.target.closest && e.target.closest('a[href^="#alat-"],a[href^="#kartu-"],a[href^="#obat-"],a[href^="#ekg-"]');
    if (!l) return;
    e.preventDefault();
    const m = /^#(alat|kartu|obat|ekg)-(.+)$/.exec(l.getAttribute('href'));
    if (m[1] === 'obat') alat(ALAT.find(x => x.id === 'dosis'), m[2]);
    else if (m[1] === 'ekg') alat(ALAT.find(x => x.id === 'ekg'), m[2]);
    else if (m[1] === 'alat') { const a = ALAT.find(x => x.id === m[2]); if (a) alat(a); } else { const q = (await (await import('./kartu.js')).daftarKartu()).find(x => x.kode === m[2]); if (q) kartu(q); }
  });
}
