/* Penyimpanan di perangkat. Catatan pasien selalu terenkripsi (AES-GCM) dan hilang sendiri 12 jam setelah terakhir diedit.
   Kuncinya dibuka dari password lewat PBKDF2-SHA-256; password tidak disimpan di mana pun, dan data pasien tidak pernah dikirim ke luar. */
import { uid, clean } from './mesin/teks.js';

const AWAL = 'lemon2.';
export const K = { data: AWAL + 'data', setelan: AWAL + 'setelan', tata: AWAL + 'tata', dasar: AWAL + 'dasar', edukasi: AWAL + 'edukasi', kartu: AWAL + 'kartu', draf: AWAL + 'draf' };
export const UMUR_DATA = 12 * 60 * 60 * 1000, DIAM = 15 * 60 * 1000, MAKS_BED = 21, MAKS_BAYI = 12, MAKS_TUGAS = 200, MAKS_ISI_TUGAS = 4000;

// localStorage bisa tidak tersedia (mode privat, bingkai terbatas): semuanya tetap jalan di memori
const memori = new Map();
export const laci = {
  baca(k) { try { const v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) { /* tidak tersedia atau rusak */ } return memori.has(k) ? JSON.parse(memori.get(k)) : null; },
  tulis(k, v) { const s = JSON.stringify(v); try { localStorage.setItem(k, s); memori.delete(k); return true; } catch (e) { memori.set(k, s); return false; } },
  hapus(k) { memori.delete(k); try { localStorage.removeItem(k); } catch (e) { /* tidak tersedia */ } }
};
export const bisaSandi = !!(globalThis.crypto && crypto.subtle && crypto.getRandomValues && globalThis.TextEncoder);

/* Satu kunci data acak yang dibungkus terpisah oleh dua password, jadi mode biasa dan ringkas membuka catatan yang sama.
   Disalin dari Catatan Lemon lama supaya passwordnya tetap sama. */
let BUNGKUS = {
  biasa: { it: 200000, s: 'bc3GH21mkPYIt5aIsDUzeA==', iv: 'pMbJvsDUTnhxiCh3', ct: 'rB6GCOhQQRxClKUCpZzDyvCGoQScYIap29plHv2RyWjj+sK5Me8P13oa20H838/d' },
  ringkas: { it: 200000, s: '/KXvKGSqsuhcNWYHiH6CWA==', iv: 'aox9i961vfsCESp3', ct: 'EziW2n72AHeZMJDPM485CendfWzT2O6ufrvJ6GKlL6PyjtErOMgXZgqBpZFvzM5j' }
};
export const gantiBungkus = b => { BUNGKUS = b; };   // hanya untuk pengujian

const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const putaran = it => Math.min(Math.max(+it || 200000, 100000), 5000000);
async function kunciDari(pw, garam, it) {
  const dasar = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: garam, iterations: it, hash: 'SHA-256' }, dasar, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
// {mode, kunci}; null = password salah
export async function cobaPassword(pw) {
  for (const mode of ['biasa', 'ringkas']) {
    const w = BUNGKUS[mode];
    try {
      const raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(w.iv) }, await kunciDari(pw, unb64(w.s), putaran(w.it)), unb64(w.ct)));
      try { return { mode, kunci: await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']) }; } finally { raw.fill(0); }
    } catch (e) { /* bukan password mode ini */ }
  }
  return null;
}

/* ---------- Bentuk data ---------- */
export const bedBaru = nama => ({ id: uid('b'), nama, ed: false, t: '', raw: [], tp: null, lab: [], poli: [], alat: {}, wa: null, soap: null, ubah: 0 });
export function dataBaru() { const b = bedBaru('Bed 1'); return { v: 1, seq: 1, aktif: b.id, bed: [b], bayi: [], bayiAktif: null, tugas: [], edu: [], anim: {}, alat: {} }; }
const teks = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const objek = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
function rapikan(x, bayiBaru) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.bed)) return dataBaru();
  const d = dataBaru();
  d.bed = x.bed.filter(b => b && b.id).slice(0, MAKS_BED).map(b => Object.assign(bedBaru(clean(b.nama).slice(0, 24) || 'Bed'), {
    id: String(b.id), ed: !!b.ed, t: teks(b.t, 60000), raw: Array.isArray(b.raw) ? b.raw.filter(r => Array.isArray(r) && typeof r[0] === 'string' && typeof r[1] === 'string').slice(-200) : [],
    tp: Array.isArray(b.tp) && Number.isInteger(b.tp[0]) && Number.isInteger(b.tp[1]) ? [b.tp[0], b.tp[1], teks(b.tp[2], 40)] : null,
    lab: Array.isArray(b.lab) ? b.lab.slice(0, 10) : [], poli: Array.isArray(b.poli) ? b.poli.slice(0, 10) : [], alat: objek(b.alat), wa: b.wa || null, soap: b.soap || null, ubah: +b.ubah || 0 }));
  if (!d.bed.length) d.bed = [bedBaru('Bed 1')];
  d.seq = Math.max(+x.seq || 0, d.bed.length);
  d.aktif = d.bed.some(b => b.id === x.aktif) ? x.aktif : d.bed[0].id;
  if (bayiBaru && Array.isArray(x.bayi)) d.bayi = x.bayi.filter(b => b && b.id).slice(0, MAKS_BAYI).map(b => { const s = bayiBaru(String(b.id)), o = Object.assign({}, s, b); o.lahir = Object.assign({}, s.lahir, objek(b.lahir)); o.pf = objek(b.pf); if (!Array.isArray(o.dw) || o.dw.length !== 5) o.dw = s.dw; if (!Array.isArray(o.ter)) o.ter = s.ter; if (!('darah' in b) && o.lahir.ketuban === 3) { o.lahir.ketuban = 0; o.darah = true; } return o; });   // dari versi lama: "bercampur darah" dulu pilihan keempat, sekarang tambahan
  d.bayiAktif = d.bayi.some(b => b.id === x.bayiAktif) ? x.bayiAktif : d.bayi[0] ? d.bayi[0].id : null;
  d.tugas = Array.isArray(x.tugas) ? x.tugas.filter(t => t && clean(t.isi)).slice(-MAKS_TUGAS).map(t => ({ id: String(t.id || uid('t')), isi: teks(t.isi, MAKS_ISI_TUGAS), selesai: +t.selesai || 0, konsul: +t.konsul || 0, advis: +t.advis || 0, jam: /^\d{2}:\d{2}$/.test(t.jam || '') ? t.jam : '', dibuat: +t.dibuat || Date.now() })) : [];
  d.edu = Array.isArray(x.edu) ? x.edu.filter(e => typeof e === 'string').slice(0, 25) : [];
  d.anim = Object.fromEntries(Object.entries(objek(x.anim)).filter(([k, v]) => /^[a-z0-9-]{1,40}$/.test(k) && v && typeof v === 'object').slice(0, 30).map(([k, v]) => [k, { o: objek(v.o), ikut: typeof v.ikut === 'boolean' ? v.ikut : null }]));   // pilihan di animasi edukasi, dan apakah ikut ke halaman keluarga
  d.alat = objek(x.alat);
  return d;
}
export const berisi = d => !!d && (d.bed.some(b => b.ed || b.lab.length || b.poli.length) || d.bayi.some(b => b.ed) || d.tugas.length > 0);

