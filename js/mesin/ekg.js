/* Skema EKG: digambar dari ukuran gelombang (mm dan ms), bukan rekaman pasien. Ukurannya ada di js/data/ekg-gambar.js.
   Kertas: 1 kotak kecil = 1 mm = 40 ms = 0,1 mV. Murni: hasilnya teks SVG, tidak menyentuh halaman. */

/* ---------- Bentuk satu denyut ----------
   Ditulis pendek, mis. 'p1 q1 r10 s3 j1 t4':
   p gelombang P, pp paruh keduanya bila bifasik, pm P berpunuk dua, pw lebarnya (ms), pq tinggi segmen PR
   q r s rr ss defleksi QRS berurutan, d gelombang delta, x titik QRS bebas ('x.2:7,.5:5,.7:8' = bagian lebar QRS : mm)
   j tinggi di titik J, st tinggi di akhir ST, c lengkungnya (positif = cembung)
   t gelombang T, tt paruh keduanya, tl lebarnya (ms), u gelombang U, o gelombang Osborn, e epsilon */
const KENAL = {};
export function bentuk(s) {
  if (KENAL[s]) return KENAL[s];
  const o = {};
  for (const k of String(s).trim().split(/\s+/)) {
    if (k[0] === 'x') { o.x = k.slice(1).split(',').map(n => n.split(':').map(Number)); continue; }
    const m = /^([a-z]+)(-?\d*\.?\d+)$/.exec(k);
    if (!m) throw new Error('bentuk EKG tidak dikenal: ' + k);
    o[m[1]] = +m[2];
  }
  return (KENAL[s] = o);
}
const QRS = ['q', 'r', 's', 'rr', 'ss', 'd', 'x'];
export function gabung(dasar, ubah) {
  if (!ubah) return bentuk(dasar);
  const a = Object.assign({}, bentuk(dasar)), b = bentuk(ubah);
  if (QRS.some(k => k in b)) QRS.forEach(k => { delete a[k]; });   // QRS baru menggantikan seluruh QRS lama
  if ('j' in b && !('st' in b)) delete a.st;
  if ('t' in b && !('tt' in b)) delete a.tt;
  return Object.assign(a, b);
}
// Titik-titik QRS: [bagian lebar QRS, mm]
function titikQRS(o) {
  if (o.x) return o.x;
  const L = [];
  if (o.q) L.push([-o.q, o.q >= 2 ? 1 : 0.55]);
  if (o.r) L.push([o.r, 1.1]);
  if (o.s) L.push([-o.s, 1]);
  if (o.rr) L.push([o.rr, 1.2]);
  if (o.ss) L.push([-o.ss, 0.9]);
  const jml = L.reduce((a, x) => a + x[1], 0);
  let k = 0;
  return L.map(([v, w]) => { const f = (k + w / 2) / jml; k += w; return [f, v]; });
}
// Kurva halus tanpa lonjakan di antara titik (pchip)
function halus(T) {
  const n = T.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0]));
  m[0] = d[0]; m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return t => {
    if (t <= T[0][0]) return T[0][1];
    if (t >= T[n - 1][0]) return T[n - 1][1];
    let i = 0;
    while (t > T[i + 1][0]) i++;
    const h = T[i + 1][0] - T[i][0], x = (t - T[i][0]) / h, y = 1 - x;
    return (1 + 2 * x) * y * y * T[i][1] + x * y * y * h * m[i] + x * x * (3 - 2 * x) * T[i + 1][1] - x * x * y * h * m[i + 1];
  };
}
const bukit = (x, a) => (x <= 0 || x >= 1 ? 0 : a * Math.sin(Math.PI * x) ** 2);

