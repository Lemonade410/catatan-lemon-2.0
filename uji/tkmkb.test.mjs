/* Buku Rekomendasi TKMKB Pusat (BPJS Kesehatan, 2025): tiap topik punya halaman, sumber primer, catatan singkat, dan materi yang terbaca.
   Angka pembanding diketik dari bukunya (halaman di komentar), bukan disalin dari aplikasi. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TKMKB } from '../js/data/tkmkb.js';
import { bacaMateri } from '../js/mesin/kartu.js';

const T = kode => TKMKB.find(t => t.kode === kode), semua = t => t.baris.map(b => b.join(' ')).join(' ') + ' ' + t.materi;

test('16 topik buku, masing-masing lengkap', () => {
  assert.equal(TKMKB.length, 16);
  assert.equal(new Set(TKMKB.map(t => t.kode)).size, 16);
  for (const t of TKMKB) {
    const m = /^(\d+)–(\d+)$/.exec(t.hal);
    assert.ok(m && +m[1] >= 3 && +m[2] <= 67 && +m[1] < +m[2], t.kode + ': halaman ' + t.hal);
    assert.ok(t.baris.length >= 4 && t.baris.every(b => b.length === 2 && b[0] && b[1]), t.kode + ': catatan singkat');
    assert.ok(t.sumber.length, t.kode + ': sumber primer');
    const B = bacaMateri(t.materi);
    assert.ok(B.filter(b => b.t === 'judul').length >= 3, t.kode + ': bagian materi');
    for (const b of B.filter(b => b.t === 'tabel')) assert.ok(b.baris.length && b.baris.every(r => r.length === b.kop.length), t.kode + ': tabel ' + b.kop[0]);
    assert.doesNotMatch(semua(t), /—/, t.kode + ': tanda pisah panjang');
  }
});
test('Angka kunci sama dengan buku', () => {
  const p = semua(T('tkmkb-pneumonia'));
  for (const x of ['>40 mg/dL', '>30x/menit', '<90/60', '≥65', 'bila >70', '<250', '72 jam', '29,2%']) assert.ok(p.includes(x), 'pneumonia (hal 14–17): ' + x);
  assert.ok(semua(T('tkmkb-tifoid')).includes('1/320') && semua(T('tkmkb-tifoid')).includes('5–7 hari'));   // hal 38
  const g = semua(T('tkmkb-hipoglikemia-neonatus'));
  for (const x of ['<47 mg/dL', '<50 mg/dL', '2 mL/kgBB', 'GIR 6', 'maks 12', '2–4 jam']) assert.ok(g.includes(x), 'hipoglikemia (hal 29–32): ' + x);
  const d = semua(T('tkmkb-dbd'));
  for (const x of ['≤100.000', '2–7 hari', '≥20%']) assert.ok(d.includes(x), 'DBD (hal 40): ' + x);
  const v = semua(T('tkmkb-ventilator'));
  for (const x of ['RR <10', '>28', 'SpO2 <90%', 'P/F <300', 'GCS ≤8', '96 jam']) assert.ok(v.includes(x), 'ventilator (hal 46–47): ' + x);
  const s = semua(T('tkmkb-sepsis'));
  for (const x of ['PELOD-2 ≥10', 'SOFA ≥2', 'RR ≥22', 'TDS ≤100', '>38,5', '30–50%']) assert.ok(s.includes(x), 'sepsis (hal 34–36): ' + x);
  assert.ok(semua(T('tkmkb-asfiksia')).includes('Downes >3'));   // hal 27
  assert.ok(semua(T('tkmkb-eswl')).includes('1.000 HU') && semua(T('tkmkb-eswl')).includes('4 kali'));   // hal 61–63
});
test('Pembaca materi: judul, butir, tabel, catatan', () => {
  const B = bacaMateri('## A\nteks\n- satu\n- dua\n| x | y |\n| 1 | 2 |\n! ragu');
  assert.deepEqual(B.map(b => b.t), ['judul', 'p', 'butir', 'tabel', 'catat']);
  assert.deepEqual(B[2].L, ['satu', 'dua']); assert.deepEqual(B[3].baris, [['1', '2']]);
});
