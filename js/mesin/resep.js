/* Riwayat poli, resep, dan bahasa singkat anamnesis. */
import { rapat, satuBaris, splitLines, parseISO, tglText } from './teks.js';

/* ---------- Riwayat poli dari kartu: "riw. poli <poli> <DPJP> - <tanggal>", "dx:" satu baris, "tx:" satu obat per baris ----------
   Huruf kecil semua, kecuali nama DPJP, nama bulan, dan kode sediaan lepas lambat. */
const LEPAS_LAMBAT = /\b(sr|xr|er|cr|mr|xl|la|odt)\b/g;
const kecil = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
export function poliDx(text) {
  return splitLines(text).map(l => kecil(l).replace(/^(?:[-•*·]+|\d+[.)])\s*/, '').replace(/[\s,;.]+$/, '')).filter(Boolean).join(', ');
}
// Buang isi tanda kurung (mis. jumlah "(30.00 TAB)") dan kata "signa :"
export function resepBaris(l) {
  let s = kecil(l);
  for (let i = 0; i < 4 && /\([^()]*\)/.test(s); i++) s = s.replace(/\([^()]*\)/g, ' ');
  s = s.replace(/\bsigna\b\s*:?/g, ' ').replace(/\s+([,;])/g, '$1').replace(/\s+/g, ' ').replace(/^[\s,;]+|[\s,;]+$/g, '');
  return /[a-z0-9]/.test(s) ? s.replace(LEPAS_LAMBAT, m => m.toUpperCase()) : '';
}
export const poliTx = text => splitLines(text).map(resepBaris).filter(Boolean);
export function poliBaris(e) {
  const nama = kecil(e.nama).replace(/^poli(?:klinik)?\b\.?\s*/, ''), dpjp = satuBaris(e.dpjp);
  const d = parseISO(e.tgl), dx = poliDx(e.dx), tx = poliTx(e.tx);
  if (!nama && !dpjp && !d && !dx && !tx.length) return [];
  const out = ['riw. poli' + (nama ? ' ' + nama : '') + (dpjp ? ' ' + dpjp : '') + (d ? ' - ' + tglText(d) : '')];
  if (dx) out.push('dx:', dx);
  if (tx.length) out.push('tx:');
  return out.concat(tx);
}

