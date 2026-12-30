/* Mesin catatan: satu teks biasa per pasien.
   Judul (S:, O:, riw. ...:, TTV ...) dikenali dari tulisannya, yang tidak normal ditebalkan saat Salin WA,
   dan tempelan dari EMR baru dirapikan bila "!" diketuk. */
import { clean, rapat, boldT, sidik } from './teks.js';
import { bacaVital, tidakNormal, denganUmur, umurTeks } from './ttv.js';
import { EMR_K, EMR_TUTUP, EMR_KU, EMR_KES, EMR_GCS, emrBersih, emrHead, emrParse, emrPlan, emrO, kuBit, kesBit, tandaiPF } from './emr.js';
import { labBaris, labBacaRapi, labJudul, labSaran, labAbn, rapiLab } from './lab.js';
import { RE_OBAT, resepBaris, kecilkan, hurufBesar, rapiKalimat, rapiPoli, letakPoli } from './resep.js';
import { alergiObat, cekAlergi } from './alergi.js';
import { rapiSuhu } from './ttv.js';
import { bbCatatan } from './bb.js';

// Yang bergantung pada pengaturan diisi oleh setelan.js
export const pakai = {
  bawaan: () => '',            // isi catatan baru
  template: () => [],          // isi semua template, untuk tahu baris mana yang belum disentuh
  pembuka: () => ['', '']      // salam dan kalimat pembuka bila catatan belum punya
};

/* ---------- Judul, bagian, dan yang ditebalkan ---------- */
const UTAMA = /^\s*(dengan|diagnosa kerja|s|o|a|p|plan|subje[ck]ti(?:f|ve)|obje[ck]ti(?:f|ve)|ass?ess?ment|planning)\s*:\s*$/i;
const KODE = { d: 'A', a: 'A', s: 'S', o: 'O' };
export const TITIK = /^[.\s]*$/;   // isian template yang belum diisi
const NAMA = /atas nama\s*:\s*$/i, DPJP = /^(\s*dpjp\s*:\s*)(.*)$/i, RABER = /^\s*raber\s*:/i;
const ID_KOSONG = /^\s*(?:dpjp|raber)\s*:[.\s]*$/i;   // "DPJP: ..." yang belum diisi tidak ikut disalin
const KUKES = /^(\s*(k\/u|kes)\s*:\s*)(\S.*)$/i;
const TTV = /^(\s*(BP|TD|HR|N|Nadi|RR|Temp|S|Suhu|SpO2)\s*:\s*)(\d{1,3}(?:[.,]\d{1,2})?(?:\s*\/\s*\d{2,3})?)(\s*(?:mmHg|x\s*\/\s*menit|°\s*C|%))?/i;
const TK = { bp: 'bp', td: 'bp', hr: 'hr', n: 'hr', nadi: 'hr', rr: 'rr', temp: 'temp', s: 'temp', suhu: 'temp', spo2: 'spo2' };

// 'u' = judul utama, 'k' = judul kecil, '' = isi
export function judul(l) {
  const x = l.trim();
  if (!x) return '';
  if (UTAMA.test(x)) return 'u';
  if (/^[^:]{1,40}:$/.test(x) && !/atas nama\s*:$/i.test(x)) return 'k';
  if (/^ttv\b/i.test(x) && x.length <= 40 && !bacaVital(x)) return 'k';
  if (/^riw\.?\s*poli\b/i.test(x) && x.length <= 110) return 'k';
  if (/^lab serial\s*:/i.test(x) && x.length <= 160) return 'k';
  return '';
}
// Tiap baris: l = teks, j = judul, s = bagian ('' pembuka, A, S, O, P, plan, tutup), n = baris nama pasien
export function baris(t) {
  let sek = '', nm = 0;
  return t.split('\n').map(l => {
    const j = judul(l);
    if (j === 'u') { const k = l.trim().toLowerCase(); sek = /^plan\s*:/.test(k) ? 'plan' : KODE[k.charAt(0)] || 'P'; }
    else if (sek && /^\s*terima kasih\b/i.test(l)) sek = 'tutup';
    let n = false;
    if (!sek && nm === 1 && l.trim()) { nm = 2; n = !TITIK.test(l); } else if (!sek && !nm && NAMA.test(l)) nm = 1;
    return { l, j, s: sek, n };
  });
}
const kepala = t => { const L = t.split('\n'), z = L.findIndex(l => UTAMA.test(l)); return (z < 0 ? '' : L.slice(0, z).join('\n')).split(/atas nama\s*:/i).pop(); };
// Usia dari baris identitas (antara "atas nama:" dan judul pertama); tanpa usia = batas dewasa
export const umurCatatan = t => umurTeks((kepala(t).match(/\d+(?:[.,]\d+)?\s*(?:th|thn|tahun|y|yo|bl|bln|bulan|mo|hr|hari)(?![a-z])/gi) || []).join(' '));
const konteks = (t, fn) => denganUmur(umurCatatan(t), fn);

