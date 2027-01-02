/* Hitungan: skor, ginjal, cairan, dosis, tetesan. Angka pembandingnya dihitung tangan dari rumus pedomannya, bukan disalin dari keluaran aplikasi. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { news2, qsofa, shockIndex, ginjal, elektrolit, qtc, imt, bbIdeal, brinkman, kehamilan, skorRS, mauriceKing, dehidrasiWHO, daldiyono } from '../js/mesin/skor.js';
import { hollidaySegar, baris, tetesan } from '../js/mesin/cairan.js';
import { hitungAnak, hitungDewasa, cocokAnak, slugObat } from '../js/mesin/obat.js';
import { OBAT, SUMBER_OBAT } from '../js/data/obat.js';
import { POMPA, pompaDosis, pompaMl } from '../js/data/dosis.js';
import { cekBB, bbCatatan } from '../js/mesin/bb.js';

const dekat = (a, b, beda = 0.05) => assert.ok(Math.abs(a - b) <= beda, a + ' seharusnya ' + b);
const d = o => Object.assign({ anak: false, umur: 600, sex: 0, kes: 0, gcs: null, o2: 0, tanda: null }, o), sel = (r, id) => r.rows.find(x => x.id === id);

test('NEWS2: pasien sehat 0, semua terburuk 19', () => {
  assert.equal(news2(d({ rr: '16', spo2: '98', td: '120/80', n: '70', s: '37' })).total, 0);
  const r = news2(d({ rr: '28', spo2: '88', o2: 1, td: '80/50', n: '140', s: '39,5', kes: 3 }));
  assert.equal(r.total, 3 + 3 + 2 + 3 + 3 + 3 + 2);
  assert.equal(r.risk, 'tinggi');
});
test('NEWS2: batas tiap kolom', () => {
  const n = o => news2(d(Object.assign({ rr: '16', spo2: '98', td: '120/80', n: '70', s: '37' }, o))).total;
  for (const [o, x] of [[{ rr: '8' }, 3], [{ rr: '11' }, 1], [{ rr: '20' }, 0], [{ rr: '21' }, 2], [{ rr: '25' }, 3], [{ spo2: '95' }, 1], [{ spo2: '93' }, 2], [{ spo2: '91' }, 3], [{ td: '110/70' }, 1], [{ td: '100/70' }, 2], [{ td: '90/60' }, 3], [{ td: '220/100' }, 3], [{ n: '91' }, 1], [{ n: '111' }, 2], [{ n: '131' }, 3], [{ n: '40' }, 3], [{ s: '36' }, 1], [{ s: '35' }, 3], [{ s: '38,1' }, 1], [{ s: '39,1' }, 2]]) assert.equal(n(o), x, JSON.stringify(o));
});
test('NEWS2 tidak menebak data yang kosong', () => { const r = news2(d({ rr: '20', spo2: '', td: '', n: '80', s: '37' })); assert.equal(r.ok, false); assert.deepEqual(r.miss, ['SpO2', 'TD']); });
test('qSOFA dan shock index', () => {
  assert.equal(qsofa(d({ rr: '22', td: '100/60', kes: 1 })).total, 3);
  assert.equal(qsofa(d({ rr: '21', td: '101/60' })).total, 0);
  assert.equal(shockIndex(d({ n: '120', td: '80/50' })).v, 1.5);
});
test('Ginjal: CKD-EPI 2021, Cockcroft-Gault, Schwartz', () => {
  const v = (o, id) => ginjal(d(o)).list.find(x => x.id === id).v;
  dekat(v({ cr: '1,0', umur: 50 * 12, sex: 0 }, 'ckd'), 91.69);
  dekat(v({ cr: '0,7', umur: 60 * 12, sex: 1 }, 'ckd'), 98.95);
  dekat(v({ cr: '1', umur: 60 * 12, sex: 0, bb: '70' }, 'cg'), 77.78);
  dekat(v({ cr: '1', umur: 60 * 12, sex: 1, bb: '70' }, 'cg'), 66.11);
  dekat(v({ cr: '0,5', umur: 60, tb: '110', anak: true }, 'schw'), 90.86);
  dekat(ginjal(d({ cr: '88,4', crU: 1 })).scr, 1, 0.001);
});
test('Elektrolit: natrium koreksi, osmolalitas, anion gap, kalsium koreksi', () => {
  const E = x => Object.fromEntries(elektrolit(x).list.map(r => [r.id, r]));
  // Contoh pasien di laporan kasus SHH (Cureus 2026;18:e116797): Na 132, glukosa 1.080 -> natrium koreksi 148, osmolalitas efektif 324
  const a = E({ na: '132', gds: '1080' }); dekat(a.nak.v, 147.68, 0.01); dekat(a.osm.v, 324, 0.01); assert.equal(a.osm.w, 2); assert.ok(!a.ag && !a.cak);
  const b = E({ na: '140', gds: '90', ur: '30', cl: '104', hco3: '24', alb: '2,4', ca: '7,8' });
  assert.ok(!b.nak, 'glukosa normal tidak perlu koreksi'); dekat(b.osm.v, 285, 0.01); dekat(b.osmt.v, 290, 0.01); assert.equal(b.osmt.w, 0);
  assert.equal(b.ag.v, 12); assert.equal(b.ag.w, 0); dekat(b.agk.v, 17, 0.001); assert.equal(b.agk.w, 2); dekat(b.cak.v, 9.08, 0.001);
  assert.deepEqual(elektrolit({ na: '13,2', gds: '200' }), { list: [], luar: ['Natrium'] }); assert.deepEqual(elektrolit({}), { list: [], luar: [] });
});
test('QTc: Bazett untuk laju 60 sampai 100, Fridericia di luar itu', () => {
  const s = qtc('400', '60'); assert.deepEqual([s.b, s.f, s.pakai], [400, 400, 'b']);
  const c = qtc('360', '100'); dekat(c.b, 464.8, 0.1); dekat(c.f, 426.8, 0.1); assert.equal(c.pakai, 'b'); assert.equal(qtc('300', '101').pakai, 'f'); assert.equal(qtc('420', '59').pakai, 'f');
  for (const x of [['', '60'], ['400', ''], ['40', '60'], ['400', '5']]) assert.equal(qtc(...x), null);
});
test('IMT, BB ideal, Brinkman, usia kehamilan', () => {
  dekat(imt('70', '175'), 22.86, 0.01);
  assert.equal(bbIdeal('170', 0), 66); assert.equal(bbIdeal('160', 1), 52.4);
  assert.deepEqual(brinkman('20', '30'), { v: 600, k: 'berat' });
  const k = kehamilan(new Date(2026, 0, 1), new Date(2026, 6, 2)); assert.deepEqual([k.w, k.d], [26, 0]); assert.equal(k.hpl.toDateString(), new Date(2026, 9, 8).toDateString());
});
test('Dehidrasi: tabel RS, Maurice King, WHO, Daldiyono', () => {
  assert.equal(skorRS(d({}), { rku: 0, rmata: 0, rmulut: 0, rnapas: 0, rturgor: 0, rnadi: 0 }).total, 6);
  assert.deepEqual([skorRS(d({}), { rku: 2, rmata: 2, rmulut: 2, rnapas: 2, rturgor: 2, rnadi: 2 })].map(r => [r.total, r.cls])[0], [18, 2]);
  assert.equal(mauriceKing(d({}), { mku: 1, mturgor: 1, mmata: 1, muub: 1, mmulut: 1, mnadi: 1 }).cls, 1);
  assert.equal(dehidrasiWHO(d({ tanda: { mata: 1, turgor: 2 } }), { wKu: 0, wMn: 0 }).cls, 2);
  assert.equal(dehidrasiWHO(d({ tanda: { mata: 0, turgor: 0 } }), { wKu: 0, wMn: 0 }).cls, 0);
  const r = daldiyono(d({ td: '80/50', n: '130', kes: 1, rr: '32', bb: '60', umur: 480, tanda: { turgor: 1, akral: 1 } }), { dHaus: true });
  assert.equal(r.total, 7); assert.equal(r.need, 2800);   // 7/15 x 10% x 60 kg
});
test('Cairan: rumatan dan tetesan', () => {
  for (const [bb, v] of [[8, 800], [10, 1000], [15, 1250], [20, 1500], [25, 1600], [70, 2500]]) assert.equal(hollidaySegar(bb), v);
  const m = tetesan('500', '8', 20); dekat(m.tpm, 20.83, 0.01); assert.equal(m.mlJam, 62.5);
  assert.equal(tetesan('500', '0', 20), null);
});
test('Cairan: sepsis, rencana C, DBD, luka bakar', () => {
  assert.deepEqual(sel(baris(60, d({}), { cond: 0 }), 'ssc').res, ['≥1.800 ml dalam 3 jam']);
  assert.deepEqual(sel(baris(10, { anak: true, umur: 8 }, { cond: 1, dx: 2 }), 'c').res, ['300 ml dalam 1 jam', 'lalu 700 ml dalam 5 jam', 'total 1.000 ml']);
  assert.deepEqual(sel(baris(12, { anak: true, umur: 24 }, { cond: 1, dx: 2 }), 'c').res.slice(0, 2), ['360 ml dalam 30 menit', 'lalu 840 ml dalam 2,5 jam']);
  assert.equal(sel(baris(50, d({}), { cond: 2, dbd: 2 }), 'hs').res[0], '1.000 ml dalam 15 menit');
  assert.deepEqual(sel(baris(70, d({}), { cond: 3, tbsa: '20', jam: '0' }), 'park').res, ['total 24 jam 5.600 ml', '8 jam pertama: 2.800 ml (350 ml/jam)', '16 jam berikutnya: 2.800 ml (175 ml/jam)']);
  assert.equal(sel(baris(70, d({}), { cond: 3, tbsa: '20', jam: '4' }), 'park').res[1], 'sisa 4 jam dari 8 jam pertama: 2.800 ml (700 ml/jam)');
});
test('Dosis anak: parasetamol per kg, dengan batas dan volume sirup', () => {
  const o = OBAT.find(x => x.n === 'Parasetamol'), oral = o.a[0];
  const r = hitungAnak(oral, 12, 30); assert.equal(r.t, '180 mg'); assert.equal(r.ml[0], '7,5 mL sirup 120 mg/5 mL');
  const b = hitungAnak(oral, 80, 170); assert.equal(b.z, 1000); assert.equal(b.kena, true);
  assert.deepEqual(hitungAnak(oral, null, 30), { no: 'isi BB' });
});
test('Dosis anak: tidak ada obat yang melewati batas maksimalnya, di BB dan usia berapa pun', () => {
  let n = 0;
  for (const o of OBAT) for (const x of o.a || []) for (const [bb, u] of [[2.5, 0.3], [5, 3], [9, 10], [14, 36], [22, 84], [40, 144], [90, 200]]) {
    const r = hitungAnak(x, bb, u);
    if (r.z == null) continue;
    n++;
    assert.ok(r.a <= r.z + 1e-9, o.n + ': batas bawah lebih besar daripada batas atas');
    if (x.maks != null) assert.ok(r.z * (x.bagi || 1) <= x.maks + 1e-6, o.n + ' ' + bb + ' kg melewati maks');
    if (x.maksKali != null) assert.ok(r.z <= x.maksKali + 1e-6, o.n + ' ' + bb + ' kg melewati maks per kali');
    for (const t of r.ml) assert.doesNotMatch(t, /NaN|Infinity|undefined/, o.n);
  }
  assert.ok(n > 500, 'hanya ' + n + ' hitungan yang diperiksa');
});
test('Dosis dewasa per kg berhenti di batasnya', () => assert.deepEqual(hitungDewasa([[0.9, null, 'mg', 90]], 120), ['90 mg (batas)']));
test('Batas usia dan BB: batas bawah ikut, batas atas tidak', () => {
  assert.equal(cocokAnak({ u0: 1, u1: 12 }, 5, 1), true); assert.equal(cocokAnak({ u0: 1, u1: 12 }, 5, 12), false); assert.equal(cocokAnak({ b0: 10 }, null, 5), null);
});
test('Data obat: nama unik, kode unik, dan semua sumbernya ada', () => {
  const S = OBAT.map(o => slugObat(o.n)); assert.equal(new Set(S).size, S.length);
  for (const o of OBAT) { assert.ok(o.b && o.b.length, o.n + ' tanpa sumber'); for (const i of o.b) assert.ok(SUMBER_OBAT[i], o.n + ': sumber nomor ' + i + ' tidak ada'); }
});
test('Syringe pump: mL/jam dari dosis, dan sebaliknya', () => {
  const P = id => POMPA.find(p => p.id === id);
  dekat(pompaMl(P('ne'), 0.1, 60, 4, 50), 4.5, 1e-9);      // 80 µg/mL; 6 µg/menit = 360 µg/jam
  dekat(pompaMl(P('dopa'), 5, 50, 200, 50), 3.75, 1e-9);   // 4.000 µg/mL; 250 µg/menit = 15.000 µg/jam
  dekat(pompaMl(P('vaso'), 0.03, 60, 20, 50), 4.5, 1e-9);  // 0,4 U/mL; 1,8 U/jam
  for (const p of POMPA) for (const bb of [3, 12, 60]) dekat(pompaDosis(p, pompaMl(p, 0.1, bb, 4, 50), bb, 4, 50), 0.1, 1e-9);
});
test('BB yang tidak masuk akal diingatkan, gram jadi kg', () => {
  assert.equal(bbCatatan('3.200', 'gram'), '3,2'); assert.equal(bbCatatan('3200', ''), '3,2'); assert.equal(bbCatatan('12,5', 'kg'), '12,5');
  assert.match(cekBB('3200', 1, '1 bln'), /gram/); assert.equal(cekBB('12', 24, '2 th'), ''); assert.notEqual(cekBB('45', 24, '2 th'), '');
});

/* ---------- Kalkulator obat dan FORNAS ---------- */
test('Kalkulator obat: sediaan FORNAS terbaca', async () => {
  const { bacaSediaan } = await import('../js/mesin/kalkulator.js');
  const s = t => { const r = bacaSediaan(t); return r && [r.bentuk, r.jumlah, r.sat, r.kadar]; };
  assert.deepEqual(s('sir 120 mg/5 mL'), ['cair', 120, 'mg', 24]);
  assert.deepEqual(s('inj 2%'), ['cair', 20, 'mg', 20]);                 // 2 g/100 mL
  assert.deepEqual(s('inj 1.000 mg'), ['serbuk', 1000, 'mg', null]);
  assert.deepEqual(s('inj 0,05 mg/mL (i.m./i.v.)'), ['cair', 0.05, 'mg', 0.05]);
  assert.deepEqual(s('inj 5 mcg/mL (i.v.)'), ['cair', 0.005, 'mg', 0.005]);
  assert.deepEqual(s('inj 1,2 juta IU/mL (i.m.)'), ['cair', 1200000, 'IU', 1200000]);
  assert.deepEqual(s('tab 500 mg*'), ['padat', 500, 'mg', null]);
  assert.equal(bacaSediaan('gel 2%'), null);
});
test('Kalkulator obat: mL, tablet, vial, tetes, dan infus kontinu', async () => {
  const { bacaSediaan, hitungObat, infusKontinu } = await import('../js/mesin/kalkulator.js');
  let r = hitungObat({ dosis: 15, sat: 'mg', perKg: true, bb: 20, sed: bacaSediaan('sir 120 mg/5 mL') });
  assert.equal(r.dosis, 300); assert.equal(r.ml, 12.5);                   // 15 × 20 = 300 mg; 300 / 24 mg/mL
  r = hitungObat({ dosis: 750, sat: 'mg', sed: bacaSediaan('tab 500 mg') }); assert.equal(r.tablet, 1.5);
  r = hitungObat({ dosis: 2, sat: 'g', sed: bacaSediaan('inj 1.000 mg'), larut: 10, encer: 100, lama: 30, faktor: 20 });
  assert.equal(r.ml, 20); assert.equal(r.vial, 2); assert.equal(r.infus.volume, 120); assert.equal(r.infus.mlJam, 240); assert.equal(r.infus.tpm, 80);   // 120 mL × 20 tetes / 30 menit
  assert.ok(hitungObat({ dosis: 1, sat: 'IU', sed: bacaSediaan('inj 30 mg/mL') }).beda);
  assert.deepEqual(hitungObat({ dosis: 1, sat: 'g', sed: bacaSediaan('inj 1.000 mg') }).miss, ['pelarut vial']);
  r = infusKontinu({ dosis: 0.1, sat: 'mcg', waktu: 'menit', perKg: true, bb: 60, jumlah: 4, vol: 50 });
  dekat(r.mlJam, 4.5, 1e-9);                                              // 0,1 × 60 × 60 = 360 µg/jam; 4 mg/50 mL = 80 µg/mL
});
test('FORNAS 2026: isi lengkap dan obat aplikasi terpasang', async () => {
  const { FORNAS } = await import('../js/data/fornas.js'), { NAMA_FORNAS } = await import('../js/data/fornas-nama.js'), { pasangFornas } = await import('../js/mesin/obat.js');
  const K = new Set(['darurat', 'nyeri', 'antibiotik', 'cerna', 'napas', 'alergi', 'saraf', 'jantung', 'darah', 'gula', 'cairan', 'virus', 'obgyn', 'bius', 'kulit', 'mata', 'kemih', 'vaksin', 'kanker', 'lain']);
  assert.ok(FORNAS.length > 600);
  assert.equal(new Set(FORNAS.map(f => f.n)).size, FORNAS.length, 'nama FORNAS dobel');
  for (const f of FORNAS) { assert.ok(K.has(f.k), f.n + ' kelompok ' + f.k); for (const e of f.e) assert.ok(typeof e[0] === 'string' && e[1] >= 10 && e[1] <= 233 && typeof e[2] === 'string' && Array.isArray(e[3]), f.n); }
  const byN = new Set(FORNAS.map(f => f.n)); for (const [a, b] of Object.entries(NAMA_FORNAS)) { assert.ok(OBAT.some(o => o.n === a), 'obat ' + a); [].concat(b).forEach(n => assert.ok(byN.has(n), 'FORNAS ' + n)); }
  const P = pasangFornas(OBAT, FORNAS, NAMA_FORNAS);
  assert.equal(P.pas.get('Parasetamol')[0].n, 'Parasetamol'); assert.equal(P.pas.get('Ko-amoksiklav')[0].n, 'Amoksisilin + asam klavulanat');
  assert.ok(!P.sisa.some(f => f.n === 'Parasetamol'));
});
test('Indikasi, sumber per baris, dan farmakologi menunjuk sumber yang ada', async () => {
  const { FARMAKO } = await import('../js/data/obat-farmako.js'), slug = new Set(OBAT.map(o => slugObat(o.n))), ok = i => Number.isInteger(i) && SUMBER_OBAT[i];
  for (const o of OBAT) { for (const x of o.i || []) assert.ok(x[0] && ok(x[1]), o.n + ' indikasi'); for (const d of o.d || []) if (d[3] != null) assert.ok(ok(d[3]), o.n + ' sumber baris'); }
  for (const [k, x] of Object.entries(FARMAKO)) { assert.ok(slug.has(k), 'farmako ' + k); assert.ok(x[0] && x[1] && x[2].length && x[2].every(ok), 'farmako ' + k); }
});
test('Dosis dewasa per kg selalu berupa daftar [a, z, satuan, maks]', () => {
  for (const o of OBAT) for (const d of o.d || []) if (d[2]) {
    assert.ok(Array.isArray(d[2]), o.n + ': ' + d[0]);
    for (const x of d[2]) assert.ok(typeof x[0] === 'number' && typeof x[2] === 'string', o.n + ': ' + d[0]);
  }
});
