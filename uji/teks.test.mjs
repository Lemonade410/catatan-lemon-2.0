/* Tempelan EMR, TTV, lab, resep, alergi, dan laporan bayi -> teks yang siap disalin. Semua nama di sini karangan. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labTulis, labSerialTeks, labBaca } from '../js/mesin/lab.js';
import { bacaVital, rapiSuhu, umurTeks, mapDari, tidakNormal, denganUmur } from '../js/mesin/ttv.js';
import { bersih, bagianEmr, susunKonsul, teksWA, teksSOAP, bacaPasien, alergiCatatan, cpptEmr } from '../js/mesin/catatan.js';
import { resepBaris, poliBaris } from '../js/mesin/resep.js';
import { cekAlergi } from '../js/mesin/alergi.js';
import { bayiBaru, laporan, downes, BAWAAN } from '../js/mesin/bayi.js';

const wa = L => L.map(b => b.map(p => p.t).join('')), emr = L => L.map(b => b.map(p => (p.c != null ? p.c : p.t)).join('')), TAHUN = new Date().getFullYear();

/* ---------- Lab ---------- */
const LAB = ['HEMATOLOGI', 'Leukosit\t15.300*\t3800 - 10600\t/uL', 'Hemoglobin\t10.0*\t13.0 - 16.0\tg/dL', 'Trombosit\t210000\t150000 - 440000\t/uL', 'Kalium\t3.1*\t3.5 - 5.1\tmEq/L', 'HBsAg\tNon Reactive\tNon Reactive\t'].join('\n');
test('Lab: untuk WA memakai (hi)/(low), untuk EMR memakai bintang, urutannya tetap', () => {
  const L = labTulis([{ raw: LAB, tgl: '', jam: '' }]);
  assert.deepEqual(wa(L), ['Hb: 10.0 (low) (13.0–16.0) g/dL', 'Leu: 15.300 (hi) (3800–10600) /uL', 'Tr: 210000 (150000–440000) /uL', 'K: 3.1 (low) (3.5–5.1) mEq/L', 'HBsAg: non-reaktif']);
  assert.deepEqual(emr(L), ['Hb: 10.0* (13.0–16.0) g/dL', 'Leu: 15.300* (3800–10600) /uL', 'Tr: 210000 (150000–440000) /uL', 'K: 3.1* (3.5–5.1) mEq/L', 'HBsAg: non-reaktif']);
  assert.deepEqual(L.map(b => b.some(p => p.abn)), [true, true, false, true, false]);
});
test('Lab: titik ribuan tidak dikira desimal, dan desimal tidak dikira ribuan', () => {
  assert.equal(labBaca('Leukosit\t15.300*\t3800 - 10600\t/uL')[0].arah, 'hi');
  assert.equal(labBaca('Leukosit\t2.100*\t3800 - 10600\t/uL')[0].arah, 'low');
  assert.equal(labBaca('Berat Jenis\t1.040*\t1.005 - 1.030\t')[0].arah, 'hi');
});
test('Lab ulang jadi serial dari tanggal paling lama, walau yang baru dimasukkan duluan', () => {
  const s = (v, t) => ({ raw: 'Hemoglobin\t' + v + '*\t13.0 - 16.0\tg/dL', tgl: TAHUN + '-' + t, jam: '' });
  assert.deepEqual(wa(labTulis([s('8.1', '03-02'), s('12.0', '03-01')])), ['Lab serial: 01/03 -> 02/03', 'Hb: 12.0 (low) -> 8.1 (low) (13.0–16.0) g/dL']);
});
test('Lab kosong tidak menghasilkan apa-apa', () => { assert.deepEqual(labTulis([]), []); assert.deepEqual(labTulis([{ raw: '', tgl: '', jam: '' }]), []); assert.equal(typeof labSerialTeks, 'function'); });