/* ---------- Jejak ---------- */
export const DT = 4;   // ms per titik
export const qtDari = rr => Math.round(400 * Math.sqrt(Math.min(rr, 1300) / 1000) / 5) * 5;
function tambahP(Y, t0, o) {
  const w = o.pw || (o.pm ? 130 : 95), a = o.p || 0;
  const f = o.pm ? x => bukit(x / 0.62, o.pm) + bukit((x - 0.38) / 0.62, o.pm * 1.1) : o.pp ? x => bukit(x / 0.5, a) + bukit((x - 0.5) / 0.5, o.pp) : x => bukit(x, a);
  for (let i = Math.max(0, Math.ceil(t0 / DT)); i < Y.length && i * DT < t0 + w; i++) Y[i] += f((i * DT - t0) / w);
}
function tambahQRST(Y, t0, o, qrs, qt, pr) {
  const j = o.j || 0, st = o.st != null ? o.st : j, awal = o.pq || 0;
  const N = titikQRS(o), mulai = o.d ? 0.42 : 0, L = [[0, awal]];
  if (o.d) L.push([mulai * qrs, o.d]);
  N.forEach(([f, v]) => L.push([(mulai + f * (1 - mulai)) * qrs, v]));
  L.push([qrs, j]);
  const TL = o.tl || Math.max(110, Math.min(210, (qt - qrs) * 0.56)), tS = Math.max(qrs + 12, qt - TL), W = qt - tS, sisa = o.t != null ? o.t : 0;
  const R = [[qrs, j], [(qrs + tS) / 2, (j + st) / 2 + (o.c || 0)], [tS, st]];
  if (o.tt && sisa * o.tt > 0) R.push([tS + W * 0.34, sisa], [tS + W * 0.52, Math.min(sisa, o.tt) * 0.35], [tS + W * 0.72, o.tt]);   // dua punuk searah: ada lekuk di antaranya
  else if (o.tt) R.push([tS + W * 0.36, sisa], [tS + W * 0.74, o.tt]); else R.push([tS + W * 0.56, sisa]);
  R.push([qt, 0]);
  const lebar = qrs >= 120 && !o.d, g = halus(lebar ? L.concat(R.slice(1)) : R), akhir = qt + (o.u ? 170 : 0), i0 = Math.ceil(t0 / DT), V = [];
  if (awal) for (let i = Math.max(0, Math.ceil((t0 - (pr || 160) + 95) / DT)); i < Y.length && i * DT < t0; i++) Y[i] += awal * Math.min(1, (i * DT - (t0 - (pr || 160) + 80)) / 40);
  for (let i = i0; i * DT - t0 <= akhir + 40; i++) {
    const t = i * DT - t0;
    let v = 0;
    if (t < qrs && !lebar) { let k = 0; while (t > L[k + 1][0]) k++; const [a, va] = L[k], [b, vb] = L[k + 1]; v = va + (vb - va) * (t - a) / (b - a); } else if (t < qt) v = g(t);
    if (o.o) v += bukit((t - qrs + 22) / 74, o.o);
    if (o.e) v += bukit((t - qrs - 26) / 38, o.e);
    if (o.u) v += bukit((t - qt - 6) / 160, o.u);
    V.push(v);
  }
  const jaga = Math.ceil(((lebar ? qrs : qrs + 24) + (o.o ? 60 : 0) + (o.e ? 70 : 0)) / DT);   // sudut di ST-T dihaluskan, QRS dibiarkan
  for (let k = 0; k < V.length; k++) {
    const n = Math.min(8, Math.max(0, k - jaga), V.length - 1 - k);
    let v = V[k];
    if (n > 0) { v = 0; for (let q = -n; q <= n; q++) v += V[k + q]; v /= 2 * n + 1; }
    if (i0 + k >= 0 && i0 + k < Y.length) Y[i0 + k] += v;
  }
}
/* o: { l nama, dur ms, p: [[t, bentuk atau mm]], b: [[t mulai QRS, bentuk, qrs, qt, pr]], dasar(t) gelombang dasar, pacu: [t],
        tanda: [[t, teks]], ukur: [[t1, t2, teks]], hl: 1 (temuan) | 2 (resiprokal) } */
export function jejak(o) {
  const Y = new Float64Array(Math.round(o.dur / DT) + 1);
  if (o.dasar) for (let i = 0; i < Y.length; i++) Y[i] = o.dasar(i * DT);
  (o.p || []).forEach(([t, a]) => tambahP(Y, t, typeof a === 'number' ? { p: a } : typeof a === 'string' ? bentuk(a) : a));
  (o.b || []).forEach(([t, s, qrs, qt, pr]) => tambahQRST(Y, t, typeof s === 'string' ? bentuk(s) : s, qrs || 90, qt || 380, pr));
  const Z = Y.map((v, i) => (i && i < Y.length - 1 ? 0.12 * Y[i - 1] + 0.76 * v + 0.12 * Y[i + 1] : v));
  return { l: o.l, dur: o.dur, Y: Z, pacu: o.pacu || [], tanda: o.tanda || [], ukur: o.ukur || [], hl: o.hl || 0 };
}
// Satu denyut dalam satu petak
export function satu(l, o, w) {
  w = Object.assign({ pr: 160, qrs: 90, qt: 380, dur: 880, mulai: 70 }, w);
  const adaP = o.p || o.pm || o.pp;
  return jejak({ l, dur: w.dur, p: adaP ? [[w.mulai, o]] : [], b: [[w.mulai + w.pr, o, w.qrs, w.qt, w.pr]], pacu: w.pacu, tanda: w.tanda, ukur: w.ukur, hl: w.hl });
}

