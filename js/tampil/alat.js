/* Halaman Alat: alat hitung, obat dan dosis, EKG, ringkasan guideline, kartu skor, dan kartu obat.
   Mulai dari daftarnya. Di komputer, alat yang dipilih muncul di kanan daftar, dan garis di antaranya bisa digeser. */
import { $, h, isi, ikon, toast, layarHP, tombolBeranda, pembatas } from '../ui.js';
import { S, simpan, laci, K as KUNCI } from '../simpan.js';
import { setelan, simpanSetelan, teksBed } from '../setelan.js';
import { sisipAkhir } from '../mesin/catatan.js';
import { normTeks, tglText } from '../mesin/teks.js';
import { ALAT, alatById } from './alat-daftar.js';
import { daftarKartu, isiKartu, segarkanKartu, KEL } from './kartu.js';
import { KEL_SKOR } from '../data/skor-tambahan.js';
import { bisaUlang } from '../awan.js';
import { ke } from '../rute.js';

// Masuk ke catatan bed dari luar halaman CPPT
export function masukKeBed(b, bag, baris, nama) {
  const lama = { t: b.t, ed: b.ed }, r = sisipAkhir(teksBed(b), bag, baris, bag === 'P' && baris.length === 1);   // terapi: satu baris per obat, tanpa baris kosong
  b.t = r.t; b.ed = true; b.ubah = Date.now(); simpan();
  toast(nama + ' masuk ke ' + b.nama + ', bagian ' + bag, { aksi: { label: 'Buka catatan', fn: () => { S.data.aktif = b.id; simpan(); ke('cppt'); } } });
  return lama;
}
// Kelompok skor yang sedang dibuka, diingat di perangkat ini
const terbuka = () => (laci.baca(KUNCI.tata) || {}).skor || [], bukaKel = (x, on) => { const t = laci.baca(KUNCI.tata) || {}, L = (t.skor || []).filter(y => y !== x); t.skor = on ? L.concat(x) : L; laci.tulis(KUNCI.tata, t); };
const SARING = [['', 'Semua'], ['hitung', 'Hitung'], ['obat', 'Obat'], ['ekg', 'EKG'], ['guideline', 'Guideline'], ['skor', 'Skor']], ALAT_OBAT = ['dosis', 'pompa', 'cairan'];
export function buat(arg) {
  const D = S.data, daftar = h('div', { class: 'al-daftar' }), rinci = h('section', { class: 'al-rinci', 'aria-live': 'off' }), cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari obat, EKG, guideline, skor…', 'aria-label': 'Cari obat, EKG, guideline, skor, dan alat', autocomplete: 'off', enterkeyhint: 'search' }), kotak = h('div', { class: 'al-isi' }), untuk = h('div', { class: 'al-untuk' });
  const saring = h('div', { class: 'pils pils--geser al-saring', role: 'group', 'aria-label': 'Tampilkan' }, SARING.map(([id, l]) => { const b = h('button', { type: 'button', class: 'pil pil--kecil', onclick: () => { D.alat._saring = D.alat._saring === id ? '' : id; simpan(); if (id === 'ekg') muatCari(); gambarDaftar(); } }, l); b.dataset.k = id; return b; }));
  let kini = arg, K = null, O = null, E = null, gagal = '', memuat = false, gulir = 0, gulirEkg = 0;   // K kartu, O obat, E EKG
  const bed = () => D.bed.find(b => b.id === D.alat._bed && b.ed) || null;
  const ctx = () => { const b = bed(); return b ? { teks: () => teksBed(b), alat: b.alat, simpan, bed: b.nama, masuk: (bag, baris, nama) => masukKeBed(b, bag, baris, nama) } : { teks: () => '', alat: D.alat, simpan, bed: null, masuk: null }; };
  function gambarUntuk() {
    const B = D.bed.filter(b => b.ed);
    isi(untuk, B.length ? [h('span', { class: 'al-untuk-l', id: 'al-u' }, 'Data dari'), h('div', { class: 'pils', role: 'group', 'aria-labelledby': 'al-u' }, [{ id: null, nama: 'Isi sendiri' }].concat(B).map(b => h('button', { type: 'button', class: 'pil', 'aria-pressed': (bed() ? bed().id : null) === b.id ? 'true' : 'false', onclick: () => { D.alat._bed = b.id; simpan(); gambarUntuk(); buka(el.dataset.arg ? kini : ''); } }, b.nama)))] : null);
  }
  const tautan = (href, ik, nama, ket, on) => h('li', null, h('a', { class: 'al-a', href, 'aria-current': on ? 'page' : null }, ikon(ik), h('span', null, h('b', null, nama), ket ? h('small', null, ket) : null)));
  function gambarDaftar() {
    const q = normTeks(cari.value).trim(), cocok = t => !q || q.split(' ').every(w => t.indexOf(w) >= 0), sr = D.alat._saring || '', boleh = id => !sr || sr === id;
    for (const b of saring.children) b.setAttribute('aria-pressed', sr === b.dataset.k ? 'true' : 'false');
    const A = ALAT.filter(a => (sr === 'obat' ? ALAT_OBAT.indexOf(a.id) >= 0 : sr === 'ekg' ? a.id === 'ekg' || a.id === 'irama' : sr === 'hitung' ? a.id !== 'ekg' && !a.gerak : !sr) && cocok(normTeks(a.nama + ' ' + a.ket + ' ' + a.kata))), kk = K ? K.filter(k => cocok(k.cari)) : [];
    const brs = k => tautan('#kartu-' + k.kode, k.jenis === 'obat' ? 'obat' : k.jenis === 'tabel' ? 'tugas' : k.jenis === 'istilah' ? 'edukasi' : 'kartu', k.judul, k.kat, kini === 'kartu-' + k.kode);
    const G = (j, L) => (L.length ? h('section', null, h('h2', null, j), h('ul', { class: 'al-kartu' }, L.map(brs))) : null), smt = !q && !sr && K ? K.filter(k => setelan.sematan.indexOf(k.kode) >= 0) : [];
    // Skor: dilipat per bidang, dengan nama isinya di bawah judul. Satu skor bisa ada di dua bidang
    const kel = (x, L) => { const on = L.some(k => kini === 'kartu-' + k.kode), d = h('details', { class: 'al-lipat', open: on || terbuka().indexOf(x) >= 0 || null }, h('summary', null, h('span', null, h('b', null, x), h('small', null, L.map(k => k.nama).join(', '))), h('em', null, L.length), ikon('bawah', 18)), h('ul', { class: 'al-kartu' }, L.map(brs))); d.addEventListener('toggle', () => { if (d.open !== (terbuka().indexOf(x) >= 0) && d.isConnected) bukaKel(x, d.open); }); return d; };
    const gl = boleh('guideline') ? kk.filter(k => k.jenis === 'tabel') : [], ist = boleh('guideline') ? kk.filter(k => k.jenis === 'istilah') : [], skor = boleh('skor') ? kk.filter(k => k.jenis === 'skor') : [], ob = boleh('obat') ? kk.filter(k => k.jenis === 'obat') : [];
    // Nama obat baru dicari setelah ada yang diketik; daftar lengkapnya ada di "Obat dan dosis"
    const dapat = q && O && boleh('obat') ? O.cariObat(cari.value) : [], tampil = dapat.slice(0, 8), ringkas = tampil.length ? O.peringkas(ctx()) : null;
    // Topik EKG: muncul setelah ada yang diketik, atau seluruhnya bila pilihan EKG ditekan
    const ek = E && boleh('ekg') && (q || sr) ? E.cariEkg(cari.value) : [], ekT = sr ? ek : ek.slice(0, 6);
    isi(kotak, A.length ? h('section', null, h('h2', { class: 'luar-layar' }, 'Alat hitung'), h('ul', { class: 'al-alat' }, A.map(a => tautan('#alat-' + a.id, a.ikon, a.nama, a.ket, kini === a.id || a.id === 'ekg' && /^ekg-/.test(kini))))) : null,
      tampil.length ? h('section', null, h('h2', null, 'Dosis obat'), h('ul', { class: 'al-kartu' }, tampil.map(d => tautan('#obat-' + d.slug, 'obat', d.o.n, ringkas(d.o), kini === 'obat-' + d.slug))), dapat.length > tampil.length ? h('p', { class: 'ket' }, h('a', { href: '#alat-dosis', onclick: () => { const x = D.alat._bed && bed() ? bed().alat : D.alat; x.dosis = Object.assign(x.dosis || {}, { q: cari.value.trim(), kel: '' }); } }, 'Lihat ' + dapat.length + ' obat yang cocok')) : null) : null,
      ekT.length ? h('section', null, h('h2', null, 'Topik EKG'), q ? h('ul', { class: 'al-kartu ek-l' }, ekT.map(e => E.barisEkg(e, kini === 'ekg-' + e.id))) : E.kelompokEkg(ekT, kini), ek.length > ekT.length ? h('p', { class: 'ket' }, h('a', { href: '#alat-ekg', onclick: () => { const x = D.alat._bed && bed() ? bed().alat : D.alat; x.ekg = Object.assign(x.ekg || {}, { q: cari.value.trim(), kel: '' }); } }, 'Lihat ' + ek.length + ' topik yang cocok')) : null) : null,
      G('Disematkan', smt),
      gl.length ? h('section', null, h('h2', null, 'Ringkasan guideline'), KEL.map(x => { const L = gl.filter(k => k.kel === x); return L.length ? [h('h3', { class: 'al-kel' }, x), h('ul', { class: 'al-kartu' }, L.map(brs))] : null; })) : null,
      skor.length ? (q ? G('Skor klinis', skor) : h('section', null, h('h2', null, 'Skor klinis'), h('div', { class: 'al-lipatan' }, KEL_SKOR.concat('Lain').map(x => { const L = skor.filter(k => k.kel.indexOf(x) >= 0); return L.length ? kel(x, L) : null; })))) : null,
      G('Kartu obat, elektrolit, dan cairan', ob), G('Glosarium', ist),
      K && !A.length && !kk.length && !dapat.length && !ek.length ? h('p', { class: 'kosong-besar' }, 'Tidak ada yang cocok dengan “' + cari.value.trim() + '”. Coba kata lain, misalnya nama obat atau kode skor.')
        : K && q && sr && !A.length && !dapat.length && !ek.length && !gl.length && !ist.length && !skor.length && !ob.length ? h('p', { class: 'kosong-besar' }, 'Tidak ada di pilihan ini. ', h('button', { type: 'button', class: 'taut', onclick: () => { D.alat._saring = ''; simpan(); gambarDaftar(); } }, 'Cari di semua')) : null,
      !K ? h('p', { class: 'kosong-besar' }, gagal || 'Memuat kartu…') : h('p', { class: 'al-doc' }, 'Kartu dari Doc skor per ' + tglText(new Date(K.per)) + ', ditambah skor dan guideline yang sumbernya tertulis di kartunya. ', bisaUlang('kartu') ? h('button', { type: 'button', class: 'taut', disabled: memuat, onclick: segar }, memuat ? 'Memuat ulang…' : 'Muat ulang dari Doc') : null));
  }
  async function segar() {
    memuat = true; gambarDaftar();
    try { await segarkanKartu(); K = await daftarKartu(); toast('Kartu dimuat ulang dari Doc'); } catch (e) { toast('Belum bisa memuat ulang: ' + e.message + '. Kartu yang ada tetap dipakai.', { galat: true }); }
    memuat = false;
    if (kotak.isConnected) gambarDaftar();
  }
  async function buka(arg) {
    const a = arg || '', dulu = kini, wadah = layarHP() ? $('#isi') : daftar, topik = /^ekg-/.test(a), wadahR = layarHP() ? $('#isi') : rinci;
    if (dulu === 'ekg' && topik) gulirEkg = wadahR.scrollTop;   // letak di daftar topik EKG
    if (a && !el.dataset.arg) gulir = wadah.scrollTop;   // letak daftar diingat, supaya kembali ke tempat yang sama
    kini = a;
    el.dataset.arg = a ? '1' : '';
    gambarDaftar();
    const on = $('.al-a[aria-current]', kotak);
    if (!a) {
      isi(rinci); wadah.scrollTop = gulir;
      const asal = dulu && $('.al-a[href="#' + (/^(?:kartu|obat|ekg)-/.test(dulu) ? '' : 'alat-') + dulu + '"]', kotak);
      if (asal) asal.focus({ preventScroll: true });
      return;
    }
    if (on && !layarHP()) on.scrollIntoView({ block: 'nearest' });
    const alat = alatById(/^obat-/.test(a) ? 'dosis' : topik ? 'ekg' : a);
    let judul = '', badan = null, k = null, tp = null;
    if (alat) { const m = await alat.muat(); if (kini !== a || S.terkunci) return; tp = topik ? m.topikEkg(a.slice(4)) : null; if (!topik || tp) { judul = tp ? tp.n : alat.nama; badan = m.buat(Object.assign(ctx(), { obat: /^obat-/.test(a) ? a.slice(5) : '', ekg: tp ? tp.id : '' })); } }
    else if (/^kartu-/.test(a)) {
      if (!K) try { K = await daftarKartu(); } catch (e) { gagal = 'Kartu tidak termuat.'; }
      if (kini !== a || S.terkunci) return;
      k = K && K.find(x => 'kartu-' + x.kode === a);
      if (k) { judul = k.judul; badan = isiKartu(k, ctx()); }
    }
    if (!badan) { judul = 'Tidak ditemukan'; badan = h('p', { class: 'kosong-besar' }, 'Alat atau kartu ini tidak ada. ', h('a', { href: '#alat' }, 'Lihat semua')); }
    const smt = () => setelan.sematan.indexOf(k.kode) >= 0, sematkan = k ? h('button', { type: 'button', class: 'pil', 'aria-pressed': smt() ? 'true' : 'false', onclick: () => { const i = setelan.sematan.indexOf(k.kode); if (i >= 0) setelan.sematan.splice(i, 1); else setelan.sematan.push(k.kode); simpanSetelan(); sematkan.setAttribute('aria-pressed', smt() ? 'true' : 'false'); isi(sematkan, smt() ? 'Disematkan' : 'Sematkan'); gambarDaftar(); } }, smt() ? 'Disematkan' : 'Sematkan') : null;
    const jd = h('h2', { tabindex: '-1' }, judul);
    isi(rinci, h('div', { class: 'al-kop' }, h('a', { class: 'tb tb--ikon tb--polos al-balik' + (tp ? ' al-balik--topik' : ''), href: tp ? '#alat-ekg' : '#alat', 'aria-label': tp ? 'Semua topik EKG' : 'Semua alat', title: tp ? 'Semua topik EKG' : null }, ikon('kiri')), jd, sematkan, h('a', { class: 'tb tb--ikon tb--polos al-tutup', href: '#alat', 'aria-label': 'Tutup ' + judul, title: 'Tutup, kembali ke daftar' }, ikon('tutup'))), badan);
    const pulang = a === 'ekg' && /^ekg-/.test(dulu);   // kembali dari satu topik: daftar di letak semula
    if (layarHP()) scrollTo(0, 0);
    wadahR.scrollTop = pulang ? gulirEkg : 0;
    const asal = pulang && $('.ek-a[href="#' + dulu + '"]', rinci);
    if (asal) asal.focus({ preventScroll: true }); else if (arg) jd.focus({ preventScroll: true });
  }
  cari.addEventListener('input', gambarDaftar);
  const muatCari = () => { const siap = () => { if (kotak.isConnected && (cari.value || D.alat._saring === 'ekg')) gambarDaftar(); }; if (!O) import('./a-dosis.js').then(m => { O = m; siap(); }, () => {}); if (!E) import('./a-ekg.js').then(m => { E = m; siap(); }, () => {}); };
  cari.addEventListener('focus', muatCari);
  isi(daftar, untuk, h('div', { class: 'al-cari' }, cari), saring, kotak);
  const wadahAl = h('div', { class: 'al-badan' }, daftar);
  wadahAl.append(pembatas(wadahAl, 'alat', { awal: 0.34, kiri: 210, kanan: 360, label: 'Lebar daftar alat' }), rinci);
  const el = h('section', { class: 'hl hl--tinta al' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Alat')), wadahAl);
  return {
    el, arahkan: buka,
    masuk() { gambarUntuk(); if (D.alat._saring === 'ekg') muatCari(); buka(arg); daftarKartu().then(x => { K = x; if (!kotak.isConnected) return; gambarDaftar(); const on = $('.al-a[aria-current]', kotak); if (on && !layarHP()) on.scrollIntoView({ block: 'nearest' }); }, () => { gagal = 'Kartu tidak termuat. Periksa internet, lalu buka lagi.'; if (kotak.isConnected) gambarDaftar(); }); }
  };
}
