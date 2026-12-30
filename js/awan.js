/* Yang terhubung ke akun claude.ai pemakai, bila halaman dibuka di sana:
   - pengaturan dan template disimpan di ruang pribadi akun (data/users/<id>), supaya sama di HP dan komputer
   - Doc Edukasi dan Doc skor dibaca ulang lewat konektor Google Drive
   Catatan pasien, lapor bayi, dan tugas TIDAK PERNAH lewat sini. Tanpa akun atau tanpa izin, aplikasi tetap jalan dari salinan bawaan. */
import { setelan, terapkanSetelan, saatSetelan, gabungSetelan, samaIsi, inti } from './setelan.js';
import { K, laci } from './simpan.js';
import { bacaEdukasi } from './mesin/edukasi.js';
import { bacaKartu } from './mesin/kartu.js';

const pakai = nama => { try { return globalThis.claude && typeof claude.use === 'function' ? Promise.resolve(claude.use(nama)).catch(() => null) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
const batas = (janji, ms) => Promise.race([janji, new Promise((_, no) => setTimeout(() => no(new Error('terlalu lama')), ms))]);

/* ---------- Pengaturan di akun ---------- */
// status: 'menunggu' | 'tidak' (tidak tersedia) | 'siap' (belum ada yang disimpan) | 'sama' | 'menyimpan' | 'gagal' | 'besar'
export const awan = { status: 'menunggu' };
const pendengar = new Set();
export const saatAwan = fn => { pendengar.add(fn); return () => pendengar.delete(fn); };
const kabar = s => { if (awan.status === s) return; awan.status = s; pendengar.forEach(f => f()); };
const MAKS = 250 * 1024;   // batas satu dokumen 256 KB
let dok = null, id = null, siap = false, sibuk = false, lagi = false, ulang = false, tK = 0, tT = 0;
let ingat = laci.baca(K.dasar) || {};   // {id, isi}: akun yang dipakai, dan isi terakhir yang sama antara perangkat ini dan akun itu
function sepakat(x) { ingat = { id, isi: inti(x) }; laci.tulis(K.dasar, ingat); }
async function kirim() {
  clearTimeout(tK);
  if (!dok || !siap) return;
  if (sibuk) { lagi = true; return; }
  if (ingat.id === id && ingat.isi && samaIsi(setelan, ingat.isi)) { kabar('sama'); return; }
  const x = { v: 1, t: setelan.t, isi: JSON.stringify(setelan) };
  if (new Blob([JSON.stringify(x)]).size > MAKS) { kabar('besar'); return; }
  sibuk = true; lagi = false; kabar('menyimpan');
  const lama = setTimeout(() => kabar('gagal'), 20000);   // tulisannya tetap ditunggu: satu pada satu waktu
  let galat = null;
  try { await dok.set(x); } catch (e) { galat = e || {}; }
  clearTimeout(lama); sibuk = false;
  if (!galat) { ulang = false; sepakat(JSON.parse(x.isi)); kabar('sama'); if (lagi) kirim(); return; }
  kabar('gagal');
  if (galat.code === 'unavailable' && !ulang) { ulang = true; tK = setTimeout(kirim, 3000 + Math.random() * 4000); }   // sekali saja; sesudahnya menunggu perubahan atau internet kembali
}
function diterima(snap) {
  const m = snap.metadata || {};
  if (m.fromCache || m.hasPendingWrites || sibuk) return;   // belum tentu yang terbaru, atau tulisan sendiri
  clearTimeout(tT);
  siap = true;
  let akun = null;
  try { const r = snap.exists ? snap.data() : null; akun = r && typeof r.isi === 'string' ? JSON.parse(r.isi) : null; } catch (e) { akun = null; }
  const asing = !!ingat.id && ingat.id !== id;   // isi di perangkat ini milik akun lain: jangan dicampur
  if (akun) {
    const x = asing ? akun : gabungSetelan(ingat.isi, setelan, akun);
    if (!samaIsi(x, setelan)) terapkanSetelan(Object.assign({}, x, { t: Math.max(+akun.t || 0, asing ? 0 : setelan.t) }), 'awan');
    sepakat(akun);
  } else if (asing || !setelan.t) { kabar('siap'); return; }   // tidak ada yang perlu dikirim sampai ada yang diubah
  kirim();
}
export async function mulaiAwan() {
  const [db, user] = await Promise.all([pakai('db'), pakai('user')]);
  try { id = db && user ? await user.id() : null; } catch (e) { id = null; }
  if (!id) { kabar('tidak'); return; }
  const putus = () => { clearTimeout(tT); dok = null; kabar('gagal'); };
  tT = setTimeout(() => kabar('gagal'), 12000);
  try { dok = db.doc('data/users/' + id + '/setelan'); dok.onSnapshot(diterima, putus); } catch (e) { putus(); return; }
  saatSetelan(dari => { if (dari === 'awan') return; clearTimeout(tK); tK = setTimeout(kirim, 1200); });
  addEventListener('online', () => { if (awan.status === 'gagal') kirim(); });
}

/* ---------- Isi Doc Google ----------
   Di claude.ai lewat konektor Drive. Di luar itu Doc Edukasi dibaca langsung, karena terbuka untuk siapa pun yang punya link.
   Doc skor tidak terbuka, jadi kodenya hanya ditulis di index.html versi claude.ai (meta lemon:doc-skor) */
const metaSkor = document.querySelector('meta[name="lemon:doc-skor"]');
const DOC = { edukasi: '1AyET84U41gIyqgeETsk2LInUGrrTgZJ8WKjZtTAw0Po', kartu: metaSkor ? metaSkor.content : '' };
const diClaude = !!(globalThis.claude && typeof claude.use === 'function');
export const bisaUlang = nama => !!DOC[nama] && (diClaude || nama === 'edukasi');
function teksDari(r) {
  const p = r && r.payload;
  if (typeof p === 'string') return p;
  if (p && typeof p === 'object') for (const k of ['fileContent', 'content', 'text', 'markdown']) if (typeof p[k] === 'string') return p[k];
  const c = r && r.result && r.result.content;
  if (Array.isArray(c)) for (const b of c) if (b && typeof b.text === 'string') { try { const j = JSON.parse(b.text); const t = teksDari({ payload: j }); if (t) return t; } catch (e) { return b.text; } }
  return '';
}
const KATA = {
  needs_reauth: 'sambungan Google Drive perlu dibuka ulang di pengaturan konektor claude.ai', server_not_connected: 'Google Drive belum tersambung di akun ini', server_not_found: 'Google Drive belum tersambung di akun ini',
  selection_required: 'ada lebih dari satu Google Drive di akun ini, pilih salah satu dulu', not_in_manifest: 'Google Drive belum diizinkan untuk halaman ini', consent_required: 'Google Drive belum diizinkan untuk halaman ini', approval_required: 'pembacaan Doc belum disetujui',
  blocked_by_policy: 'pembacaan Doc tidak tersedia untuk halaman ini', tool_error: 'Doc tidak bisa dibuka dengan akun ini', rate_limited: 'terlalu sering, coba lagi sebentar lagi', response_too_large: 'isi Doc terlalu besar untuk dibaca dari sini'
};
async function bacaLangsung(id) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
  let r, x;
  try { r = await fetch('https://docs.google.com/document/d/' + id + '/export?format=md', { cache: 'no-store', credentials: 'omit', signal: ctl.signal }); x = await r.text(); }
  catch (e) { throw new Error(e && e.name === 'AbortError' ? 'Doc terlalu lama menjawab' : 'Doc tidak bisa dihubungi, periksa internet'); }
  finally { clearTimeout(t); }
  if (!r.ok || /^\s*</.test(x)) throw new Error('Doc belum dibuka untuk siapa pun yang punya link');
  return x;
}
async function bacaDoc(id) {
  if (!diClaude) return bacaLangsung(id);
  const mcp = await batas(pakai('mcp'), 25000).catch(() => null);
  if (!mcp) throw new Error('Google Drive tidak tersedia di sini');
  let r;
  try { r = await batas(mcp.callTool('Google Drive', 'read_file_content', { fileId: id }), 60000); } catch (e) { throw new Error(KATA[e && e.code] || 'Google Drive tidak menjawab'); }
  const t = teksDari(r);
  if (!t) throw new Error('isi Doc tidak terbaca');
  return t;
}
export async function segarkanEdukasi() {
  const topik = bacaEdukasi(await bacaDoc(DOC.edukasi));
  if (!topik.length) throw new Error('tidak ada topik yang terbaca di Doc');
  const x = { per: new Date().toISOString(), topik };
  laci.tulis(K.edukasi, x);
  return x;
}
export async function segarkanKartu() {
  const x = bacaKartu(await bacaDoc(DOC.kartu));
  if (x.skor.length < 5) throw new Error('kartu tidak terbaca di Doc');
  x.per = new Date().toISOString();
  laci.tulis(K.kartu, x);
  return x;
}

/* ---------- Salinan bawaan, atau hasil muat ulang terakhir bila lebih baru ---------- */
const simpanan = {};
async function muat(nama, berkas) {
  if (simpanan[nama]) return simpanan[nama];
  const lokal = laci.baca(K[nama]);
  let bawaan = null;
  try { const r = await fetch(new URL('../data/' + berkas, import.meta.url)); if (r.ok) bawaan = await r.json(); } catch (e) { bawaan = null; }
  const pilih = lokal && lokal.per && (!bawaan || lokal.per > bawaan.per) ? lokal : bawaan;
  if (!pilih) throw new Error('berkas tidak terbaca');
  return (simpanan[nama] = pilih);
}
export const muatEdukasi = () => muat('edukasi', 'edukasi.json');
export const muatKartu = () => muat('kartu', 'kartu.json');
export async function muatUlang(nama) { const x = await (nama === 'edukasi' ? segarkanEdukasi() : segarkanKartu()); simpanan[nama] = x; return x; }
// Dipanggil saat halaman Edukasi dibuka di luar claude.ai: diam-diam memeriksa Doc, paling sering 10 menit sekali. Hasilnya null bila tidak ada yang berubah
let kapanDiam = 0;
export async function muatDiam() {
  if (diClaude || Date.now() - kapanDiam < 6e5 || navigator.onLine === false) return null;
  kapanDiam = Date.now();
  const lama = JSON.stringify((await muatEdukasi().catch(() => ({}))).topik || null);
  try { const x = await muatUlang('edukasi'); return JSON.stringify(x.topik) === lama ? null : x; } catch (e) { kapanDiam = 0; return null; }
}
