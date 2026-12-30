/* CPPT: satu lembar teks per bed di dalam map lemon.
   Komputer: selalu tiga lembar berdampingan. HP: satu lembar, bed lain di tab. */
import { $, $$, h, isi, ikon, tombol, toast, tutupToast, lembar, salin, layarHP, tundaan, tombolBeranda } from '../ui.js';
import { S, simpan, bedBaru, MAKS_BED } from '../simpan.js';
import { teksBed, isiAwal } from '../setelan.js';
import { clean, jamKini, jamTitik, sidik, hariIni, kemarin } from '../mesin/teks.js';
import * as C from '../mesin/catatan.js';
import { labSatukan, labSerialTeks, labCuplik } from '../mesin/lab.js';
import { bukaSisip } from './sisip.js';

const APA = { S: 'S', O: 'O', A: 'dengan (A)', P: 'P', plan: 'plan' };
let el = null, papan = null, tab = null, apung = null, L = [], maya = [], hal = 0, penuh = null, per = 1, aktif = null, pantau = null;
const jejak = new Map(), gulirIngat = new Map();   // langkah urung per bed; letak gulir per bed

// HP satu lembar, tablet tegak dua, komputer selalu tiga
const perLayar = () => (layarHP() ? 1 : innerWidth < 1000 ? 2 : 3);

/* ---------- Bed ---------- */
const nyata = () => S.data.bed;
const slot = () => nyata().concat(per === 1 ? [] : maya);
export const bedDari = id => nyata().find(b => b.id === id) || maya.find(b => b.id === id) || null;
const isMaya = b => maya.indexOf(b) >= 0;
const namaBaru = n => 'Bed ' + n;
function nomorKosong() { const ada = new Set(nyata().concat(maya).map(b => b.nama)); let n = nyata().length + 1; while (ada.has(namaBaru(n))) n++; return n; }
// Komputer: lembar kosong pelengkap supaya selalu tiga. Baru jadi bed sungguhan setelah diisi
function lengkapi() {
  if (per === 1) { maya = []; return; }
  const n = nyata().length, mau = Math.min(MAKS_BED, Math.max(Math.ceil(n / per), hal + 1) * per) - n;
  while (maya.length > Math.max(0, mau)) maya.pop();
  while (maya.length < mau) { const b = bedBaru(namaBaru(nomorKosong())); maya.push(b); }
}
function wujud(b) { const i = maya.indexOf(b); if (i < 0) return; maya.splice(i, 1); S.data.seq++; nyata().push(b); }
function pegang(b) { aktif = b.id; if (!isMaya(b) && S.data.aktif !== b.id) { S.data.aktif = b.id; simpan(); } }

/* ---------- Langkah urung ---------- */
const jejakDari = id => { if (!jejak.has(id)) jejak.set(id, { a: [], i: -1, t: 0 }); return jejak.get(id); };
function catat(o, jenis) {
  const b = bedDari(o.id), J = jejakDari(o.id), t = o.ta.value, n = Date.now();
  if (J.i >= 0 && J.a[J.i].t === t) { J.a[J.i].z = [o.ta.selectionStart, o.ta.selectionEnd]; return; }
  const x = { t, z: [o.ta.selectionStart, o.ta.selectionEnd], tp: b.tp, raw: b.raw, j: jenis };
  J.a.length = J.i + 1;
  if (jenis === 'ketik' && J.i > 0 && J.a[J.i].j === 'ketik' && n - J.t < 900) J.a[J.i] = x; else { J.a.push(x); if (J.a.length > 80) J.a.shift(); J.i = J.a.length - 1; }
  J.t = n;
  alatSegar(o);
}
function langkah(o, arah) {
  const J = jejakDari(o.id), i = J.i + arah;
  if (i < 0 || i >= J.a.length) return;
  const x = J.a[i], b = bedDari(o.id);
  J.i = i; J.t = 0;
  tutupToast();
  o.ta.value = x.t; o.lama = x.t;
  simpanBed(b, x.t); b.tp = x.tp; b.raw = x.raw;
  segarkan(o);
  if (!layarHP() || document.activeElement === o.ta) { o.ta.setSelectionRange(x.z[0], x.z[1]); keKursor(o); }
}

/* ---------- Isi ---------- */
function simpanBed(b, t) {
  wujud(b);
  if (b.tp) b.tp = C.geser(b.tp, teksBed(b), t);
  if (t === isiAwal()) { b.ed = false; b.t = ''; b.tp = null; } else { b.ed = true; b.t = t; }
  if (b.raw.length) { const ada = new Set(t.split('\n')); b.raw = b.raw.filter(x => ada.has(x[0])); }
  b.ubah = Date.now();
  simpan();
}
// Perubahan dari tombol: isi baru, kursor, satu langkah urung, dan pesan dengan "Urungkan"
export function ubahTeks(o, t, o2) {
  o2 = o2 || {};
  const b = bedDari(o.id);
  if (!b) return;
  if (jejakDari(o.id).i < 0) catat(o, 'awal');
  pegang(b);
  const y = o.gulir.scrollTop;
  o.ta.value = t; o.lama = t;
  simpanBed(b, t);
  if (o2.lepasEmr) b.tp = null;
  if (o2.kursor) o.ta.setSelectionRange(o2.kursor[0], o2.kursor[1]);
  catat(o, 'tombol');
  segarkan(o);
  if (o2.kursor) { if (!layarHP() || o2.fokus) o.ta.focus({ preventScroll: true }); o.gulir.scrollTop = y; keKursor(o, true); } else o.gulir.scrollTop = o2.atas ? 0 : y;
  if (o2.pesan) toast(o2.pesan, { aksi: { label: 'Urungkan', fn: () => langkah(o, -1) } });
}