// Potongan baris {t, b, abn}: b = tebal, abn = tidak normal. Gabungan t selalu sama persis dengan barisnya
export function potong(x) {
  const l = x.l;
  if (!l.trim()) return [{ t: l }];
  if (x.j) return [{ t: l, b: true }];
  if (/\*\S(?:[^*]*\S)?\*/.test(l)) return [{ t: l, lit: true }];   // sudah diberi bintang sendiri
  if (/^[^:]{1,40}:/.test(l) && labAbn(l)) return [{ t: l, b: true, abn: true }];   // hasil lab tidak normal
  if (x.n) return [{ t: l, b: true }];
  const dj = x.s ? null : DPJP.exec(l);
  if (dj && !TITIK.test(dj[2])) return [{ t: dj[1] }, { t: dj[2], b: true }];
  if (x.s !== 'O') return [{ t: l }];
  const kk = KUKES.exec(l);
  if (kk) {   // tampak sakit berat, kesadaran selain CM, GCS di bawah 15
    const bit = /^k\/u$/i.test(kk[2]) ? kuBit : kesBit;
    return kk[3].split(/([,;]\s*)/).reduce((a, q, i) => a.concat(i % 2 || !q ? { t: q } : bit(q).abn ? { t: q, b: true, abn: true } : tandaiPF(q).map(y => ({ t: y.t, b: !!y.abn, abn: !!y.abn }))), [{ t: kk[1] }]);
  }
  const m = TTV.exec(l);
  if (m) {
    const isi = m[3] + (m[4] || '');
    return tidakNormal(TK[m[2].toLowerCase()], m[3]) ? [{ t: m[1] }, { t: isi, b: true, abn: true }, { t: l.slice(m[1].length + isi.length) }] : [{ t: l }];
  }
  return tandaiPF(l).map(p => ({ t: p.t, b: !!p.abn, abn: !!p.abn }));
}
export const barisPotong = t => konteks(t, () => baris(t).map(x => Object.assign(x, { p: potong(x) })));

/* ---------- Yang disalin ---------- */
export const teksWA = t => konteks(t, () => baris(t).filter(x => x.s || !ID_KOSONG.test(x.l)).map(x => potong(x).map(p => (p.b ? boldT(p.t) : p.t)).join('')).join('\n')).replace(/\s+$/, '');
export const tanpaBintang = t => String(t).replace(/(^|[^\w*])\*(?=\S)([^*\n]*?\S)\*(?![\w*])/g, '$1$2');
// Untuk EMR: tanpa pembuka, penutup, dan tanda bintang; urutan S, O, A, P, plan
export function teksSOAP(t) {
  const sek = {};
  baris(t).forEach(x => { if (!x.s || x.s === 'tutup' || x.j === 'u') return; (sek[x.s] || (sek[x.s] = [])).push(tanpaBintang(x.l).replace(/\s+$/, '')); });
  return ['S', 'O', 'A', 'P', 'plan'].filter(k => sek[k] && !TITIK.test(sek[k].join(''))).map(k => k + ':\n' + sek[k].join('\n').replace(/^\n+|\s+$/g, '')).join('\n\n');
}