/* ---------- TTV ---------- */
test('Suhu: satuan ruangan jadi satu °C dan tidak dobel', () => {
  for (const [a, b] of [["S: 38,5 'C", 'S: 38,5 °C'], ['S: 38,5 °C', 'S: 38,5 °C'], ['S 36.7`C SpO2 98%', 'S 36.7 °C SpO2 98%'], ["demam 38.5'C sejak pagi", 'demam 38.5 °C sejak pagi'], ['suhu 37.2 oC', 'suhu 37.2 °C']]) assert.equal(rapiSuhu(a), b);
});
test('TTV satu baris dibaca lengkap, catatan di sampingnya ikut', () => {
  const v = bacaVital("TD 90/60 mmHg N 120x/m RR 24x/menit S 38,5'C SpO2 93% NK 3 lpm").items;
  assert.deepEqual(v.map(x => x.k + '=' + x.v), ['bp=90/60', 'hr=120', 'rr=24', 'temp=38,5', 'spo2=93']);
  assert.equal(v[4].ket, 'NK 3 lpm'); assert.ok(v.every(x => x.parts[1].abn));
});
test('TTV: batas dewasa dan anak berbeda', () => {
  assert.equal(tidakNormal('hr', '130', 540), true); assert.equal(tidakNormal('hr', '130', 18), false);
  assert.equal(tidakNormal('rr', '34', 540), true); assert.equal(tidakNormal('rr', '34', 18), false);
  assert.equal(tidakNormal('bp', '85/50', 60), false); assert.equal(tidakNormal('bp', '78/50', 60), true);   // 5 tahun: 70 + 2 x usia = 80
  assert.equal(denganUmur(18, () => tidakNormal('hr', '130')), false); assert.equal(tidakNormal('hr', '130'), true);
});
test('Usia dan MAP', () => { assert.equal(umurTeks('45 th 2 bln'), 542); assert.equal(umurTeks('8 bulan'), 8); assert.ok(umurTeks('12 hari') < 1); assert.equal(umurTeks(''), null); assert.equal(mapDari('120/80'), 93); });

/* ---------- CPPT EMR -> konsul WA ---------- */
const CPPT = ['Subjective\tpasien mengeluh sesak sejak 2 hari, demam (+)', '', 'riw. alergi obat: amoxicilin', 'Objective\tKU: TSS', 'Kes: CM E4M6V5', 'TD: 150/90', 'N: 110', 'RR: 26', "S: 38.5 'C", 'SpO2: 93% NK 3 lpm', 'paru: rh +/+', 'Assesment\tPneumonia', 'DM tipe 2', 'Planning\tPlan:', 'ro thoraks', '', 'IVFD RL 500 cc/12 jam', 'Inj. ceftriaxone 2x1 gr'].join('\n');
const R = () => ({ buka: ['Assalamu\'alaikum warahmatullah dokter, selamat pagi, ini dengan Mawar', 'saya izin konsul dari ruang Sakura, atas nama:', 'Ny. Melati / 001', '45 th'], A: [], plan: [], S: [], O: [], P: [], tutup: [] });
const konsul = () => { const b = bersih(CPPT); return susunKonsul(bagianEmr(b, [0, b.length, '']), R()); };
test('CPPT dari EMR dikenali, teks biasa tidak', () => { assert.equal(cpptEmr(CPPT), 'S, O, A, P'); assert.equal(cpptEmr('pasien sesak sejak tadi pagi'), ''); });
test('Konsul: urutan dengan, Plan, S, O, P, lalu penutup', () => {
  const t = konsul(), at = ['atas nama:', '\ndengan:\n', '\nPlan:\n', '\nS:\n', '\nO:\n', '\nP:\n', 'terima kasih dokter, mohon advis lebih lanjut'].map(x => t.indexOf(x));
  assert.ok(at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), at.join());
  assert.match(t, /K\/U: tampak sakit sedang\nkes: CM, GCS E4M6V5\n\nBP: 150\/90 mmHg\nHR: 110 x\/menit\nRR: 26 x\/menit\nTemp: 38\.5 °C\nSpO2: 93% NK 3 lpm/);
  assert.match(t, /Plan:\nro thoraks\n\nS:/); assert.match(t, /P:\nIVFD RL 500 cc\/12 jam\nInj\. ceftriaxone 2x1 gr/);   // yang masuk Plan hanya sampai baris kosong pertama
});
test('Salin WA: nama dan yang tidak normal tebal, baris kosong DPJP tidak ikut', () => {
  const t = teksWA(konsul());
  for (const x of ['*Ny. Melati / 001*', '*dengan:*', 'BP: *150/90 mmHg*', 'Temp: *38.5 °C*', 'SpO2: *93%* NK 3 lpm', 'paru: *rh +/+*']) assert.ok(t.indexOf(x) >= 0, x);
  assert.doesNotMatch(t, /DPJP|raber/); assert.match(t, /\nK\/U: tampak sakit sedang\n/);
});
test('Salin SOAP: urutan S, O, A, P, plan tanpa bintang, salam, dan identitas', () => {
  const t = teksSOAP(konsul());
  assert.deepEqual(t.match(/^(?:S|O|A|P|plan):$/gm), ['S:', 'O:', 'A:', 'P:', 'plan:']); assert.doesNotMatch(t, /\*|Assalamu|Melati|terima kasih/);
});
test('Data pasien terbaca dari catatan', () => { const d = bacaPasien(konsul()); assert.deepEqual([d.umur, d.td, d.n, d.rr, d.s, d.spo2, d.o2, d.kes], [540, '150/90', '110', '26', '38.5', '93', 1, 0]); });