/* ---------- Lapisan yang tampak: huruf sama persis dengan kolom ketik di atasnya ---------- */
function potongan(x) {
  const K = C.barisKosong(x.l).filter(k => x.s || k.k === '**' || k.k === '..'), cut = new Set([0, x.l.length]);
  let n = 0;
  const R = x.p.map(p => { const r = { a: n, z: n + p.t.length, b: p.b, abn: p.abn, lit: p.lit }; n = r.z; cut.add(r.a); cut.add(r.z); return r; });
  K.forEach(k => { let a = k.a, z = k.z; if (k.k === '**') { a--; z++; } if (k.k === '|' && a === z) { const sp = x.l.charAt(a - 1) === ' '; a = sp ? a - 1 : a; z = Math.min(x.l.length, z + (x.l.charAt(z) === ' ' ? 1 : 0)); } if (z > a) { cut.add(a); cut.add(z); k.r = [a, z]; } });
  if (x.p.some(p => p.lit)) { const re = /\*\S(?:[^*]*\S)?\*/g; let m; while ((m = re.exec(x.l))) { cut.add(m.index); cut.add(m.index + m[0].length); R.push({ a: m.index, z: m.index + m[0].length, b: true }); } }
  const C2 = [...cut].sort((a, b) => a - b), out = [];
  for (let i = 0; i < C2.length - 1; i++) {
    const a = C2[i], z = C2[i + 1], di = R.filter(r => r.a <= a && r.z >= z);
    out.push({ t: x.l.slice(a, z), b: di.some(r => r.b), abn: di.some(r => r.abn), k: K.some(k => k.r && k.r[0] <= a && k.r[1] >= z) });
  }
  return out;
}
function barisEl(x) {
  const d = document.createElement('div');
  if (x.j) d.className = x.j;
  if (!x.l) { d.append(document.createElement('br')); return d; }
  potongan(x).forEach(p => {
    if (!p.b && !p.k) { d.append(p.t); return; }
    const e = document.createElement(p.k ? 'i' : p.abn ? 'mark' : 'b');
    if (p.k && p.b) e.className = 'tb-b';
    e.textContent = p.t; d.append(e);
  });
  return d;
}
function lukis(o) {
  const B = C.barisPotong(o.ta.value), K = B.map(x => x.j + '|' + (x.s ? 1 : 0) + '|' + x.l + '|' + x.p.map(p => p.t.length + (p.b ? 'b' : '') + (p.abn ? 'x' : '')).join()), A = o.kunci || [], s = o.sorot;
  let a = 0, z = 0;
  while (a < K.length && a < A.length && K[a] === A[a]) a++;
  while (z < K.length - a && z < A.length - a && K[K.length - 1 - z] === A[A.length - 1 - z]) z++;
  for (let i = A.length - z - 1; i >= a; i--) s.children[i].remove();
  const f = document.createDocumentFragment();
  for (let i = a; i < K.length - z; i++) f.append(barisEl(B[i]));
  s.insertBefore(f, s.children[a] || null);
  o.kunci = K;
  o.judul = B.map((x, i) => (x.j === 'u' ? { i, s: x.s } : null)).filter(Boolean);
}
// Penanda bagian di tepi kertas: S, O, dengan, P, plan. Ketuk untuk melompat
function bendera(o) {
  const J = o.judul.filter((x, i, a) => a.findIndex(y => y.s === x.s) === i), sig = J.map(x => x.s).join();
  if (o.bendera._s !== sig) {
    o.bendera._s = sig;
    isi(o.bendera, J.length > 1 ? J.map(x => h('button', { type: 'button', class: 'bd bd--' + x.s, 'data-s': x.s, 'aria-label': 'Ke bagian ' + APA[x.s], title: 'Ke bagian ' + APA[x.s], onclick: () => lompat(o, x.s) }, x.s)) : null);
  }
  posisi(o);
}
const barisKe = (o, i) => o.sorot.children[i];
const baris1 = o => parseFloat(getComputedStyle(o.sorot).lineHeight) || 25;
function lompat(o, s) {
  const x = o.judul.find(q => q.s === s), d = x && barisKe(o, x.i);
  if (!d) return;
  o.gulir.scrollTo({ top: Math.max(0, d.offsetTop - 6), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function posisi(o) {
  const y = o.gulir.scrollTop + Math.min(130, o.gulir.clientHeight * 0.28);
  let kini = '';
  o.judul.forEach(x => { const d = barisKe(o, x.i); if (d && d.offsetTop <= y) kini = x.s; });
  $$('.bd', o.bendera).forEach(b => { if (b.dataset.s === kini) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
// Tanda "!" di atas bagian yang bisa dirapikan
function tandai(o) {
  clearTimeout(o.tT);
  o.tanda.textContent = '';
  const b = bedDari(o.id);
  if (!b || !o.ta.isConnected) return;
  o.saran = C.saran(o.ta.value, b.raw, b.tp);
  o.saran.forEach(s => {
    const d = barisKe(o, Math.max(0, s.a - 1));
    if (!d) return;
    const t = h('button', { type: 'button', class: 'seru', title: s.emr ? 'Susun tempelan CPPT ini jadi konsul' : 'Rapikan ' + s.jenis, 'aria-label': s.emr ? 'Jadikan konsul' : 'Rapikan ' + s.jenis, onclick: () => (s.emr ? jadikan(o) : terap(o, s)) }, h('b', { 'aria-hidden': 'true' }, '!'), h('span', null, s.jenis));
    t.style.transform = 'translateY(' + (d.offsetTop + (s.a ? d.offsetHeight : baris1(o)) - baris1(o) / 2) + 'px)';   // sejajar baris kosong atau judul di atas bagiannya
    o.tanda.append(t);
  });
}
function segarkan(o) { lukis(o); bendera(o); tandai(o); alatSegar(o); }
function alatSegar(o) {
  const b = bedDari(o.id), J = jejakDari(o.id), t = o.ta.value;
  if (!b) return;
  o.bUndo.disabled = J.i <= 0; o.bRedo.disabled = J.i >= J.a.length - 1;
  const n = C.kosong(t).length;
  o.nKosong.textContent = n ? n + ' kosong' : 'terisi';
  o.gKosong.classList.toggle('kosong-nol', !n);
  const s = sidik(t), wa = b.wa && b.wa.s === s, sp = b.soap && b.soap.s === s;
  [o.bWa, apung && o === kini() ? apung.wa : null].forEach(x => { if (x) { x.classList.toggle('sudah', !!wa); x.lastChild.textContent = wa ? 'WA ' + b.wa.j : 'Salin WA'; x.title = wa ? 'Sudah disalin pukul ' + b.wa.j + ' dan belum berubah' : 'Salin konsul WA'; } });
  [o.bSoap, apung && o === kini() ? apung.soap : null].forEach(x => { if (x) { x.classList.toggle('sudah', !!sp); x.title = sp ? 'Sudah disalin pukul ' + b.soap.j + ' dan belum berubah' : 'Salin SOAP polos untuk EMR'; } });
  bahaya(o, t);
}
function bahaya(o, t) {
  const r = C.alergiCatatan(t), P = [];
  if (r) {
    r.same.forEach(d => P.push('P memuat ' + d + ', padahal pasien alergi ' + d + '.'));
    r.cls.forEach(x => P.push('P memuat ' + x.drug + '. Pasien alergi ' + x.ref + (x.ref === x.cls ? '.' : ', sama-sama golongan ' + x.cls + '.')));
    r.word.forEach(w => P.push('Kata "' + w + '" di P sama dengan catatan alergi.'));
    r.bl.forEach(x => P.push(x.drug + ' (' + x.cls + '): ada alergi beta-laktam lain. Reaksi silang jarang, lihat jenis reaksi sebelumnya.'));
  }
  const sig = P.join('|');
  if (o.bahaya._s === sig) return;
  o.bahaya._s = sig;
  o.bahaya.hidden = !P.length;
  isi(o.bahaya, P.length ? [ikon('awas', 20), h('div', null, P.map(x => h('p', null, x)))] : null);
}

/* ---------- Mengetik dan menempel ---------- */
const POLI = ['riw. poli dr. -\ndx:\n', '\ntx:\n'];
// "riw. poli" lalu Enter: langsung jadi kerangka, kursor di bawah "dx:"
function kerangka(o, e) {
  const ta = o.ta, t = ta.value, n = ta.selectionStart, jen = (e && e.inputType) || '';
  if (!e || e.isComposing || n !== ta.selectionEnd || t.charAt(n - 1) !== '\n' || /^history|^delete/.test(jen)) return false;
  if (!/^insert(?:LineBreak|Paragraph)$/.test(jen) && t.slice(0, n - 1) + t.slice(n) !== o.lama) return false;
  const a = t.lastIndexOf('\n', n - 2) + 1, sisa = t.slice(n);
  if (!/^\s*riw\.?\s*poli\s*$/i.test(t.slice(a, n - 1))) return false;
  const x = POLI.join('') + (/^[ \t]*(?:\n[ \t]*(?:\n|$)|$)/.test(sisa) ? '' : /^[ \t]*\n/.test(sisa) ? '\n' : '\n\n'), k = a + POLI[0].length;
  ubahTeks(o, t.slice(0, a) + x + sisa, { kursor: [k, k], fokus: true });
  return true;
}
function diketik(o, e) {
  const b = bedDari(o.id);
  if (!b || kerangka(o, e)) return;
  if (jejakDari(o.id).i < 0) { const J = jejakDari(o.id); J.a.push({ t: o.lama, z: o.pilih || [0, 0], tp: b.tp, raw: b.raw, j: 'awal' }); J.i = 0; }
  const ta = o.ta, lama = o.lama;
  let t = ta.value, emr = null, tempel = false;
  // Papan ketik HP kadang menempel tanpa peristiwa "paste": tempelan dikenali dari selisihnya, lalu dibersihkan
  if (e && !e.isComposing && t.length > lama.length + 3 && !/^history/.test(e.inputType || '')) {
    let a = 0, z = 0;
    const pl = o.pilih;
    if (pl && lama.slice(0, pl[0]) === t.slice(0, pl[0]) && lama.slice(pl[1]) === t.slice(t.length - lama.length + pl[1])) { a = pl[0]; z = lama.length - pl[1]; }
    else { while (a < lama.length && lama[a] === t[a]) a++; while (z < lama.length - a && lama[lama.length - 1 - z] === t[t.length - 1 - z]) z++; }
    const ins = t.slice(a, t.length - z), A = t.slice(0, a), Z = t.slice(t.length - z);
    if (C.cpptEmr(ins)) { ta.setRangeText(C.isiEmr(ins, b, A, Z), a, t.length - z, 'end'); t = ta.value; emr = C.tandaEmr(a, t.length - z, lama.slice(a, lama.length - z)); tempel = true; }
    else if (/[\t\u00a0]/.test(ins) || (ins.length > 12 && /\S {2,}\S|\n[ \t]+\S|[ \t]\n/.test(ins))) {
      const c = C.jarakLab(b.raw, A, Z, C.tepi(ins, C.bersih(ins, b), A, Z));
      if (c !== ins) { ta.setRangeText(c, a, t.length - z, 'end'); t = ta.value; }
      tempel = true;
    }
  }
  pegang(b);
  simpanBed(b, t);
  if (emr) b.tp = emr;
  o.lama = t;
  tutupToast();
  lukis(o); bendera(o);
  o.tanda.textContent = '';
  clearTimeout(o.tT); o.tT = setTimeout(() => tandai(o), 350);
  catat(o, tempel ? 'tempel' : 'ketik');
  o.segarAlat();
  if (tempel) setTimeout(() => tawar(o), 420);
  keKursor(o);
}
function ditempel(o, e) {
  const raw = e.clipboardData && e.clipboardData.getData('text/plain'), b = bedDari(o.id);
  if (!raw || !b) return;
  const ta = o.ta, v = ta.value, a = ta.selectionStart, z = ta.selectionEnd, A = v.slice(0, a), Z = v.slice(z);
  let x, emr = null;
  if (C.cpptEmr(raw)) { x = C.isiEmr(raw, b, A, Z); emr = C.tandaEmr(a, a + x.length, v.slice(a, z)); }
  else {
    const c = C.bersih(raw, b), satu = c.indexOf('\n') < 0, tp = C.tepi(raw, c, A, Z);
    // di tengah kalimat: satu spasi pembatas tetap ada
    x = C.jarakLab(b.raw, A, Z, tp !== c ? tp : (satu && /^\s/.test(raw) && /\S$/.test(A) ? ' ' : '') + c + (satu && /\s$/.test(raw) && /^\w/.test(Z) ? ' ' : ''));
  }
  e.preventDefault();
  if (jejakDari(o.id).i < 0) catat(o, 'awal');
  ta.setRangeText(x, a, z, 'end');
  pegang(b);
  o.lama = ta.value;
  simpanBed(b, ta.value);
  if (emr) b.tp = emr;
  catat(o, 'tempel');
  segarkan(o);
  keKursor(o);
  setTimeout(() => tawar(o), 80);
}
// Sesudah menempel: tawarkan merapikan. Tidak pernah otomatis
function tawar(o) {
  if (!o.ta.isConnected) return;
  tandai(o);
  const k = o.saran.find(x => x.emr);
  if (k) { toast('CPPT EMR: ' + k.emr, { aksi: { label: 'Jadikan konsul', fn: () => jadikan(o) } }); return; }
  const i = o.ta.value.slice(0, o.ta.selectionStart).split('\n').length - 1, s = o.saran.find(x => i >= x.a && i <= x.z);
  if (s) toast('Tempelan bisa dirapikan (' + s.jenis + ')', { aksi: { label: 'Rapikan', fn: () => { tandai(o); const q = o.saran.find(x => x.a === s.a); if (q) terap(o, q); } } });
}
// Ketuk isian template: "..." terpilih semua, "**" kursor di tengahnya, "BP:  mmHg" kursor di tempat angkanya
function diketuk(o) {
  const ta = o.ta, n = ta.selectionStart;
  if (n !== ta.selectionEnd) return;
  const t = ta.value, a = t.lastIndexOf('\n', n - 1) + 1, z = t.indexOf('\n', n) < 0 ? t.length : t.indexOf('\n', n), l = t.slice(a, z), k = C.barisKosong(l);
  const x = k.find(q => n - a >= q.a - (q.k === '**' ? 1 : 0) && n - a <= q.z + (q.k === '**' ? 1 : 0)) || (C.satuanSaja(l) ? k.find(q => q.k === '|') : null);
  if (x) ta.setSelectionRange(a + x.a, a + x.z);
}
function keKursor(o, tengah) {
  const i = o.ta.value.slice(0, o.ta.selectionStart).split('\n').length - 1, d = barisKe(o, i), g = o.gulir;
  if (!d) return;
  const atas = d.offsetTop, bawah = atas + d.offsetHeight;
  if (atas < g.scrollTop || bawah > g.scrollTop + g.clientHeight - 12) g.scrollTop = Math.max(0, atas - g.clientHeight * (tengah ? 0.35 : 0.5));
}
// Isian kosong berikutnya atau sebelumnya
function keKosong(o, arah) {
  const K = C.kosong(o.ta.value), n = arah > 0 ? o.ta.selectionEnd : o.ta.selectionStart;
  if (!K.length) { toast('Tidak ada isian kosong'); return; }
  const aktifDi = document.activeElement === o.ta || o.pernah, x = !aktifDi ? K[arah > 0 ? 0 : K.length - 1] : arah > 0 ? K.find(k => k.a >= n && !(k.a === n && k.z === n && o.ta.selectionStart === n)) || K[0] : K.filter(k => k.z <= n && !(k.a === n && k.z === n)).pop() || K[K.length - 1];
  o.pernah = true;
  o.ta.focus({ preventScroll: true });
  o.ta.setSelectionRange(x.a, x.z);
  keKursor(o, true);
}

/* ---------- Merapikan ---------- */
function terap(o, s) {
  if (s.serial) { serial(o); return; }
  if (s.dobel) { toast('Ada pemeriksaan yang sama dua kali di tabel ini. Beri baris kosong di antara lab lama dan baru, lalu ketuk ! lagi.', { galat: true }); return; }
  const T = o.ta.value.split('\n');
  T.splice(s.a, s.z - s.a, ...s.L);
  ubahTeks(o, T.join('\n'), { pesan: s.jenis.charAt(0).toUpperCase() + s.jenis.slice(1) + ' dirapikan' });
}
function rapikanSemua(o) {
  tandai(o);
  if (o.saran.some(s => s.emr)) { jadikan(o); return; }
  let t = o.ta.value, n = 0;
  const b = bedDari(o.id);
  for (let i = 0; i < 40; i++) { const s = C.saran(t, b.raw, null).find(x => !x.serial && !x.dobel && !x.emr); if (!s) break; const T = t.split('\n'); T.splice(s.a, s.z - s.a, ...s.L); const u = T.join('\n'); if (u === t) break; t = u; n++; }
  if (n) ubahTeks(o, t, { pesan: n + ' bagian dirapikan' });
  if (C.saran(t, b.raw, null).some(s => s.serial)) serial(o); else if (!n) toast('Tidak ada yang perlu dirapikan');
}
// Lab dari beberapa tanggal jadi satu baris serial. Tanggal yang belum tertulis ditanyakan dulu
function serial(o, waktu) {
  const b = bedDari(o.id), t = o.ta.value, s = C.saran(t, b.raw, b.tp).find(x => x.serial);
  if (!s) return;
  const semua = s.serial.reduce((q, x) => q.concat(x.sets), []).map((x, i) => Object.assign({}, x, { w: Object.assign({}, x.w, waktu ? waktu[i] : {}) })), r = labSatukan(semua);
  if (semua.some(x => !x.w.tgl) || r.bentrok) { if (!waktu) tanyaSerial(o, semua); return; }
  const T = t.split('\n'), blok = i => s.serial.some(x => i >= x.a && i < x.z), sisa = T.slice(s.a, s.z).filter((l, i) => !blok(s.a + i));
  while (sisa.length && !sisa[0].trim()) sisa.shift();
  while (sisa.length && !sisa[sisa.length - 1].trim()) sisa.pop();
  T.splice(s.a, s.z - s.a, ...labSerialTeks(r.sets), ...(sisa.length ? [''].concat(sisa.filter((l, i) => l.trim() || sisa[i - 1].trim())) : []));
  ubahTeks(o, T.join('\n'), { pesan: 'Lab serial disusun' });
}
function tanyaSerial(o, sets) {
  const w = sets.map(x => ({ tgl: x.w.tgl, jam: x.w.jam })), galat = h('p', { class: 'galat', role: 'alert' });
  const R = sets.map((x, i) => {
    const tgl = h('input', { class: 'in', type: 'date', value: w[i].tgl, 'aria-label': 'Tanggal lab ' + (i + 1) }), jam = h('input', { class: 'in', type: 'time', value: w[i].jam, 'aria-label': 'Jam lab ' + (i + 1) + ', boleh kosong' });
    const cepat = [['Hari ini', hariIni()], ['Kemarin', kemarin()]].map(q => h('button', { type: 'button', class: 'pil', onclick: () => { w[i].tgl = q[1]; tgl.value = q[1]; segar(); } }, q[0]));
    const segar = () => { cepat.forEach((c, k) => c.setAttribute('aria-pressed', w[i].tgl === [hariIni(), kemarin()][k] ? 'true' : 'false')); galat.textContent = ''; };
    tgl.addEventListener('input', () => { w[i].tgl = /^\d{4}-\d{2}-\d{2}$/.test(tgl.value) ? tgl.value : ''; segar(); });
    jam.addEventListener('input', () => { w[i].jam = /^\d{2}:\d{2}$/.test(jam.value) ? jam.value : ''; galat.textContent = ''; });
    segar();
    const c = labCuplik(x.rows);
    return h('section', { class: 'gugus' }, h('h3', null, 'Lab ' + (i + 1)), h('p', { class: 'ket' }, c.slice(0, 4).join(', ') + (c.length > 4 ? ', dan ' + (c.length - 4) + ' lain' : '')), h('div', { class: 'pils' }, cepat, h('div', { class: 'tgl-jam' }, tgl, jam)));
  });
  const D = lembar('Lab serial', [h('p', { class: 'ket' }, 'Isi tanggalnya. Urutannya otomatis dari yang paling lama; jam boleh kosong.'), R, galat], { kaki: [
    tombol('Jangan digabung', () => { D.tutup(); const b = bedDari(o.id), t = o.ta.value, s = C.saran(t, b.raw, b.tp).find(x => x.serial); if (!s) return; const u = C.labPisah(t, b.raw, s); if (u === t) toast('Tidak ada tabel yang perlu dirapikan'); else ubahTeks(o, u, { pesan: 'Lab dirapikan' }); }),
    tombol('Susun serial', () => {
      const k = w.map((x, i) => (x.tgl ? 0 : i + 1)).filter(Boolean);
      if (k.length) { galat.textContent = 'Tanggal lab ' + k.join(' dan ') + ' belum diisi.'; $$('input[type=date]', D.el)[k[0] - 1].focus(); return; }
      const q = labSatukan(sets.map((x, i) => Object.assign({}, x, { w: w[i] }))).bentrok;
      if (q) { galat.textContent = 'Lab ' + q[0] + ' dan lab ' + q[1] + ' tanggalnya sama dan pemeriksaannya ada yang sama. Isi jamnya supaya urutannya jelas.'; return; }
      D.tutup(); serial(o, w);
    }, { kelas: 'tb--utama' })] });
}
// CPPT EMR jadi konsul. Bagian yang sudah ditulis sendiri ditanya dulu
function jadikan(o, cara) {
  const b = bedDari(o.id), t = o.ta.value, tp = b && b.tp;
  if (!tp) return;
  const E = C.bagianEmr(t, tp), R = C.sisa(t, tp), sama = C.BAGIAN.filter(k => R[k].length && E.ada[k]);
  if (!cara && sama.length) {
    const nm = { A: '"dengan"', plan: 'plan', S: 'S', O: 'O', P: 'P' }, pil = (c, a, k) => h('button', { type: 'button', class: 'opsi' + (c === 'ganti' ? ' opsi--utama' : ''), onclick: () => { D.tutup('senyap'); jadikan(o, c); } }, h('b', null, a), h('span', null, k));
    const D = lembar('Jadikan konsul', [h('p', { class: 'ket' }, 'Catatan ini sudah ada isinya di bagian ' + sama.map(k => nm[k]).join(', ') + '. Ruang, nama, dan DPJP di atas tetap dipakai.'), pil('ganti', 'Ganti dengan tempelan', 'Isi lama di bagian itu dibuang'), pil('gabung', 'Gabungkan', 'Isi lama tetap ada, tempelan di bawahnya')]);
    return;
  }
  const u = C.susunKonsul(E, R, cara === 'gabung'), B = C.baris(u), z = B.findIndex(x => x.s), k = C.kosong(B.slice(0, z < 0 ? B.length : z).map(x => x.l).join('\n'))[0];
  ubahTeks(o, u, { lepasEmr: true, kursor: k ? [k.a, k.z] : null, atas: true, pesan: E.lagi ? 'Jadi konsul, dari CPPT paling atas' : 'Tempelan jadi konsul' });
  o.gulir.scrollTop = 0;
}

/* ---------- Salin ---------- */
function salinBed(o, soap) {
  const b = bedDari(o.id), t = o.ta.value;
  if (b.tp && C.saran(t, b.raw, b.tp).some(x => x.emr)) { toast('Tempelan EMR belum disusun', { aksi: { label: 'Jadikan konsul', fn: () => jadikan(o) } }); return; }
  const x = soap ? C.teksSOAP(t) : C.teksWA(t);
  if (!clean(x)) { toast('Belum ada isi untuk disalin'); return; }
  salin(x).then(ok => {
    if (!ok || S.terkunci) return;
    const n = C.kosong(t).length;
    if (!isMaya(b)) { b[soap ? 'soap' : 'wa'] = { s: sidik(t), j: jamTitik(jamKini()) }; simpan(); }
    alatSegar(o);
    toast((soap ? 'SOAP ' : 'Konsul WA ') + b.nama + ' tersalin' + (n ? ', masih ada ' + n + ' isian kosong' : ''), n ? { aksi: { label: 'Lihat', fn: () => keKosong(o, 1) } } : null);
  });
}

/* ---------- Lembar per bed ---------- */
function lembarBed(b) {
  const o = { id: b.id, lama: '', pilih: null, tT: 0, saran: [], kunci: null, judul: [] };
  o.ta = h('textarea', { class: 'ketikan', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', 'aria-label': 'Catatan ' + b.nama });
  o.sorot = h('div', { class: 'sorot', 'aria-hidden': 'true' });
  o.tanda = h('div', { class: 'tanda' });
  o.gulir = h('div', { class: 'gulir' }, h('div', { class: 'kertas' }, o.sorot, o.ta, o.tanda));
  o.bendera = h('div', { class: 'bendera', role: 'group', 'aria-label': 'Lompat ke bagian' });
  o.bahaya = h('div', { class: 'bahaya', role: 'alert', hidden: true });
  o.bWa = tombol('Salin WA', () => salinBed(o, false), { ikon: 'salin', kelas: 'tb--utama tb--wa' });
  o.bSoap = tombol('SOAP', () => salinBed(o, true), { kelas: 'tb--garis' });
  o.bUndo = tombol('', () => langkah(o, -1), { ikon: 'undo', judul: 'Urungkan', kelas: 'tb--polos' });
  o.bRedo = tombol('', () => langkah(o, 1), { ikon: 'redo', judul: 'Ulangi', kelas: 'tb--polos' });
  o.nKosong = h('span', { class: 'kosong-n' });
  o.gKosong = h('div', { class: 'kosong', role: 'group', 'aria-label': 'Isian kosong' }, tombol('', () => keKosong(o, -1), { ikon: 'kiri', judul: 'Isian kosong sebelumnya', kelas: 'tb--polos' }), o.nKosong, tombol('', () => keKosong(o, 1), { ikon: 'kanan', judul: 'Isian kosong berikutnya', kelas: 'tb--polos' }));
  o.nama = h('button', { type: 'button', class: 'lbr-nama', title: 'Ganti nama, pakai nomor bed', onclick: () => gantiNama(o) }, h('span', null, b.nama), ikon('pena', 15));
  o.bPenuh = tombol('', () => { penuh = penuh === o.id ? null : o.id; susun(); }, { ikon: 'lebar', judul: 'Perbesar', kelas: 'tb--polos lbr-penuh' });
  o.kop = h('div', { class: 'lbr-kop' }, o.nama, h('span', { class: 'lbr-renggang' }), o.bPenuh, o.bSoap, o.bWa, tombol('', () => menuBed(o), { ikon: 'lagi', judul: 'Menu ' + b.nama, kelas: 'tb--polos' }));
  o.alat = h('div', { class: 'lbr-alat', role: 'toolbar', 'aria-label': 'Alat catatan' }, o.bUndo, o.bRedo, o.gKosong,
    tombol('TTV', () => { const r = C.sisipTTV(o.ta.value, jamTitik(jamKini())); ubahTeks(o, r.t, { kursor: [r.a, r.z], fokus: true }); }, { ikon: 'detak', judul: 'TTV jam sekarang', kelas: 'tb--polos' }),
    tombol('Sisip', () => sisip(o), { ikon: 'sisip', judul: 'Template dan alat', kelas: 'tb--sisip' }));
  o.el = h('section', { class: 'lbr', 'aria-label': b.nama }, o.kop, o.alat, o.bahaya, h('div', { class: 'lbr-kertas' }, o.gulir, o.bendera));
  o.segarAlat = tundaan(() => { if (o.ta.isConnected) alatSegar(o); }, 220);
  o.ta.addEventListener('beforeinput', e => { o.pilih = [o.ta.selectionStart, o.ta.selectionEnd]; if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); langkah(o, e.inputType === 'historyUndo' ? -1 : 1); } });
  o.ta.addEventListener('input', e => { diketik(o, e); o.pilih = null; });
  o.ta.addEventListener('compositionend', () => diketik(o, { isComposing: false }));
  o.ta.addEventListener('paste', e => ditempel(o, e));
  o.ta.addEventListener('click', () => { o.pernah = true; diketuk(o); });
  o.ta.addEventListener('focus', () => { const q = bedDari(o.id); if (q) pegang(q); L.forEach(x => x.el.classList.toggle('dipegang', x === o)); });
  o.ta.addEventListener('keydown', e => {
    const c = (e.ctrlKey || e.metaKey) && !e.altKey, k = e.key.toLowerCase();
    if (c && k === 'z') { e.preventDefault(); langkah(o, e.shiftKey ? 1 : -1); } else if (c && k === 'y') { e.preventDefault(); langkah(o, 1); }
    else if (e.key === 'Enter' && c) { e.preventDefault(); salinBed(o, e.shiftKey); }
    else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); keKosong(o, e.key === 'ArrowDown' ? 1 : -1); }
  });
  o.gulir.addEventListener('scroll', () => { gulirIngat.set(o.id, o.gulir.scrollTop); posisi(o); }, { passive: true });
  return o;
}
const kini = () => L.find(o => o.id === aktif) || L[0];
// Isi yang dipakai laci Sisip dan halaman lain
export const konteksKini = () => { const o = kini(); return o ? { o, bed: bedDari(o.id) } : null; };
function sisip(o) {
  const b = bedDari(o.id);
  pegang(b);
  bukaSisip({
    bed: b, teks: () => o.ta.value,
    template: (t, ganti) => {
      const x = t.isi, v = o.ta.value;
      if (ganti) { ubahTeks(o, x, { lepasEmr: true, atas: true, pesan: t.nama + ' dipakai di ' + b.nama }); return; }
      const r = t.bag && !o.pernah ? C.sisipAkhir(v, t.bag, x.replace(/\s+$/, '').split('\n')) : C.sisipKursor(v, o.pernah ? Math.min(o.ta.selectionStart, v.length) : v.length, x);
      const k = C.kosong(r.t).find(q => q.a >= r.a && q.z <= r.z);
      ubahTeks(o, r.t, { kursor: k ? [k.a, k.z] : [r.z, r.z], pesan: t.nama + ' disisipkan' });
    },
    masuk: (bag, baris, nama) => { const r = C.sisipAkhir(o.ta.value, bag, baris); ubahTeks(o, r.t, { kursor: [r.z, r.z], pesan: nama + ' masuk ke ' + (bag === 'plan' ? 'plan' : bag) }); }
  });
}

/* ---------- Menu bed ---------- */
function gantiNama(o) {
  const b = bedDari(o.id), inp = h('input', { id: 'nm-bed', class: 'in', type: 'text', maxlength: '24', autocomplete: 'off', value: /^Bed \d+$/.test(b.nama) ? '' : b.nama, placeholder: b.nama });
  const f = h('form', { class: 'satu-kolom' }, h('label', { for: 'nm-bed' }, 'Nomor bed'), inp, h('p', { class: 'ket' }, 'Pakai nomor bed atau ruang, bukan nama pasien. Contoh: IGD 4, 12A.'), h('button', { type: 'submit', class: 'tb tb--utama tb--penuh' }, h('span', null, 'Simpan nama')));
  f.addEventListener('submit', e => { e.preventDefault(); const n = clean(inp.value).slice(0, 24); if (n) { wujud(b); b.nama = n; simpan(); } D.tutup(); gambar(); });
  const D = lembar('Nama ' + b.nama, f, { fokus: inp });
}
function menuBed(o) {
  const b = bedDari(o.id), hapusable = !isMaya(b);
  const brs = (ik, t, k, fn, kelas) => h('li', null, h('button', { type: 'button', class: 'menu-b' + (kelas || ''), onclick: () => { D.tutup('senyap'); fn(); } }, ikon(ik), h('span', null, h('b', null, t), k ? h('small', null, k) : null)));
  const D = lembar(b.nama, h('ul', { class: 'menu-l' },
    brs('pena', 'Ganti nama', 'Pakai nomor bed', () => gantiNama(o)),
    brs('rapikan', 'Rapikan semua tanda !', 'Lab, obat, TTV, dan huruf besar sekaligus', () => rapikanSemua(o)),
    brs('hapus', 'Buang isian kosong', 'Baris template yang belum diisi dibuang', () => { const u = C.buangKosong(o.ta.value); if (u === o.ta.value) toast('Tidak ada isian kosong yang bisa dibuang'); else ubahTeks(o, u, { pesan: 'Isian kosong dibuang' }); }),
    brs('putar', 'Mulai ulang catatan', 'Kembali ke template awal', () => ubahTeks(o, isiAwal(), { lepasEmr: true, atas: true, pesan: b.nama + ' dikosongkan' })),
    brs('oper', 'Salin operan semua bed', 'Diagnosis dan plan tiap bed', () => import('./operan.js').then(m => m.bukaOperan())),
    hapusable ? brs('tutup', 'Hapus ' + b.nama, 'Catatan dan isian alatnya ikut terhapus', () => hapusBed(b), ' menu-b--bahaya') : null));
}
function hapusBed(b) {
  const i = nyata().indexOf(b);
  if (i < 0) return;
  nyata().splice(i, 1);
  if (!nyata().length) { const n = bedBaru('Bed 1'); nyata().push(n); }
  const p = nyata()[Math.min(i, nyata().length - 1)];
  if (penuh === b.id) penuh = null;
  pegang(p); simpan(); keHalaman(p); gambar();
  toast(b.nama + ' dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; if (nyata().length === 1 && !nyata()[0].ed) nyata().splice(0, 1); nyata().splice(Math.min(i, nyata().length), 0, b); pegang(b); simpan(); keHalaman(b); gambar(); } } });
}
function tambah() {
  if (nyata().length >= MAKS_BED) { toast('Maksimal ' + MAKS_BED + ' bed'); return; }
  if (per === 1) {
    const b = bedBaru(namaBaru(nomorKosong()));
    S.data.seq++; nyata().push(b); pegang(b); simpan(); keHalaman(b); gambar();
    gantiNama(kini());
    return;
  }
  // komputer: halaman berikutnya dengan tiga lembar kosong
  penuh = null; hal = Math.floor(nyata().length / per); if (nyata().length % per === 0 && nyata().length === 0) hal = 0;
  gambar();
  const o = L.find(x => isMaya(bedDari(x.id))) || L[0];
  aktif = o.id; o.ta.focus({ preventScroll: true });
}
function keHalaman(b) { const i = slot().indexOf(b); hal = i < 0 ? 0 : Math.floor(i / per); }

/* ---------- Gambar ---------- */
function tabBed() {
  if (!tab) return;
  isi(tab, nyata().map(b => h('button', { type: 'button', class: 'tab', 'aria-pressed': b.id === aktif ? 'true' : 'false', title: b.id === aktif ? 'Menu ' + b.nama : 'Buka ' + b.nama, onclick: () => { if (b.id === aktif) { const o = kini(); if (o) menuBed(o); return; } pegang(b); keHalaman(b); gambar(); } }, h('span', null, b.nama), b.id === aktif ? ikon('lagi', 16) : b.ed ? h('i', { class: 'titik', 'aria-label': 'terisi' }) : null)),
    h('button', { type: 'button', class: 'tab tab--tambah', 'aria-label': 'Tambah bed', title: 'Tambah bed', onclick: tambah }, ikon('sisip', 20)));
  const on = $('[aria-pressed=true]', tab);
  if (on) tab.scrollLeft = on.offsetLeft - (tab.clientWidth - on.offsetWidth) / 2;
}
function gambar() {
  if (S.terkunci || !el) return;
  per = perLayar();
  papan.style.setProperty('--per', per);
  const maks = Math.max(0, Math.ceil(nyata().length / per) - (per === 1 ? 1 : 0));   // komputer: boleh satu halaman kosong di belakang
  hal = Math.min(hal, maks);
  lengkapi();
  const B = slot().slice(hal * per, hal * per + per);
  if (penuh && !B.some(b => b.id === penuh)) penuh = null;
  if (!B.some(b => b.id === aktif)) pegang(B[0]);
  L.forEach(o => clearTimeout(o.tT));
  L = B.map(lembarBed);
  isi(papan, L.map(o => o.el));
  L.forEach(o => { const t = teksBed(bedDari(o.id)); o.ta.value = t; o.lama = t; if (jejak.has(o.id)) catat(o, 'luar'); segarkan(o); o.gulir.scrollTop = gulirIngat.get(o.id) || 0; o.el.classList.toggle('dipegang', o.id === aktif); });
  susun(); tabBed();
  dispatchEvent(new Event('lemon:tugas'));
}
function susun() {
  el.dataset.n = penuh ? '1' : String(L.length);
  L.forEach(o => { o.el.hidden = !!penuh && penuh !== o.id; const p = penuh === o.id; isi(o.bPenuh, ikon(p ? 'sempit' : 'lebar')); o.bPenuh.title = p ? 'Tampilkan semua' : 'Perbesar'; o.bPenuh.setAttribute('aria-label', o.bPenuh.title); });
  L.forEach(tandai);
}
export function buat() {
  aktif = S.data.aktif; penuh = null; maya = []; per = perLayar();
  hal = Math.max(0, Math.floor(nyata().findIndex(b => b.id === aktif) / per));
  tab = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Bed' });
  papan = h('div', { class: 'papan' });
  apung = { wa: tombol('Salin WA', () => salinBed(kini(), false), { ikon: 'salin', kelas: 'tb--utama tb--wa' }), soap: tombol('SOAP', () => salinBed(kini(), true), { kelas: 'tb--garis' }) };
  el = h('section', { class: 'cppt' }, h('h1', { class: 'luar-layar' }, 'CPPT'),
    h('header', { class: 'cppt-atas' }, tombolBeranda(), tab),
    papan, h('div', { class: 'apung' }, apung.soap, apung.wa));
  let lebar = 0;
  return {
    el,
    masuk() {
      gambar();
      pantau = new ResizeObserver(() => { const w = papan.clientWidth, p = perLayar(); if (p !== per) { const b = bedDari(aktif), n = b && !isMaya(b) ? b : nyata()[0]; per = p; maya = []; keHalaman(n); gambar(); } else if (w !== lebar) { lebar = w; L.forEach(tandai); } });
      pantau.observe(papan);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el && !S.terkunci) L.forEach(tandai); });
    },
    keluar() { if (pantau) pantau.disconnect(); L.forEach(o => { clearTimeout(o.tT); o.ta.value = ''; o.sorot.textContent = ''; }); L = []; maya = []; el = null; if (S.terkunci) { jejak.clear(); gulirIngat.clear(); } },
    // komputer: pindah halaman tiga-tiga lewat rel kiri
    rel() {
      if (per === 1 || S.terkunci) return null;
      const n = Math.max(Math.ceil(nyata().length / per), hal + 1);
      return h('div', { class: 'rel-hal', role: 'group', 'aria-label': 'Halaman bed' }, Array.from({ length: n }, (_, i) => h('button', { type: 'button', class: 'rel-h', 'aria-pressed': i === hal ? 'true' : 'false', title: slot().slice(i * per, i * per + per).map(b => b.nama).join(', ') || 'Kosong', onclick: () => { hal = i; penuh = null; gambar(); } }, (i * per + 1) + '–' + (i * per + per))),
        h('button', { type: 'button', class: 'rel-h', 'aria-label': 'Lembar baru', title: 'Lembar baru', onclick: tambah }, ikon('sisip', 18)));
    },
    saatSetelan() { L.forEach(o => { const b = bedDari(o.id); if (b && !b.ed && document.activeElement !== o.ta) { const t = teksBed(b); if (o.ta.value !== t) { o.ta.value = t; o.lama = t; segarkan(o); } } }); }
  };
}
export const lupakanJejak = () => { jejak.clear(); gulirIngat.clear(); };
addEventListener('lemon:kunci', lupakanJejak);   // langkah urung berisi teks pasien: ikut dibuang saat terkunci
