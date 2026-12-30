/* Alat bantu teks, angka, dan tanggal. Murni: tidak menyentuh halaman. */

export const clean = s => String(s == null ? '' : s).trim();
export const satuBaris = s => clean(s).replace(/\s+/g, ' ');
export const isNum = s => /^\d+(?:[.,]\d+)?$/.test(clean(s));
export const toNum = s => parseFloat(clean(s).replace(',', '.'));
export const numv = s => (isNum(s) ? toNum(s) : null);
export const fmt = (n, d) => n.toFixed(d).replace('.', ',');
export const angka = v => (Number.isInteger(v) ? String(v) : fmt(v, 1));
export const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const pad2 = n => (n < 10 ? '0' : '') + n;
export const slug = s => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'x';
export const normTeks = s => ' ' + String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
export const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
export const withUnit = (v, unit, rapat) => { const c = clean(v); return isNum(c) ? c + (rapat ? '' : ' ') + unit : c; };
export const ribuan = v => Math.round(v).toLocaleString('id-ID');

// Tab, spasi lebar, dan spasi berderet jadi satu spasi biasa
export const rapat = l => l.replace(/[\t\u00a0\u1680\u2000-\u200b\u202f\u205f\u3000\ufeff]+/g, ' ').replace(/ {2,}/g, ' ').trim();

// Baris teks tanpa baris kosong di tepinya
export function splitLines(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, ''));
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return lines;
}

/* ---------- Potongan baris {t, abn, bo, c}: abn = tidak normal, bo = tebal saja, c = teks polos bila beda ---------- */
// *teks* tebal di WhatsApp: spasi di tepi dikeluarkan dari tanda bintang
export function boldT(t) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
  return m[2] ? m[1] + '*' + m[2] + '*' + m[3] : t;
}
export const waBold = parts => parts.map(p => (p.abn || p.bo ? boldT(p.t) : p.t)).join('').replace(/\s+$/, '');
export const polos = parts => parts.map(p => (p.c != null ? p.c : p.t)).join('').replace(/\s+$/, '');
export function joinBits(bits, lead, sep) {
  const out = lead ? [{ t: lead }] : [];
  bits.forEach((b, i) => { if (i) out.push({ t: sep || ', ' }); out.push(b); });
  return out;
}

/* ---------- Tanggal dan jam ---------- */
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(s));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}
export const iso = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
export const hariIni = () => iso(new Date());
export const kemarin = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
export const tglText = d => d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
export const todayMid = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
export const jamKini = d => { d = d || new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
export const jamTitik = j => clean(j).replace(':', '.');
// Selisih kalender tahun, bulan, hari
export function ymd(d0, d1) {
  let y = d1.getFullYear() - d0.getFullYear(), m = d1.getMonth() - d0.getMonth(), d = d1.getDate() - d0.getDate();
  if (d < 0) { m -= 1; d += new Date(d1.getFullYear(), d1.getMonth(), 0).getDate(); }
  if (m < 0) { y -= 1; m += 12; }
  return [y, m, d];
}
export const waktuSalam = d => { const h = (d || new Date()).getHours(); return h >= 4 && h < 11 ? 'pagi' : h >= 11 && h < 15 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam'; };
export const salamLine = (salam, kenal, nama) => salam + ', selamat ' + waktuSalam() + (kenal ? ', ini dengan ' + (nama || '...') : '');

// Sidik jari pendek untuk tahu apakah teks berubah sejak disalin
export function sidik(t) {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return t.length + '.' + (h >>> 0).toString(36);
}
