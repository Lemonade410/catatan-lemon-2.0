/* EKG berjalan: impuls listrik di jantung dan jejaknya di kertas pada saat yang sama. Gelombangnya dari js/mesin/ekg.js, jadi bentuknya sama dengan topik EKG. */
import { h } from '../elemen.js';
import { s, g, geser, pudar, teks, lengkung, acak, antara, lunak, jepit, r1 } from './lukis.js';
import { jejak, fibrilasi, gerigi, ringkas, DT } from '../mesin/ekg.js';

/* ---------- Jantung empat ruang ---------- */
const LUAR = [[180, 22], [136, 16], [98, 34], [84, 72], [88, 112], [106, 150], [140, 184], [184, 206], [212, 208], [246, 182], [272, 144], [282, 104], [274, 62], [246, 30], [210, 18]];
const RUANG = {
  ra: [[106, 42], [136, 32], [164, 42], [169, 68], [158, 88], [126, 92], [102, 80]], la: [[197, 40], [226, 30], [254, 44], [263, 70], [250, 87], [218, 89], [194, 76]],
  rv: [[106, 110], [134, 107], [162, 104], [170, 124], [174, 154], [177, 182], [150, 168], [123, 143]], lv: [[194, 104], [222, 103], [252, 99], [260, 118], [248, 150], [224, 180], [207, 189], [196, 166], [190, 132]]
};
const SA = [110, 46], AV = [172, 95];
const JALUR = { sa: [SA, [122, 66], [146, 84], AV], ki0: [SA, [150, 24], [196, 26], [232, 38]], his: [AV, [181, 108], [183, 122]], ki: [[183, 122], [192, 150], [204, 180], [222, 186], [248, 156], [262, 122]], ka: [[183, 122], [180, 150], [176, 180], [148, 174], [118, 146], [102, 116]], pintas: [[256, 60], [270, 86], [264, 110]] };
const otot = [[204, 176], [188, 170], [170, 168], [140, 160], [116, 138]], ototKi = [[176, 172], [196, 168], [220, 170], [246, 146], [258, 120]], keluar = [[250, 140], [236, 160], [210, 176], [180, 168], [150, 156], [116, 130]];
const lingkarA = Array.from({ length: 17 }, (_, i) => [136 + 27 * Math.cos(i / 8 * Math.PI), 62 + 23 * Math.sin(i / 8 * Math.PI)]), lingkarN = Array.from({ length: 17 }, (_, i) => [170 + 11 * Math.cos(i / 8 * Math.PI), 94 + 10 * Math.sin(i / 8 * Math.PI)]);
function jalan(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1]; return k => { const d = jepit(k) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [antara(P[i - 1][0], P[i][0], f), antara(P[i - 1][1], P[i][1], f)]; }; }
const PJ = Object.fromEntries(Object.entries(Object.assign({ otot, ototKi, keluar, lingkarA, lingkarN }, JALUR)).map(([k, P]) => [k, jalan(P)]));

/* ---------- Irama ---------- waktu dalam ms. T: panjang satu putaran; ev: [ruang, mulai, lama]; gr: [jalur, dari, sampai] */
const n2 = 'p1.3 q.5 r10 s1.2 t2.8', deret = (T, rr, m) => { const L = []; for (let t = m; t < T - 1; t += rr) L.push(t); return L; };
function sedia(T) { const X = { T, p: [], b: [], ev: [], gr: [], tahan: [] };
  X.atrium = t => { X.ev.push(['ra', t, 110], ['la', t + 45, 100]); X.gr.push(['sa', t - 10, t + 95], ['ki0', t, t + 75]); };
  X.turun = q => { X.gr.push(['his', q - 48, q - 22], ['ki', q - 22, q + 62], ['ka', q - 22, q + 62]); };
  X.ventrikel = (q, a, b, l) => { X.ev.push(['rv', q + a, l || 250], ['lv', q + b, l || 250]); };
  X.denyut = (t, pr, bentuk, qrs, qt) => { X.atrium(t); X.p.push([t, bentuk]); X.tahan.push([t + 95, t + pr - 48]); X.turun(t + pr); X.ventrikel(t + pr, 4, 0); X.b.push([t + pr, bentuk, qrs || 90, qt || 380, pr]); };
  return X; }