/* ---------- Buka, simpan, kunci ---------- */
let kunci = null, data = null, terakhir = null, isiAkhir = '', editT = 0, antre = Promise.resolve(true), tS = 0;
// Yang dihitung sebagai isian. Bed yang sedang dipegang dan lembar yang masih kosong bukan isian, jadi tidak memundurkan 12 jam
const isian = d => JSON.stringify([d.bed.filter(b => b.ed || b.lab.length || b.poli.length || Object.keys(b.alat).length || !/^Bed \d+$/.test(b.nama)), d.bayi, d.tugas, d.edu, d.alat]);
// Melengkapi lembar kosong tidak perlu disimpan; ikut tersimpan nanti bersama perubahan berikutnya
export function diam(fn) { const bersih = !!data && !tS && JSON.stringify(data) === terakhir; fn(); if (bersih) terakhir = JSON.stringify(data); }
export const S = { get data() { return data; }, mode: 'biasa', get terkunci() { return !data; } };
const berkas = () => { const b = laci.baca(K.data); return b && b.v === 1 && typeof b.iv === 'string' && typeof b.ct === 'string' ? b : null; };
export function buangKedaluwarsa() { const b = laci.baca(K.data); if (b && typeof b.t === 'number' && Date.now() - b.t > UMUR_DATA) { laci.hapus(K.data); return true; } return false; }
// Info tanpa membuka isi: ada catatan tersimpan, dan kapan terhapus sendiri
export const infoTersimpan = () => { buangKedaluwarsa(); const b = berkas(); return b ? { isi: !!b.f, t: b.t } : null; };
// hasil: 'ok' | 'salah' | 'rusak'
export async function bukaKunci(pw, bayiBaru) {
  await antre;
  const r = await cobaPassword(pw);
  if (!r) return 'salah';
  buangKedaluwarsa();
  const b = berkas();
  let isi = null;
  if (b) { try { isi = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(b.iv) }, r.kunci, unb64(b.ct)))); } catch (e) { return 'rusak'; } }
  kunci = r.kunci; S.mode = r.mode; data = rapikan(isi, bayiBaru); editT = b ? b.t : Date.now(); terakhir = JSON.stringify(data); isiAkhir = isian(data);
  return 'ok';
}
export const buangRusak = () => laci.hapus(K.data);
async function tulis(k, json, f, t) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(json)));
  return laci.tulis(K.data, { v: 1, iv: b64(iv), ct: b64(ct), f: f ? 1 : 0, t });
}
function simpanKini() {
  clearTimeout(tS); tS = 0;
  if (!data || !kunci) return antre;
  const json = JSON.stringify(data);
  if (json === terakhir) return antre;
  const s = isian(data);
  if (s !== isiAkhir) editT = Date.now();   // hanya perubahan isi yang memperpanjang 12 jam
  terakhir = json; isiAkhir = s;
  const k = kunci, f = berisi(data), t = editT;
  antre = antre.then(() => tulis(k, json, f, t)).then(() => true, () => false);
  return antre;
}
export function simpan() { clearTimeout(tS); tS = setTimeout(simpanKini, 250); }
export const simpanSegera = () => (tS ? simpanKini() : antre);
export const terakhirEdit = () => editT;
// Kunci: simpan yang terakhir, lalu buang kunci dan isi dari memori. buang = jangan simpan (isi di jendela lain lebih baru)
export function kunciLagi(buang) {
  if (!data) return;
  if (!buang) simpanKini(); else clearTimeout(tS);
  tS = 0; kunci = null; data = null; terakhir = null; isiAkhir = '';
}
export function hapusSemua() { clearTimeout(tS); tS = 0; laci.hapus(K.data); if (data) { const s = data; data = dataBaru(); data.alat = {}; terakhir = JSON.stringify(data); isiAkhir = isian(data); return s; } return null; }
export const pulihkan = d => { data = d; simpan(); };
