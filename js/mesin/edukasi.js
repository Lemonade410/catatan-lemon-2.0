/* Doc "Edukasi Pasien dan Keluarga" (markdown) -> daftar topik. Dipakai menu Edukasi dan halaman keluarga (js/keluarga.js).
   Kode topik ada di QR yang sudah dicetak, jadi jangan diganti. */
import { normTeks } from './teks.js';

// Alamat tetap, bukan dihitung dari halaman ini: yang dibuka keluarga harus selalu halaman yang terbuka untuk umum
export const HALAMAN = 'https://lemonade410.github.io/catatan-lemon-2.0/edukasi/';
export const DOC_EDUKASI = '1AyET84U41gIyqgeETsk2LInUGrrTgZJ8WKjZtTAw0Po';
// Isi Doc yang terbuka untuk siapa pun yang punya link, sebagai markdown
export async function ambilDoc(id, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 15000);
  let r, x;
  try { r = await fetch('https://docs.google.com/document/d/' + id + '/export?format=md', { cache: 'no-store', credentials: 'omit', signal: ctl.signal }); x = await r.text(); }
  catch (e) { throw new Error(e && e.name === 'AbortError' ? 'Doc terlalu lama menjawab' : 'Doc tidak bisa dihubungi, periksa internet'); }
  finally { clearTimeout(t); }
  if (!r.ok || /^\s*</.test(x)) throw new Error('Doc belum dibuka untuk siapa pun yang punya link');
  return x;
}
const LABEL = { 'status kurasi': 'status', 'kode topik': 'kode', untuk: 'untuk', ringkasan: 'ringkas', 'kata kunci': 'kata' };
const rapikan = md => String(md || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n').map(l => {
  l = l.replace(/\s+$/, '').replace(/^(>\s?)+(?=\s*(?:[*-]|\d+\\?\.)\s)/, '');
  const h = l.match(/^(#{1,6})\s+(.*)$/);
  if (h) l = h[1] + ' ' + h[2].replace(/^\*\*(.*)\*\*$/, '$1').trim();
  return l.replace(/\\([\\`*_{}\[\]()#+\-.!>|~])/g, '$1').replace(/\*{4}/g, '**').replace(/^\s*<!--.*-->\s*$/, '');
});
function topik(judulH1, baris) {
  const m = judulH1.match(/^([^:]+):\s*(.+)$/);
  if (!m) return null;
  const meta = {};
  let i = 0;
  for (; i < baris.length; i++) {
    const l = baris[i].trim();
    if (!l) continue;
    const k = l.replace(/\*\*/g, '').match(/^([A-Za-z ]+):\s*(.*)$/), nama = k && LABEL[k[1].trim().toLowerCase()];
    if (!nama) break;
    meta[nama] = k[2].trim();
  }
  const id = ((meta.kode || '').match(/^[a-z0-9-]+/) || [''])[0];
  if (!id) return null;
  // isi: {j: judul bagian} | {p: paragraf} | {d: butir daftar, n: bernomor}
  const isi = [];
  baris.slice(i).forEach(l => {
    const h = l.match(/^#{2,6}\s+(.*)$/), d = l.match(/^\s*(?:[*-]|(\d+)\.)\s+(.*)$/);
    if (h) isi.push({ j: h[1] }); else if (d) isi.push({ d: d[2].trim(), n: d[1] ? +d[1] : 0 }); else if (l.trim()) isi.push({ p: l.replace(/^>\s?/, '').trim() });
  });
  return { id, judul: m[2].trim(), kat: m[1].trim().toLowerCase(), untuk: (meta.untuk || '').toLowerCase(), ringkas: meta.ringkas || '', kata: meta.kata || '', kurasi: /^sudah/i.test(meta.status || ''), isi };
}
export function bacaEdukasi(md) {
  const out = [], ada = new Set();
  let judul = null, buf = [];
  const tutup = () => { const t = judul === null ? null : topik(judul, buf); if (t && !ada.has(t.id)) { ada.add(t.id); out.push(t); } };
  rapikan(md).forEach(l => { const h = l.match(/^#\s+(.*)$/); if (h) { tutup(); judul = h[1].trim(); buf = []; } else if (judul !== null) buf.push(l); });
  tutup();
  return out;
}
// a: kode animasi dari js/animasi/daftar.js, kosong = bawaan
export const tautan = (ids, a, cetak) => HALAMAN + '?t=' + ids.join(',') + (a ? '&a=' + a : '') + (cetak ? '&cetak=1' : '');
// Isi satu topik dibagi per judul: [{ judul, bahaya, isi }]. Yang pertama tanpa judul = pengantar. bahaya: kapan harus segera mencari pertolongan
export function bagianTopik(t) {
  const L = [{ judul: '', bahaya: false, isi: [] }];
  t.isi.forEach(x => { if (x.j) L.push({ judul: x.j, bahaya: /^(?:segera\b|kapan harus ke igd)/i.test(x.j), isi: [] }); else L[L.length - 1].isi.push(x); });
  return L.filter(b => b.judul || b.isi.length);
}
// Topik yang kata kuncinya (kata utuh) ada di diagnosis atau plan
export function saranEdukasi(T, teks) {
  const t = normTeks(teks);
  return t.trim() ? T.filter(x => x.kata.split(',').some(k => { const w = normTeks(k); return w.trim() && t.indexOf(w) >= 0; })).map(x => x.id) : [];
}
export const kategori = T => [...new Set(['anak', 'penyakit', 'tindakan', ...T.map(t => t.kat)])].filter(k => T.some(t => t.kat === k));
