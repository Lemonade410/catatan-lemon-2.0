/* Lapor bayi baru lahir: isian di kiri, laporan WhatsApp di kanan (di HP: tombol Lihat laporan). */
import { h, isi, ikon, tombol, toast, lembar, papan, pilihan, medan, medanPanjang, hidup, gugusUtama as gugus, lipat, salin, tebalkan, tombolBeranda } from '../ui.js';
import { S, simpan, MAKS_BAYI } from '../simpan.js';
import { setBayi } from '../setelan.js';
import * as Y from '../mesin/bayi.js';
import { uid, clean, jamKini, jamTitik, sidik } from '../mesin/teks.js';

export function buat() {
  const D = S.data, tab = h('div', { class: 'tabs tabs--kertas', role: 'group', 'aria-label': 'Bayi' }), badan = h('div', { class: 'by-badan' }), apung = h('div', { class: 'apung apung--by' });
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
    const wn = i => (i ? 1 : 0);
    const lahir = h('div', { class: 'tumpuk' }, Y.LAHIR.map(t => pilihan(p, clean(t.pre || '').replace(/^./, c => c.toUpperCase()) || { nangis: 'Tangis', gerak: 'Gerak', kulit: 'Kulit', akral: 'Akral' }[t.id], t.opts.map(o => (o === '-' ? 'tidak ada' : o === '+' ? 'ada' : o)), () => x.lahir[t.id], v => { x.lahir[t.id] = v; }, { wajib: true, w: t.neutral ? null : wn })), F('lahirK', 'Tambahan', { contoh: 'ditulis di akhir kalimat' }));
    const dw = lipat('Skor Downes', x.dw.some(v => v != null), Y.DOWNES.map((d, i) => pilihan(p, d.lab, d.opts.map((o, j) => ({ l: o, k: String(j) })), () => x.dw[i], v => { x.dw[i] = v; }, { auto: () => (i ? 0 : Y.downesRR(x)), w: wn, ket: i ? null : 'Otomatis dari RR sampai dipilih sendiri.' })), hidup(p, () => { const r = Y.downes(x); return h('p', { class: 'ket' }, r.ok ? 'Total ' + r.total + ', ' + r.label + '. Komponen yang belum dipilih dihitung 0.' : 'Isi RR atau pilih frekuensi napas supaya skornya ditulis.'); }));
    const pf = lipat('Pemeriksaan fisik', false, h('p', { class: 'ket' }, 'Terisi bawaan normal. Baris yang dikosongkan tidak ditulis.'), Y.PF.map(q => {
      const k = q[0], f = medan(p, q[1], () => Y.pfIsi(x, setBayi(), k), v => { x.pf[k] = v; }, { contoh: k === 'gen' && x.sex == null ? 'pilih jenis kelamin dulu' : 'tidak ditulis', kelas: 'medan--penuh' });
      const b = h('button', { type: 'button', class: 'taut', onclick: () => { delete x.pf[k]; f.inp.value = Y.pfIsi(x, setBayi(), k); p.ubah(); } }, 'Kembalikan bawaan');
      p.tambah(() => { b.hidden = !(k in x.pf) || x.pf[k] === Y.pfBawaan(x, setBayi(), k); });
      f.append(b);
      return f;
    }));
    const terapi = h('div', { class: 'baris', role: 'group', 'aria-label': 'Terapi saat ini' }, h('div', { class: 'baris-l' }, 'Terapi saat ini'), h('div', { class: 'pils' }, Y.TERAPI.map((t, i) => { const b = h('button', { type: 'button', class: 'pil', onclick: () => { const j = x.ter.indexOf(i); if (j >= 0) x.ter.splice(j, 1); else x.ter.push(i); p.ubah(); } }, t); p.tambah(() => b.setAttribute('aria-pressed', x.ter.indexOf(i) >= 0 ? 'true' : 'false')); return b; })));
    const jam = F('jam', 'Jam lahir', { tipe: 'time' });
    jam.append(h('button', { type: 'button', class: 'taut', onclick: () => { x.jam = jamKini(); jam.inp.value = x.jam; p.ubah(); } }, 'Sekarang'));
    const form = h('div', { class: 'by-form' },
      gugus('Identitas', W('lok', 'Lokasi', Y.LOK, { auto: () => Y.lokasi(x), ket: () => (x.lok == null && x.cara != null ? 'Otomatis dari cara lahir.' : '') }), F('nama', 'Atas nama', { contoh: 'By. Ny. Melati', kelas: 'medan--penuh', maks: 80 }), W('sex', 'Jenis kelamin', Y.SEXS), h('div', { class: 'data' }, F('hari', 'Usia', num({ satuan: 'hari' })))),
      gugus('Persalinan', W('cara', 'Cara lahir', Y.CARA), h('div', { class: 'data' }, jam, F('g', 'G', num({ maks: 2 })), F('p', 'P', num({ maks: 2 })), F('a', 'A', num({ maks: 2 })), F('uk', 'Usia kehamilan', { contoh: 'mis. 38-39', satuan: 'minggu', maks: 20 })), F('peny', 'Penyerta', { contoh: 'mis. BSC 1x, kontraksi', kelas: 'medan--penuh' })),
      gugus('Asesmen', W('ncb', 'Masa gestasi', [{ l: 'NCB', k: 'cukup bulan' }, { l: 'NKB', k: 'kurang bulan' }, { l: 'NLB', k: 'lebih bulan' }], { auto: () => Y.gestasiAuto(x.uk), w: wn, ket: () => (x.ncb == null && Y.gestasiAuto(x.uk) != null ? 'Otomatis dari usia kehamilan.' : '') }), W('smk', 'Ukuran', [{ l: 'SMK', k: 'sesuai' }, { l: 'KMK', k: 'kecil' }, { l: 'BMK', k: 'besar' }], { w: wn }), medanPanjang(p, 'Tambahan', g('aX'), s('aX'), { baris: '2', contoh: 'Satu per baris, ditulis di bawah NCB SMK' })),
      gugus('Saat lahir', lahir),
      gugus('Keadaan dan tanda vital', W('ku', 'Ku/Kes', Y.KU, { w: wn }), F('kuK', 'Tambahan', { kelas: 'medan--penuh' }), h('div', { class: 'data' }, F('hr1', 'HR awal', num({ satuan: 'x/menit' })), F('hr2', 'HR ulang', num({ satuan: 'x/menit' })), F('rr', 'RR', num({ satuan: 'x/menit' })), F('s', 'Suhu', num({ satuan: '°C' })), F('spo2', 'SpO2 RA', num({ satuan: '%' })), F('gds', 'GDS', num({ satuan: 'mg/dL' }))), F('spo2K', 'Keterangan SpO2', { contoh: 'mis. akral tidak sianosis', kelas: 'medan--penuh' }),
        W('o2', 'Oksigen', Y.O2, { w: () => 1 }), h('div', { class: 'data' }, F('lpm', 'Aliran', num({ satuan: 'LPM', bila: () => x.o2 != null })), F('taka', 'SpO2 tangan kanan', { contoh: '90-97', satuan: '%' }), F('kaki', 'SpO2 kaki', { contoh: '88-95', satuan: '%' })), W('kakiSide', 'Kaki yang diukur', ['kanan (KaKa)', 'kiri (KaKi)'], { wajib: true, bila: () => !!clean(x.kaki) }),
        h('div', { class: 'data' }, F('a1', 'Apgar menit 1', num()), F('a5', 'menit 5', num()), F('a10', 'menit 10', num())), dw),
      gugus('Antropometri', h('div', { class: 'data' }, Y.ANTRO.map(q => F(q[0], q[1], num({ satuan: q[2] }))))), pf, gugus('Terapi', terapi, medanPanjang(p, 'Tambahan', g('terX'), s('terX'), { baris: '2', contoh: 'Satu per baris' })));
    const lap = hidup(p, () => { const t = teks(), k = Y.kurang(x); return [h('div', { class: 'surat' }, t.split('\n').map(l => h('p', null, l ? tebalkan(l) : h('br')))), k.length ? h('p', { class: 'ket' }, 'Belum diisi: ' + k.join(', ') + '.') : null]; }, 'by-surat');
    const kanan = h('aside', { class: 'by-lap', 'aria-label': 'Laporan' }, h('div', { class: 'by-lapkop' }, h('h2', null, 'Laporan'), tombol('', hapus, { ikon: 'hapus', kelas: 'tb--polos', judul: 'Hapus laporan ini' }), tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' })), lap);
    isi(badan, form, kanan);
    isi(apung, tombol('Lihat laporan', () => { const t = teks(); lembar('Laporan bayi', [h('div', { class: 'surat' }, t.split('\n').map(l => h('p', null, l ? tebalkan(l) : h('br')))), h('button', { type: 'button', class: 'taut taut--bahaya', onclick: e => { e.target.closest('dialog').querySelector('.lembar-kop button:last-child').click(); hapus(); } }, 'Hapus laporan ini')], { kaki: [tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' })] }); }, { kelas: 'tb--garis' }), tombol('Salin WA', salinLaporan, { ikon: 'salin', kelas: 'tb--utama' }));
  }
  gambar();
  const el = h('section', { class: 'hl hl--langit by' }, h('header', { class: 'kop kop--tab' }, tombolBeranda(), h('h1', null, 'Lapor bayi'), tab), badan, apung);
  return { el, saatSetelan: gambar };
}
