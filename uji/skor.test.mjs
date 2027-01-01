/* Skor klinis yang bisa diklik. Contoh kasus dan hasilnya dihitung tangan dari tabel di sumbernya, bukan disalin dari keluaran aplikasi. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ISIAN, hitung } from '../js/data/isian.js';
import { TAMBAHAN, KEL_SKOR, KEL_DOC_SKOR } from '../js/data/skor-tambahan.js';
import { teksSkor } from '../js/mesin/kartu.js';
import { downes, bayiBaru } from '../js/mesin/bayi.js';

const KARTU = JSON.parse(readFileSync(new URL('../data/kartu.json', import.meta.url), 'utf8'));
const def = kode => TAMBAHAN.find(k => k.kode === kode).isian;
/* skor('pecarn', { Usia: '<2', Pingsan: 1 }): awal judul butir -> awal teks pilihan, 1 untuk centang, atau angka.
   Butir yang sedang tersembunyi dilewati, jadi judul yang sama untuk dua usia tidak tertukar */
function isian(kode, o) {
  const d = def(kode), x = [], sisa = new Set(Object.keys(o));
  d.butir.forEach((b, i) => {
    if (b.bila && !b.bila(hitung(d, x).v)) return;
    const k = Object.keys(o).filter(k => b.l.startsWith(k)).sort((p, q) => q.length - p.length)[0];
    if (k == null) return;
    sisa.delete(k);
    if (b.cek) x[i] = o[k] ? 1 : null;
    else if (b.angka) x[i] = String(o[k]);
    else { const n = b.o.findIndex(p => p[0].startsWith(String(o[k]))); assert.ok(n >= 0, kode + ': tidak ada pilihan ' + o[k]); x[i] = n; }
  });
  assert.equal(sisa.size, 0, kode + ': butir tidak ditemukan: ' + [...sisa].join(', '));
  return x;
}
const skor = (kode, o) => hitung(def(kode), isian(kode, o || {})), total = (kode, o) => { const r = skor(kode, o); assert.ok(r.ok, r.belum); return r.total; };
const arti = (kode, o, pola) => { const r = skor(kode, o); assert.ok(r.ok, r.belum); assert.match(r.tampil + ' | ' + r.arti + ' | ' + r.rinci, pola, kode + ' ' + JSON.stringify(o)); return r; };

