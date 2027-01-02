/* Aturan tetap aplikasi: halaman keluarga terpisah dari catatan pasien, tidak ada jalan keluar ke alamat lain, catatan terenkripsi dan hilang 12 jam,
   semua tautan di dalam aplikasi ada tujuannya, dan sw.js cocok dengan isi berkas. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { webcrypto } from 'node:crypto';
const AKAR = new URL('../', import.meta.url), baca = f => readFileSync(new URL(f, AKAR), 'utf8');
const pohon = d => readdirSync(new URL(d, AKAR), { withFileTypes: true }).flatMap(x => (x.isDirectory() ? pohon(d + x.name + '/') : [d + x.name]));

// Semua berkas js yang bisa sampai ke suatu berkas lewat import, termasuk import()
function jangkauan(f, ada = new Set()) {
  if (ada.has(f)) return ada;
  ada.add(f);
  const s = baca(f).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of s.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)'(\.[^']+)'/g)) jangkauan(new URL(m[1], new URL(f, AKAR)).href.slice(AKAR.href.length), ada);
  return ada;
}
test('Halaman keluarga tidak menjangkau modul catatan pasien', () => {
  const J = jangkauan('js/keluarga.js');
  assert.ok(J.size > 20 && J.has('js/animasi/stroke-perdarahan.js'));
  for (const f of ['js/simpan.js', 'js/setelan.js', 'js/awan.js', 'js/ui.js', 'js/main.js', 'js/mesin/catatan.js', 'js/data/guideline.js', 'js/data/sambung.js']) assert.ok(!J.has(f), 'js/keluarga.js menjangkau ' + f);
});
test('Kedua halaman hanya boleh menghubungi situsnya sendiri dan Google Docs', () => {
  const csp = f => /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(baca(f))[1];
  assert.equal(csp('index.html'), csp('edukasi/index.html')); assert.match(csp('index.html'), /default-src 'self'; script-src 'self';/);
  assert.match(csp('index.html'), /connect-src 'self' https:\/\/docs\.google\.com https:\/\/\*\.googleusercontent\.com;/);
  for (const f of ['index.html', 'edukasi/index.html']) assert.doesNotMatch(baca(f), /<script(?![^>]*\bsrc=)|\son\w+=|src="https?:/, f + ': skrip di dalam halaman atau dari luar');
});
test('sw.js cocok dengan isi berkas (kalau gagal: node perkakas/versi.mjs)', () => { execFileSync(process.execPath, [new URL('perkakas/versi.mjs', AKAR).pathname, '--periksa'], { stdio: 'pipe' }); });
test('Semua berkas yang diimpor ada', () => { for (const f of jangkauan('js/main.js')) assert.ok(baca(f).length, f); });

test('Tautan antarhalaman ada tujuannya', async () => {
  const { ALAT } = await import('../js/tampil/alat-daftar.js'), { EKG } = await import('../js/data/ekg.js'), { OBAT } = await import('../js/data/obat.js'), { slugObat } = await import('../js/mesin/obat.js'), { GUIDELINE } = await import('../js/data/guideline.js'), { TAMBAHAN } = await import('../js/data/skor-tambahan.js'), { TKMKB } = await import('../js/data/tkmkb.js');
  const K = JSON.parse(baca('data/kartu.json')), ada = { alat: new Set(ALAT.map(a => a.id)), ekg: new Set(EKG.map(e => e.id)), obat: new Set(OBAT.map(o => slugObat(o.n))), kartu: new Set(['istilah'].concat([K.skor, K.obat, K.tabel, GUIDELINE, TAMBAHAN, TKMKB].flatMap(L => L.map(k => k.kode)))) };
  let n = 0;
  for (const f of pohon('js/').filter(f => f.endsWith('.js'))) for (const m of baca(f).matchAll(/["']#(alat|ekg|obat|kartu)-([a-z0-9-]+)["']/g)) { n++; assert.ok(ada[m[1]].has(m[2]), f + ': ' + m[0]); }
  assert.ok(n > 100, 'hanya ' + n + ' tautan yang ditemukan');
  // Sambungan edukasi dan guideline: dua-duanya harus ada
  const { SAMBUNG, topikGuideline } = await import('../js/data/sambung.js'), topik = new Set(JSON.parse(baca('data/edukasi.json')).topik.map(t => t.id));
  for (const [t, G] of Object.entries(SAMBUNG)) { assert.ok(topik.has(t), 'topik edukasi ' + t); for (const g of G) { assert.ok(/^gl-/.test(g) && ada.kartu.has(g), t + ' -> ' + g); assert.ok(topikGuideline(g).includes(t)); } }
  for (const e of EKG) for (const r of e.r || []) assert.ok(ada.ekg.has(r), e.id + ' -> ' + r);
});

/* ---------- Penyimpanan ---------- */
test('Catatan pasien terenkripsi, butuh password, dan hilang 12 jam setelah terakhir diedit', async () => {
  const L = new Map(); globalThis.localStorage = { getItem: k => (L.has(k) ? L.get(k) : null), setItem: (k, v) => L.set(k, String(v)), removeItem: k => L.delete(k) };
  const M = await import('../js/simpan.js'), b64 = u => Buffer.from(u).toString('base64'), acak = n => webcrypto.getRandomValues(new Uint8Array(n)), s = webcrypto.subtle;
  const garam = acak(16), iv = acak(12), dasar = await s.importKey('raw', new TextEncoder().encode('uji'), 'PBKDF2', false, ['deriveKey']), k = await s.deriveKey({ name: 'PBKDF2', salt: garam, iterations: 100000, hash: 'SHA-256' }, dasar, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const w = { it: 100000, s: b64(garam), iv: b64(iv), ct: b64(new Uint8Array(await s.encrypt({ name: 'AES-GCM', iv }, k, acak(32)))) };
  M.gantiBungkus({ biasa: w, ringkas: w });
  assert.equal(await M.bukaKunci('bukan ini'), 'salah'); assert.ok(M.S.terkunci);
  assert.equal(await M.bukaKunci('uji'), 'ok');
  const b = M.S.data.bed[0]; b.ed = true; b.t = 'dengan:\npneumonia rahasia'; M.S.data.anim = { 'stroke-perdarahan': { o: { sisi: 'ki' }, ikut: true }, 'KODE ANEH': { o: {} } };
  M.simpan(); await M.simpanSegera();
  const isi = L.get(M.K.data); assert.ok(isi && !/rahasia|pneumonia|sisi/.test(isi), 'isi catatan terbaca tanpa password');
  M.kunciLagi(); assert.ok(M.S.terkunci); assert.equal(await M.bukaKunci('uji'), 'ok');
  assert.match(M.S.data.bed[0].t, /pneumonia rahasia/); assert.deepEqual(M.S.data.anim, { 'stroke-perdarahan': { o: { sisi: 'ki' }, ikut: true } });
  M.kunciLagi(); await M.simpanSegera();
  const x = JSON.parse(L.get(M.K.data)); x.t = Date.now() - 12 * 3600e3 + 60e3; L.set(M.K.data, JSON.stringify(x)); assert.equal(M.buangKedaluwarsa(), false);
  x.t = Date.now() - 12 * 3600e3 - 60e3; L.set(M.K.data, JSON.stringify(x)); assert.equal(M.buangKedaluwarsa(), true); assert.equal(L.has(M.K.data), false);
});
