/* Kartu skor, kartu obat, ringkasan guideline, dan glosarium. Skor bisa diklik dan hasilnya masuk ke catatan. */
import { h, isi, ikon, tombol, papan, pilihan, centang, medan, hidup, salin, tebalkan } from '../ui.js';
import { isian, hasil, kakiAlat, rujukan } from './alat-dasar.js';
import { ISIAN, hitung, des } from '../data/isian.js';
import { TAMBAHAN, KEL_DOC_SKOR } from '../data/skor-tambahan.js';
import { GUIDELINE } from '../data/guideline.js';
import { SINGKATAN, SINGKATAN_EKG, singkatanDi } from '../data/singkatan.js';
import { topikGuideline } from '../data/sambung.js';
import { muatKartu, muatEdukasi, muatUlang } from '../awan.js';
import { normTeks } from '../mesin/teks.js';
import { sidikKartu, teksSkor, bacaMateri } from '../mesin/kartu.js';
import { TKMKB, BUKU_TKMKB } from '../data/tkmkb.js';

// Kelompok guideline, menurut urutan tampilnya. Kartu dari Doc belum punya kelompok, jadi ditulis di sini
export const KEL = ['Darurat', 'Jantung dan napas', 'Infeksi', 'Saraf dan kepala', 'Metabolik dan saluran cerna', 'Anak', 'Obstetri dan neonatus', 'Trauma dan gigitan', 'Lain', 'Rekomendasi TKMKB (audit BPJS)'];
// Topik buku TKMKB jadi kartu guideline juga: catatan singkat di baris, materi lengkapnya dilipat
export const kartuTkmkb = () => TKMKB.map(t => Object.assign({ kel: KEL[KEL.length - 1], acuan: BUKU_TKMKB + ', hal ' + t.hal, kat: 'TKMKB 2025, hal ' + t.hal, kurasi: false, kata: 'tkmkb bpjs audit klaim koding rekam medis' }, t));
const KEL_DOC = { 'gl-resusitasi': 'Darurat', 'gl-anafilaksis': 'Darurat', 'gl-sepsis': 'Infeksi', 'gl-ska': 'Jantung dan napas', 'gl-stroke': 'Saraf dan kepala', 'gl-kad': 'Metabolik dan saluran cerna', 'gl-elektrolit': 'Metabolik dan saluran cerna', 'gl-diare-anak': 'Anak' };
// Alat dan skor untuk kartu guideline yang isinya dari Doc
const LIHAT_DOC = { 'gl-resusitasi': [['#alat-resusitasi', 'Timer resusitasi']], 'gl-kad': [['#alat-elektrolit', 'Anion gap dan Na koreksi'], ['#alat-cairan', 'Hitung cairan']], 'gl-elektrolit': [['#alat-elektrolit', 'Na, Ca, dan anion gap']], 'gl-diare-anak': [['#alat-dehidrasi', 'Derajat dehidrasi'], ['#alat-cairan', 'Hitung cairan']] };
/* Kartu guideline dari Doc digabung dengan ringkasan di js/data/guideline.js. Kode yang sama: isi Doc yang dipakai, kecuali
   acuan di Doc masih edisi lama yang tertulis di "ganti", atau kartu di Doc belum berubah sejak ringkasannya ditulis ("sama") */