/* ================= Tempelan dari EMR ================= */
const JUDUL_EMR = { S: 'Subjective:', O: 'Objective:', A: 'Assessment:', P: 'Planning:' };
// 'S, O, A, P' = bagian yang berisi; '' = bukan CPPT EMR. Perlu minimal dua judul kolom EMR (kata lengkap, atau huruf diikuti Tab)
// dan dua bagian berisi. Konsul yang sudah jadi atau SOAP polos ("S:" di barisnya sendiri) tidak dihitung.
export function cpptEmr(raw) {
  if (/\batas nama\s*:|^\s*(?:dengan|diagnosa kerja)\s*:\s*$/im.test(raw)) return '';
  let cur = -1, n = 0;
  emrBersih(raw).split('\n').forEach(l => { const hd = emrHead(l, cur); if (!hd || hd.again) return; cur = hd.i; if (/^\s*(?:[A-Za-z]{2,}|[A-Za-z] *\t)/.test(l)) n++; });
  if (n < 2) return '';
  const S = emrParse(raw).sec, ada = EMR_K.filter(k => S[k] && S[k].length);
  return ada.length > 1 ? ada.join(', ') : '';
}
// "Subjective<Tab>isi" -> "Subjective:" di barisnya sendiri, supaya batas bagian tetap terbaca setelah tabnya dibuang
function judulEmr(raw) {
  const out = [];
  let cur = -1;
  emrBersih(raw).split('\n').forEach(l => {
    let hd = emrHead(l, cur);
    if (hd && hd.again) hd = emrHead(l, -1);   // CPPT berikutnya di tempelan yang sama
    if (!hd) { out.push(l); return; }
    cur = hd.i;
    out.push('', JUDUL_EMR[hd.k]);
    if (clean(hd.rest)) out.push(hd.rest);
  });
  return out;
}
export const MAKS_RAW = 200, MAKS_GANTI = 40;
// Tab dan spasi berlebih dibuang. ingat = catatan {raw}: susunan kolom tabel lab disimpan supaya tetap bisa dirapikan nanti
export function bersih(raw, ingat) {
  const emr = !!cpptEmr(raw);
  const L = emr ? judulEmr(raw) : String(raw || '').replace(/\r\n?/g, '\n').split('\n');
  const lab = L.filter(l => labBaris(l)).length >= 2;
  const out = [];
  L.forEach(l => {
    const c = rapat(l);
    if (!c) { if ((!lab || emr) && out.length && out[out.length - 1]) out.push(''); return; }
    if (ingat && lab && c !== l) ingat.raw = ingat.raw.filter(x => x[0] !== c).concat([[c, l.slice(0, 400)]]).slice(-MAKS_RAW);
    out.push(c);
  });
  while (out.length && !out[out.length - 1]) out.pop();
  return out.join('\n');
}
// Tempelan CPPT diletakkan di barisnya sendiri, jadi teks di luarnya sama persis dengan sebelum ditempel
export const isiEmr = (raw, ingat, kiri, kanan) => (!kiri || /\n\n$/.test(kiri) ? '' : /\n$/.test(kiri) ? '\n' : '\n\n') + bersih(raw, ingat) + (!kanan || /^\n\n/.test(kanan) ? '' : /^\n/.test(kanan) ? '\n' : '\n\n');
// Yang tergantikan saat menempel diingat bila pendek ("...", atau satu kata yang terpilih saat layar HP ditekan lama)
export const tandaEmr = (a, z, ganti) => [a, z, ganti.length <= MAKS_GANTI && ganti.indexOf('\n') < 0 ? ganti : ''];
// Letak tempelan ikut bergeser saat teksnya diedit; null bila tempelannya sudah dihapus
export function geser(tp, lama, t) {
  let a = 0, z = 0;
  const n = Math.min(lama.length, t.length), d = t.length - lama.length;
  while (a < n && lama[a] === t[a]) a++;
  while (z < n - a && lama[lama.length - 1 - z] === t[t.length - 1 - z]) z++;
  const e = lama.length - z, awal = tp[0] >= e ? tp[0] + d : Math.min(tp[0], a), akhir = tp[1] <= a ? tp[1] : tp[1] >= e ? tp[1] + d : a;
  return akhir > awal ? [awal, akhir, tp[2]] : null;
}
// Tabel lab selalu di barisnya sendiri: baris pertama/terakhirnya tidak boleh menyatu dengan teks di sebelahnya
export function jarakLab(raw, kiri, kanan, isi) {
  const peta = new Map(raw);
  if (isi.split('\n').filter(l => labBaris(l, peta.get(l))).length < 2) return isi;
  const lab = l => !!l && !!l.trim() && (!!labBaris(l, peta.get(l)) || !!labBacaRapi(l, '', false)), A = kiri.split('\n'), Z = kanan.split('\n'), sb = A[A.length - 1], sd = Z[0];
  return (sb.trim() ? (labJudul(sb) ? '\n' : '\n\n') : lab(A[A.length - 2]) ? '\n' : '') + isi.trim() + (sd.trim() ? '\n\n' : lab(Z[1]) ? '\n' : '');
}
// Tempelan yang diawali atau diakhiri ganti baris tetap terpisah dari baris di sebelahnya
export function tepi(raw, c, kiri, kanan) {
  const n = x => '\n'.repeat(Math.min(2, x.split('\n').length - 1)), a = /^\s*/.exec(raw)[0], z = /\s*$/.exec(raw)[0];
  return (/\n/.test(a) && /\S$/.test(kiri) ? n(a) : '') + c + (/\n/.test(z) && /^\S/.test(kanan) ? n(z) : '');
}