/* ---------- Susunan gambar ---------- */
const SUSUN = ['I', 'aVR', 'V1', 'V4', 'II', 'aVL', 'V2', 'V5', 'III', 'aVF', 'V3', 'V6'];
const urai = u => { const o = {}; for (const k in u || {}) k.split(' ').forEach(l => { o[l] = u[k]; }); return o; };
/* 12 sadapan. o: { d: 12 bentuk dasar, u: { 'II III aVF': 'j2 t5' } perubahan, hl dan rs: sadapan yang ditandai, pr, qrs, qt, dur, ket } */
export function duaBelas(o) {
  const u = urai(o.u), hl = (o.hl || '').split(' '), rs = (o.rs || '').split(' ');
  return { kol: 4, ket: o.ket, sel: SUSUN.map(l => satu((o.lb && o.lb[l]) || l, gabung(o.d[l], u[l]), { pr: o.pr || 160, qrs: o.qrs || 90, qt: o.qt || 380, dur: o.dur || 880, hl: hl.indexOf(l) >= 0 ? 1 : rs.indexOf(l) >= 0 ? 2 : 0, pacu: o.pacu })) };
}
// Petak lepas berjajar: [[nama, bentuk, {pr, qrs, qt, dur, ukur, tanda, hl}], …]
export const petak = (kol, L, ket) => ({ kol, ket, pisah: true, sel: L.map(([l, s, w]) => satu(l, typeof s === 'string' ? bentuk(s) : s, w)) });
// Strip irama, satu baris atau lebih
export const strip = (ket, ...L) => ({ kol: 1, ket, sel: L.map(jejak) });

