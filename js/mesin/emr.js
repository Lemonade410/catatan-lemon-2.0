/* CPPT dari EMR (Subjective, Objective, Assessment, Planning): dibaca lalu ditulis ulang ke format konsul.
   KU, kesadaran, dan TTV dirapikan; balans cairan dan PF ditulis persis, temuan positif hanya ditandai. */
import { clean, joinBits } from './teks.js';
import { bacaVital, rapiSuhu } from './ttv.js';

export const EMR_K = ['S', 'O', 'A', 'P'];
export const EMR_TUTUP = 'terima kasih dokter, mohon advis lebih lanjut';
// Judul bagian dari tabel EMR, biasanya "Subjective<Tab>isi". Kata lengkap boleh diikuti Tab, titik dua, atau baris baru.
// Huruf tunggal hanya bila diikuti Tab atau berdiri sendiri, dan harus maju urutannya, supaya "S: 36,7 C" di TTV tidak terbaca sebagai judul.
const KATA = {
  S: /^(subjective|subjektif|subyektif|subjektive|subyektive)$/i,
  O: /^(objective|objektif|obyektif|objektive|obyektive)$/i,
  A: /^(assess?ment|asess?ment|asesmen|assesmen|asessmen|analisa|analisis|analysis)$/i,
  P: /^(planning|planing|perencanaan)$/i
};
// Judul Inggris berhuruf besar boleh diikuti spasi saja; kata lain tetap harus Tab, titik dua, baris baru, atau minimal 2 spasi
const JUDUL_SPASI = /^\s*(Subjective|Objective|Assess?ment|Planning|SUBJECTIVE|OBJECTIVE|ASSESS?MENT|PLANNING)( )(\S[\s\S]*)$/;
// Judul yang menempel di ujung baris sebelumnya diturunkan ke baris sendiri
const JUDUL_NEMPEL = /(\S)[ \t]*(Subjective|Objective|Assess?ment|Planning)(?=[ ]*[\t:]|[A-Z0-9])/g;
// Judul yang isinya menempel tanpa pemisah ("ObjectiveK/U: Berat") diberi Tab. "Objectivenya", "Planning/..." bukan judul
const JUDUL_TANPATAB = /^([ \t]*(?:Subjective|Objective|Assess?ment|Planning))(?!(?:s|ly|nya)(?![A-Za-z]))(?=[A-Za-z0-9(\[<>+\-*•·#"'.~=])/gm;

export function emrBersih(raw) {
  return String(raw || '').replace(/\r\n?|[\u2028\u2029\u000b\u000c\u0085]/g, '\n').replace(/[\u0000-\u0008\u000e-\u001f\u007f-\u009f\u200b-\u200f\u2060\ufeff\u00ad]/g, '')
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ').replace(JUDUL_NEMPEL, '$1\n$2').replace(JUDUL_TANPATAB, '$1\t');
}
export function emrHead(ln, cur) {
  const m = /^\s*([A-Za-z]+)[ ]*(\t|:|$| {2})([\s\S]*)$/.exec(ln) || JUDUL_SPASI.exec(ln);
  if (!m) return null;
  const w = m[1], sep = m[2], rest = m[3];
  let k = null, full = false;
  EMR_K.forEach(x => { if (!k && KATA[x].test(w)) { k = x; full = true; } });
  if (!k && /^plan$/i.test(w) && sep === '\t') k = 'P';   // "Plan:" dengan titik dua = penanda rencana di dalam Planning
  if (!k && w.length === 1 && EMR_K.indexOf(w.toUpperCase()) >= 0 && (sep === '\t' || !clean(rest))) k = w.toUpperCase();
  if (!k) return null;
  const i = EMR_K.indexOf(k);
  if (i > cur) return { i, k, rest };
  if (full && k === 'S' && cur >= 0) return { again: true };
  return null;
}
// Tab jadi spasi, tepi baris dirapikan, baris kosong berderet jadi satu; tanda kutip pembungkus sel (salinan spreadsheet) dibuang
function rapiBagian(a) {
  let t = a.join('\n');
  const q = /^\s*"([\s\S]*)"\s*$/.exec(t);
  if (q && q[1].replace(/""/g, '').indexOf('"') < 0) t = q[1].replace(/""/g, '"');
  const out = [];
  t.split('\n').forEach(l => {
    l = l.replace(/\t+/g, ' ').replace(/ {2,}/g, ' ').trim();
    if (!l && (!out.length || !out[out.length - 1])) return;
    out.push(l);
  });
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}
export function emrParse(raw) {
  const L = emrBersih(raw).split('\n').map(rapiSuhu);
  const sec = { S: null, O: null, A: null, P: null };
  let cur = -1, k = null, lagi = false;
  for (let j = 0; j < L.length; j++) {
    const hd = emrHead(L[j], cur);
    if (hd && hd.again) { lagi = true; break; }
    if (hd) { cur = hd.i; k = hd.k; sec[k] = []; if (clean(hd.rest)) sec[k].push(hd.rest); continue; }
    if (k) sec[k].push(L[j]);
  }
  EMR_K.forEach(x => { if (sec[x]) sec[x] = rapiBagian(sec[x]); });
  return { sec, ada: cur >= 0, lagi };
}

/* ---------- Keadaan umum dan kesadaran ---------- */
export const EMR_KU = /^(?:k\s*\/\s*u|k\.\s*u|ku|keadaan\s+umum)\.?(?![a-z])\s*[:=\-]?\s*/i;
export const EMR_KES = /^(?:kesadaran|kes)\.?(?![a-z])\s*[:=\-]?\s*/i;
export const EMR_GCS = /^gcs(?![a-z])/i;
const KW = '(?:cm|compos\\s*mentis|composmentis|apatis|apatik|delirium|delir|somnolen[st]?|sopor|soporous|stupor|koma|coma|gcs|e\\s*[1-4]\\s*[vm])(?![a-z])';
const KESW = new RegExp('^' + KW, 'i');
const KESMID = new RegExp('^(.+?)\\s+(' + KW + '[\\s\\S]*)$', 'i');   // "sedang cm" tanpa koma
export function kuBit(t) {
  const x = clean(t).replace(/\s+/g, ' ');
  let m = /^(?:tampak\s+)?(?:sakit\s+)?(ringan|sedang|berat)$/i.exec(x);
  if (m) return { t: 'tampak sakit ' + m[1].toLowerCase(), abn: /berat/i.test(m[1]) };
  m = /^ts([rsb])$/i.exec(x);
  if (m) { const v = { r: 'ringan', s: 'sedang', b: 'berat' }[m[1].toLowerCase()]; return { t: 'tampak sakit ' + v, abn: v === 'berat' }; }
  return { t: x, abn: false };
}
// GCS ditulis urut E, M, V seperti template ("GCS E4M6V5")
export function kesBit(t) {
  let x = clean(t).replace(/\s+/g, ' ').replace(/^(compos\s*mentis|composmentis|cm)(?![a-z])/i, 'CM');
  if (x === 'CM') return { t: 'CM', abn: false };
  if (/^(?:(?:apatis|apatik|delirium|delir|somnolen[st]?|sopor|soporous|stupor|koma|coma)(?:\s*[-\/]\s*(?=[a-z])|$))+$/i.test(x)) return { t: x.toLowerCase(), abn: true };
  if (/^(gcs(?![a-z])|e\s*[1-4x])/i.test(x)) {
    x = x.replace(/^gcs\s*[:=]?\s*/i, '').replace(/([evm])\s*([0-9x])/gi, (s, a, b) => a.toUpperCase() + b.toLowerCase())
      .replace(/E([1-4])\s*V([1-5x])\s*M([1-6])/, 'E$1M$3V$2').replace(/E([1-4])\s*M([1-6])\s*V([1-5x])/, 'E$1M$2V$3');
    const tot = /^(\d{1,2})(?!\d)/.exec(x), ev = /E([1-4])M([1-6])V([1-5x])/.exec(x);
    let n = tot ? +tot[1] : null;
    if (n == null && ev && ev[3] !== 'x') n = +ev[1] + +ev[2] + +ev[3];
    return { t: 'GCS ' + x, abn: (n != null && n < 15) || /Vx/.test(x), n, evm: ev ? +ev[1] + +ev[2] + (ev[3] === 'x' ? 0 : +ev[3]) : null };
  }
  return { t: x, abn: false };
}

/* ---------- Temuan PF yang ditandai: nama temuan + tanda positif, atau frasa yang memang tidak normal ---------- */
const PFPOS = '(?:rh|rhonki|ronki|ronkhi|rhonkhi|wh|wheezing|wheez|lateralisasi|nt|nyeri\\s+tekan|nyeri\\s+ketok(?:\\s+cva)?|nyeri\\s+lepas|nyeri\\s+gerak|cva|edema|oedema|udem|ikterik|ikt|ca|anemis|konjungtiva\\s+anemis|si|sklera\\s+ikterik|sianosis|murmur|gallop|defans(?:\\s+muskular)?|asites|ascites|undulasi|shifting\\s+dullness|retraksi|pch|nch|napas\\s+cuping\\s+hidung|nafas\\s+cuping\\s+hidung|kgb|kaku\\s+kuduk|kk|brudzinski(?:\\s+[iv1-4]+)?|kernig|lasegue|laseque|babinski|chaddock|hoffman|tromner|krepitasi|deformitas|hematom|hematoma|jejas|distensi|meteorismus|murphy(?:\\s+sign)?|mc\\s*burney|rovsing|psoas(?:\\s+sign)?|obturator(?:\\s+sign)?|blumberg|ballotement|mata\\s+cekung|stridor|gurgling|snoring|darah)(?![a-z])';
const TANDA = '\\s*\\(?\\s*(?:\\+\\s*\\/\\s*[+-]|-\\s*\\/\\s*\\+|\\+{1,3}|positif)\\s*\\)?';
const PFRE = new RegExp('(^|[^a-z0-9])(' + PFPOS + '(?:\\s+[a-z.]+){0,2}' + TANDA + '|anisokor|akral\\s+dingin|asimetris|crt\\s*[>≥]\\s*[2-9](?:\\s*(?:s|dtk|detik)(?![a-z]))?|bu\\s*(?:\\(\\s*-\\s*\\)|-(?!\\s*\\/)|menurun|meningkat|↑|↓)|ves(?:ikuler)?\\s*(?:↓|menurun)|(?:gds|gula\\s+darah\\s+sewaktu)\\s*[:=]?\\s*(?:[2-9]\\d{2}|[1-6]\\d)(?!\\d)(?:\\s*mg\\s*\\/\\s*dl)?|(?:vas|nrs|skala\\s+nyeri|nyeri)\\s*[:=]\\s*(?:[4-9]|10)(?!\\d))', 'gi');
export function tandaiPF(line) {
  const parts = [];
  let last = 0, m;
  PFRE.lastIndex = 0;
  while ((m = PFRE.exec(line))) {
    const st = m.index + m[1].length, txt = m[2].replace(/\s+$/, '');
    if (st > last) parts.push({ t: line.slice(last, st) });
    parts.push({ t: txt, abn: true });
    last = st + txt.length;
    PFRE.lastIndex = last;
  }
  if (last < line.length) parts.push({ t: line.slice(last) });
  return parts.length ? parts : [{ t: line }];
}
// Baris judul kecil yang diakhiri titik dua ("Terapi saat ini:")
export const judulKecil = l => /^[^:]{1,60}:$/.test(l) && /[a-z]/i.test(l);

/* ---------- O ditulis ulang: "K/U: ...", "kes: ..., GCS E?M?V?", lalu TTV satu per baris ----------
   Hasil: daftar baris; '' = baris kosong, selain itu potongan [{t, abn, bo}] */
export function emrO(lines) {
  const pre = [], ku = [], kes = [], ekor = [];
  let at = -1, kuL = false, kesL = false, gcsL = false;
  const bitPush = (arr, x) => { if (x.t && !arr.some(y => y.t.toLowerCase() === x.t.toLowerCase())) arr.push(x); };
  // "cm gcs 15" -> CM, GCS 15
  const kesPush = t => clean(t).split(/gcs/i.test(t) ? /\s+(?=gcs(?![a-z]))/i : /\s+(?=e\s*[1-4]\s*[vm])/i).forEach(x => { if (clean(x)) bitPush(kes, kesBit(x)); });
  lines.forEach(l => {
    const isK = !kuL && EMR_KU.test(l), isS = !isK && !kesL && EMR_KES.test(l), isG = !isK && !isS && !gcsL && EMR_GCS.test(l) && !bacaVital(l);
    if (!isK && !isS && !isG) { pre.push(l); return; }
    if (isK) kuL = true; else if (isS) kesL = true; else gcsL = true;
    if (at < 0) { at = pre.length; pre.push(null); }
    if (isG) { kesPush(l); return; }
    const body = l.replace(isK ? EMR_KU : EMR_KES, '');
    let mode = isK ? 'ku' : 'kes';
    const re = /[^,;]+/g;
    let m;
    while ((m = re.exec(body))) {
      const b0 = clean(m[0]);
      if (!b0) continue;
      if (bacaVital(b0) && !KESW.test(b0)) { ekor.push(clean(body.slice(m.index))); break; }   // TTV yang ikut satu baris dengan KU
      b0.split(/\s+(?=(?:kesadaran|kes)(?![a-z]))/i).forEach(b => {
        const lab = EMR_KES.exec(b);
        if (lab) { mode = 'kes'; kesPush(b.slice(lab[0].length)); return; }
        if (mode === 'kes' || KESW.test(b)) { kesPush(b); return; }
        const mm = KESMID.exec(b);
        if (mm) { bitPush(ku, kuBit(mm[1])); kesPush(mm[2]); return; }
        bitPush(ku, kuBit(b));
      });
    }
  });
  // "GCS 15" dan "GCS E4M6V5" yang jumlahnya sama: cukup yang lengkap
  const evmSum = kes.filter(x => x.evm != null).map(x => x.evm);
  const kesF = kes.filter(x => !(x.n != null && x.evm == null && evmSum.indexOf(x.n) >= 0));
  const out = [];
  const put1 = l => { if (Array.isArray(l)) out.push(l); else if (!l) out.push(''); else out.push(judulKecil(l) ? [{ t: l, bo: true }] : tandaiPF(l)); };
  let run = [];
  const flush = () => { if (!run.length) return; run.map((x, i) => ({ x, i })).sort((a, b) => a.x.r - b.x.r || a.i - b.i).forEach(o => out.push(o.x.parts)); run = []; out.push(''); };
  const src = [];
  pre.forEach(l => {
    if (l !== null) { src.push(l); return; }
    if (ku.length) src.push(joinBits(ku, 'K/U: '));
    if (kesF.length) src.push(joinBits(kesF, 'kes: '));
    src.push('');
    ekor.forEach(e => src.push(e));
  });
  src.forEach(l => {
    const v = typeof l === 'string' && l ? bacaVital(l) : null;
    if (!v) { flush(); put1(l); return; }
    if (v.head) { flush(); out.push([{ t: v.head, bo: true }]); }   // judul set TTV ("TTV jam 08.00")
    v.items.forEach(it => run.push(it));
  });
  flush();
  const res = [];
  out.forEach(x => { if (x === '' && (!res.length || res[res.length - 1] === '')) return; res.push(x); });
  while (res.length && res[0] === '') res.shift();
  while (res.length && res[res.length - 1] === '') res.pop();
  return res;
}
// "Plan:" di Planning: baris sesudahnya sampai baris kosong (enter 2x) jadi blok Plan, sisanya tetap di P
export function emrPlan(lines) {
  const plan = [], P = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^plan\s*:\s*(.*)$/i.exec(lines[i]);
    if (!m) { P.push(lines[i]); continue; }
    if (clean(m[1])) plan.push(clean(m[1]));
    while (i + 1 < lines.length && lines[i + 1]) plan.push(lines[++i]);
    i++;
  }
  while (P.length && !P[0]) P.shift();
  while (P.length && !P[P.length - 1]) P.pop();
  return { plan, P: P.filter((x, i) => x || P[i - 1]) };
}
