/* Doc "Database Skor Klinis IGD" (markdown) -> kartu skor, kartu obat, tabel guideline, dan glosarium.
   Dipakai untuk salinan bawaan (data/kartu.json) dan untuk memuat ulang dari Doc. */
import { sidik, normTeks } from './teks.js';

const polos = t => { let s = String(t); for (let i = 0; i < 3; i++) s = s.replace(/\\([\\*_\-<>|~#+.!\[\](){}`=&^$])/g, '$1'); return s; };
const daftar = s => (s || '').split('\n').filter(l => /^\s*[-*] +\S/.test(l)).map(l => polos(l.replace(/^\s*[-*] +/, '')).trim());
const tabel = s => (s || '').split('\n').filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => polos(x.trim()).replace(/\*\*/g, '').trim())).filter(r => r.some(x => x && !/^:?-+:?$/.test(x)));
// Tiap baris teks WA dipisah baris kosong; baris berisi dua spasi = baris kosong yang disengaja
function teksWA(s) {
  const out = [];
  (s || '').split('\n').forEach(l => { if (l.trim()) out.push(polos(l.trim())); else if (l === '  ' && out.length && out[out.length - 1]) out.push(''); });
  while (out.length && !out[out.length - 1]) out.pop();
  return out.join('\n');
}
export function bacaKartu(md) {
  const out = { skor: [], obat: [], tabel: [], istilah: [], konversi: [], tautan: [] };
  const P = String(md || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split(/^## +(?:\*\*)?(.+?)(?:\*\*)?\s*$/m);
  let bagian = 'skor';
  for (let i = 1; i < P.length; i += 2) {
    const judul = polos(P[i]).trim(), isi = P[i + 1] || '';
    if (/^glosarium/i.test(judul)) { out.istilah = tabel(isi).slice(1).filter(r => r.length > 1 && r[0]).map(r => [r[0], r[1]]); continue; }
    if (/^konversi/i.test(judul)) { out.konversi = daftar(isi); continue; }
    if (/^obat emergensi, penopang/i.test(judul)) { bagian = 'obat'; continue; }
    if (/tautan resmi/i.test(judul)) { out.tautan = isi.split('\n').map(l => /^\s*(?:[-*] +)?\[(.+?)\]\((https:\/\/\S+?)\)\s*$/.exec(l)).filter(Boolean).map(m => [polos(m[1]), m[2]]); continue; }
    const m = /^\s*Kode: *(?:\*\*)?([a-z0-9-]+)(?:\*\*)?\. *(.*)$/m.exec(isi);
    if (!m) continue;
    const S = {}, Q = isi.split(/^### +(?:\*\*)?(.+?)(?:\*\*)?\s*$/m);
    for (let j = 1; j < Q.length; j += 2) S[Q[j].trim().toLowerCase()] = Q[j + 1] || '';
    const info = polos(m[2]), sumber = daftar(S.sumber);
    if (/^gl-/.test(m[1])) { out.tabel.push({ kode: m[1], judul, acuan: info.replace(/^Acuan: */, '').replace(/\.\s*$/, ''), baris: tabel(Q[0]).slice(1), sumber }); continue; }
    const k = /Kategori: *(.+?)(?:\. *Singkatan: *(.+?))?\.?\s*$/.exec(info) || [];
    const wa = teksWA(S['teks siap kirim wa']);
    if (!wa) continue;
    out[bagian].push({ kode: m[1], judul, kat: k[1] || '', singkatan: (k[2] || '').replace(/\.$/, ''), wa, ket: daftar(S.keterbatasan || S.catatan), sumber });
  }
  return out;
}
// Sidik jari isi satu kartu guideline, untuk tahu apakah kartu di Doc sudah diubah
export const sidikKartu = k => sidik(normTeks(k.acuan + ' ' + k.baris.map(b => b.join(' ')).join(' ')));

/* ---------- Kartu WA untuk skor di js/data/skor-tambahan.js ----------
   Disusun dari definisinya, jadi teks dan hitungannya selalu sama. kriteria = baris pengganti bila daftar butirnya perlu ditulis lain */
const des = v => String(v).replace('.', ',').replace('-', '−'), kecil = t => (/^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t).replace(/\.$/, '');
export function teksSkor(k) {
  const d = k.isian, poin = !d.aturan, L = ['*' + k.judul.toUpperCase() + '*', k.untuk, ''], kepala = t => L.push('*' + t + '*');
  if (d.syarat) L.push(...d.syarat, '');
  const B = d.butir.filter(b => b.cek || b.angka || !poin || b.o.some(o => o[1]));   // pilihan tanpa poin (usia, kelamin) tidak perlu ditulis
  if (k.kriteria) L.push(...k.kriteria);
  else {
    if (!B[0].g && !B[0].tegak) kepala('Kriteria' + (poin ? ' (poin)' : ''));
    B.forEach(b => {
      if (b.g) kepala(b.g);
      if (b.cek) L.push('- ' + b.l + (b.k ? ' (' + kecil(b.k) + ')' : '') + (poin && b.p ? ': ' + des(b.p) : ''));
      else if (b.angka) L.push('- ' + b.l + (b.p ? ': ' + b.p : b.satuan ? ' (' + b.satuan + ')' : ''));
      else if (b.tegak) { if (!b.g) kepala(b.l); L.push(...b.o.map(o => '- ' + o[0] + (k.tanpaPoin ? '' : ': ' + des(o[1])))); if (b.k) L.push(b.k + '.'); }
      else L.push('- ' + b.l + ': ' + b.o.map(o => o[0] + (poin ? ' = ' + des(o[1]) : '')).join(' | '));
    });
  }
  if (k.tabel) L.push('', ...k.tabel);
  if (k.arti && k.arti.length) { L.push(''); kepala('Interpretasi' + (k.artiUntuk ? ' (' + k.artiUntuk + ')' : '')); L.push(...k.arti.map(t => '- ' + t)); }
  L.push('', 'Ref: ' + k.ref);
  return L.join('\n');
}

/* Materi lengkap (mis. js/data/tkmkb.js) jadi blok: { t: 'judul' | 'p' | 'butir' | 'tabel' | 'catat' }.
   "## " judul, "- " butir, "| a | b |" baris tabel (baris pertama judul kolom), "! " catatan aplikasi, lainnya paragraf */
export function bacaMateri(s) {
  const B = [], akhir = () => B[B.length - 1];
  String(s || '').split('\n').forEach(l => {
    l = l.trim();
    if (!l) return;
    if (/^## /.test(l)) return B.push({ t: 'judul', x: l.slice(3).trim() });
    if (/^! /.test(l)) return B.push({ t: 'catat', x: l.slice(2).trim() });
    if (/^- /.test(l)) { if (!akhir() || akhir().t !== 'butir') B.push({ t: 'butir', L: [] }); return akhir().L.push(l.slice(2).trim()); }
    if (/^\|/.test(l)) { const r = l.replace(/^\||\|$/g, '').split('|').map(x => x.trim()); if (!akhir() || akhir().t !== 'tabel') return B.push({ t: 'tabel', kop: r, baris: [] }); return akhir().baris.push(r); }
    B.push({ t: 'p', x: l });
  });
  return B;
}
