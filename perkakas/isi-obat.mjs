/* Memasukkan isi obat yang sudah dibaca dari sumbernya ke js/data/obat.js dan js/data/obat-farmako.js.
   Pemakaian: node perkakas/isi-obat.mjs isi.json
   isi.json: { "Nama obat": { i: [[indikasi, nomorSumber]], d: [[keperluan, dosis, 0, nomorSumber]], f: [farmakodinamik, farmakokinetik, [nomorSumber]], sumber: [[judul, url]] } }
   sumber baru ditambahkan di akhir SUMBER_OBAT; nomor sumber boleh ditulis "+0", "+1" untuk sumber baru di berkas isi ini.
   Obat yang belum ada di obat.js dibuat sebagai baris baru bila isinya membawa baru: {k, s}, atau baru: true untuk mengambil kelompok dan sediaan dari FORNAS. */
import fs from 'node:fs';
import { slugObat } from '../js/mesin/obat.js';
const akar = new URL('..', import.meta.url).pathname, pObat = akar + 'js/data/obat.js', pFk = akar + 'js/data/obat-farmako.js';
const ISI = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
// "baru": true mengambil kelompok dan sediaan dari baris FORNAS dengan nama yang sama persis
const { FORNAS } = await import(akar + 'js/data/fornas.js');
for (const [n, x] of Object.entries(ISI)) if (x.baru === true) {
  const f = FORNAS.find(q => q.n === n); if (!f) throw new Error('tidak ada di FORNAS: ' + n);
  x.baru = { k: f.k, s: [...new Set(f.e.flatMap(e => e[3].map(v => Array.isArray(v) ? v[0] : v)))].join(', '), ...(x.al ? { al: x.al } : {}) };
}
let teks = fs.readFileSync(pObat, 'utf8');
const { SUMBER_OBAT } = await import(pObat + '?' + Date.now());
const js = v => JSON.stringify(v);
// sumber baru: dicari dulu yang sama persis, supaya tidak dobel
const nomor = new Map();
for (const x of Object.values(ISI)) for (const s of x.sumber || []) { const k = s[1] || s[0]; if (nomor.has(k)) continue; let i = SUMBER_OBAT.findIndex(y => (y[1] || y[0]) === k); if (i < 0) { i = SUMBER_OBAT.length + [...nomor.values()].filter(v => v >= SUMBER_OBAT.length).length; teks = teks.replace(/\n\];\nexport const OBAT/, m => ',\n' + js(s) + m); } nomor.set(k, i); }
const nom = (x, v) => (typeof v === 'string' && v[0] === '+' ? nomor.get((x.sumber[+v.slice(1)][1] || x.sumber[+v.slice(1)][0])) : v);
const FK = {};
for (const [n, x] of Object.entries(ISI)) {
  const baris = teks.split('\n'), i = baris.findIndex(l => l.startsWith('{n:' + js(n) + ','));
  const I = (x.i || []).map(([t, s]) => [t, nom(x, s)]), D = (x.d || []).map(([a, b, c, s]) => [a, b, c || 0, nom(x, s)]);
  if (x.f) FK[slugObat(n)] = [x.f[0], x.f[1], x.f[2].map(s => nom(x, s))];
  if (i < 0) {
    if (!x.baru) throw new Error('tidak ada di obat.js: ' + n);
    const o = { n, k: x.baru.k }; if (x.baru.al) o.al = x.baru.al; if (I.length) o.i = I; if (D.length) o.d = D; if (x.a) o.a = x.a; if (x.baru.p) o.p = x.baru.p; o.s = x.baru.s; o.f = 1; o.b = [...new Set([...I, ...D].map(r => r[r.length - 1]))];
    const l = '{' + Object.entries(o).map(([k, v]) => k + ':' + js(v)).join(',') + '},';
    const nama = q => JSON.parse(q.match(/^\{n:("[^"]*")/)[1]), awal = baris.findIndex(q => q.startsWith('export const OBAT')) + 1, akhir = baris.findIndex((q, k) => k > awal && q === '];');
    let j = awal; while (j < akhir && nama(baris[j]).localeCompare(n, 'id') < 0) j++;
    if (j === akhir) { baris[akhir - 1] += ','; baris.splice(akhir, 0, l.slice(0, -1)); } else baris.splice(j, 0, l);
    teks = baris.join('\n'); continue;
  }
  let l = baris[i];
  if (I.length) {   // indikasi lama dipertahankan, yang baru ditambahkan bila teksnya belum ada
    const lamaI = l.match(/,i:(\[\[.*?\]\])(?=,[a-z]+:)/), gabung = (lamaI ? JSON.parse(lamaI[1]) : []).filter(r => !I.some(q => q[0] === r[0])).concat(I);
    if (lamaI) l = l.replace(lamaI[0], ''); l = l.replace(/^(\{n:"[^"]*",k:"[^"]*"(?:,al:"[^"]*")?)/, '$1,i:' + js(gabung));
  }
  if (D.length) {
    const lama = l.match(/,d:(\[\[.*?\]\])(?=,(?:a|p|s|f|b|lihat|i):)/);
    const baru = lama ? JSON.parse(lama[1]).filter(r => !D.some(q => q[0] === r[0])).concat(D) : D;
    l = lama ? l.replace(lama[0], ',d:' + js(baru)) : l.replace(/(,(?:a|p|s):)/, ',d:' + js(baru) + '$1');
  }
  const bs = new Set([...I, ...D].map(r => r[r.length - 1]).concat(x.f ? FK[slugObat(n)][2] : []));
  l = l.replace(/,b:\[([\d,]*)\]/, (m, a) => ',b:' + js([...new Set(a.split(',').filter(Boolean).map(Number).concat([...bs]))]));
  baris[i] = l; teks = baris.join('\n');
}
fs.writeFileSync(pObat, teks);
// farmakologi: yang lama dipertahankan, yang baru menimpa
const lamaF = fs.readFileSync(pFk, 'utf8'), m = /export const FARMAKO = \{([\s\S]*)\};/.exec(lamaF), semua = {};
for (const l of m[1].split('\n')) { const q = /^(".*?"):(\[.*\]),?$/.exec(l.trim()); if (q) semua[JSON.parse(q[1])] = JSON.parse(q[2]); }
Object.assign(semua, FK);
fs.writeFileSync(pFk, lamaF.slice(0, m.index) + 'export const FARMAKO = {\n' + Object.keys(semua).sort().map(k => js(k) + ':' + js(semua[k])).join(',\n') + '\n};\n');
console.log('obat', Object.keys(ISI).length, 'farmako', Object.keys(semua).length);