/* ---------- Semua kartu ---------- */
test('Kartu skor: kode unik, kelompok dikenal, dan sumbernya ada', () => {
  const kode = TAMBAHAN.map(k => k.kode);
  assert.equal(new Set(kode).size, kode.length);
  for (const k of TAMBAHAN) {
    assert.match(k.kode, /^[a-z0-9-]+$/); assert.ok(k.judul && k.kat && k.untuk && k.ref, k.kode);
    assert.ok(k.sumber.length && k.sumber.every(x => x.length > 25 && !/@|undefined/.test(x)), k.kode + ': sumber');
    assert.ok(k.kel.length && k.kel.every(x => KEL_SKOR.includes(x)), k.kode + ': kelompok');
  }
  for (const k of KARTU.skor) assert.ok(KEL_DOC_SKOR[k.kode] && KEL_DOC_SKOR[k.kode].every(x => KEL_SKOR.includes(x)), k.kode + ' dari Doc belum punya kelompok');
});
test('Nilai tertinggi cocok dengan jumlah poin butirnya', () => {
  for (const [kode, d] of Object.entries(ISIAN).concat(TAMBAHAN.map(k => [k.kode, k.isian]))) {
    if (!d.butir || d.maks == null || d.total) continue;
    const p = d.butir.reduce((n, b) => n + (b.angka ? Math.max(...[0.05, 1, 10, 20, 30, 50, 100, 200].filter(x => x >= b.dari && x <= b.sampai).map(x => b.poin(x, [5]))) : Math.max(...b.o.map(o => o[1]))), 0);
    assert.equal(p, d.maks, kode);
  }
});
test('Isian apa pun menghasilkan tulisan yang utuh', () => {
  let s = 7; const acak = n => { s = (s * 16807) % 2147483647; return s % n; };
  for (const [kode, d] of Object.entries(ISIAN).concat(TAMBAHAN.map(k => [k.kode, k.isian]))) {
    if (!d.butir) continue;
    let jadi = 0;
    for (let i = 0; i < 400; i++) {
      const x = d.butir.map(b => (b.angka ? String(Math.round((b.dari + (b.sampai - b.dari) * acak(1000) / 999) * 10) / 10).replace('.', ',') : b.cek ? acak(2) : acak(b.o.length))), r = hitung(d, x);
      if (!r.ok) continue;
      jadi++;
      assert.ok(Number.isFinite(r.total) && [0, 1, 2].includes(r.w) && r.arti, kode + ' ' + JSON.stringify(x));
      assert.doesNotMatch(r.tampil + r.teks + r.arti + r.rinci, /NaN|undefined|null|Infinity|\[object/, kode);
      if (d.maks != null) assert.ok(r.total <= d.maks, kode + ': ' + r.total);
    }
    assert.ok(jadi > 250, kode + ': hanya ' + jadi + ' isian yang menghasilkan skor');
  }
  for (const k of TAMBAHAN) { const t = teksSkor(k); assert.doesNotMatch(t, /NaN|undefined|null|\[object/, k.kode); assert.ok(t.startsWith('*' + k.judul.toUpperCase() + '*\n') && t.endsWith('Ref: ' + k.ref) && t.length < 3000, k.kode); }
});
test('Angka yang salah ketik dan isian yang belum lengkap tidak dihitung', () => {
  assert.match(skor('rox', { SpO2: 92, FiO2: '0,6', RR: 30, Lama: '2 jam' }).belum, /Periksa angkanya: FiO2 21–100/);
  assert.match(skor('rox', { SpO2: 92 }).belum, /Belum diisi: FiO2, RR, Lama HFNC/);
  assert.match(skor('pecarn', {}).belum, /Usia/); assert.ok(!skor('ccsr', {}).ok); assert.ok(!skor('hunt-hess', {}).ok);
});

/* ---------- Trauma ---------- */
test('PECARN kepala: risiko dan tindakannya menurut usia', () => {
  arti('pecarn', { Usia: '<2' }, /sangat rendah.*<0,02%/); arti('pecarn', { Usia: '2–17' }, /sangat rendah.*<0,05%/);
  arti('pecarn', { Usia: '<2', GCS: 1 }, /Risiko tinggi.*CT kepala.*4,4%/); arti('pecarn', { Usia: '2–17', 'Tanda fraktur basis': 1, Muntah: 1 }, /Risiko tinggi.*4,3%/);
  arti('pecarn', { Usia: '<2', Hematoma: 1 }, /Risiko sedang.*observasi.*0,9%.*<3 bulan/); arti('pecarn', { Usia: '2–17', Muntah: 1, 'Nyeri kepala': 1 }, /Risiko sedang.*CT lebih dipilih/);
  // pilihan untuk usia lain yang tertinggal tidak ikut dihitung
  const d = def('pecarn'), x = isian('pecarn', { Usia: '2–17', Muntah: 1, 'Tanda fraktur basis': 1 }); x[0] = 0;
  assert.equal(hitung(d, x).tampil, 'Risiko sangat rendah');
  assert.match(skor('pecarn', { Usia: '<2', 'Mekanisme berat': 1 }).teks, /^PECARN \(usia <2 tahun\): risiko sedang, observasi/);
});
test('Cedera leher: PECARN, Canadian C-Spine, NEXUS', () => {
  arti('pecarn-leher', {}, /sangat rendah/); arti('pecarn-leher', { 'Nyeri leher': 1 }, /foto polos/); arti('pecarn-leher', { 'Nyeri leher': 1, Defisit: 1 }, /CT leher/);
  arti('ccsr', { 'Usia ≥65': 1 }, /Perlu pencitraan.*risiko tinggi/); arti('ccsr', { Mekanisme: 1 }, /Perlu pencitraan/);
  assert.match(skor('ccsr', { Duduk: 1 }).belum, /Menoleh/);
  arti('ccsr', { Duduk: 1, Menoleh: 'bisa' }, /Tidak perlu pencitraan/); arti('ccsr', { Duduk: 1, Menoleh: 'tidak bisa' }, /^Perlu pencitraan/);
  arti('nexus', {}, /tidak perlu/); arti('nexus', { Mabuk: 1 }, /^1 \| kriteria, perlu/);
});
test('Ottawa: foto sesuai letak nyerinya', () => {
  arti('ottawa-kaki', { Nyerinya: 'sekitar' }, /Tidak perlu foto/); arti('ottawa-kaki', { Nyerinya: 'sekitar', 'Nyeri tekan tulang di mata kaki luar': 1 }, /Perlu foto \| pergelangan kaki \|/);
  arti('ottawa-kaki', { Nyerinya: 'tengah', 'Nyeri tekan pangkal': 1 }, /Perlu foto \| kaki \|/); arti('ottawa-kaki', { Nyerinya: 'keduanya', 'Tidak bisa menumpu': 1 }, /pergelangan kaki dan kaki/);
  arti('ottawa-lutut', {}, /tidak perlu/); arti('ottawa-lutut', { 'Usia ≥55': 1 }, /perlu foto lutut/);
});

/* ---------- Anak dan bayi ---------- */
test('GCS bayi, PAS, PRAM, NIPS, meningitis bakteri', () => {
  assert.equal(skor('gcs-anak', { Mata: 'membuka', Motorik: 'bergerak', Suara: 'mengoceh' }).teks, 'GCS bayi E4M6V5 (15)');
  arti('gcs-anak', { Mata: 'tidak', Motorik: 'ekstensi', Suara: 'merintih' }, /^5\/15 \| berat/);
  arti('pas', { 'Nyeri tekan': 1, 'Nyeri kanan bawah': 1, Demam: 1 }, /^5\/10 \| apendisitis kurang/); arti('pas', { 'Nyeri tekan': 1, 'Nyeri kanan bawah': 1, Demam: 1, Leukosit: 1 }, /^6\/10 \| kemungkinan apendisitis tinggi/);
  const p = { Tarikan: 'ada', Otot: 'tidak', 'Suara napas': 'berkurang di', Mengi: 'tidak', SpO2: '≥95' };
  arti('pram', p, /^3\/12 \| serangan ringan/); arti('pram', { ...p, Mengi: 'hanya' }, /^4\/12 \| serangan sedang/); arti('pram', { ...p, Mengi: 'terdengar', SpO2: '<92' }, /^8\/12 \| serangan berat/);
  const n = { Wajah: 'meringis', Tangis: 'menangis keras', Napas: 'tenang', Lengan: 'rileks', Tungkai: 'rileks', Keadaan: 'tidur' };
  arti('nips', n, /^3\/7 \| nyeri tidak/); arti('nips', { ...n, Keadaan: 'rewel' }, /^4\/7 \| nyeri \|/);
  arti('bms', {}, /sangat rendah \(0,1%\)/); arti('bms', { Kejang: 1 }, /bukan risiko sangat rendah/);
});
test('Downes di kartu skor sama dengan Downes di menu Bayi', () => {
  const kata = { 'gangguan napas ringan': /ringan|tidak ada/, 'gangguan napas sedang': /sedang/, 'gangguan napas berat': /berat/ };
  for (let i = 0; i < 243; i++) { const x = [0, 1, 2, 3, 4].map(k => Math.floor(i / 3 ** k) % 3), r = hitung(def('downes'), x), b = downes(Object.assign(bayiBaru('x'), { dw: x })); assert.equal(r.total, b.total); assert.match(r.arti, kata[b.label]); }
});
test('TB anak: batas 6, dan kontak dengan tuberkulin saja bukan sakit TB', () => {
  arti('tb-anak', { Kontak: 'BTA', Uji: 'positif' }, /^6\/13 \| .*bukan sakit TB/); arti('tb-anak', { Kontak: 'BTA', Demam: 1, Batuk: 1, Foto: 1 }, /^6\/13 \| sesuai TB/);
  arti('tb-anak', { Kontak: 'laporan', Uji: 'positif' }, /^5\/13 \| belum/); assert.equal(total('tb-anak', { Gizi: 'gizi buruk', KGB: 1 }), 3);
});
test('Phoenix: MAP menurut usia, koagulasi paling banyak 2, dan syok bila kardiovaskular ≥1', () => {
  const U = ['<1 bulan', '1–11', '12–23', '2–4', '5–11', '12–17'], B = [[31, 17], [39, 25], [44, 31], [45, 32], [49, 36], [52, 38]];
  U.forEach((u, i) => [[B[i][0], 0], [B[i][0] - 1, 1], [B[i][1], 1], [B[i][1] - 1, 2]].forEach(([m, p]) => assert.equal(total('phoenix', { Usia: u, MAP: m }), p, u + ' MAP ' + m)));
  assert.equal(total('phoenix', { Usia: '2–4', Trombosit: 1, INR: 1, 'D-dimer': 1, Fibrinogen: 1 }), 2);
  arti('phoenix', { Usia: '2–4', Oksigenasi: 'P/F 100' }, /^2\/13 \| sepsis/); arti('phoenix', { Usia: '2–4', Obat: '1 obat', Laktat: '5' }, /^2\/13 \| syok septik/); arti('phoenix', { Usia: '2–4', Laktat: '5' }, /^1\/13 \| belum/);
  assert.equal(total('phoenix', { Usia: '5–11', Oksigenasi: 'P/F <100', Obat: '≥2', Laktat: '≥11', MAP: 20, Trombosit: 1, INR: 1, Kesadaran: 'kedua' }), 13);
});
test('PELOD-2: MAP dan kreatinin menurut usia, tertinggi 33', () => {
  const U = ['<1 bulan', '1–11', '12–23', '2–4', '5–11', '12–17'], B = [[46, 31, 17], [55, 39, 25], [60, 44, 31], [62, 46, 32], [65, 49, 36], [67, 52, 38]], K = ['0,79', '0,26', '0,4', '0,58', '0,67', '1,05'], k = ['0,78', '0,25', '0,39', '0,57', '0,66', '1,04'];
  U.forEach((u, i) => { [[B[i][0], 0], [B[i][0] - 1, 2], [B[i][1], 2], [B[i][1] - 1, 3], [B[i][2], 3], [B[i][2] - 1, 6]].forEach(([m, p]) => assert.equal(total('pelod2', { Usia: u, MAP: m }), p, u + ' MAP ' + m)); assert.equal(total('pelod2', { Usia: u, Kreatinin: K[i] }), 2); assert.equal(total('pelod2', { Usia: u, Kreatinin: k[i] }), 0); });
  assert.equal(total('pelod2', { Usia: '2–4', GCS: '3–4', Kedua: 1, Laktat: '≥11', MAP: 20, Kreatinin: 3, 'P/F': 1, PaCO2: '≥95', Ventilator: 1, Leukosit: 1, Trombosit: '≤76' }), 33);
  arti('pelod2', { Usia: '2–4', GCS: '3–4', Kedua: 1, 'Trombosit': '77' }, /^10\/33 \| .*sepsis/);
});

/* ---------- Jantung dan pembuluh ---------- */
test('TIMI STEMI, Killip, GRACE', () => {
  arti('timi-stemi', { Usia: '<65' }, /^0\/14 \| mortalitas 30 hari 0,8%/); arti('timi-stemi', { Usia: '≥75', TDS: 1, Nadi: 1 }, /^8\/14 \| .*26,8%/); arti('timi-stemi', { Usia: '≥75', TDS: 1, Nadi: 1, BB: 1 }, /^9\/14 \| .*35,9%/);
  arti('killip', { Pemeriksaan: 'III' }, /Kelas III \| mortalitas 38%/); assert.equal(skor('killip', { Pemeriksaan: 'IV' }).teks, 'Killip IV');
  arti('grace', { Usia: 45, Nadi: 60, TDS: 165, Kreatinin: '0,9', Killip: 'I' }, /^45 \| poin, risiko rendah.*≤0,2%/);                                                 // 25+3+10+7
  arti('grace', { Usia: 72, Nadi: 75, TDS: 145, Kreatinin: '1,3', Killip: 'I', Enzim: 1 }, /^132 \| poin, risiko sedang.*2,1–2,9%/);                                // 75+9+24+10+14
  arti('grace', { Usia: 65, Nadi: 80, TDS: 130, Kreatinin: '1,0', Killip: 'I', Deviasi: 1, Enzim: 1 }, /^150 \| poin, risiko tinggi.*3,9%/);                        // 58+9+34+7+28+14
  arti('grace', { Usia: 91, Nadi: 210, TDS: 70, Kreatinin: 5, Killip: 'IV', Henti: 1, Deviasi: 1, Enzim: 1 }, /^372 \| .*≥52%/);
});
test('ADD-RS, Canadian Syncope, sPESI, Padua', () => {
  arti('add-rs', {}, /rendah/); arti('add-rs', { Nyeri: 1 }, /sedang.*>500 ng/); arti('add-rs', { Nyeri: 1, Kondisi: 1 }, /tinggi, CT angiografi/);
  arti('csrs', { 'Ada pencetus': 1, Diagnosis: 'sinkop vasovagal' }, /^-3\/11 \| risiko sangat rendah/); arti('csrs', { 'Ada pencetus': 1, Diagnosis: 'lainnya' }, /^-1\/11 \| risiko rendah sampai sedang/);
  arti('csrs', { Troponin: 1, QTc: 1, Diagnosis: 'lainnya' }, /^4\/11 \| risiko tinggi/); assert.equal(total('csrs', { Riwayat: 1, TDS: 1, Troponin: 1, Aksis: 1, 'QRS >130': 1, QTc: 1, Diagnosis: 'sinkop kardiak' }), 11);
  arti('spesi', {}, /1,0%/); arti('spesi', { Kanker: 1 }, /10,9%/);
  arti('padua', { Imobilitas: 1 }, /^3\/20 \| risiko VTE rendah/); arti('padua', { Imobilitas: 1, Infeksi: 1 }, /^4\/20 \| risiko VTE tinggi/);
});

/* ---------- Saraf dan kesadaran ---------- */
test('ICH, Hunt-Hess dan WFNS, Ottawa SAH, ABCD2', () => {
  arti('ich', { GCS: '13–15' }, /^0\/6 \| .* 0%/); arti('ich', { GCS: '5–12', Volume: 1, 'Ada perdarahan': 1 }, /^3\/6 \| .*72%/); arti('ich', { GCS: '3–4', Volume: 1, 'Ada perdarahan': 1, Letaknya: 1, Usia: 1 }, /^6\/6 \| .*100%/);
  assert.equal(skor('hunt-hess', { 'Hunt-Hess': 'III' }).teks, 'Hunt-Hess III'); arti('hunt-hess', { 'Hunt-Hess': 'III', WFNS: 'IV' }, /Hunt-Hess III, WFNS IV \| derajat buruk/);
  arti('ottawa-sah', {}, /tersingkir/); arti('ottawa-sah', { 'Nyeri atau kaku': 1 }, /CT kepala/);
  arti('abcd2', { Gejala: 'lainnya', Lamanya: '10' }, /^1\/7 \| .*1,0%/); arti('abcd2', { Usia: 1, Gejala: 'lemah', Lamanya: '10' }, /^4\/7 \| .*4,1%/); arti('abcd2', { Usia: 1, TD: 1, Gejala: 'lemah', Lamanya: '≥60' }, /^6\/7 \| .*8,1%/);
});
test('Siriraj: rumus dan batasnya', () => {
  arti('siriraj', { Kesadaran: 'sadar', Diabetes: 1, TDD: 90 }, /^-6 \| mengarah ke infark/);              // 9 - 3 - 12
  arti('siriraj', { Kesadaran: 'koma', Nyeri: 1, Muntah: 1, TDD: 110 }, /^8 \| mengarah ke perdarahan/);      // 5 + 2 + 2 + 11 - 12
  arti('siriraj', { Kesadaran: 'sadar', Nyeri: 1, Muntah: 1, TDD: 90 }, /^1 \| belum bisa/);                  // 2 + 2 + 9 - 12
  assert.equal(total('siriraj', { Kesadaran: 'mengantuk', TDD: 85 }), -1);                                    // 2,5 + 8,5 - 12
});
test('FOUR dan RASS ditulis lengkap di catatan', () => {
  assert.equal(skor('four', { Mata: 'tertutup, membuka dengan nyeri', Motorik: 'fleksi', Batang: 'refleks pupil dan kornea ada', Napas: 'diintubasi, napas melebihi' }).teks, 'FOUR E1 M2 B4 R1 (8/16)');
  assert.equal(skor('rass', { Keadaan: 'sedasi ringan' }).teks, 'RASS -2 (sedasi ringan)'); assert.equal(skor('rass', { Keadaan: 'menyerang' }).teks, 'RASS +4 (menyerang)'); assert.equal(skor('rass', { Keadaan: 'tidak bangun' }).total, -5);
});

/* ---------- Paru, ICU, infeksi ---------- */
test('PSI: kelas I tidak ditentukan oleh jumlah poin', () => {
  arti('psi', { Usia: 50, Kelamin: 'laki' }, /Kelas I \|/); arti('psi', { Usia: 51, Kelamin: 'laki' }, /Kelas II \|/); arti('psi', { Usia: 30, Kelamin: 'laki', Nadi: 1 }, /Kelas II \|/);
  arti('psi', { Usia: 80, Kelamin: 'perempuan' }, /Kelas II \|.*70 poin/); arti('psi', { Usia: 81, Kelamin: 'perempuan' }, /Kelas III \|.*71 poin/);
  arti('psi', { Usia: 70, Kelamin: 'laki', 'Gagal jantung': 1, RR: 1, BUN: 1 }, /Kelas IV \|.*8–9%.*120 poin/); arti('psi', { Usia: 91, Kelamin: 'laki', RR: 1, BUN: 1 }, /Kelas V \|.*131 poin/);
  assert.match(skor('psi', { Usia: 70, Kelamin: 'laki', RR: 1, BUN: 1 }).teks, /^PSI kelas IV, 110 poin/);
});
test('ROX: batas gagal berbeda tiap jam', () => {
  const x = { SpO2: 92, FiO2: 60, RR: 30 }, y = { SpO2: 90, FiO2: 60, RR: 40 };
  arti('rox', { ...x, Lama: '2' }, /^5,11 \| risiko intubasi lebih rendah/);
  arti('rox', { ...y, Lama: '12' }, /^3,75 \| berisiko gagal/); arti('rox', { ...y, Lama: '6' }, /^3,75 \| belum pasti/); arti('rox', { SpO2: 88, FiO2: 100, RR: 40, Lama: '2' }, /^2,2 \| berisiko gagal/);
});
test('CPOT, SIRS, DIC, Ablett, Nelwan', () => {
  const c = { Wajah: 'meringis', Gerakan: 'tidak', Ketegangan: 'rileks', Ventilator: 'mengikuti' };
  arti('cpot', c, /^2\/8 \| nyeri tidak/); arti('cpot', { ...c, Gerakan: 'melindungi' }, /^3\/8 \| ada nyeri/);
  arti('sirs', { Nadi: 1 }, /belum/); arti('sirs', { Nadi: 1, Suhu: 1 }, /^2\/4 \| SIRS terpenuhi/);
  const d = { Trombosit: '50–99', 'D-dimer': 'naik tinggi', PT: '<3', Fibrinogen: '≥100' };
  arti('dic', d, /^4\/8 \| belum/); arti('dic', { ...d, PT: '3 sampai' }, /^5\/8 \| sesuai DIC/);
  assert.equal(skor('ablett', { Keadaan: 'III' }).teks, 'Tetanus Ablett derajat III (berat)'); arti('nelwan', { Demam: '>1', Bradikardia: 1, Lidah: 1, Melena: 1, Kesadaran: 1 }, /^10\/20 \| nilai diagnostik tinggi/);
});
test('Faine modifikasi: tiga gejala sekaligus dihitung 10', () => {
  const tiga = { 'Mata merah': 1, 'Kaku kuduk': 1, 'Nyeri otot': 1 };
  assert.equal(total('faine', tiga), 10); assert.equal(total('faine', { 'Mata merah': 1, 'Nyeri otot': 1 }), 8);
  arti('faine', { ...tiga, 'Nyeri kepala': 1, Demam: '>39', Hujan: 1, 'Kontak dengan lingkungan': 1, 'Kontak dengan hewan': 1 }, /^26 \| poin, diagnosis presumtif/);
  arti('faine', { ...tiga, 'Nyeri kepala': 1, Demam: '>39', Hujan: 1, 'Kontak dengan lingkungan': 1 }, /^25 \| poin, mungkin/); arti('faine', { Demam: '>39', 'Nyeri kepala': 1, 'Nyeri otot': 1, Serologi: 'IgM' }, /^25 \| poin, diagnosis presumtif/); arti('faine', { Demam: '≤39', 'Nyeri otot': 1 }, /^6 \| poin, belum/);
});

/* ---------- Perut, kulit, kandungan ---------- */
test('MELD 3.0: rumus, batas nilai lab, dan cuci darah', () => {
  const normal = { Kelamin: 'laki', Bilirubin: '0,8', INR: 1, Kreatinin: '0,7', Natrium: 140, Albumin: 4 };
  assert.equal(total('meld', normal), 6); assert.equal(total('meld', { ...normal, Kelamin: 'perempuan' }), 7);
  assert.equal(total('meld', { Kelamin: 'perempuan', Bilirubin: 3, INR: '1,5', Kreatinin: '1,2', Natrium: 130, Albumin: '2,5' }), 23);   // 23,47
  assert.equal(total('meld', { ...normal, Kreatinin: 9 }), 18); assert.equal(total('meld', { ...normal, 'Cuci darah': 1 }), 18);               // 11,14 ln 3 + 6 = 18,24
  // Mortalitas 90 hari dari rumus MSD Manual: skor 20 = 5,3% (artikel aslinya menulis 5,4%), 23 = 8,8%, 32 = 36,5%
  const berat = { Kelamin: 'perempuan', Bilirubin: 3, INR: '1,5', Kreatinin: '1,2', Natrium: 130, Albumin: '2,5' };
  arti('meld', normal, /^6 \| perkiraan mortalitas 90 hari <1%/); arti('meld', berat, /^23 \| .* 9%/); arti('meld', { ...berat, 'Cuci darah': 1 }, /^32 \| .* 37%/); assert.match(def('meld').nilai(20).t, / 5%$/); assert.match(def('meld').nilai(41).t, /di atas 85%$/);
});
test('AIMS65, kolangitis, kolesistitis, krisis tiroid', () => {
  arti('aims65', {}, /risiko rendah, .*0,3%/); arti('aims65', { Albumin: 1 }, /^1\/5 \| risiko rendah \|/); arti('aims65', { Albumin: 1, INR: 1 }, /^2\/5 \| risiko tinggi \|/); arti('aims65', { Albumin: 1, INR: 1, Kesadaran: 1, TDS: 1, Usia: 1 }, /^5\/5 \| .*31,8%/);
  arti('kolangitis', { Demam: 1 }, /Belum terpenuhi/); arti('kolangitis', { Demam: 1, Ikterus: 1 }, /Dugaan, derajat I \|/); arti('kolangitis', { Demam: 1, Ikterus: 1, 'Saluran empedu': 1, Suhu: 1 }, /Pasti, derajat I \|/);
  arti('kolangitis', { Demam: 1, Ikterus: 1, 'Saluran empedu': 1, Suhu: 1, Usia: 1 }, /Pasti, derajat II \|/); arti('kolangitis', { Demam: 1, Ikterus: 1, 'Saluran empedu': 1, INR: 1 }, /Pasti, derajat III \|/);
  arti('kolesistitis', { 'Tanda Murphy': 1, Demam: 1 }, /Dugaan, derajat I \|/); arti('kolesistitis', { 'Tanda Murphy': 1, Demam: 1, Gambaran: 1, Keluhan: 1 }, /Pasti, derajat II \|/); arti('kolesistitis', { 'Tanda Murphy': 1, Gambaran: 1 }, /Belum terpenuhi/);
  const t = { Suhu: '37,8', Nadi: '90', Kesadaran: 'normal', Saluran: 'tidak', Gagal: 'edema tungkai' };
  arti('bwps', t, /^20\/140 \| krisis tiroid kecil/); arti('bwps', { ...t, 'Ada pencetus': 1 }, /^30\/140 \| mengancam/); arti('bwps', { ...t, Kesadaran: 'gelisah', 'Fibrilasi': 1 }, /^40\/140 \| mengancam/); arti('bwps', { ...t, Nadi: '110', Kesadaran: 'delirium' }, /^45\/140 \| sangat mendukung/);
});
test('LRINEC, SCORTEN, Bishop', () => {
  const l = { CRP: '≥150', Leukosit: '15', Hb: '>13,5', Natrium: '≥135', Kreatinin: '≤1,6', Glukosa: '≤180' };
  arti('lrinec', l, /^5\/13 \| tidak menyingkirkan/); arti('lrinec', { ...l, Glukosa: '>180' }, /^6\/13 \| curiga/);
  arti('scorten', { Usia: 1 }, /3%/); arti('scorten', { Usia: 1, Nadi: 1, Ureum: 1 }, /35%/); arti('scorten', { Usia: 1, Nadi: 1, Ureum: 1, Glukosa: 1, Bikarbonat: 1 }, /90%/);
  const b = { Pembukaan: '1–2', Pendataran: '40–50', Penurunan: '−2', Konsistensi: 'lunak', Posisi: 'posterior' };
  arti('bishop', b, /^5\/13 \| belum matang/); arti('bishop', { ...b, Posisi: 'tengah' }, /^6\/13 \| matang untuk yang pernah/); arti('bishop', { ...b, Posisi: 'anterior', Pembukaan: '3–4' }, /^8\/13 \| serviks matang/);
});