const IRAMA = {
  sinus: () => { const X = sedia(3200); deret(3200, 800, 120).forEach(t => X.denyut(t, 160, n2)); return X; },
  af: () => { const X = sedia(5080); let t = 200; [620, 480, 820, 540, 930, 430, 700, 560].forEach(r => { X.turun(t); X.ventrikel(t, 4, 0, 210); X.b.push([t, 'r10 s1.2 t1.8', 85, 300]); t += r; }); X.dasar = fibrilasi(0.9); X.kacauA = 1; return X; },
  flutter: () => { const X = sedia(3200); X.dasar = gerigi(3, 200); deret(3200, 800, 250).forEach(t => { X.turun(t); X.ventrikel(t, 4, 0, 220); X.b.push([t, 'r9 s1 t.8', 85, 300]); }); deret(3200, 200, 0).forEach(t => { X.gr.push(['lingkarA', t, t + 200]); X.ev.push(['ra', t + 10, 70], ['la', t + 70, 60]); }); return X; },
  svt: () => { const X = sedia(3400); deret(3400, 340, 120).forEach(t => { X.turun(t); X.ventrikel(t, 4, 0, 150); X.ev.push(['ra', t + 50, 80], ['la', t + 70, 80]); X.gr.push(['lingkarN', t - 48, t + 292]); X.b.push([t, 'r9 s2.8 j-1 st-1.2 t1.4', 95, 240]); }); return X; },
  vt: () => { const X = sedia(4080); deret(4080, 340, 100).forEach(t => { X.gr.push(['keluar', t, t + 150]); X.ventrikel(t, 90, 0, 150); X.b.push([t, 'x.45:-12 j1.4 st2.4 t5', 160, 320]); }); deret(4080, 816, 300).forEach(t => { X.atrium(t); X.p.push([t, 1.3]); }); X.fokus = [250, 140]; return X; },
  vf: () => { const X = sedia(6000); X.dasar = t => 4 * Math.sin(t / 31 + 1.6 * Math.sin(t / 240)) + 3.2 * Math.sin(t / 47 + 2.2 * Math.sin(t / 390) + 1) + 2 * Math.sin(t / 22 + 1.9 * Math.sin(t / 170)); X.kacauV = 1; return X; },
  av1: () => { const X = sedia(3760); deret(3760, 940, 100).forEach(t => X.denyut(t, 320, n2)); return X; },
  mobitz1: () => { const X = sedia(3120), pr = [170, 270, 330, 0]; deret(3120, 780, 100).forEach((t, i) => { if (pr[i]) X.denyut(t, pr[i], 'p1.5 q.5 r9 s1.2 t2.4', 85, 330); else { X.atrium(t); X.p.push([t, 1.5]); X.tahan.push([t + 95, t + 420, 1]); } }); return X; },
  mobitz2: () => { const X = sedia(4560); deret(4560, 760, 100).forEach((t, i) => { if (i % 3 !== 2) X.denyut(t, 180, 'p1.5 x.25:8,.55:-1,.74:-3.4 t2.4', 135, 370); else { X.atrium(t); X.p.push([t, 1.5]); X.gr.push(['his', t + 132, t + 158]); X.putus = (X.putus || []).concat([[t + 150, t + 520]]); } }); return X; },
  cavb: () => { const X = sedia(4980); deret(4980, 622.5, 60).forEach(t => { X.atrium(t); X.p.push([t, 1.5]); X.tahan.push([t + 95, t + 330, 1]); }); deret(4980, 1660, 420).forEach(t => { X.gr.push(['keluar', t, t + 150]); X.ventrikel(t, 90, 0, 300); X.b.push([t, 'x.45:-9 j1.2 st1.6 t4', 160, 500]); }); X.fokus = [250, 140]; return X; },
  rbbb: () => { const X = sedia(3520); X.l = 'V1'; X.cabang = 'ka'; deret(3520, 880, 100).forEach(t => { const q = t + 160, b = 'p.5 pp-.3 x.12:2.2,.3:-3.5,.66:8.5 j-.4 st-1 t-3'; X.atrium(t); X.p.push([t, b]); X.tahan.push([t + 95, q - 48]); X.gr.push(['his', q - 48, q - 22], ['ki', q - 22, q + 62], ['otot', q + 45, q + 140]); X.ventrikel(q, 78, 0); X.b.push([q, b, 140, 400, 160]); }); return X; },
  lbbb: () => { const X = sedia(3680); X.l = 'V1'; X.cabang = 'ki'; deret(3680, 920, 100).forEach(t => { const q = t + 160, b = 'p.5 pp-.3 x.1:.9,.5:-14 j2 st3 t6'; X.atrium(t); X.p.push([t, b]); X.tahan.push([t + 95, q - 48]); X.gr.push(['his', q - 48, q - 22], ['ka', q - 22, q + 62], ['ototKi', q + 45, q + 150]); X.ventrikel(q, 0, 78); X.b.push([q, b, 150, 430, 160]); }); return X; },
  wpw: () => { const X = sedia(3200); X.pintas = 1; deret(3200, 800, 100).forEach(t => { const q = t + 95, b = 'p1.2 d2 r9 t.8'; X.atrium(t); X.p.push([t, b]); X.tahan.push([t + 95, t + 112]); X.gr.push(['pintas', t + 62, t + 118], ['his', q + 20, q + 44], ['ki', q + 44, q + 110], ['ka', q + 44, q + 110]); X.ventrikel(q, 60, 8); X.b.push([q, b, 130, 380, 95]); }); return X; }
};
const ISI = {
  sinus: ['Irama sinus', 'Impuls mulai di nodus SA dan menyebar ke kedua atrium (P). Nodus AV menahannya sebentar (segmen PR), lalu berkas His dan kedua cabangnya meneruskan ke ventrikel (QRS).', 'normal'],
  af: ['Fibrilasi atrium', 'Banyak impuls kecil berputar acak di atrium, jadi tidak ada gelombang P. Nodus AV meloloskannya tidak beraturan, maka jarak R ke R berubah-ubah.', 'af'],
  flutter: ['Flutter atrium 4:1', 'Satu putaran besar di atrium kanan, sekitar 300 kali per menit, memberi gambaran gergaji. Di sini satu dari empat impuls lolos lewat nodus AV, jadi laju ventrikelnya 75 per menit.', 'flutter'],
  svt: ['SVT (AVNRT)', 'Impuls berputar di sekitar nodus AV. Atrium dan ventrikel terpicu hampir bersamaan, jadi P tertutup QRS atau muncul di ujungnya. Laju di sini 176 per menit.', 'svt'],
  vt: ['VT monomorfik', 'Impuls berasal dari otot ventrikel dan menyebar pelan di luar jalur hantaran, jadi QRS-nya lebar. Atrium tetap berdenyut sendiri (disosiasi AV).', 'vt'],
  vf: ['Fibrilasi ventrikel', 'Ventrikel hanya bergetar kacau dan tidak memompa. Tidak ada P, QRS, atau T. Ini henti jantung: RJP dan defibrilasi segera.', 'vf'],
  av1: ['Blok AV derajat 1', 'Semua impuls sampai ke ventrikel, tetapi tertahan lebih lama di nodus AV. PR lebih dari 200 ms dan tetap.', 'av1'],
  mobitz1: ['Blok AV derajat 2, Mobitz I', 'Nodus AV menahan makin lama: PR memanjang sedikit demi sedikit sampai satu impuls tidak lolos, lalu mulai lagi dari awal.', 'mobitz1'],
  mobitz2: ['Blok AV derajat 2, Mobitz II', 'Bloknya di bawah nodus AV. PR tetap, lalu tiba-tiba satu impuls gagal turun. Bisa mendadak menjadi blok total.', 'mobitz2'],
  cavb: ['Blok AV total', 'Tidak ada impuls atrium yang lolos. Atrium dan ventrikel berdenyut sendiri-sendiri, dan ventrikel memakai pacu cadangan yang lambat.', 'cavb'],
  rbbb: ['RBBB', 'Cabang kanan terputus. Ventrikel kiri terpicu dulu, ventrikel kanan menyusul lewat otot, jadi ada R kedua di V1 (RSR’).', 'rbbb'],
  lbbb: ['LBBB', 'Cabang kiri terputus. Ventrikel kanan terpicu dulu, ventrikel kiri menyusul pelan lewat otot, jadi QRS lebar dan S dalam di V1.', 'lbbb'],
  wpw: ['WPW (pre-eksitasi)', 'Ada jalur pintas dari atrium ke ventrikel. Sebagian ventrikel terpicu lebih awal tanpa ditahan nodus AV: PR pendek dan awal QRS landai (gelombang delta).', 'wpw']
};
const NAMA = { sinus: 'Sinus', af: 'AF', flutter: 'Flutter', svt: 'SVT', vt: 'VT', vf: 'VF', av1: 'Blok AV 1', mobitz1: 'Mobitz I', mobitz2: 'Mobitz II', cavb: 'Blok total', rbbb: 'RBBB', lbbb: 'LBBB', wpw: 'WPW' };


