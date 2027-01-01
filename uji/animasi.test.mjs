/* Semua animasi: tiap langkah dan tiap pilihan digambar, lalu diperiksa angkanya. Juga kecocokan dengan topik edukasi dan topik EKG. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pasangDom, rusak } from './dom.mjs';
pasangDom();
const { ANIMASI, IRAMA_EKG, animasiTopik, animasiDari, kodeAnimasi, bacaKode } = await import('../js/animasi/daftar.js');
const { rapikanPilihan } = await import('../js/animasi/pemutar.js');
const { ALAT } = await import('../js/tampil/alat-daftar.js');
const { EKG } = await import('../js/data/ekg.js');
const TOPIK = JSON.parse(readFileSync(new URL('../data/edukasi.json', import.meta.url), 'utf8')).topik;

// Semua gabungan pilihan satu adegan
const gabungan = A => (A.opsi || []).reduce((L, q) => L.flatMap(o => q.p.map(([n]) => Object.assign({}, o, { [q.k]: n }))), [{}]);
const teks = (x, o) => (typeof x === 'function' ? x(o) : x);

for (const a of ANIMASI) test('Animasi ' + a.nama, async () => {
  const A = (await a.muat()).default;
  assert.equal(A.id, a.id); assert.equal(A.judul, a.nama); assert.equal(!!A.dokter, !!a.alat);
  assert.ok(A.langkah.length && A.kotak.length === 4);
  (A.opsi || []).forEach(q => assert.ok(q.p.some(p => p[0] === A.awal[q.k]), 'pilihan awal ' + q.k + ' tidak dikenal'));
  for (const o of gabungan(A)) {
    const g = A.lukis({ pilih() {} });
    let lama = null;
    for (const L of A.langkah) {
      const nm = a.id + ' ' + L.id + ' ' + JSON.stringify(o), v = g.nilai(L.id, o);
      assert.ok(Object.keys(v).length && Object.values(v).every(Number.isFinite), nm + ': ' + JSON.stringify(v));
      if (lama) assert.deepEqual(Object.keys(v).sort(), Object.keys(lama).sort(), nm + ': angkanya tidak lengkap, jadi geraknya terputus');
      for (const k of lama ? [0.35, 1] : [1]) { const w = {}; for (const q in v) w[q] = lama ? lama[q] + (v[q] - lama[q]) * k : v[q]; g.gambar(w, o); if (g.hidup) [0, 0.4, 3.7].forEach(t => g.hidup(t, w, o)); }
      assert.deepEqual(rusak.splice(0), [], nm);
      lama = v;
      const j = teks(L.j, o), t = teks(L.t, o);
      assert.ok(j.length > 3 && j.length < 46, nm + ': judul ' + j); assert.ok(t.length > 20 && t.length <= 250, nm + ': teks ' + t.length + ' huruf'); assert.doesNotMatch(j + t, /[—]|undefined|NaN/, nm);
    }
    if (A.rinci) { A.rinci(o); assert.deepEqual(rusak.splice(0), [], a.id + ' rinci ' + JSON.stringify(o)); }
  }
});

test('Tiap animasi keluarga punya topik edukasi, dan tidak ada topik yang dipakai dua animasi', () => {
  const ada = new Set(TOPIK.map(t => t.id)), pakai = new Set();
  for (const a of ANIMASI.filter(x => !x.alat)) { assert.ok(a.topik.length, a.id); for (const t of a.topik) { assert.ok(ada.has(t), a.id + ': topik ' + t + ' tidak ada di data/edukasi.json'); assert.ok(!pakai.has(t), t + ' dipakai dua kali'); pakai.add(t); } Object.keys(a.awal || {}).forEach(t => assert.ok(a.topik.includes(t))); }
});
test('Animasi dokter terdaftar di menu Alat', () => { for (const a of ANIMASI.filter(x => x.alat)) assert.ok(ALAT.some(x => x.id === a.alat && x.gerak), a.id); });
test('Langkah khusus dokter hanya ada di perdarahan, dan tidak pernah langkah pertama', async () => {
  for (const a of ANIMASI) { const L = (await a.muat()).default.langkah; assert.ok(!L[0].dok, a.id); if (L.some(x => x.dok)) assert.equal(a.id, 'stroke-perdarahan'); }
});
test('EKG berjalan: semua irama punya topik EKG', async () => {
  const A = (await ANIMASI.find(a => a.id === 'ekg-berjalan').muat()).default, irama = A.opsi.find(q => q.k === 'irama').p.map(p => p[0]), id = new Set(EKG.map(e => e.id));
  assert.deepEqual(Object.values(IRAMA_EKG).sort(), irama.slice().sort()); for (const t of Object.keys(IRAMA_EKG)) assert.ok(id.has(t), 'topik EKG ' + t + ' tidak ada');
});
test('Kode animasi di link bolak-balik sama, dan isian yang aneh diabaikan', async () => {
  const L = [['stroke-perdarahan', { sisi: 'ki', uk: 'b' }], ['dbd', {}]], k = kodeAnimasi(L);
  assert.equal(k, 'stroke-perdarahan.sisi-ki.uk-b,dbd'); assert.deepEqual([...bacaKode(k)], L); assert.equal(encodeURI(k), k);
  assert.equal(kodeAnimasi([]), '0'); assert.equal(bacaKode('0').size, 0); assert.equal(bacaKode('<script>,tidak-ada.x-y').size, 0);
  const A = (await animasiTopik('stroke-perdarahan').muat()).default; assert.deepEqual(rapikanPilihan(A, { sisi: 'zz', uk: 'b', lain: 1 }), { sisi: 'ka', uk: 'b' });
});
test('Animasi yang sama hanya muncul sekali walau topiknya dua', () => assert.deepEqual(animasiDari(['cdl', 'hd', 'ht', 'dbd']).map(x => [x.a.id, x.topik]), [['cuci-darah', 'cdl'], ['dbd', 'dbd']]));