/* ---------- Irama siap pakai: mengembalikan { p, b } ---------- */
// rr: satu angka atau daftar. PR tetap, bentuk sama
export function sinus(dur, o) {
  const p = [], b = [], rr = [].concat(o.rr), pr = o.pr || 160;
  let t = o.mulai != null ? o.mulai : 260, i = 0;
  while (t < dur + 200) { const r = rr[i % rr.length]; if (o.p !== 0) p.push([t - pr, o.p || o.n]); b.push([t, o.n, o.qrs || 90, o.qt || qtDari(r), pr]); t += r; i++; }
  return { p, b };
}
// Bilangan acak semu yang selalu sama, supaya gambarnya tidak berubah tiap dibuka
export function acak(biji) { let s = biji; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
export const fibrilasi = a => t => a * (0.5 * Math.sin(t / 26 + 1.4 * Math.sin(t / 310)) + 0.32 * Math.sin(t / 17.3 + 0.8) + 0.26 * Math.sin(t / 41 + 2 * Math.sin(t / 530)));
// Gelombang flutter bergerigi, tanpa garis rata. a > 0: turun landai lalu naik cepat (sadapan inferior)
export const gerigi = (a, siklus, geser) => t => { const x = (((t + (geser || 0)) % siklus) + siklus) % siklus / siklus; return -a * (x < 0.66 ? x / 0.66 : 1 - (x - 0.66) / 0.34); };

/* ---------- SVG ---------- */
const r2 = v => String(Math.round(v * 100) / 100);
// Titik yang tidak mengubah garis dibuang (Ramer-Douglas-Peucker)
export function ringkas(P, eps) {
  const ambil = new Uint8Array(P.length), S = [[0, P.length - 1]];
  ambil[0] = ambil[P.length - 1] = 1;
  while (S.length) {
    const [a, z] = S.pop(), [x1, y1] = P[a], [x2, y2] = P[z], dx = x2 - x1, dy = y2 - y1, pj = Math.hypot(dx, dy) || 1;
    let k = -1, jauh = eps;
    for (let i = a + 1; i < z; i++) { const d = Math.abs(dy * P[i][0] - dx * P[i][1] + x2 * y1 - y2 * x1) / pj; if (d > jauh) { jauh = d; k = i; } }
    if (k > 0) { ambil[k] = 1; S.push([a, k], [k, z]); }
  }
  return P.filter((_, i) => ambil[i]);
}
const LT = 1.72, lebarTeks = s => s.length * LT;   // perkiraan lebar huruf, mm
const lolos = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function kisi(W, H, n, lewati) { let d = ''; for (let x = n; x < W; x += n) if (!lewati || x % lewati) d += 'M' + x + ' 0V' + H; for (let y = n; y < H; y += n) if (!lewati || y % lewati) d += 'M0 ' + y + 'H' + W; return d; }
/* Gambar jadi { svg, w, h } dalam mm */
export function svgEkg(f) {
  const kol = f.kol, baris = Math.ceil(f.sel.length / kol), lebar = Array(kol).fill(0), R = [];
  f.sel.forEach((s, i) => { lebar[i % kol] = Math.max(lebar[i % kol], s.dur / 40); });
  let H = 0;
  for (let b = 0; b < baris; b++) {
    const L = f.sel.slice(b * kol, b * kol + kol);
    let atas = 6, bawah = 3.5;
    L.forEach(s => {
      const nama = String(s.l || '').split('|'), sampai = Math.ceil((Math.max(...nama.map(lebarTeks)) + 2.8) * 40 / DT);
      let mx = 0, mn = 0, dekat = 0;
      s.Y.forEach((v, i) => { if (v > mx) mx = v; if (v < mn) mn = v; if (i < sampai && v > dekat) dekat = v; });
      if (s.pacu.length) { mx = Math.max(mx, 5); if (s.pacu[0] / DT < sampai) dekat = Math.max(dekat, 5); }
      atas = Math.max(atas, mx + 1.4, s.l ? dekat + 0.9 + 3.9 * nama.length : 0); bawah = Math.max(bawah, 1.6 - mn);
    });
    const kaki = L.some(s => s.ukur.length) ? 6 : L.some(s => s.tanda.length) ? 4.2 : 0;
    const y0 = Math.ceil(H + atas);
    R.push({ y: H, y0, dasar: Math.ceil(y0 + bawah), kaki });
    H = Math.ceil(y0 + bawah + kaki);
  }
  const W = Math.ceil(lebar.reduce((a, b) => a + b, 0)), kiri = lebar.map((_, i) => lebar.slice(0, i).reduce((a, b) => a + b, 0));
  let blok = '', garis = '', teks = '';
  f.sel.forEach((s, i) => {
    const r = R[Math.floor(i / kol)], x = kiri[i % kol], w = s.dur / 40, a = f.pisah ? 0.8 : 0, z = f.pisah ? w - 0.8 : w;
    if (s.hl) blok += '<rect class="eg-b' + s.hl + '" x="' + r2(x) + '" y="' + r.y + '" width="' + r2(w) + '" height="' + (r.dasar + r.kaki - r.y) + '"/>';
    const P = [];
    s.Y.forEach((v, k) => { const q = k * DT / 40; if (q >= a && q <= z) P.push([x + q, r.y0 - v]); });
    garis += '<path class="eg-g" d="M' + ringkas(P, 0.035).map(q => r2(q[0]) + ' ' + r2(q[1])).join('L') + '"/>';
    if (s.pacu.length) garis += '<path class="eg-p" d="' + s.pacu.map(t => { const v = s.Y[Math.round(t / DT)] || 0; return 'M' + r2(x + t / 40) + ' ' + r2(r.y0 - v + 0.6) + 'V' + r2(r.y0 - v - 4.6); }).join('') + '"/>';
    if (s.l) String(s.l).split('|').forEach((n, k) => { teks += '<text class="' + (k ? 'eg-l eg-l2' : 'eg-l') + '" x="' + r2(x + 1.1) + '" y="' + r2(r.y + 3.6 + k * 3.8) + '">' + lolos(n) + '</text>'; });
    const dalam = (v, k) => { const m = lebarTeks(k) / 2 + 0.4; return Math.max(x + m, Math.min(x + w - m, v)); };
    s.tanda.forEach(([t, k]) => { teks += '<text class="eg-t" x="' + r2(dalam(x + t / 40, k)) + '" y="' + r2(r.dasar + 3) + '">' + lolos(k) + '</text>'; });
    s.ukur.forEach(([t1, t2, k]) => { const x1 = x + t1 / 40, x2 = x + t2 / 40, y = r.dasar + 1.1; garis += '<path class="eg-u" d="M' + r2(x1) + ' ' + r2(y - 0.9) + 'V' + r2(y + 0.9) + 'M' + r2(x1) + ' ' + r2(y) + 'H' + r2(x2) + 'M' + r2(x2) + ' ' + r2(y - 0.9) + 'V' + r2(y + 0.9) + '"/>'; teks += '<text class="eg-t" x="' + r2(dalam((x1 + x2) / 2, k)) + '" y="' + r2(y + 4.1) + '">' + lolos(k) + '</text>'; });
  });
  return { w: W, h: H, svg: '<svg class="eg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + lolos(f.ket) + '"><path class="eg-1" d="' + kisi(W, H, 1, 5) + '"/><path class="eg-5" d="' + kisi(W, H, 5) + '"/>' + blok + garis + teks + '</svg>' };
}