/* ---------- Kertas ---------- */
const MM = 3.2, PX = MM / 40, PENA = 318, Y0 = 272, ATAS = 220, BAWAH = 320;
const siap = {};
function rekam(k) {
  if (siap[k]) return siap[k];
  const X = IRAMA[k](), T = X.T, ulang = L => [].concat(...[-T, 0, T].map(d => L.map(([t, ...x]) => [t + d, ...x]))), ds = X.dasar;
  const J = jejak({ dur: T, p: ulang(X.p), b: ulang(X.b), dasar: ds && (t => (t > T - 240 ? antara(ds(t), ds(t - T), lunak(t, T - 240, T)) : ds(t))) });   // ujungnya disambung halus ke awalnya
  X.Y = J.Y; X.d = 'M' + ringkas(Array.from(J.Y, (v, i) => [i * DT * PX, -v * MM]), 0.1).map(q => r1(q[0]) + ' ' + (Math.round(q[1] * 100) / 100)).join('L');
  return (siap[k] = X);
}

export default {
  id: 'ekg-berjalan', judul: 'EKG berjalan', dokter: true, kotak: [0, 0, 360, 322],
  opsi: [{ k: 'irama', l: 'Irama', diam: true, geser: true, p: Object.keys(NAMA).map(k => [k, NAMA[k]]) }, { k: 'laju', l: 'Kecepatan', diam: true, p: [['n', 'Normal'], ['l', 'Diperlambat']] }], awal: { irama: 'sinus', laju: 'n' },
  langkah: [{ id: 'irama', j: o => ISI[o.irama][0], t: o => ISI[o.irama][1] }],
  rinci: o => h('p', { class: 'ket' }, 'Sadapan ' + (rekam(o.irama).l || 'II') + ', 25 mm/detik. Skema buatan sendiri, bukan rekaman pasien. ', h('a', { href: '#ekg-' + ISI[o.irama][2] }, 'Buka topik ' + ISI[o.irama][0])),
  lukis() {
    const ruang = {}, ototJ = s('path', { class: 'jt-otot', d: lengkung(LUAR, true) });
    for (const k in RUANG) ruang[k] = g({ class: 'ej-r' }, s('path', { class: 'ej-d', d: lengkung(RUANG[k], true) }), s('path', { class: 'ej-i', d: lengkung(RUANG[k], true) }));
    const jl = {}; for (const k of ['sa', 'ki0', 'his', 'ki', 'ka', 'pintas']) jl[k] = s('path', { class: 'ej-j', d: lengkung(JALUR[k]) });
    const sa = s('circle', { class: 'ej-n', cx: SA[0], cy: SA[1], r: 6.5 }), av = s('circle', { class: 'ej-n', cx: AV[0], cy: AV[1], r: 6 }), sekat = s('path', { class: 'an-silang', d: 'M166 108L190 104' }), putus = { ki: s('path', { class: 'an-silang', d: 'M184 138L200 132' }), ka: s('path', { class: 'an-silang', d: 'M170 136L188 142' }) }, fokus = s('circle', { class: 'ej-f', r: 8 });
    const bola = Array.from({ length: 9 }, () => s('circle', { class: 'ej-b', r: 5 })), a = acak(3), liar = Array.from({ length: 6 }, () => [a() * 6, a() * 6, 1.4 + a(), 1.7 + a()]);
    const garis = [0, 1, 2, 3].map(() => s('path', { class: 'ej-g' })), gerak = g(null, garis), pena = s('circle', { class: 'gr-titik', r: 5 }), kisi = s('rect', { class: 'ej-kisi', x: -16, y: ATAS, width: 400, height: BAWAH - ATAS }), lead = teks(10, ATAS + 18, 'II', 'an-t--lead', 'start');
    const el = g(null, s('defs', null, s('pattern', { id: 'ej-p', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, s('path', { class: 'ej-k1', d: 'M3.200 0V16M6.400 0V16M9.600 0V16M12.800 0V16M0 3.200H16M0 6.400H16M0 9.600H16M0 12.800H16' }), s('path', { class: 'ej-k5', d: 'M0 0V16M0 0H16' })), s('clipPath', { id: 'ej-c' }, s('rect', { x: 0, y: ATAS, width: PENA, height: BAWAH - ATAS }))),
      ototJ, Object.values(ruang), Object.values(jl), sa, av, sekat, putus.ki, putus.ka, fokus, bola, teks(92, 50, 'SA', 'an-t--kecil', 'end'), teks(160, 112, 'AV', 'an-t--kecil', 'end'), s('rect', { class: 'ej-alas', x: 0, y: ATAS, width: 360, height: BAWAH - ATAS }), g({ 'clip-path': 'url(#ej-kl)' }, kisi), s('clipPath', { id: 'ej-kl' }, s('rect', { x: 0, y: ATAS, width: 360, height: BAWAH - ATAS })), g({ 'clip-path': 'url(#ej-c)' }, gerak), pena, lead);
    let w = 0, lalu = 0, kini = '', X = null;
    const nyala = (t, m, l) => { let d = (t - m) % X.T; if (d < 0) d += X.T; return d < 40 ? d / 40 : d < l ? 1 : Math.max(0, 1 - (d - l) / 130); };
    function pasang(k) { kini = k; X = rekam(k); w = 0; garis.forEach((x, i) => { x.setAttribute('d', X.d); x.setAttribute('transform', 'translate(' + r1(-i * X.T * PX) + ' 0)'); }); lead.firstChild.textContent = X.l || 'II'; pudar(jl.pintas, X.pintas ? 1 : 0); ['ki', 'ka'].forEach(c => pudar(putus[c], X.cabang === c ? 1 : 0)); pudar(fokus, X.fokus ? 1 : 0); if (X.fokus) geser(fokus, X.fokus[0], X.fokus[1]); }
    return {
      el, nilai: () => ({ x: 0 }), gambar(v, o) { if (o.irama !== kini) pasang(o.irama); },
      hidup(t, v, o) {
        w += Math.max(0, t - lalu) * 1000 * (o.laju === 'l' ? 0.28 : 1); lalu = t;
        const q = w % X.T, lv = { ra: 0, la: 0, rv: 0, lv: 0 };
        X.ev.forEach(([r, m, l]) => { lv[r] = Math.max(lv[r], nyala(q, m, l)); });
        if (X.kacauA) ['ra', 'la'].forEach((r, i) => { lv[r] = 0.45 + 0.35 * Math.sin(w / 37 + i * 2 + Math.sin(w / 61)); });
        if (X.kacauV) ['rv', 'lv'].forEach((r, i) => { lv[r] = 0.45 + 0.4 * Math.sin(w / 41 + i * 2 + 1.5 * Math.sin(w / 73)); });
        for (const r in ruang) { ruang[r].style.setProperty('--aktif', Math.round(lv[r] * 100) + '%'); const kecut = X.kacauA && r[1] === 'a' || X.kacauV && r[1] === 'v' ? 0.03 : 0.13; ruang[r].lastChild.style.scale = r1((1 - kecut * lv[r]) * 1000) / 1000; }
        // impuls yang sedang berjalan
        let n = 0; const taruh = ([x, y]) => { if (n < bola.length) { geser(bola[n], x, y); bola[n++].style.visibility = ''; } };
        X.gr.forEach(([j, m, z]) => { let d = (q - m) % X.T; if (d < 0) d += X.T; if (d <= z - m) taruh(PJ[j](d / (z - m))); });
        if (X.kacauA) liar.forEach(([p1, p2, f1, f2], i) => { const ki = i % 2; taruh([(ki ? 228 : 136) + 26 * Math.sin(w / 1000 * 5 * f1 + p1), 62 + 22 * Math.sin(w / 1000 * 5 * f2 + p2)]); });
        if (X.kacauV) liar.forEach(([p1, p2, f1, f2], i) => { const ki = i % 2; taruh([(ki ? 226 : 146) + 26 * Math.sin(w / 1000 * 5 * f1 + p1), 138 + 30 * Math.sin(w / 1000 * 5 * f2 + p2)]); });
        for (; n < bola.length; n++) bola[n].style.visibility = 'hidden';
        let tahan = 0, blok = 0; X.tahan.forEach(([m, z, b]) => { let d = (q - m) % X.T; if (d < 0) d += X.T; if (d <= z - m) { tahan = 1; if (b) blok = 1; } }); (X.putus || []).forEach(([m, z]) => { let d = (q - m) % X.T; if (d < 0) d += X.T; if (d <= z - m) blok = 1; });
        av.classList.toggle('ej-n--on', !!tahan); sa.classList.toggle('ej-n--on', !X.kacauA && X.gr.some(([j, m]) => j === 'sa' && Math.abs(((q - m) % X.T + X.T) % X.T) < 120)); pudar(sekat, blok);
        gerak.setAttribute('transform', 'translate(' + (PENA - q * PX).toFixed(2) + ' ' + Y0 + ')'); kisi.setAttribute('transform', 'translate(' + (-((w * PX) % 16)).toFixed(2) + ' 0)'); geser(pena, PENA, Y0 - X.Y[Math.floor(q / DT)] * MM);
      }
    };
  }
};
