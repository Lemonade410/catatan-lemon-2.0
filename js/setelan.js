/* Pengaturan dan template. Bukan data pasien: disimpan polos di perangkat, dan ikut tersimpan di akun (lihat awan.js) bila tersedia. */
import { clean, satuBaris, waktuSalam, sidik } from './mesin/teks.js';
import { BAWAAN as TPL_BAWAAN, JENIS } from './data/template.js';
import { BAWAAN as BAYI_BAWAAN, PF_SET } from './mesin/bayi.js';
import { LUAR_AB, LREF_MAX } from './mesin/lab.js';
import { pakai, baris } from './mesin/catatan.js';
import { K, S, laci } from './simpan.js';

export const MAKS_TPL = 80, HURUF = [['kecil', 14.5], ['sedang', 16], ['besar', 18]];
export const tplBawaan = () => TPL_BAWAAN.map(t => Object.assign({}, t));
const bawaan = () => ({ v: 1, t: 0, nama: '', bayi: { nama: '', rs: '', salam: '', penutup: '', kenal: true, pf: {} }, labRef: {}, gizi: { ambang: [60, 80, 120], write: 'cdc', show07: true, showCdc: true },
  tema: 'ikut', kelopak: true, huruf: 1, sematan: [], tpl: { def: 't-v4', list: tplBawaan() } });

const kecil = (v, n) => satuBaris(v).slice(0, n);
export function idTpl() { return 't-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function rapiTpl(x) {
  const ada = new Set(), list = (Array.isArray(x.list) ? x.list : []).filter(t => t && typeof t.isi === 'string' && clean(t.isi)).slice(0, MAKS_TPL).map(t => {
    let id = /^t-[a-z0-9-]{1,40}$/.test(t.id || '') ? t.id : idTpl();
    while (ada.has(id)) id = idTpl();
    ada.add(id);
    const o = { id, nama: kecil(t.nama, 60) || 'Tanpa nama', jenis: JENIS[t.jenis] ? t.jenis : 'lain', ket: kecil(t.ket, 80), isi: t.isi.replace(/\r\n?/g, '\n').slice(0, 20000) };
    if (/^(?:A|S|O|P|plan)$/.test(t.bag || '')) o.bag = t.bag;
    return o;
  });
  if (!list.some(t => t.jenis === 'catatan')) list.unshift(tplBawaan()[0]);
  return { def: list.some(t => t.id === x.def && t.jenis === 'catatan') ? x.def : list.find(t => t.jenis === 'catatan').id, list };
}
function rapiRef(r) {
  const o = {};
  if (r && typeof r === 'object') Object.keys(r).forEach(k => {
    if (LUAR_AB.indexOf(k) < 0 || !Array.isArray(r[k])) return;
    const a = r[k].filter(e => e && typeof e.ref === 'string' && clean(e.ref)).slice(-LREF_MAX).map(e => ({ ref: clean(e.ref).slice(0, 30), unit: clean(e.unit).slice(0, 20), who: e.who === 'anak' ? 'anak' : e.who === 'dewasa' ? 'dewasa' : '', sex: e.sex === 0 || e.sex === 1 ? e.sex : null, a0: typeof e.a0 === 'number' ? e.a0 : null, a1: typeof e.a1 === 'number' ? e.a1 : null }));
    if (a.length) o[k] = a;
  });
  return o;
}
const ambangBenar = a => Array.isArray(a) && a.length === 3 && a.every(v => typeof v === 'number' && v > 0 && v < 300) && a[0] < a[1] && a[1] < a[2];
export function rapikan(x) {
  const s = bawaan();
  if (!x || typeof x !== 'object') return s;
  s.t = +x.t || 0; s.nama = kecil(x.nama, 80);
  const b = x.bayi || {};
  ['nama', 'rs', 'salam', 'penutup'].forEach(k => { s.bayi[k] = kecil(b[k], 200); });
  if (typeof b.kenal === 'boolean') s.bayi.kenal = b.kenal;
  PF_SET.forEach(p => { const v = b.pf && b.pf[p[0]]; if (typeof v === 'string' && clean(v)) s.bayi.pf[p[0]] = kecil(v, 300); });
  s.labRef = rapiRef(x.labRef);
  const g = x.gizi || {};
  if (ambangBenar(g.ambang)) s.gizi.ambang = g.ambang.slice();
  if (g.write === 'who07') s.gizi.write = 'who07';
  ['show07', 'showCdc'].forEach(k => { if (typeof g[k] === 'boolean') s.gizi[k] = g[k]; });
  if (/^(?:ikut|terang|gelap)$/.test(x.tema)) s.tema = x.tema;
  if (typeof x.kelopak === 'boolean') s.kelopak = x.kelopak;
  if (HURUF[x.huruf]) s.huruf = x.huruf;
  if (Array.isArray(x.sematan)) s.sematan = x.sematan.filter(k => typeof k === 'string' && /^[a-z0-9-]{1,40}$/.test(k)).slice(0, 40);
  if (x.tpl && Array.isArray(x.tpl.list)) s.tpl = rapiTpl(x.tpl);
  return s;
}
// Objeknya tetap yang sama selama aplikasi terbuka; isinya diganti di tempat, supaya halaman yang sedang terbuka tidak memegang salinan lama
export const setelan = rapikan(laci.baca(K.setelan));
const pendengar = new Set();
export const saatSetelan = fn => { pendengar.add(fn); };
// dari = 'awan' bila datang dari akun
export function simpanSetelan(dari) {
  if (dari !== 'awan') setelan.t = Math.max(Date.now(), setelan.t + 1);
  laci.tulis(K.setelan, setelan);
  pendengar.forEach(f => f(dari));
}
export function terapkanSetelan(x, dari) {
  const n = rapikan(x);
  ['bayi', 'gizi', 'tpl'].forEach(k => { n[k] = Object.assign(setelan[k], n[k]); });
  Object.assign(setelan, n);
  simpanSetelan(dari);
}