/* ---------- Tempelan CPPT -> konsul ---------- */
export const BAGIAN = ['A', 'plan', 'S', 'O', 'P'];
const barisTemplate = () => { const s = new Set(); pakai.template().forEach(x => x.split('\n').forEach(l => { if (l.trim()) s.add(l.trim()); })); return s; };
// Isi catatan di luar tempelan, per bagian. Bagian yang masih sama dengan template dikosongkan, supaya PF normal bawaan tidak ikut ke konsul
export function sisa(t, tp) {
  const kiri = t.slice(0, tp[0]), kanan = tp[2] + t.slice(tp[1]), R = { buka: [], A: [], plan: [], S: [], O: [], P: [], tutup: [] }, isi = {}, tpl = barisTemplate();
  // baris tempat menempel boleh terpotong: awal dan ujungnya masih sama dengan baris template
  const at = kiri.split('\n').length - 1, k1 = kiri.slice(kiri.lastIndexOf('\n') + 1).trim(), k2 = kanan.split('\n')[0].trim(), T = Array.from(tpl);
  const utuh = (l, i) => !l.trim() || tpl.has(l.trim()) || (i === at && T.some(x => x.indexOf(k1) === 0) && T.some(x => !k2 || x.slice(-k2.length) === k2));
  baris(kiri + kanan).forEach((x, i) => {
    if (x.j === 'u') return;
    const k = x.s || 'buka';
    if (k === 'buka' && i === at && x.l.trim() && !/[\w*.]/.test(x.l)) return;   // sisa judul yang ikut terblok saat menempel (":")
    R[k].push(x.l);
    if (!utuh(x.l, i)) isi[k] = 1;
  });
  Object.keys(R).forEach(k => {
    if (BAGIAN.indexOf(k) >= 0 && !isi[k]) R[k] = [];
    while (R[k].length && !R[k][0].trim()) R[k].shift();
    while (R[k].length && !R[k][R[k].length - 1].trim()) R[k].pop();
  });
  return R;
}
// Pembuka yang sudah ada dipakai apa adanya, lalu dilengkapi baris identitas yang kurang ("..." = belum diisi)
function pembuka(L) {
  if (!L.some(l => NAMA.test(l) || /assalamu|selamat\s+(?:pagi|siang|sore|malam)|\bkonsul|\bdokter\b/i.test(l))) {
    // catatan tanpa salam: pakai pembuka template; yang terlanjur ditulis (mis. nama dari ERM) jadi baris identitasnya
    const T = baris(pakai.bawaan());
    let B = T.some(x => x.j === 'u') ? T.filter(x => !x.s).map(x => x.l) : [];
    while (B.length && !B[B.length - 1].trim()) B.pop();
    if (!B.length) B = pakai.pembuka();
    const k = B.findIndex(l => NAMA.test(l));
    L = !L.length ? B : k < 0 ? B.concat('', L) : B.slice(0, k + 1).concat(L);
  }
  const i = L.findIndex(l => NAMA.test(l));
  if (i < 0) return L;
  const id = L.slice(i + 1).filter(l => l.trim()), dp = id.findIndex(l => DPJP.test(l) || RABER.test(l));
  for (let n = dp < 0 ? id.length : dp; n < 2; n++) id.splice(n, 0, '...');
  if (!id.some(l => DPJP.test(l))) { const r = id.findIndex(l => RABER.test(l)); id.splice(r < 0 ? id.length : r, 0, 'DPJP: ...'); }
  if (!id.some(l => RABER.test(l))) id.push('raber: ...');
  return L.slice(0, i + 1).concat('', id);
}
// Isi tempelan per bagian dalam format konsul. ada = bagian yang diurus tempelan ini, lagi = lebih dari satu CPPT
export function bagianEmr(t, tp) {
  return konteks(t, () => {
    const r = emrParse(t.slice(tp[0], tp[1])), S = r.sec, pl = emrPlan(S.P || []);
    const aman = l => (UTAMA.test(l) ? l + ' -' : l);   // "S:" (suhu belum diisi) di dalam O tidak boleh terbaca sebagai judul S
    const E = { A: S.A || [], plan: pl.plan, S: S.S || [], O: emrO(S.O || []).map(x => (x ? x.map(q => q.t).join('') : '')), P: pl.P };
    BAGIAN.forEach(k => { E[k] = E[k].map(aman); });
    E.ada = { A: !!E.A.length, S: !!E.S.length, O: !!E.O.length, P: !!(E.P.length || E.plan.length), plan: !!(E.P.length || E.plan.length) };
    E.lagi = r.lagi;
    return E;
  });
}
// Susunan konsul: pembuka dan identitas, dengan (A), Plan, S, O, P, penutup. gabung = isi lama di bagian yang sama tetap ada, tempelan di bawahnya
export function susunKonsul(E, R, gabung) {
  const L = pembuka(R.buka).slice();
  [['A', 'dengan:'], ['plan', 'Plan:'], ['S', 'S:'], ['O', 'O:'], ['P', 'P:']].forEach(b => {
    const lama = gabung || !E.ada[b[0]] ? R[b[0]] : [], baru = E[b[0]], x = lama.concat(lama.length && baru.length ? '' : [], baru);
    if (x.length || b[0] === 'A') L.push('', b[1]);
    if (x.length || b[0] === 'A') Array.prototype.push.apply(L, x.length ? x : ['...']);
  });
  return L.concat('', R.tutup.length ? R.tutup : EMR_TUTUP).join('\n');
}

