/* Lapor bayi baru lahir: isian di kiri, laporan WhatsApp di kanan (di HP: tombol Lihat laporan).
   Isiannya dirapatkan: persalinan dan keadaan saat lahir diisi langsung di dalam kalimatnya, yang jarang dipakai dilipat. */
import { h, isi, ikon, tombol, toast, lembar, papan, pilihan, medan, medanPanjang, kataPilih, kataBalik, kataIsi, hidup, lipat, salin, tebalkan, tombolBeranda, pembatas } from '../ui.js';
import { S, simpan, MAKS_BAYI } from '../simpan.js';
import { setBayi } from '../setelan.js';
import * as Y from '../mesin/bayi.js';
import { uid, clean, jamKini, jamTitik, sidik } from '../mesin/teks.js';

const bagian = (judul, ...anak) => h('section', { class: 'bg' }, h('h2', null, judul), h('div', { class: 'bg-i' }, anak));
const brs = (...anak) => h('div', { class: 'brs' }, anak);
const utuh = (...anak) => h('span', { class: 'utuh' }, anak);   // tidak terpotong di ujung baris

export function buat() {
  const D = S.data, tab = h('div', { class: 'tabs tabs--kertas', role: 'group', 'aria-label': 'Bayi' }), badan = h('div', { class: 'by-badan' }), apung = h('div', { class: 'apung apung--by' }), batas = pembatas(badan, 'bayi', { awal: 0.62, kiri: 380, kanan: 260, label: 'Lebar isian' });
  if (!D.bayi.length) { const x = Y.bayiBaru(uid('y')); D.bayi.push(x); D.bayiAktif = x.id; }
  const X = () => D.bayi.find(b => b.id === D.bayiAktif) || D.bayi[0];
  const nama = (x, i) => clean(x.nama).replace(/^by\.?\s*/i, '').slice(0, 18) || 'Bayi ' + (i + 1);
  function gambarTab() {
    isi(tab, D.bayi.map((b, i) => h('button', { type: 'button', class: 'tab', 'aria-pressed': b === X() ? 'true' : 'false', onclick: () => { if (b === X()) return; D.bayiAktif = b.id; simpan(); gambar(); } }, h('span', null, nama(b, i)), b.ed && b !== X() ? h('i', { class: 'titik', 'aria-label': 'terisi' }) : null)),
      h('button', { type: 'button', class: 'tab tab--tambah', 'aria-label': 'Tambah bayi', title: 'Tambah bayi', onclick: () => { if (D.bayi.length >= MAKS_BAYI) { toast('Maksimal ' + MAKS_BAYI + ' bayi'); return; } const x = Y.bayiBaru(uid('y')); D.bayi.push(x); D.bayiAktif = x.id; simpan(); gambar(); } }, ikon('sisip', 20)));
  }
  const teks = () => Y.laporan(X(), setBayi());
  function salinLaporan() {
    const x = X(), t = teks(), k = Y.kurang(x);
    salin(t).then(ok => { if (!ok || S.terkunci) return; x.wa = { s: sidik(t), j: jamTitik(jamKini()) }; simpan(); toast('Laporan bayi tersalin' + (k.length ? ', yang belum diisi: ' + k.join(', ') : '')); });
  }
  function hapus() {
    const x = X(), i = D.bayi.indexOf(x);
    D.bayi.splice(i, 1);
    if (!D.bayi.length) D.bayi.push(Y.bayiBaru(uid('y')));
    D.bayiAktif = D.bayi[Math.min(i, D.bayi.length - 1)].id; simpan(); gambar();
    toast('Laporan dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; if (D.bayi.length === 1 && !D.bayi[0].ed) D.bayi.splice(0, 1); D.bayi.splice(i, 0, x); D.bayiAktif = x.id; simpan(); gambar(); } } });
  }
  function gambar() {
    gambarTab();
    const x = X(), p = papan(() => { x.ed = true; x.ubah = Date.now(); simpan(); gambarTab(); });
    const g = k => () => x[k], s = k => v => { x[k] = v; }, F = (k, l, o) => medan(p, l, g(k), s(k), o), W = (k, l, o, q) => pilihan(p, l, o, g(k), s(k), q), num = o => Object.assign({ mode: 'decimal' }, o);
    const wn = i => (i ? 1 : 0), Kp = (k, l, q, o) => kataPilih(p, l, q, g(k), s(k), o), Ki = (k, l, o) => kataIsi(p, l, g(k), s(k), o);
    // S/ paragraf pertama
    const sekarang = h('button', { type: 'button', class: 'taut', onclick: () => { x.jam = jamKini(); p.ubah(); } }, 'sekarang');
    p.tambah(() => { sekarang.hidden = !!x.jam; });
    const salin1 = h('p', { class: 'kalimat' }, 'lahir dengan cara ', Kp('cara', 'Cara lahir', Y.CARA), ' pukul ', utuh(Ki('jam', 'Jam lahir', { tipe: 'time', wajib: true }), ' ', sekarang), ' di ', kataPilih(p, 'Lokasi lahir', Y.LOK, () => Y.lokasi(x), s('lok')), ' dari ibu ',
      utuh('G', Ki('g', 'G', { mode: 'numeric', maks: 2, wajib: true, lebar: 2 })), ' ', utuh('P', Ki('p', 'P', { mode: 'numeric', maks: 2, wajib: true, lebar: 2 })), ' ', utuh('A', Ki('a', 'A', { mode: 'numeric', maks: 2, wajib: true, lebar: 2 })),
      ' gr ', utuh(Ki('uk', 'Usia kehamilan', { contoh: '38-39', maks: 20, wajib: true, lebar: 6 }), ' minggu'), ' + ', utuh(Ki('peny', 'Penyerta', { contoh: 'penyerta, mis. BSC 1x', lebar: 20 }), '.'));
    // S/ paragraf kedua
    const kata = t => (t.opts.length === 2 && t.pre ? [kataBalik(p, clean(t.pre), n => t.pre + t.opts[n ? 1 : 0], () => x.lahir[t.id] === 1, v => { x.lahir[t.id] = v ? 1 : 0; }, { netral: t.neutral })]
      : [kataPilih(p, clean(t.pre || '') || { nangis: 'Tangis', gerak: 'Gerak', kulit: 'Kulit', akral: 'Akral' }[t.id], t.opts, () => x.lahir[t.id], v => { x.lahir[t.id] = v; }, { wajib: true, abn: v => v > 0 && !t.neutral }), t.plus ? kataBalik(p, t.plus[1], n => (n ? '' : '+ ') + t.plus[1], () => x[t.plus[0]], v => { x[t.plus[0]] = v; }, { kelas: 'kata--plus' }) : null].filter(Boolean));
    const lahir = h('p', { class: 'kalimat' }, 'bayi lahir ', Y.LAHIR.map(t => { const K = kata(t), akhir = K.pop(); return [t.pre && (t.opts.length > 2) ? t.pre : null, K.map(q => [q, ' ']), utuh(akhir, ','), ' ']; }), utuh(Ki('lahirK', 'Tambahan saat lahir', { contoh: 'tambahan', lebar: 9 }), '.'));
    const dw = lipat('Skor Downes', x.dw.some(v => v != null), Y.DOWNES.map((d, i) => pilihan(p, d.lab, d.opts.map((o, j) => ({ l: o, k: String(j) })), () => x.dw[i], v => { x.dw[i] = v; }, { auto: () => (i ? 0 : Y.downesRR(x)), w: wn, ket: i ? null : 'Otomatis dari RR sampai dipilih sendiri.' })), hidup(p, () => { const r = Y.downes(x); return h('p', { class: 'ket' }, r.ok ? 'Total ' + r.total + ', ' + r.label + '. Komponen yang belum dipilih dihitung 0.' : 'Isi RR atau pilih frekuensi napas supaya skornya ditulis.'); }));
    const pf = lipat('Kepala sampai ekstremitas', false, h('p', { class: 'ket' }, 'Terisi bawaan normal. Baris yang dikosongkan tidak ditulis.'), Y.PF.map(q => {
      const k = q[0], f = medan(p, q[1], () => Y.pfIsi(x, setBayi(), k), v => { x.pf[k] = v; }, { contoh: k === 'gen' && x.sex == null ? 'pilih jenis kelamin dulu' : 'tidak ditulis', kelas: 'medan--penuh' });
      const b = h('button', { type: 'button', class: 'taut', title: 'Kembalikan ke bawaan', onclick: () => { delete x.pf[k]; f.inp.value = Y.pfIsi(x, setBayi(), k); p.ubah(); } }, 'bawaan');
      p.tambah(() => { b.hidden = !(k in x.pf) || x.pf[k] === Y.pfBawaan(x, setBayi(), k); });
      f.append(b);
      return f;
    }));
    const terapi = h('div', { class: 'pils', role: 'group', 'aria-label': 'Terapi saat ini' }, Y.TERAPI.map((t, i) => { const b = h('button', { type: 'button', class: 'pil', onclick: () => { const j = x.ter.indexOf(i); if (j >= 0) x.ter.splice(j, 1); else x.ter.push(i); p.ubah(); } }, t); p.tambah(() => b.setAttribute('aria-pressed', x.ter.indexOf(i) >= 0 ? 'true' : 'false')); return b; }));
    const sesak = lipat('Oksigen, SpO2 tangan dan kaki, Downes', x.o2 != null || !!clean(x.taka) || !!clean(x.kaki) || x.dw.some(v => v != null),
      brs(W('o2', null, Y.O2, { w: () => 1, label: 'Oksigen' }), F('lpm', 'Aliran', num({ satuan: 'LPM', bila: () => x.o2 != null }))),
      brs(F('taka', 'SpO2 tangan kanan', { contoh: '90-97', satuan: '%' }), F('kaki', 'SpO2 kaki', { contoh: '88-95', satuan: '%' }), W('kakiSide', null, ['kanan (KaKa)', 'kiri (KaKi)'], { wajib: true, label: 'Kaki yang diukur', bila: () => !!clean(x.kaki) })), dw);
    const form = h('div', { class: 'by-form' },
      bagian('Identitas', brs(F('nama', 'Atas nama', { contoh: 'By. Ny. Melati', kelas: 'medan--lebar', maks: 80 }), W('sex', null, Y.SEXS, { label: 'Jenis kelamin' }), F('hari', 'Usia', num({ satuan: 'hari' })))),
      bagian('Persalinan', salin1),
      bagian('Saat lahir', lahir),
      bagian('Asesmen', brs(W('ncb', null, [{ l: 'NCB', t: 'cukup bulan' }, { l: 'NKB', t: 'kurang bulan' }, { l: 'NLB', t: 'lebih bulan' }], { auto: () => Y.gestasiAuto(x.uk), w: wn, label: 'Masa gestasi' }), W('smk', null, [{ l: 'SMK', t: 'sesuai masa kehamilan' }, { l: 'KMK', t: 'kecil masa kehamilan' }, { l: 'BMK', t: 'besar masa kehamilan' }], { w: wn, label: 'Ukuran' }), medanPanjang(p, 'Tambahan', g('aX'), s('aX'), { baris: '1', contoh: 'satu per baris' }))),
      bagian('Tanda vital', h('p', { class: 'kalimat' }, 'Ku/Kes: ', Kp('ku', 'Ku/Kes', Y.KU, { abn: v => v > 0 }), ', ', Ki('kuK', 'Tambahan Ku/Kes', { contoh: 'tambahan', lebar: 9 })),
        brs(F('hr1', 'HR', num()), F('hr2', 'HR ulang', num()), F('rr', 'RR', num()), F('s', 'Suhu', num({ satuan: '°C' })), F('spo2', 'SpO2', num({ satuan: '%' })), F('gds', 'GDS', num({ satuan: 'mg/dL', kelas: 'medan--sedang' })), F('a1', 'Apgar 1′', num()), F('a5', '5′', num({ kelas: 'medan--pendek' })), F('a10', '10′', num({ kelas: 'medan--pendek' })), F('spo2K', 'Ket. SpO2', { contoh: 'akral tidak sianosis', kelas: 'medan--ket' })), sesak),
      bagian('Ukuran', brs(Y.ANTRO.map(q => F(q[0], q[1], num({ satuan: q[2] }))))),
      bagian('Fisik', pf),
      bagian('Terapi', terapi, medanPanjang(p, 'Tambahan', g('terX'), s('terX'), { baris: '1', contoh: 'satu per baris' })));
    const lap = hidup(p, () => { const t = teks(), k = Y.kurang(x); return [h('div', { class: 'surat' }, t.split('\n').map(l => h('p', null, l ? tebalkan(l) : h('br')))), k.length ? h('p', { class: 'ket' }, 'Belum diisi: ' + k.join(', ') + '.') : null]; }, 'by-surat');
    const kanan = h('aside', { class: 'by-lap', 'aria-label': 'Laporan' }, h('div', { class: 'by-lapkop' }, h('h2', null, 'Laporan'), tombol('', hapus, { ikon: 'hapus', kelas: 'tb--polos', judul: 'Hapus laporan ini' }), tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' })), lap);
    isi(badan, form, batas, kanan);
    isi(apung, tombol('Lihat laporan', () => { const t = teks(); lembar('Laporan bayi', [h('div', { class: 'surat' }, t.split('\n').map(l => h('p', null, l ? tebalkan(l) : h('br')))), h('button', { type: 'button', class: 'taut taut--bahaya', onclick: e => { e.target.closest('dialog').querySelector('.lembar-kop button:last-child').click(); hapus(); } }, 'Hapus laporan ini')], { kaki: [tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' })] }); }, { kelas: 'tb--garis' }), tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' }));
  }
  gambar();
  const el = h('section', { class: 'hl hl--langit by' }, h('header', { class: 'kop kop--tab' }, tombolBeranda(), h('h1', null, 'Lapor bayi'), tab), badan, apung);
  return { el, saatSetelan: gambar };
}
