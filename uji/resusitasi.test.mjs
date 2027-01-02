/* Timer resusitasi: siklus, epinefrin, dosis, dan teks CPPT. Angka pembanding dari AHA 2025 (algoritma henti jantung dewasa dan anak). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keadaan, dosis, petunjuk, teksResus, lama } from '../js/mesin/resusitasi.js';

const T0 = new Date(2027, 0, 2, 20, 0, 0).getTime(), m = s => T0 + s * 1000;
const st = log => ({ usia: 'dewasa', bb: null, log: log.map(([s, j, x]) => ({ t: m(s), j, x: x || '' })) });

test('Siklus 2 menit dihitung dari cek irama terakhir', () => {
  const s = st([[0, 'mulai'], [10, 'irama', 'VF/pVT']]);
  let k = keadaan(s, m(100)); assert.equal(k.ke, 1); assert.equal(Math.round(k.sisa), 30); assert.equal(k.habis, false);   // cek di 30 detik pertama bukan siklus baru
  k = keadaan(s, m(131)); assert.equal(k.habis, true);
  s.log.push({ t: m(135), j: 'irama', x: 'Asistol' }); k = keadaan(s, m(140)); assert.equal(k.ke, 2); assert.equal(Math.round(k.sisa), 115); assert.equal(k.bisaKejut, false);
  assert.equal(lama(k.total), '02:20');
});
test('Epinefrin: tunggu sebelum 3 menit, boleh 3–5 menit, lewat setelah 5 menit', () => {
  const s = st([[0, 'mulai'], [5, 'irama', 'Asistol'], [20, 'epi']]);
  assert.equal(keadaan(s, m(20 + 179)).epi.tahap, 'tunggu');
  assert.equal(keadaan(s, m(20 + 180)).epi.tahap, 'boleh');
  assert.equal(keadaan(s, m(20 + 300)).epi.tahap, 'boleh');
  assert.equal(keadaan(s, m(20 + 301)).epi.tahap, 'lewat');
  assert.match(petunjuk(keadaan(st([[0, 'mulai'], [5, 'irama', 'PEA']]), m(10)))[0], /epinefrin secepatnya/);
  assert.match(petunjuk(keadaan(st([[0, 'mulai'], [5, 'irama', 'VF/pVT']]), m(10)))[0], /kejut dulu/);
});
test('ROSC menghentikan timer, RJP lagi menjalankannya', () => {
  const s = st([[0, 'mulai'], [400, 'rosc']]);
  let k = keadaan(s, m(900)); assert.equal(k.jalan, false); assert.equal(k.total, 400); assert.equal(k.rosc, true);
  s.log.push({ t: m(1000), j: 'lanjut' }); k = keadaan(s, m(1030)); assert.equal(k.jalan, true); assert.equal(Math.round(k.sisa), 90);
});
test('Dosis dewasa dan anak', () => {
  const d = dosis({ usia: 'dewasa' }, {}); assert.equal(d.epi, '1 mg IV/IO'); assert.equal(d.amio, '300 mg bolus'); assert.equal(dosis({ usia: 'dewasa' }, { amio: 1 }).amio, '150 mg');
  const a = dosis({ usia: 'anak', bb: 15 }, {});   // 0,01 mg/kg; 2 J/kg; amiodaron 5 mg/kg
  assert.match(a.epi, /^0,15 mg = 1,5 mL/); assert.match(a.kejut, /^30 J/); assert.match(a.amio, /^75 mg/);
  assert.match(dosis({ usia: 'anak', bb: 15 }, { kejut: 1 }).kejut, /^60 J/);
  assert.match(dosis({ usia: 'anak', bb: 120 }, {}).epi, /^1 mg/);   // maks 1 mg
  assert.match(dosis({ usia: 'anak', bb: 80 }, {}).amio, /^300 mg/); assert.match(dosis({ usia: 'anak', bb: 40 }, { amio: 1 }).amio, /^150 mg/);
  assert.match(dosis({ usia: 'anak' }, {}).epi, /^0,01 mg\/kg/);
});
test('Teks CPPT polos, satu kejadian satu baris', () => {
  const L = teksResus(st([[0, 'mulai'], [8, 'irama', 'VF/pVT'], [12, 'kejut', '200 J'], [135, 'irama', 'VF/pVT'], [140, 'kejut'], [150, 'epi'], [260, 'amio'], [600, 'rosc']]));
  assert.equal(L[0], 'Resusitasi (RJP) dewasa, mulai jam 20:00');
  assert.ok(L.includes('- 20:00:12 (+00:12): Kejut ke-1 200 J'));
  assert.ok(L.includes('- 20:02:30 (+02:30): Epinefrin ke-1 1 mg IV/IO'));
  assert.ok(L.includes('- 20:04:20 (+04:20): Amiodaron ke-1 300 mg bolus'));
  assert.equal(L[L.length - 1], 'Lama RJP 10:00, epinefrin 1x, kejut 2x, amiodaron 1x. Hasil: ROSC');
  assert.ok(L.every(l => !/\*/.test(l)));
});