/* ================= Tanda "!": yang bisa dirapikan ================= */
// "BP:  mmHg" = belum diisi. "kes: CM" sudah berisi (compos mentis, bukan sentimeter), begitu juga "Child-Pugh: C": C tanpa derajat hanya satuan suhu
const LABEL_SADAR = /^\s*\*?(?:kes|kesadaran|sens|sensorium|k\s*\/?\s*u|gcs)(?![a-z])/i, LABEL_SUHU = /^\s*\*?(?:temp|suhu|s|t)(?![a-z])/i;
export const satuanSaja = s => {
  const m = /^([^:]{1,30}):\s*(mm\s*hg|x\s*\/\s*menit|°?\s*c|%|kg|cm|mg\/dl)?\s*$/i.exec(s), u = m ? (m[2] || '').toLowerCase() : '';
  return !!m && !(u === 'cm' && LABEL_SADAR.test(m[1])) && !(u === 'c' && !LABEL_SUHU.test(m[1]));
};
// KU dan TTV gaya EMR ("TD 150/90 N 110 RR 28") -> format konsul satu per baris
function rapiTtv(L) {
  const rapi = l => (/^(?:BP|HR|RR|Temp|SpO2): /.test(l) && rapiSuhu(l) === l) || /^K\/U: /.test(l) || /^kes: /.test(l), vit = l => !judul(l) && !satuanSaja(l) && (EMR_KU.test(l) || EMR_KES.test(l) || EMR_GCS.test(l) || !!bacaVital(l));
  if (!L.some(l => vit(l) && !rapi(l))) return null;
  const a = L.findIndex(vit);
  let z = L.length - 1;
  while (!vit(L[z])) z--;
  const out = emrO(L.slice(a, z + 1)).map(p => (p === '' ? '' : p.map(q => q.t).join('')));
  while (out.length && !out[out.length - 1]) out.pop();
  const R = out.filter((l, i) => l || out[i - 1]), lab = l => (/^\s*(BP|HR|RR|Temp|SpO2)\s*:/i.exec(l) || ['', ''])[1].toLowerCase(), isi = {};
  R.forEach(l => { if (lab(l) && !satuanSaja(l)) isi[lab(l)] = 1; });
  const tetap = l => !(lab(l) && satuanSaja(l) && isi[lab(l)]);
  return L.slice(0, a).filter(tetap).concat(R.filter(tetap), L.slice(z + 1).filter(tetap)).filter((l, i, A) => l || (i && A[i - 1] && i < A.length - 1));
}
// {jenis, L} bila bagian ini bisa dirapikan, null bila sudah rapi
function rapikan(L, sek, raw, adaJudul) {
  const jenis = [], asal = L.join('\n');
  if (!sek || sek === 'tutup') return null;
  const coba = (nama, r) => { if (r && r.join('\n') !== L.join('\n')) { L = r; jenis.push(nama); } };
  coba('lab', rapiLab(L, raw, adaJudul, judul));
  if (!jenis.length) {
    coba('obat', L.some(l => RE_OBAT.test(l)) ? L.map(l => (RE_OBAT.test(l) ? resepBaris(l) || l : l)) : null);
    if (sek === 'O') coba('TTV', rapiTtv(L));
    coba('huruf kecil', L.some(l => !judul(l) && hurufBesar(l)) ? L.map(l => (!judul(l) && hurufBesar(l) && !/\b(?:dr|drg|dpjp)\b/i.test(l) ? kecilkan(l) : l)) : null);
    if (sek === 'S' && !jenis.length) coba('kalimat', rapiKalimat(L));
  }
  return jenis.length && L.join('\n') !== asal ? { jenis: jenis.join(' + '), L } : null;
}
// Semua bagian yang bisa dirapikan: a..z = nomor baris isinya. raw, tp = ingatan tempelan catatan ini
export function saran(t, raw, tp) {
  return konteks(t, () => {
    let out = [];
    const B = baris(t), P = letakPoli(B);
    P.isi.forEach(x => { const r = rapiPoli(B.slice(x.a, x.z).map(y => y.l), x.k); if (r) out.push({ a: x.a, z: x.z, jenis: x.k === 'tx' ? 'obat' : 'diagnosis', L: r }); });
    for (let i = 0; i < B.length;) {
      if (!B[i].l.trim() || P.n.has(i)) { i++; continue; }
      let j = i;
      while (j < B.length && B[j].l.trim() && !P.n.has(j)) j++;
      let a = i;
      while (a < j && B[a].j) a++;
      if (a < j) { const r = rapikan(B.slice(a, j).map(x => x.l), B[a].s, raw, a > 0 && B[a - 1].j === 'k'); if (r) out.push({ a, z: j, jenis: r.jenis, L: r.L }); }
      i = j;
    }
    // CPPT EMR yang belum disusun: satu tanda untuk seluruh tempelan, tanda lain di dalamnya menunggu
    const blok = tp ? t.slice(tp[0], tp[1]) : '', emr = blok && cpptEmr(blok);
    const lab = labSaran(B, P.n, raw), dlm = (x, y) => x.a < y.z && x.z > y.a;
    if (lab.length) { const bl = lab.reduce((q, y) => q.concat(y.serial || [y]), []); out = lab.concat(out.filter(x => x.jenis.indexOf('lab') !== 0 || !bl.some(y => dlm(x, y)))); }
    if (!emr) return out;
    const brs = n => t.slice(0, n).split('\n').length - 1, a = brs(tp[0] + /^\s*/.exec(blok)[0].length), z = brs(tp[0] + blok.replace(/\s+$/, '').length) + 1;
    return out.filter(x => x.z <= a || x.a >= z).concat({ a, z, jenis: 'jadikan konsul', emr });
  });
}
// "Jangan digabung": tiap tabel SIMRS di saran serial dirapikan di tempatnya masing-masing
export function labPisah(t, raw, s) {
  return konteks(t, () => {
    const L = t.split('\n');
    s.serial.slice().reverse().filter(b => b.tabel).forEach(b => { const r = rapiLab(L.slice(b.a, b.z), raw, b.a > 0 && judul(L[b.a - 1]) === 'k', judul); if (r) L.splice.apply(L, [b.a, b.z - b.a].concat(r)); });
    return L.join('\n');
  });
}

