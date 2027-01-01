/* Materi edukasi: pembaca Doc, pembagian halaman keluarga, saran menurut diagnosis, dan salinan bawaannya. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bacaEdukasi, bagianTopik, saranEdukasi, kategori, tautan, HALAMAN } from '../js/mesin/edukasi.js';
import { warnaLama } from '../js/warna.js';
const DATA = JSON.parse(readFileSync(new URL('../data/edukasi.json', import.meta.url), 'utf8'));

const DOC = ['# **Judul Doc**', 'Pengantar Doc.', '# **Penyakit: Contoh (Coba)**', '**Status kurasi:** Sudah dikurasi', '**Kode topik:** contoh (dipakai di link dan QR, jangan diganti)', '**Untuk:** keluarga', '**Ringkasan:** Ringkasnya', '**Kata kunci:** contoh, uji coba', 'Kalimat **pengantar.**', '### **Apa itu contoh?**', 'Isi\\.', '  - Butir satu', '1. Nomor satu', '### **Segera ke IGD jika**', '- Sesak', '# **Template topik baru**', 'tidak dibaca'].join('\n');
test('Doc dibaca jadi topik; bagian tanpa kode dilewati', () => {
  const T = bacaEdukasi(DOC); assert.equal(T.length, 1);
  assert.deepEqual(T[0], { id: 'contoh', judul: 'Contoh (Coba)', kat: 'penyakit', untuk: 'keluarga', ringkas: 'Ringkasnya', kata: 'contoh, uji coba', kurasi: true, isi: [{ p: 'Kalimat **pengantar.**' }, { j: 'Apa itu contoh?' }, { p: 'Isi.' }, { d: 'Butir satu', n: 0 }, { d: 'Nomor satu', n: 1 }, { j: 'Segera ke IGD jika' }, { d: 'Sesak', n: 0 }] });
  assert.deepEqual(bagianTopik(T[0]).map(b => [b.judul, b.bahaya, b.isi.length]), [['', false, 1], ['Apa itu contoh?', false, 3], ['Segera ke IGD jika', true, 1]]);
});
test('Salinan bawaan: kode unik, lengkap, dan tiap topik penyakit atau anak punya kotak merah', () => {
  assert.match(DATA.per, /^\d{4}-\d{2}-\d{2}/); assert.ok(DATA.topik.length >= 27);
  assert.equal(new Set(DATA.topik.map(t => t.id)).size, DATA.topik.length);
  for (const t of DATA.topik) { assert.match(t.id, /^[a-z0-9-]+$/); assert.ok(t.judul && t.ringkas && t.isi.length > 3, t.id); assert.ok(['pasien', 'keluarga'].includes(t.untuk), t.id + ': ' + t.untuk); }
  for (const t of DATA.topik.filter(x => x.kat !== 'tindakan' && x.id !== 'syok')) assert.ok(bagianTopik(t).some(b => b.bahaya), t.id + ' tanpa bagian "Segera ..." atau "Kapan harus ke IGD"');
});
// QR yang sudah dicetak menyimpan kode ini. Menambah boleh, mengganti atau menghapus jangan
test('Kode topik yang sudah dipakai di QR tetap ada', () => { const ada = new Set(DATA.topik.map(t => t.id)); for (const k of 'diare-dehidrasi kejang-demam dm hiperglikemia ht pjk chf aki ckd dbd tifus gout dislipidemia syok infus ngt dc cvc cdl intubasi rjp dnr rjp-awam hd hd-supportif stroke-perdarahan stroke-sumbatan'.split(' ')) assert.ok(ada.has(k), k); });
test('Saran materi menurut diagnosis', () => {
  const s = t => saranEdukasi(DATA.topik, t);
  assert.deepEqual(s('Stroke non hemoragik hari ke-2'), ['stroke-sumbatan']); assert.deepEqual(s('SH, perdarahan intraserebral'), ['stroke-perdarahan']);
  assert.deepEqual(s(''), []); assert.ok(s('syok septik ec pneumonia').includes('syok'));
});
test('Urutan bidang dan link QR', () => {
  assert.deepEqual(kategori(DATA.topik), ['anak', 'penyakit', 'tindakan']);
  assert.equal(tautan(['ht', 'dm']), HALAMAN + '?t=ht,dm'); assert.equal(tautan(['cvc'], 'infus-pusat.di-d', true), HALAMAN + '?t=cvc&a=infus-pusat.di-d&cetak=1'); assert.match(HALAMAN, /^https:\/\/lemonade410\.github\.io\/catatan-lemon-2\.0\/edukasi\/$/);
});
test('Warna untuk peramban lama: terang, dan jaringan yang sehat', () => {
  assert.equal(warnaLama('a{color:light-dark(#111, rgba(0, 0, 0, .5));}'), 'a{color:#111;}');
  assert.equal(warnaLama('fill: color-mix(in oklab, var(--mati) var(--k, 0%), var(--sehat));'), 'fill: var(--sehat);');
  assert.equal(warnaLama('fill: color-mix(in oklab, var(--sehat) var(--k, 100%), var(--mati));'), 'fill: var(--sehat);');
  for (const f of ['dasar', 'animasi', 'keluarga']) { const t = warnaLama(readFileSync(new URL('../css/' + f + '.css', import.meta.url), 'utf8')); assert.doesNotMatch(t, /light-dark\(|color-mix\(/); assert.equal(t.split('(').length, t.split(')').length, f); }
});