/* ---------- Huruf besar semua jadi huruf kecil, singkatan tetap (HHD, CKD, NSTEMI, NYHA III) ---------- */
export const RE_OBAT = /\bsigna\b|\(\s*\d+(?:[.,]\d+)?\s*(?:tab|tb|kap|caps?|cap|btl|botol|fls|flc|amp|vial|tube|pcs|strip|sach|pen|supp?|syr|bks|ml|gr?)[a-z]*\.?\s*\)/i;
const SINGKATAN_TETAP = new Set('STEMI NSTEMI NSTEACS HFREF HFPEF HFMREF HBSAG COVID SIRSS CHADS ACEI PTSD ARDSS LBBBB'.split(' '));
const KATA_BIASA = new Set('POLI HARI JAM KALI OBAT DADA PERUT ULU HATI PARU OTAK USUS KULIT LAMA BARU ADA BELUM SUDAH RAWAT JALAN WITH AND OR OF TO THE DUE NOT TYPE TIPE HEART LEFT RIGHT SIDE OLD NEW POST PRO KIRI ACID UREA MILD BACK PAIN LOW HIGH SKIN EYE EAR KNEE FOOT HAND NECK DAN PADA YANG DARI ATAU TANPA LUKA SUSP NYERI DEMAM BATUK BURN WITHOUT OTHER FROM FOR BY IN ON AT AS IS DI KE GAGAL GULA BATU SAKIT MATA GIGI KAKI RUAM GOUT CYST ULCER ACNE SCAR FREE NON STAGE GRADE DERAJAT RASH MASS AKUT ASMA'.split(' '));
const kataKecil = w => {
  if (!/^[A-Z][A-Z'’-]*$/.test(w)) return w;
  if (SINGKATAN_TETAP.has(w) || /^[IVX]+$/.test(w)) return w;
  return KATA_BIASA.has(w) || w.replace(/[^A-Z]/g, '').length >= 5 ? w.toLowerCase() : w;
};
export const kecilkan = l => l.replace(/[A-Z][A-Z'’-]*(?![a-z0-9])/g, (w, i, s) => (i && /[A-Za-z0-9]/.test(s.charAt(i - 1)) ? w : kataKecil(w)));
export const hurufBesar = l => { const a = l.replace(/[^A-Za-z]/g, ''); return a.length >= 5 && a.replace(/[^A-Z]/g, '').length / a.length > .6 && kecilkan(l) !== l; };

/* ---------- Anamnesis: hanya singkatan umum, tanda +/-, dan baris yang terpotong. Isi dan susunan kalimatnya tidak diubah ---------- */
const PANJANG = [['dgn|dg', 'dengan'], ['yg', 'yang'], ['krn|karna', 'karena'], ['utk|u\\/', 'untuk'], ['sdh|udh|udah', 'sudah'], ['blm|blum', 'belum'], ['tdk|gak|ga|nggak|ngga|enggak', 'tidak'], ['sblm', 'sebelum'], ['stlh|stelah', 'setelah'], ['sjk', 'sejak'],
  ['skrg|skrng', 'sekarang'], ['kmrn|kmarin', 'kemarin'], ['spt|sprti', 'seperti'], ['bbrp|bbrapa', 'beberapa'], ['dtg', 'datang'], ['msh', 'masih'], ['tsb', 'tersebut'], ['mkn', 'makan'], ['mnm', 'minum'], ['jg', 'juga'], ['lgsg', 'langsung'], ['trs|trus', 'terus'], ['yll', 'yang lalu'], ['dlm', 'dalam'], ['slm', 'selama'], ['hny', 'hanya'], ['bs', 'bisa'], ['px|pasen', 'pasien'], ['dbawa', 'dibawa'], ['brp', 'berapa'], ['kdg|kadang2', 'kadang-kadang'], ['tiba2', 'tiba-tiba']]
  .map(x => [new RegExp('(^|[^A-Za-z0-9/])(?:' + x[0] + ')(?![A-Za-z0-9/])', 'gi'), x[1]]);
function panjangkan(s) {
  PANJANG.forEach(x => { s = s.replace(x[0], (m, a) => a + x[1]); });
  if (!/\bOD\b|\bODS\b|visus/i.test(s)) s = s.replace(/(^|[^A-Za-z0-9])os(?![A-Za-z0-9])/gi, '$1pasien');   // OS = mata kiri bila ada OD/visus
  return s.replace(/\bdengan\s+kel\b\.?/gi, 'dengan keluhan').replace(/(\d)\s*(hr|mgg|bln|bl|thn|th|mnt)(?![A-Za-z0-9])\.?/gi, (m, n, u) => n + ' ' + { hr: 'hari', mgg: 'minggu', bln: 'bulan', bl: 'bulan', thn: 'tahun', th: 'tahun', mnt: 'menit' }[u.toLowerCase()])
    .replace(/(^|[^A-Za-z])(smrs|bab|bak)(?![A-Za-z])/gi, (m, a, w) => a + w.toUpperCase())
    .replace(/([A-Za-z]{3,})\s*(?:\(\s*\+\s*\)|\+)(?=\s*(?:[,.;]|$|\s[A-Za-z]))/g, '$1 (+)').replace(/([A-Za-z]{3,})\s*(?:\(\s*-\s*\)|\s-)(?=\s*(?:[,.;]|$))/g, '$1 (-)')
    .replace(/\s+([,;]|\.(?!\.))/g, '$1').replace(/,(?=[A-Za-z])/g, ', ').replace(/ {2,}/g, ' ');
}
export function rapiKalimat(L) {
  const daftar = l => /^\s*(?:[-•*·]|\d+[.)]|riw\b|r\.|h\.\d|g\d)/i.test(l) || /:/.test(l) || /\bdisangkal\b/i.test(l) || /\d\s*(?:mg|mcg|ml|gr?|iu|ui|unit)\b|\d\s*(?:dd|x)\s*\d/i.test(l) || /^poli\b/i.test(l);
  let X = L.map(l => panjangkan(hurufBesar(l) ? kecilkan(l) : l));
  // kalimat yang terpotong enter disambung jadi satu paragraf
  if (X.length > 1 && !X.some(daftar) && X.slice(0, -1).every(l => l.length > 30)) X = [X.map(l => l.trim()).reduce((a, l) => a + (/[.,;:]$/.test(a) ? ' ' : /^[A-Z][a-z]/.test(l) ? '. ' : /\([+-]\)$/.test(a) ? ', ' : ' ') + l)];
  const rp = A => A.map(l => rapat(l)).join('\n');
  return rp(X) === rp(L) ? null : X;   // beda spasi saja tidak perlu ditawarkan
}

/* ---------- Riwayat poli yang ditempel di catatan: "dx:" jadi satu paragraf dipisah koma, "tx:" satu obat per baris ---------- */
const RIW_POLI = /^\s*riw\.?\s*poli\b/i, TXDX = /^\s*(tx|dx)\s*:\s*$/i;
const DX_KAPITAL = new Set(('DM T1DM T2DM DMT1 DMT2 DM1 DM2 GDM HT HHD CHF ADHF CAD PJK SKA ACS UAP APS STEMI NSTEMI NSTEACS OMI AF SVT VT VF AVB TAVB LBBB RBBB PVC PAC VES SVES LVH RVH RHD PJB PJR ASD VSD PDA PFO TOF MR MS TR AR MVP PH PAH DVT PE PAD PAOD CVI '
  + 'CVA CVD TIA SNH ICH SAH SDH EDH SE GBS BPPV TTH HNP LBP CTS CKB CKR CKS COB CP ADHD GDD CKD PGK GGK AKI GGA ESRD GNA GNAPS SN ISK BSK BPH HD DHF DBD DF DSS DHD KDS KDK TB TBC MDR OAT HIV AIDS ODHA ARV B20 IMS HBV HCV COVID ISPA CAP HAP VAP PPOK COPD SOPT ARDS ILD BP '
  + 'GE GEA GED GERD PUD DU SH HCC NAFLD NASH IBS IBD UC HIL HID KAD DKA HHS ITP DIC AIHA ADB IDA AML CML CLL NHL MDS SLE RA OA OMA OMSK OMSA HZ DKI LAD FAM KLL VL KEP BBLR BBLSR NKB SMK RDS TTN HMD NEC PEB KPD PPI IUFD IUGR HEG KET HPP BSC SC CPD PCOS MDD GAD PTSD CTEV DDH').split(' '));
// Diagnosis: singkatan jadi huruf besar, HURUF BESAR SEMUA yang bukan singkatan jadi huruf kecil, selain itu ditulis apa adanya
export function dxBaris(l) {
  const s = rapat(l).replace(/^(?:[-•*·]+|\d+[.)](?!\d))\s*/, '').replace(/[\s,;.]+$/, '');
  return (hurufBesar(s) ? kecilkan(s) : s).replace(/[A-Za-z][A-Za-z0-9]*/g, (w, i, x) => (!/[0-9]/.test(x.charAt(i - 1)) && DX_KAPITAL.has(w.toUpperCase()) ? w.toUpperCase() : w))
    .replace(/\b(gr|grade|stage|st|tipe|type|nyha|killip|derajat)(\.?\s*)(i{1,3}|iv|v)\b/gi, (m, a, b, c) => (/^(?:nyha)$/i.test(a) ? a.toUpperCase() : a) + b + c.toUpperCase());
}
// Obat: huruf kecil, tanpa "signa" dan jumlah obat "(30.00 TAB)". Isi kurung lain tetap, mis. "(malam)", juga "3 x sehari (1 tab)"
export function txBaris(l) {
  const s = kecil(l).replace(/^(?:[-•*·]+|\d+[.)](?!\d))\s*/, '')
    .replace(/\(\s*\d+(?:[.,]\d+)?\s*(?:(?:(?:tab|tb|kap|cap|btl|botol|fls|flc|amp|vial|tube|pcs|strip|sach|pen|supp?|syr|bks|box|kolf|patch)[a-z]*|ml|gr?|gram)\.?\s*)?\)/g, (m, i, x) => (/(?:\bsigna\s*:?|\d\s*(?:dd|x)(?:\s*(?:se|per\s*|\/\s*)?hari)?)\s*$/.test(x.slice(0, i)) ? m : ' '))
    .replace(/\bsigna\b\s*:?/g, ' ').replace(/\s+([,;])/g, '$1').replace(/\s+/g, ' ').replace(/^[\s,;]+|[\s,;]+$/g, '');
  return /[a-z0-9]/.test(s) ? s.replace(LEPAS_LAMBAT, m => m.toUpperCase()) : '';
}
const ATURAN_PAKAI = /^\s*(?:signa\b|(?:s\.?\s*)?\d+\s*(?:dd|x)\s*(?:\d|(?:se)?hari\b))/i;   // aturan pakai di baris sendiri: ikut obat di atasnya
export function rapiPoli(L, k) {
  const X = [], rata = A => A.map(l => rapat(l).replace(/[\s,;.]+$/, '')).filter(l => /[a-z0-9]/i.test(l)).join('\n');
  L.forEach(l => {
    const s = k === 'tx' ? txBaris(l) : dxBaris(l);
    if (!s) return;
    if (k === 'tx' && X.length && ATURAN_PAKAI.test(l)) X[X.length - 1] += ' ' + s; else X.push(k === 'tx' ? '- ' + s : s);
  });
  const R = k === 'tx' ? X : X.length ? [X.join(', ')] : [];
  return R.length && (rata(R) !== rata(L) || (k === 'tx' && L.some(l => !l.trim()))) ? R : null;
}
// Letak isi tx:/dx: di riwayat poli. B = baris catatan {l, j}; n = nomor baris yang diurus di sini, termasuk judulnya
export function letakPoli(B) {
  const n = new Set(), isi = [], jdl = i => !!B[i].j && !RE_OBAT.test(B[i].l);
  let poli = false;
  B.forEach((x, i) => {
    if (!x.j || n.has(i)) return;
    const m = TXDX.exec(x.l);
    if (!m) { poli = RIW_POLI.test(x.l); if (poli) n.add(i); return; }
    if (!poli) return;
    n.add(i);
    let a = i + 1, z = a;
    while (z < B.length && !jdl(z)) z++;
    // sampai tx:/dx: berikutnya; tanpa itu hanya sampai baris kosong pertama
    if (z >= B.length || !TXDX.test(B[z].l)) {
      const ujung = q => { while (q < B.length && B[q].l.trim() && !jdl(q)) q++; return q; };
      z = ujung(a);
      // tempelan resep kadang berselang baris kosong: baris sesudahnya yang jelas resep tetap ikut
      while (m[1].toLowerCase() === 'tx' && z > a && z + 1 < B.length && !B[z].l.trim() && RE_OBAT.test(B[z + 1].l)) z = ujung(z + 1);
    }
    while (a < z && !B[a].l.trim()) a++;
    while (z > a && !B[z - 1].l.trim()) z--;
    if (a >= z) return;
    for (let q = a; q < z; q++) n.add(q);
    isi.push({ a, z, k: m[1].toLowerCase() });
  });
  return { n, isi };
}