/* ================= Isian yang masih kosong ================= */
const TUNGGUL = /^\s*(?:h\.\s*\d+|inj\.?|ivfd|drip|(?:riw\.?|riwayat)\s+(?:operasi|alergi\s+(?:obat|makanan)))\s*$/i;   // "h.1", "inj.", "riw. operasi"
const RE_TITIK = /\.{2,}/g;
// Isian kosong satu baris: [{a, z, k}] letak di baris itu; k = '..' pilih titiknya, '|' kursor saja
function kosongBaris(l) {
  const out = [];
  let m;
  RE_TITIK.lastIndex = 0;
  while ((m = RE_TITIK.exec(l))) {
    const z = m.index + m[0].length;
    if (m[0].length === 2 && (/\S/.test(l.charAt(m.index - 1)) || /\S/.test(l.charAt(z)))) continue;   // ".." harus berdiri sendiri
    out.push({ a: m.index, z, k: '..' });
  }
  const b = /(^|[^*])\*\*(?=[^*]|$)/.exec(l);
  if (b) { const p = b.index + b[1].length + 1; out.push({ a: p, z: p, k: '**' }); }
  if (!out.length && !judul(l)) {
    if (satuanSaja(l)) { const k = l.indexOf(':') + 1; out.push({ a: k + (l.charAt(k) === ' ' ? 1 : 0), z: k + (l.charAt(k) === ' ' ? 1 : 0), k: '|' }); }
    else if (TUNGGUL.test(l)) out.push({ a: l.length, z: l.length, k: '|' });
  }
  return out.sort((x, y) => x.a - y.a);
}
// Semua isian kosong di catatan, dengan letak di teks
export function kosong(t) {
  const out = [];
  let o = 0;
  t.split('\n').forEach((l, i) => { kosongBaris(l).forEach(x => out.push({ i, a: o + x.a, z: o + x.z, k: x.k })); o += l.length + 1; });
  return out;
}
export const barisKosong = l => kosongBaris(l);
// Buang baris template yang belum diisi dan judul yang jadi tanpa isi. Pembuka dan identitas tidak disentuh
export function buangKosong(t) {
  const tpl = barisTemplate();
  let B = baris(t).filter(x => {
    if (!x.s || x.s === 'tutup' || x.j || !x.l.trim()) return true;
    if (satuanSaja(x.l) || TUNGGUL.test(x.l) || TITIK.test(x.l)) return false;
    return !(kosongBaris(x.l).length && tpl.has(x.l.trim()));
  });
  // judul kecil tanpa isi sampai baris kosong atau judul berikutnya, lalu judul utama tanpa isi
  for (let lagi = true; lagi;) {
    const n = B.length;
    B = B.filter((x, i) => {
      if (!x.s || x.s === 'tutup' || !x.j) return true;
      const y = B[i + 1];
      if (x.j === 'k') return !!(y && y.l.trim() && !(y.j && !(/^\s*riw\.?\s*poli\b/i.test(x.l) && y.j === 'k')));
      if (x.s === 'A') return true;
      for (let q = i + 1; q < B.length && B[q].j !== 'u' && B[q].s === x.s; q++) if (B[q].l.trim()) return true;
      return false;
    });
    lagi = B.length !== n;
  }
  const L = [];
  B.forEach(x => { if (!x.l.trim() && L.length && !L[L.length - 1].trim() && x.s) return; L.push(x.l); });
  return L.join('\n').replace(/\s+$/, '');
}

