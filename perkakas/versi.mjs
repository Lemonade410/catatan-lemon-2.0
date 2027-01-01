// Menulis ulang VERSI dan BERKAS di sw.js. Jalankan dari mana saja setiap sebelum push: node perkakas/versi.mjs
// Dengan --periksa: hanya memeriksa, dan keluar dengan galat bila sw.js sudah tidak cocok.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = join(dirname(fileURLToPath(import.meta.url)), '..'), LEWATI = /^(?:\.|README\.md$|sw\.js$|perkakas\/|uji\/)/;
const daftar = d => readdirSync(d, { withFileTypes: true }).flatMap(x => (x.name.startsWith('.') ? [] : x.isDirectory() ? daftar(join(d, x.name)) : [relative(akar, join(d, x.name)).split(sep).join('/')]));
const B = {};
for (const f of daftar(akar).filter(f => !LEWATI.test(f)).sort()) B[f.replace(/^index\.html$/, './').replace(/\/index\.html$/, '/')] = 'sha256-' + createHash('sha256').update(readFileSync(join(akar, f))).digest('base64');
const sidik = createHash('sha256').update(JSON.stringify(B)).digest('hex').slice(0, 8), sw = join(akar, 'sw.js'), lama = readFileSync(sw, 'utf8');
if (lama.includes("-" + sidik + "';") && lama.includes(JSON.stringify(B, null, 2))) { console.log('sw.js sudah cocok, ' + Object.keys(B).length + ' berkas'); process.exit(0); }
if (process.argv.includes('--periksa')) { console.error('sw.js belum cocok. Jalankan: node perkakas/versi.mjs'); process.exit(1); }
const hari = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);   // tanggal WIB
writeFileSync(sw, lama.replace(/const VERSI = '[^']*';/, "const VERSI = '" + hari + '-' + sidik + "';").replace(/const BERKAS = \{[\s\S]*?\};/, () => 'const BERKAS = ' + JSON.stringify(B, null, 2) + ';'));
console.log('sw.js: versi ' + hari + '-' + sidik + ', ' + Object.keys(B).length + ' berkas');