/* ---------- Gabung tiga arah, untuk pengaturan yang diubah di dua perangkat ----------
   dasar = isi terakhir yang sama di kedua tempat. Yang diubah di sini sejak itu dipertahankan, sisanya ikut akun */
const objek = v => !!v && typeof v === 'object' && !Array.isArray(v), sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function gabung(d, s, a) {
  if (!objek(s) || !objek(a)) return sama(s, d) ? a : s;
  const x = {};
  for (const k of new Set(Object.keys(a).concat(Object.keys(s)))) {
    const di = objek(d) && k in d;
    if (k in s && k in a) x[k] = gabung(di ? d[k] : undefined, s[k], a[k]);
    else if (k in s ? !di || !sama(s[k], d[k]) : !di || !sama(a[k], d[k])) x[k] = k in s ? s[k] : a[k];   // hanya ada di satu sisi: dihapus di sisi lain, kecuali baru atau sempat diubah
  }
  return x;
}
export const inti = x => { const s = rapikan(x); s.t = 0; return s; };   // untuk dibandingkan
export const samaIsi = (a, b) => sama(inti(a), inti(b));
export function gabungSetelan(dasar, sini, akun) {
  const buka = x => { const s = inti(x); s.tpl = { def: s.tpl.def, list: Object.fromEntries(s.tpl.list.map(t => [t.id, t])) }; return s; }, x = gabung(buka(dasar), buka(sini), buka(akun));
  x.tpl.list = Object.values(x.tpl.list);
  return rapikan(x);
}