/* ================= Menyisipkan ke bagian tertentu ================= */
const JUDUL_BAGIAN = { A: 'dengan:', S: 'S:', O: 'O:', P: 'P:', plan: 'plan:' };
const URUT = ['', 'A', 'S', 'O', 'P', 'plan', 'tutup'];
const letak = (L, a, z) => { const n = L.slice(0, a).join('\n').length + (a ? 1 : 0); return { a: n, z: n + L.slice(a, z).join('\n').length }; };
// Baris-baris ditaruh di ujung bagian k (bagian dibuat bila belum ada). Kembalian: teks baru dan letak sisipannya
export function sisipAkhir(t, k, isi, rapat) {
  const B = baris(t), L = B.map(x => x.l), ada = B.some(x => x.s === k);
  let at;
  if (ada) {
    at = B.length - 1;
    while (B[at].s !== k) at--;
    while (at > 0 && !B[at].l.trim()) at--;
    at++;
    const rapatAtas = rapat || B[at - 1].j === 'u';
    L.splice(at, 0, ...(rapatAtas ? [] : ['']), ...isi);
    if (!rapatAtas) at++;
  } else {
    at = B.findIndex(x => URUT.indexOf(x.s) > URUT.indexOf(k));
    if (at < 0) at = L.length;
    while (at > 0 && !L[at - 1].trim()) at--;
    const kepala = (at ? [''] : []).concat(JUDUL_BAGIAN[k]);
    L.splice(at, 0, ...kepala, ...isi);
    at += kepala.length;
  }
  const z = at + isi.length;
  if (z < L.length && L[z].trim()) L.splice(z, 0, '');
  return Object.assign({ t: L.join('\n') }, letak(L, at, z));
}
// Sisipan di bawah baris tempat kursor
export function sisipKursor(t, n, isi) {
  let i = t.indexOf('\n', n);
  if (i < 0) i = t.length;
  const a = t.slice(0, i), pisah = /(^|\n)[ \t]*$/.test(a) ? '' : '\n', x = isi.replace(/\s+$/, '');
  return { t: a + pisah + x + t.slice(i), a: a.length + pisah.length, z: a.length + pisah.length + x.length };
}
// TTV jam sekarang: mengisi set yang masih kosong bila ada, kalau tidak set baru sesudah TTV terakhir
const SET_TTV = ['BP:  mmHg', 'HR:  x/menit', 'RR:  x/menit', 'Temp:  °C', 'SpO2: %'];
export function sisipTTV(t, jam) {
  const L = t.split('\n'), B = baris(t), judulTtv = l => /^\s*ttv\b/i.test(l) && judul(l) === 'k';
  let akhir = -1;
  for (let i = 0; i < B.length; i++) {
    if (B[i].s !== 'O') continue;
    if (judulTtv(B[i].l)) {
      let j = i + 1;
      while (j < B.length && B[j].l.trim() && !B[j].j) j++;
      const isi = B.slice(i + 1, j);
      if (isi.length && isi.every(x => satuanSaja(x.l))) {
        const l = L[i], baru = /\.\./.test(l) ? l.replace(/\.{2,}/, jam) : 'TTV ' + jam + ' WIB';
        L[i] = baru;
        const p = letak(L, i + 1, i + 2).a, k = L[i + 1].indexOf(':') + 1;
        return { t: L.join('\n'), a: p + k + 1, z: p + k + 1, isi: true };
      }
    }
    if (bacaVital(B[i].l) || satuanSaja(B[i].l)) akhir = i;
  }
  const blok = ['TTV ' + jam + ' WIB'].concat(SET_TTV);
  if (akhir < 0) akhir = B.reduce((a, x, i) => (x.s === 'O' && (KUKES.test(x.l) || (x.j === 'u' && a < 0)) ? i : a), -1);
  if (akhir < 0) { const r = sisipAkhir(t, 'O', blok); const p = r.a + blok[0].length + 1 + 4; return { t: r.t, a: p, z: p }; }
  const atas = B[akhir].j === 'u' ? [] : [''];
  L.splice(akhir + 1, 0, ...atas, ...blok);
  if (L[akhir + 1 + atas.length + blok.length] && L[akhir + 1 + atas.length + blok.length].trim()) L.splice(akhir + 1 + atas.length + blok.length, 0, '');
  const p = letak(L, akhir + 1 + atas.length + 1, akhir + 1 + atas.length + 2).a + 4;
  return { t: L.join('\n'), a: p, z: p };
}

