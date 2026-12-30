/* Halaman Alat: semua alat hitung, kartu skor, kartu obat, dan tabel guideline.
   Mulai dari daftarnya. Di komputer, alat yang dipilih muncul di kanan daftar, dan garis di antaranya bisa digeser. */
import { $, h, isi, ikon, toast, layarHP, tombolBeranda, pembatas } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { setelan, simpanSetelan, teksBed } from '../setelan.js';
import { sisipAkhir } from '../mesin/catatan.js';
import { normTeks, tglText } from '../mesin/teks.js';
import { ALAT, alatById } from './alat-daftar.js';
import { daftarKartu, isiKartu, segarkanKartu } from './kartu.js';
import { bisaUlang } from '../awan.js';
import { ke } from '../rute.js';

// Masuk ke catatan bed dari luar halaman CPPT
export function masukKeBed(b, bag, baris, nama) {
  const lama = { t: b.t, ed: b.ed }, r = sisipAkhir(teksBed(b), bag, baris);
  b.t = r.t; b.ed = true; b.ubah = Date.now(); simpan();
  toast(nama + ' masuk ke ' + b.nama + ', bagian ' + bag, { aksi: { label: 'Buka catatan', fn: () => { S.data.aktif = b.id; simpan(); ke('cppt'); } } });
  return lama;
}
export function buat(arg) {
  const D = S.data, daftar = h('div', { class: 'al-daftar' }), rinci = h('section', { class: 'al-rinci', 'aria-live': 'off' }), cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari skor, obat, alat…', 'aria-label': 'Cari alat dan kartu', autocomplete: 'off', enterkeyhint: 'search' }), kotak = h('div', { class: 'al-isi' }), untuk = h('div', { class: 'al-untuk' });
  let kini = arg, K = null, gagal = '', memuat = false, gulir = 0;
  const bed = () => D.bed.find(b => b.id === D.alat._bed && b.ed) || null;
  const ctx = () => { const b = bed(); return b ? { teks: () => teksBed(b), alat: b.alat, simpan, bed: b.nama, masuk: (bag, baris, nama) => masukKeBed(b, bag, baris, nama) } : { teks: () => '', alat: D.alat, simpan, bed: null, masuk: null }; };
  function gambarUntuk() {
    const B = D.bed.filter(b => b.ed);
    isi(untuk, B.length ? [h('span', { class: 'al-untuk-l', id: 'al-u' }, 'Data dari'), h('div', { class: 'pils', role: 'group', 'aria-labelledby': 'al-u' }, [{ id: null, nama: 'Isi sendiri' }].concat(B).map(b => h('button', { type: 'button', class: 'pil', 'aria-pressed': (bed() ? bed().id : null) === b.id ? 'true' : 'false', onclick: () => { D.alat._bed = b.id; simpan(); gambarUntuk(); buka(el.dataset.arg ? kini : ''); } }, b.nama)))] : null);
  }
  const tautan = (href, ik, nama, ket, on) => h('li', null, h('a', { class: 'al-a', href, 'aria-current': on ? 'page' : null }, ikon(ik), h('span', null, h('b', null, nama), ket ? h('small', null, ket) : null)));
  function gambarDaftar() {
    const q = normTeks(cari.value).trim(), cocok = t => !q || q.split(' ').every(w => t.indexOf(w) >= 0);
    const A = ALAT.filter(a => cocok(normTeks(a.nama + ' ' + a.ket + ' ' + a.kata))), kk = K ? K.filter(k => cocok(k.cari)) : [], brs = k => tautan('#kartu-' + k.kode, k.jenis === 'obat' ? 'obat' : k.jenis === 'tabel' ? 'tugas' : k.jenis === 'istilah' ? 'edukasi' : 'kartu', k.judul, k.kat, kini === 'kartu-' + k.kode);
    const G = (j, L) => (L.length ? h('section', null, h('h2', null, j), h('ul', { class: 'al-kartu' }, L.map(brs))) : null), smt = !q && K ? K.filter(k => setelan.sematan.indexOf(k.kode) >= 0) : [];
    isi(kotak, A.length ? h('section', null, h('h2', { class: 'luar-layar' }, 'Alat hitung'), h('ul', { class: 'al-alat' }, A.map(a => tautan('#alat-' + a.id, a.ikon, a.nama, a.ket, kini === a.id)))) : null,
      G('Disematkan', smt), G('Skor klinis', kk.filter(k => k.jenis === 'skor')), G('Obat, elektrolit, dan cairan', kk.filter(k => k.jenis === 'obat')), G('Ringkasan guideline', kk.filter(k => k.jenis === 'tabel' || k.jenis === 'istilah')),
      K && !A.length && !kk.length ? h('p', { class: 'kosong-besar' }, 'Tidak ada yang cocok dengan “' + cari.value.trim() + '”. Coba kata lain, misalnya nama obat atau kode skor.') : null,
      !K ? h('p', { class: 'kosong-besar' }, gagal || 'Memuat kartu…') : h('p', { class: 'al-doc' }, 'Kartu dari Doc skor, per ' + tglText(new Date(K.per)) + '. ', bisaUlang('kartu') ? h('button', { type: 'button', class: 'taut', disabled: memuat, onclick: segar }, memuat ? 'Memuat ulang…' : 'Muat ulang dari Doc') : null));
  }
  async function segar() {
    memuat = true; gambarDaftar();
    try { await segarkanKartu(); K = await daftarKartu(); toast('Kartu dimuat ulang dari Doc'); } catch (e) { toast('Belum bisa memuat ulang: ' + e.message + '. Kartu yang ada tetap dipakai.', { galat: true }); }
    memuat = false;
    if (kotak.isConnected) gambarDaftar();
  }
  async function buka(arg) {
    const a = arg || '', dulu = kini, wadah = layarHP() ? $('#isi') : daftar;
    if (a && !el.dataset.arg) gulir = wadah.scrollTop;   // letak daftar diingat, supaya kembali ke tempat yang sama
    kini = a;
    el.dataset.arg = a ? '1' : '';
    gambarDaftar();
    const on = $('.al-a[aria-current]', kotak);
    if (!a) {
      isi(rinci); wadah.scrollTop = gulir;
      const asal = dulu && $('.al-a[href="#' + (/^kartu-/.test(dulu) ? '' : 'alat-') + dulu + '"]', kotak);
      if (asal) asal.focus({ preventScroll: true });
      return;
    }
    if (on && !layarHP()) on.scrollIntoView({ block: 'nearest' });
    const alat = alatById(a);
    let judul = '', badan = null, k = null;
    if (alat) { const m = await alat.muat(); if (kini !== a || S.terkunci) return; judul = alat.nama; badan = m.buat(ctx()); }
    else if (/^kartu-/.test(a)) {
      if (!K) try { K = await daftarKartu(); } catch (e) { gagal = 'Kartu tidak termuat.'; }
      if (kini !== a || S.terkunci) return;
      k = K && K.find(x => 'kartu-' + x.kode === a);
      if (k) { judul = k.judul; badan = isiKartu(k, ctx()); }
    }
    if (!badan) { judul = 'Tidak ditemukan'; badan = h('p', { class: 'kosong-besar' }, 'Alat atau kartu ini tidak ada. ', h('a', { href: '#alat' }, 'Lihat semua')); }
    const smt = () => setelan.sematan.indexOf(k.kode) >= 0, sematkan = k ? h('button', { type: 'button', class: 'pil', 'aria-pressed': smt() ? 'true' : 'false', onclick: () => { const i = setelan.sematan.indexOf(k.kode); if (i >= 0) setelan.sematan.splice(i, 1); else setelan.sematan.push(k.kode); simpanSetelan(); sematkan.setAttribute('aria-pressed', smt() ? 'true' : 'false'); isi(sematkan, smt() ? 'Disematkan' : 'Sematkan'); gambarDaftar(); } }, smt() ? 'Disematkan' : 'Sematkan') : null;
    const jd = h('h2', { tabindex: '-1' }, judul);
    isi(rinci, h('div', { class: 'al-kop' }, h('a', { class: 'tb tb--ikon tb--polos al-balik', href: '#alat', 'aria-label': 'Semua alat' }, ikon('kiri')), jd, sematkan, h('a', { class: 'tb tb--ikon tb--polos al-tutup', href: '#alat', 'aria-label': 'Tutup ' + judul, title: 'Tutup, kembali ke daftar' }, ikon('tutup'))), badan);
    rinci.scrollTop = 0;
    if (layarHP()) { scrollTo(0, 0); $('#isi').scrollTop = 0; }
    if (arg) jd.focus({ preventScroll: true });
  }
  cari.addEventListener('input', gambarDaftar);
  isi(daftar, untuk, h('div', { class: 'al-cari' }, cari), kotak);
  const wadahAl = h('div', { class: 'al-badan' }, daftar);
  wadahAl.append(pembatas(wadahAl, 'alat', { awal: 0.34, kiri: 210, kanan: 360, label: 'Lebar daftar alat' }), rinci);
  const el = h('section', { class: 'hl hl--tinta al' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Alat')), wadahAl);
  return {
    el, arahkan: buka,
    masuk() { gambarUntuk(); buka(arg); daftarKartu().then(x => { K = x; if (kotak.isConnected) { gambarDaftar(); } }, () => { gagal = 'Kartu tidak termuat. Periksa internet, lalu buka lagi.'; if (kotak.isConnected) gambarDaftar(); }); }
  };
}