/* ---------- Alergi ---------- */
test('Alergi: obat sama, sekelas, dan beta-laktam lain', () => {
  const c = (a, p) => { const r = cekAlergi(a, p); return [r.same.length, r.cls.length, r.bl.length]; };
  assert.deepEqual(c('amoxicilin', 'amoxicillin 3x500 mg'), [1, 0, 0]); assert.deepEqual(c('penisilin', 'Inj. Ampicillin 4x1 gr'), [0, 1, 0]); assert.deepEqual(c('amoxicilin', 'Inj. Ceftriaxone 2x1 gr'), [0, 0, 1]);
  assert.deepEqual(c('ibuprofen', 'Inj. Ketorolac 3x30 mg'), [0, 1, 0]); assert.deepEqual(c('amoxicilin', 'paracetamol 3x500 mg'), [0, 0, 0]);
});
test('Alergi: kombinasi penisilin ikut terjaring dengan ejaan apa pun', () => { for (const p of ['co amoxiclav 3x625 mg', 'co-amoxiclav 3x625', 'coamoxiclav', 'Amoxiclav', 'amoxicillin clavulanate', 'ampicillin sulbactam', 'Inj. Unasyn', 'piperacillin tazobactam']) { const r = cekAlergi('penisilin', p); assert.ok(r.cls.length, p); } });
test('Alergi di S dibandingkan dengan P; yang disangkal tidak dihitung', () => {
  const r = alergiCatatan(konsul()); assert.equal(r.bl.length, 1);
  assert.equal(alergiCatatan('S:\nriw. alergi obat disangkal\n\nP:\namoxicillin 3x500 mg'), null);
});

/* ---------- Resep poli dan bayi ---------- */
test('Resep poli: tanpa "signa" dan jumlah obat, kode lepas lambat tetap besar', () => {
  assert.equal(resepBaris('AMLODIPINE 10 MG (30.00 TAB) SIGNA : 1X1'), 'amlodipine 10 mg 1x1'); assert.equal(resepBaris('METFORMIN XR 500 MG (60 TAB) signa 2x1'), 'metformin XR 500 mg 2x1');
  assert.deepEqual(poliBaris({ nama: 'Poli Jantung', dpjp: 'dr. Lemon', tgl: '2026-12-01', dx: 'HHD', tx: 'BISOPROLOL 5 MG (30 TAB) SIGNA : 1X1' }), ['riw. poli jantung dr. Lemon - 1 Desember 2026', 'dx:', 'hhd', 'tx:', 'bisoprolol 5 mg 1x1']);
});
test('Lapor bayi: skor Downes dan SpO2 rendah tebal', () => {
  const x = Object.assign(bayiBaru('b1'), { nama: 'By. Ny. Mawar', sex: 1, cara: 0, uk: '38-39', rr: '70', spo2: '92', dw: [null, 1, 0, 0, 0] }), t = laporan(x, Object.assign({ pf: {} }, BAWAAN));
  assert.equal(downes(x).total, 2); assert.match(t, /SPO2 : \*92% RA\*/); assert.match(t, /Down score: 2/); assert.match(t, /\*By\. Ny\. Mawar\*/); assert.match(t, /\nNCB/);
});