/* ================= Yang bisa dibaca dari catatan ================= */
const KES = ['cm', 'apati', 'deliri', 'somnol', 'sopor', 'koma'];
const O2_POLA = [[/\b(?:ra|room\s*air|udara\s+(?:ruang|bebas)|tanpa\s+o2)\b/i, 0], [/\b(?:nrm|non\s*rebreathing)\b/i, 3], [/\b(?:hfnc|high\s*flow)\b/i, 4], [/\b(?:venti\w*|vm|intubasi|ett|cpap|bipap|niv)\b/i, 5], [/\b(?:sm|simple\s*mask|sungkup)\b/i, 2], [/\b(?:nk|nc|kanul|canul\w*|nasal\w*|binasal)\b/i, 1]];
export function bacaO2(s) {
  for (const [re, i] of O2_POLA) if (re.test(s)) return { o2: i, o2k: i === 0 ? '' : clean((/\d+(?:[.,]\d+)?\s*(?:-\s*\d+\s*)?(?:lpm|l\/m\w*|liter|l)?(?:.*fio2.*)?/i.exec(s.replace(/(?:sp)?o2\b/gi, m => (m.length > 2 ? '' : m)).replace(/^\D+/, '')) || [''])[0]) };
  return null;
}
// Data pasien untuk hitungan: usia (bulan), jenis kelamin, BB, TB, TTV terakhir, kesadaran, kreatinin
export function bacaPasien(t) {
  const B = baris(t), id = kepala(t), d = { umur: umurCatatan(t), sex: null, bb: '', tb: '', td: '', n: '', rr: '', s: '', spo2: '', o2: null, o2k: '', kes: null, gcs: null, gds: '', cr: '', jam: '' };
  const S = B.filter(x => x.s === 'S').slice(0, 14).map(x => x.l).join('\n');
  const kel = s => (/\b(?:laki[\s-]*laki|pria|lk)\b/i.test(s) || /(?:^|[\s\/(,])L(?=$|[\s\/),])/m.test(s) ? 0 : /\b(?:perempuan|wanita|pr)\b/i.test(s) || /(?:^|[\s\/(,])P(?=$|[\s\/),])/m.test(s) ? 1 : null);
  d.sex = kel(id);
  if (d.sex == null) { const m = /\b(laki[\s-]*laki|perempuan|wanita|pria)\b/i.exec(S); if (m) d.sex = /^(?:l|pria)/i.test(m[1]) ? 0 : 1; }
  if (d.umur == null) { const m = /\b(?:usia|umur)\s*:?\s*(\d+(?:[.,]\d+)?\s*(?:th|thn|tahun|bl|bln|bulan|hr|hari)(?:\s*\d+\s*(?:bl|bln|bulan))?)/i.exec(S); if (m) d.umur = umurTeks(m[1]); }
  const sets = [];
  let kini = null;
  const baru = j => { kini = { jam: j, v: {} }; sets.push(kini); };
  B.forEach(x => {
    const l = x.l;
    let m;
    if ((m = /^\s*(?:bb|berat badan)\s*[:=]?\s*(\d{1,3}[.,]\d{3}|\d{1,5}(?:[.,]\d{1,2})?)\s*(kg|g(?:r(?:am)?)?)?\b/i.exec(l))) d.bb = bbCatatan(m[1], m[2]);
    if ((m = /(?:^|[\s,;])(?:tb|pb|tinggi badan|panjang badan)\s*[:=]?\s*(\d{2,3}(?:[.,]\d)?)\s*(?:cm)?/i.exec(l))) d.tb = m[1];
    if (x.s !== 'O') return;
    if (x.j === 'k' && /^\s*ttv\b/i.test(l)) { const j = /([01]?\d|2[0-3])[.:]([0-5]\d)/.exec(l); baru(j ? j[1] + '.' + j[2] : ''); return; }
    const v = satuanSaja(l) ? null : bacaVital(l);
    if (v) {
      v.items.forEach(q => { if (!kini || q.k in kini.v) baru(''); kini.v[q.k] = q.v; if (q.k === 'spo2' && q.ket) { const o = bacaO2(q.ket); if (o) kini.o2 = o; } });
      return;
    }
    if (kini && /^\s*(?:o2|oksigen|on)\b/i.test(l)) { const o = bacaO2(l.replace(/^\s*(?:o2|oksigen|on)\s*:?/i, '')); if (o) kini.o2 = o; }
    if (/^\s*(?:kes|kesadaran|gcs)\b/i.test(l)) {
      const low = l.toLowerCase(), k = KES.findIndex((w, i) => (i ? low.indexOf(w) >= 0 : /\b(?:cm|compos|composmentis)\b/.test(low)));
      if (k >= 0) d.kes = k;
      const e = /e\s*([1-4])\s*m\s*([1-6])\s*v\s*([1-5xt])/i.exec(l), f = /e\s*([1-4])\s*v\s*([1-5xt])\s*m\s*([1-6])/i.exec(l);
      if (e) d.gcs = { e: +e[1], m: +e[2], v: /\d/.test(e[3]) ? +e[3] : null }; else if (f) d.gcs = { e: +f[1], m: +f[3], v: /\d/.test(f[2]) ? +f[2] : null };
    }
    if ((m = /^\s*\*?(?:gds|gula darah sewaktu)\s*:?\s*(\d{2,3})/i.exec(l))) d.gds = m[1];
    if ((m = /^\s*\*?(?:cr|kreatinin|creatinin)\s*:\s*(.+)$/i.exec(l))) { const a = m[1].split('->').pop().match(/\d+(?:[.,]\d+)?/); if (a) d.cr = a[0]; }
  });
  const isi = sets.filter(x => Object.keys(x.v).length), ak = isi[isi.length - 1];
  if (ak) { d.td = ak.v.bp || ''; d.n = ak.v.hr || ''; d.rr = ak.v.rr || ''; d.s = ak.v.temp || ''; d.spo2 = ak.v.spo2 || ''; d.jam = ak.jam; if (ak.o2) { d.o2 = ak.o2.o2; d.o2k = ak.o2.o2k; } }
  d.set = isi.length;
  return d;
}
// Peringatan alergi: catatan alergi obat di S dibandingkan dengan P dan plan
export function alergiCatatan(t) {
  const B = baris(t), alg = alergiObat(B.filter(x => x.s === 'S' || x.s === '').map(x => x.l));
  if (alg == null) return null;
  return cekAlergi(alg, B.filter(x => x.s === 'P' || x.s === 'plan').map(x => x.l).join('\n'));
}
// Ringkasan untuk Beranda dan operan
export function ringkas(t) {
  const B = baris(t), ambil = k => B.filter(x => x.s === k && x.j !== 'u' && x.l.trim() && !TITIK.test(x.l) && !kosongBaris(x.l).length).map(x => clean(tanpaBintang(x.l)));
  const d = bacaPasien(t);
  return { dx: ambil('A'), plan: ambil('plan'), p: ambil('P'), d, kosong: kosong(t).length };
}
export { sidik };