/* ---------- Template ---------- */
export const tplById = id => setelan.tpl.list.find(t => t.id === id) || null;
// {waktu} = pagi/siang/sore/malam saat dipakai; {nama} = nama di Atur
export const tplIsi = t => String(t || '').replace(/\{waktu\}/g, waktuSalam()).replace(/\{nama\}/g, setelan.nama || '...');
// Mode ringkas: pembuka, S, dan penutup saja
export function hanyaS(t) {
  const L = baris(t).filter(x => x.s === '' || x.s === 'S' || x.s === 'tutup').map(x => x.l);
  return L.filter((l, i) => l.trim() || (i && L[i - 1].trim())).join('\n').replace(/\s+$/, '');
}
export function isiAwal() { const t = tplById(setelan.tpl.def) || tplBawaan()[0], x = tplIsi(t.isi); return S.mode === 'ringkas' ? hanyaS(x) : x; }
export const teksBed = b => (b.ed ? b.t : isiAwal());
pakai.bawaan = isiAwal;
pakai.template = () => setelan.tpl.list.map(t => tplIsi(t.isi));
pakai.pembuka = () => ["Assalamu'alaikum warahmatullah dokter, selamat " + waktuSalam() + ', ini dengan ' + (setelan.nama || '...'), 'saya izin konsul pasien dari ruang **, atas nama:'];

/* ---------- Lapor bayi ---------- */
export const setBayi = () => { const b = setelan.bayi; return { nama: b.nama || setelan.nama, rs: b.rs, salam: b.salam || BAYI_BAWAAN.salam, penutup: b.penutup || BAYI_BAWAAN.penutup, kenal: b.kenal, pf: b.pf }; };

/* ---------- Pindahan ---------- */
export const kodePindah = () => JSON.stringify(Object.assign({ app: 'catatan-lemon-segar' }, setelan));
const LAMA_BAWAAN = ["1146.1q7kgrn", "1147.iot3sf", "277.vdck17"];   // sidik template bawaan versi lama yang tidak pernah diubah
const KAT_LAMA = { chat: 'catatan', cppt: 'catatan', pf: 'pf', lain: 'lain' };
/* Menerima kode dari aplikasi ini, atau "Salin kode" di Catatan Lemon lama (menu Template atau Pengaturan).
   Kembalian: kalimat hasil, atau null bila kodenya tidak dikenal */
export function terimaKode(kode) {
  let x;
  try { x = JSON.parse(kode); } catch (e) { return null; }
  if (!x || typeof x !== 'object') return null;
  if (x.app === 'catatan-lemon-segar') { terapkanSetelan(x); return 'Pengaturan dan ' + setelan.tpl.list.length + ' template diterapkan'; }
  if (Array.isArray(x.list) && x.list.every(t => t && typeof t.isi === 'string')) {
    let n = 0;
    x.list.forEach(t => {
      if (LAMA_BAWAAN.indexOf(sidik(t.isi)) >= 0) return;
      const jenis = KAT_LAMA[t.kat] || (JENIS[t.jenis] ? t.jenis : 'lain'), sama = t.id === 't-v4' ? tplById('t-v4') : setelan.tpl.list.find(z => z.nama.toLowerCase() === satuBaris(t.nama).toLowerCase());
      if (sama) { sama.isi = t.isi; } else if (setelan.tpl.list.length < MAKS_TPL) setelan.tpl.list.push({ id: idTpl(), nama: t.nama, jenis, ket: '', isi: t.isi }); else return;
      n++;
    });
    Object.assign(setelan.tpl, rapiTpl(setelan.tpl));
    simpanSetelan();
    return n ? n + ' template dari Catatan Lemon lama dimasukkan' : 'Template lama sama dengan bawaan, tidak ada yang perlu dimasukkan';
  }
  if (x.kons || x.bbl || x.labRef || x.gzBBU) {
    const k = x.kons || {}, b = x.bbl || {}, s = JSON.parse(JSON.stringify(setelan));
    if (clean(k.nama)) s.nama = k.nama;
    ['nama', 'rs', 'salam', 'penutup'].forEach(q => { if (clean(b[q])) s.bayi[q] = b[q]; });
    if (typeof b.kenal === 'boolean') s.bayi.kenal = b.kenal;
    if (b.pf) Object.assign(s.bayi.pf, b.pf);
    if (x.labRef) s.labRef = Object.assign({}, s.labRef, x.labRef);
    if (ambangBenar(x.gzBBU)) s.gizi.ambang = x.gzBBU;
    terapkanSetelan(s);
    return 'Pengaturan dari Catatan Lemon lama dimasukkan';
  }
  return null;
}