function gabungGuideline(tabel) {
  const L = tabel.map(k => Object.assign({ kel: KEL_DOC[k.kode] || 'Lain' }, k));
  GUIDELINE.forEach(g => { const i = L.findIndex(k => k.kode === g.kode); if (i < 0) L.push(g); else if (g.ganti ? L[i].acuan.indexOf(g.ganti) >= 0 : g.sama === sidikKartu(L[i])) L[i] = g; else if (g.lihat) L[i].lihat = g.lihat; });
  return L.map(k => Object.assign({ jenis: 'tabel', lihat: LIHAT_DOC[k.kode], kat: k.acuan.replace(/ \(KMK [^)]*\)/g, '') }, k)).concat(kartuTkmkb().map(k => Object.assign({ jenis: 'tabel' }, k))).sort((a, b) => KEL.indexOf(a.kel) - KEL.indexOf(b.kel));
}
// Semua kartu dalam satu daftar: { kode, judul, kat, jenis: 'skor' | 'obat' | 'tabel' | 'istilah', cari }
export async function daftarKartu() {
  const K = await muatKartu(), out = [];
  K.skor.map(k => Object.assign({ kel: KEL_DOC_SKOR[k.kode] || ['Lain'] }, k)).concat(TAMBAHAN.filter(t => !K.skor.some(k => k.kode === t.kode)).map(k => Object.assign({ wa: teksSkor(k) }, k))).forEach(k => out.push(Object.assign({ jenis: 'skor', nama: (k.isian || ISIAN[k.kode] || {}).nama || k.judul }, k)));
  K.obat.forEach(k => out.push(Object.assign({ jenis: 'obat' }, k)));
  gabungGuideline(K.tabel).forEach(k => out.push(k));
  if (K.istilah.length) out.push({ kode: 'istilah', judul: 'Glosarium singkatan', kat: 'Kepanjangan dan konversi satuan', jenis: 'istilah', istilah: K.istilah.concat(SINGKATAN.concat(SINGKATAN_EKG.filter(x => !SINGKATAN.some(y => y[0] === x[0]))).filter(x => !K.istilah.some(y => y[0].split(/[\s/(]+/).indexOf(x[0]) >= 0))).sort((a, b) => a[0].localeCompare(b[0], 'id')), konversi: K.konversi, tautan: K.tautan });
  out.forEach(k => { k.cari = normTeks([k.kode.replace(/-/g, ' '), k.judul, k.kat, k.singkatan, k.kata, k.untuk, k.jenis === 'skor' ? k.kel.join(' ') : '', k.jenis === 'obat' ? k.wa : '', k.jenis === 'tabel' ? k.kel + ' ' + k.baris.map(b => b.join(' ')).join(' ') + ' ' + (k.materi || '') : ''].join(' ')); });
  return Object.assign(out, { per: K.per });
}
// Teks kartu WA jadi susunan yang enak dibaca: judul tebal, butir, baris biasa
function bacaan(wa) {
  const el = h('div', { class: 'bacaan' });
  let ul = null;
  wa.split('\n').forEach((l, i) => {
    if (/^- /.test(l)) { if (!ul) { ul = h('ul'); el.append(ul); } ul.append(h('li', null, tebalkan(l.slice(2)))); return; }
    ul = null;
    if (!l) return;
    if (i === 0 && /^\*.*\*$/.test(l)) return;   // judul kartu sudah di atas
    const m = /^\*([^*]+)\*$/.exec(l);
    el.append(m ? h('h3', null, m[1]) : h('p', { class: /^Ref:/.test(l) ? 'ket' : null }, tebalkan(l)));
  });
  return el;
}
// Materi lengkap: judul bagian, paragraf, butir, tabel yang bisa digeser, dan catatan bila isi bukunya meragukan
const materiLengkap = teks => bacaMateri(teks).map(b => (b.t === 'judul' ? h('h3', null, b.x) : b.t === 'p' ? h('p', null, b.x) : b.t === 'catat' ? h('p', { class: 'awas' }, 'Catatan: ' + b.x)
  : b.t === 'butir' ? h('ul', null, b.L.map(x => h('li', null, x)))
    : h('div', { class: 'gl-tabel', tabindex: '0', role: 'region', 'aria-label': 'Tabel, geser ke samping' }, h('table', null, h('thead', null, h('tr', null, b.kop.map(x => h('th', { scope: 'col' }, x)))), h('tbody', null, b.baris.map(r => h('tr', null, r.map((x, i) => (i ? h('td', null, x) : h('th', { scope: 'row' }, x))))))))));
const daftarUl = (judul, L) => (L && L.length ? h('details', { class: 'lipat lipat--sumber' }, h('summary', null, h('span', null, judul), ikon('bawah', 18)), h('div', { class: 'lipat-isi' }, h('ul', null, L.map(x => h('li', null, rujukan(x)))))) : null);
// Kartu lain yang berhubungan dengan satu skor: yang ditulis di kartunya, ditambah guideline yang menunjuk ke skor itu
const terkait = k => (k.lihat || []).concat(GUIDELINE.filter(g => (g.lihat || []).some(x => x[0] === '#kartu-' + k.kode)).map(g => ['#kartu-' + g.kode, 'Guideline: ' + g.judul]));

// Materi keluarga yang sejalan dengan satu guideline. Judulnya dari Doc Edukasi, jadi menyusul sesudah materinya terbaca
function edukasiKartu(kode) {
  const T = topikGuideline(kode), el = h('div', { class: 'gl-ed' });
  if (!T.length) return null;
  muatEdukasi().then(x => isi(el, h('span', { class: 'ket' }, 'Edukasi keluarga'), h('div', { class: 'pils' }, T.map(id => x.topik.find(t => t.id === id)).filter(Boolean).map(t => h('a', { class: 'pil', href: '#edukasi-' + t.id }, ikon('edukasi', 17), t.judul)))), () => el.remove());
  return el;
}
export function isiKartu(k, ctx) {
  if (k.jenis === 'istilah') return h('div', { class: 'alat' }, h('h3', null, 'Konversi satuan'), h('ul', { class: 'polos' }, k.konversi.map(x => h('li', null, x))), h('h3', null, 'Singkatan'), h('dl', { class: 'istilah' }, k.istilah.map(x => h('div', null, h('dt', null, x[0]), h('dd', null, x[1])))), h('h3', null, 'Pedoman asli'), h('ul', { class: 'polos' }, k.tautan.map(x => h('li', null, h('a', { href: x[1], target: '_blank', rel: 'noopener' }, x[0])))));
  if (k.jenis === 'tabel') {
    const S = singkatanDi(k.baris.map(b => b.join(' ')).join(' ')), sumber = (k.sumber || []).map(x => h('li', null, x)).concat(k.url ? h('li', null, h('a', { href: k.url, target: '_blank', rel: 'noopener' }, 'Buka sumbernya')) : []);
    return h('div', { class: 'alat' }, h('p', { class: 'ket' }, 'Acuan: ' + k.acuan + '.'), edukasiKartu(k.kode),
      S.length ? h('p', { class: 'ket ket--singkatan' }, S.map(x => x[0] + ' = ' + x[1]).join('; ') + '.') : null,
      h('dl', { class: 'tabel-gl' }, k.baris.map(b => h('div', null, h('dt', null, b[0]), h('dd', null, b[1])))),
      k.ket && k.ket.length ? h('ul', { class: 'polos' }, k.ket.map(x => h('li', null, x))) : null,
      k.lihat && k.lihat.length ? h('div', { class: 'pils' }, k.lihat.map(x => h('a', { class: 'pil', href: x[0] }, x[1]))) : null,
      sumber.length ? h('details', { class: 'lipat lipat--sumber' }, h('summary', null, h('span', null, 'Sumber'), ikon('bawah', 18)), h('div', { class: 'lipat-isi' }, h('ul', null, sumber))) : null,
      k.materi ? h('details', { class: 'lipat lipat--materi' }, h('summary', null, h('span', null, 'Materi lengkap'), ikon('bawah', 18)), h('div', { class: 'lipat-isi bacaan' }, materiLengkap(k.materi))) : null,
      k.kurasi === false ? h('p', { class: 'awas' }, 'Belum dikurasi.') : null,
      h('p', { class: 'awas' }, 'Ringkasan untuk mengingat, bukan pengganti pedoman aslinya. Ikuti protokol RS dan DPJP.'),
      h('div', { class: 'kaki' }, h('div', { class: 'kaki-b' }, tombol('Salin untuk WA', () => salin('*' + k.judul.toUpperCase() + '*\n' + k.baris.map(b => '- *' + b[0] + '*: ' + b[1]).join('\n') + '\n\nRef: ' + k.acuan, k.judul + ' tersalin'), { ikon: 'salin', kelas: 'tb--utama' }))));
  }
  const def = k.isian || ISIAN[k.kode], el = h('div', { class: 'alat' });
  if (k.singkatan) el.append(h('p', { class: 'ket ket--singkatan' }, k.singkatan + (/\.$/.test(k.singkatan) ? '' : '.')));
  const wa = k.wa ? tombol('Salin kartu untuk WA', () => salin(k.wa, 'Kartu ' + k.judul + ' tersalin'), { ikon: 'salin' }) : null;
  if (def && def.butir) {
    const st = isian(ctx, 'kartu'), p = papan(ctx.simpan), S = () => st[k.kode] || (st[k.kode] = []);
    if (def.syarat) def.syarat.forEach(t => el.append(h('p', { class: 'awas' }, t)));
    const terisi = () => S().some(x => x != null && x !== ''), angka = b => !def.aturan && !k.tanpaPoin && (b.cek ? b.p : b.o.some(o => o[1]));
    el.append(h('div', { class: 'tumpuk butir' }, def.butir.map((b, i) => {
      const syarat = b.bila ? () => b.bila(hitung(def, S()).v) : null, kel = b.g ? h('h3', null, b.g) : null;
      if (kel && syarat) p.tambah(() => { kel.hidden = !syarat(); });
      return [kel, b.cek ? centang(p, b.l, () => S()[i] === 1, v => { S()[i] = v ? 1 : null; }, { ket: b.k, poin: angka(b) ? (b.p > 0 ? '+' : '') + des(b.p) : null, bila: syarat })
        : b.angka ? medan(p, b.l, () => S()[i], v => { S()[i] = v; }, { satuan: b.satuan, mode: 'decimal', maks: 7, ket: b.k, bila: syarat })
          : pilihan(p, b.l, b.o.map((o, n) => ({ l: o[0], k: angka(b) ? des(o[1]) : null, v: n })), () => (S()[i] == null ? null : S()[i]), v => { S()[i] = v; }, { kelas: b.tegak ? 'baris--tegak' : '', ket: b.k, bila: syarat, auto: b.awal != null ? () => (S()[i] == null ? b.awal : null) : null, w: n => (b.o[n][1] > 0 && b.o[n][1] >= Math.max(...b.o.map(o => o[1])) ? 2 : 0) })];
    })));
    el.append(hidup(p, () => {
      const r = hitung(def, S());
      return [r.ok ? hasil(def.nama, r.tampil, r.arti, r.w, { rinci: r.rinci }) : hasil(def.nama, r.belum, '', null), terisi() ? h('button', { type: 'button', class: 'taut', onclick: () => { st[k.kode] = []; p.ubah(); } }, 'Kosongkan pilihan') : null];
    }, 'hasil-tempel'));
    el.append(kakiAlat(p, ctx, def.nama, () => { const r = hitung(def, S()); return { bag: 'O', baris: r.ok && (def.wajib || terisi()) ? [r.w ? '*' + r.teks + '*' : r.teks] : [] }; }));
  } else if (def && def.alat) el.append(h('p', null, h('a', { class: 'tb tb--utama', href: '#alat-' + def.alat }, h('span', null, 'Hitung di alat ' + (def.alat === 'ttv' ? 'Skor TTV' : 'Dehidrasi')))));
  if (def && def.butir && k.wa) el.append(h('details', { class: 'lipat' }, h('summary', null, h('span', null, 'Isi kartu'), ikon('bawah', 18)), h('div', { class: 'lipat-isi' }, bacaan(k.wa), wa)));
  else if (k.wa) el.append(bacaan(k.wa));
  if (k.jenis === 'obat') el.append(h('p', { class: 'awas' }, 'Cek ulang dengan formularium dan protokol RS sebelum memberi.'));
  if (k.ket && k.ket.length) el.append(h('h3', null, k.jenis === 'obat' ? 'Catatan' : 'Keterbatasan'), h('ul', { class: 'polos' }, k.ket.map(x => h('li', null, x))));
  const T = k.jenis === 'skor' ? terkait(k) : [];
  if (T.length) el.append(h('div', { class: 'pils' }, T.map(x => h('a', { class: 'pil', href: x[0] }, x[1]))));
  el.append(daftarUl('Sumber', k.sumber) || '');
  if (wa && !(def && def.butir)) el.append(h('div', { class: 'kaki' }, h('div', { class: 'kaki-b' }, tombol('Salin untuk WA', () => salin(k.wa, 'Kartu ' + k.judul + ' tersalin'), { ikon: 'salin', kelas: 'tb--utama' }))));
  return el;
}
export const segarkanKartu = () => muatUlang('kartu');
