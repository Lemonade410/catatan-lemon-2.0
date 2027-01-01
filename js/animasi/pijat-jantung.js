/* Pijat jantung untuk orang awam. Tangannya bergerak 110 kali per menit, jadi bisa diikuti sambil berlatih. Bunyinya dinyalakan sendiri. */
import { h } from '../elemen.js';
import { s, g, geser, pudar, teks, label, lensa, antara, r1 } from './lukis.js';

const PER = 60 / 110;   // detik per tekanan
// 0 di atas, 1 di dasar tekanan. Turun dan naiknya sama lama, dan kembali penuh
const gerak = t => (1 - Math.cos((t / PER) * 2 * Math.PI)) / 2;

export default {
  id: 'pijat-jantung', judul: 'Pijat jantung di rumah', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'cek', j: 'Cek: sadar atau tidak?', t: 'Pastikan tempatnya aman. Tepuk bahunya dan panggil keras: “Pak! Bu! Bangun!”' },
    { id: 'telepon', j: 'Minta tolong dan telepon 119', t: 'Kalau tidak menjawab, teriak minta tolong dan telepon 119 atau 112. Nyalakan pengeras suara HP supaya kedua tangan tetap bebas.' },
    { id: 'napas', j: 'Lihat napasnya', t: 'Lihat dadanya, paling lama 10 detik. Kalau tidak bernapas atau napasnya megap-megap, langsung mulai pijat jantung.' },
    { id: 'tangan', j: 'Letak tangan', t: 'Taruh pangkal telapak tangan di tengah dada, lalu tumpuk tangan satunya. Lengan lurus, bahu tepat di atas tangan.' },
    { id: 'tekan', j: 'Tekan kuat dan cepat', t: 'Ikuti gerakannya: sedalam 5 sampai 6 cm, 100 sampai 120 kali per menit. Biarkan dada kembali naik penuh setiap kali.' },
    { id: 'guna', j: 'Kenapa ini menolong', t: 'Setiap tekanan memeras jantung dan mendorong darah ke otak. Selama jantungnya belum berdenyut, tangan Bapak/Ibu yang menggantikannya.' },
    { id: 'terus', j: 'Jangan berhenti', t: 'Teruskan sampai petugas datang atau ia bergerak. Bergantian tiap 2 menit kalau ada orang lain. Kalau ada AED, nyalakan dan ikuti suaranya.' }
  ],
  lukis() {
    // korban telentang, kepala di kiri
    const dada = s('path', { class: 'rj-baju2' }), kepalaK = g(null, s('circle', { class: 'an-kulit', cx: 62, cy: 232, r: 24 }), s('path', { class: 'rj-rambut', d: 'M38 236A24 24 0 0 1 54 209.500C46 218 44 234 52 254A24 24 0 0 1 38 236Z' }), s('circle', { class: 'an-kulit', cx: 60, cy: 207, r: 4.5 }), s('path', { class: 'kp-mata', d: 'M66 219C70 221 72 221 74 219' }));
    const korban = g(null, s('rect', { class: 'rj-lantai', x: 0, y: 256, width: 360, height: 44 }), s('rect', { class: 'rj-celana', x: 210, y: 224, width: 126, height: 32, rx: 14 }), s('path', { class: 'an-kulit', d: 'M318 226V214A8 8 0 0 1 336 214V256H318Z' }), kepalaK, dada, s('path', { class: 'rj-lengan', d: 'M112 240C130 250 150 250 172 249', 'stroke-width': 14 }));
    // penolong berlutut di belakang korban, menghadap ke depan
    const badan = s('path', { class: 'rj-baju', d: 'M-46-96C-44-112-26-116-12-117H12C26-116 44-112 46-96L38 44H-38Z' }), kepala = g(null, s('circle', { class: 'an-kulit', cx: 0, cy: -142, r: 25 }), s('path', { class: 'rj-rambut', d: 'M-26-140C-28-174 28-174 26-140C20-152 8-156-4-155C-14-154-22-150-26-140Z' }), s('path', { class: 'kp-mata', d: 'M-12-138C-10-136-6-136-4-138M4-138C6-136 10-136 12-138M-5-127C-2-125 2-125 5-127' }));
    const atas = g(null, badan, kepala), lengan = [1, -1].map(k => s('path', { class: 'rj-lengan' })), lenganG = [1, -1].map(k => s('path', { class: 'rj-lengan-g' })), tangan = g(null, s('rect', { class: 'an-kulit', x: -19, y: -9, width: 38, height: 15, rx: 7.5 }), s('rect', { class: 'rj-tangan', x: -16, y: -17, width: 32, height: 12, rx: 6 }));
    const hp = g(null, s('rect', { class: 'ms', x: -17, y: -30, width: 34, height: 60, rx: 6 }), s('rect', { class: 'ms-layar', x: -12, y: -22, width: 24, height: 40, rx: 2 }), s('text', { class: 'rj-119', x: 0, y: 3, 'text-anchor': 'middle' }, '119'));
    const tanya = g(null, s('path', { class: 'ms', d: 'M34 30H104A14 14 0 0 1 118 44V46L138 54L118 62V64A14 14 0 0 1 104 78H34A14 14 0 0 1 20 64V44A14 14 0 0 1 34 30Z' }), teks(69, 59, 'Pak! Bu!', 'an-t--label'));
    const garisBahu = s('path', { class: 'rj-bantu', d: 'M156 76V206' }), mata = s('path', { class: 'rj-bantu', d: 'M150 84L160 214' });
    // lensa: dada dari samping, jantung di antara tulang dada dan tulang belakang
    const tulangD = s('path', { class: 'rj-tulang' }), jt = s('path', { class: 'jt-otot' }), nadi = s('path', { class: 'nd', 'stroke-width': 9 }), alir = Array.from({ length: 5 }, () => s('circle', { class: 'hd-merah', r: 3.2 })), ukur = s('path', { class: 'rj-ukur' });
    const L = lensa(58, s('rect', { class: 'an-kulit', x: -60, y: -60, width: 120, height: 120 }), s('path', { class: 'rj-tulang', d: 'M-60 40H60', 'stroke-dasharray': '13 11', 'stroke-width': 15 }), nadi, alir, jt, tulangD, ukur);
    const hitung = teks(0, 14, '1', 'an-t--hitung'), cincin = s('circle', { class: 'rj-denyut', r: 31 }), pencacah = g(null, cincin, hitung), tP = label(268, 186, 'Tengah|dada', 172, 214, 'start'), tO = teks(52, 152, 'Darah ke otak', 'an-t--kecil');
    const el = g(null, atas, korban, lenganG, lengan, tangan, garisBahu, mata, tanya, hp, L.el, pencacah, tP, tO);
    const bunyi = suara(), tb = h('button', { type: 'button', class: 'pil', 'aria-pressed': 'false', onclick: () => { const n = bunyi.ganti(); tb.setAttribute('aria-pressed', n ? 'true' : 'false'); tb.textContent = n ? 'Matikan bunyi tempo' : 'Nyalakan bunyi tempo'; } }, 'Nyalakan bunyi tempo');
    let kini = {}, ke = -1;
    function gambarGerak(t) {
      const v = kini, k = v.pijat * gerak(t), turun = 9 * k;   // dada turun 9 satuan di gambar
      dada.setAttribute('d', 'M88 226C96 212 120 212 136 ' + r1(213 + turun * 0.6) + 'C148 ' + r1(214 + turun) + ' 168 ' + r1(214 + turun) + ' 178 ' + r1(213 + turun * 0.5) + 'C196 211 214 216 222 224V256H92C86 248 84 236 88 226Z');
      const y = antara(196, 212, v.turun) + turun, bx = 157, by = antara(200, 190, v.turun) + turun;   // letak tangan, dan dasar badan penolong
      geser(atas, bx, by); geser(tangan, bx, y); pudar(tangan, v.tangan);
      const ketuk = v.tanya * 5 * Math.abs(Math.sin(t * 7)) * (t % 1.6 < 0.9 ? 1 : 0);   // menepuk bahu, lalu berhenti sebentar
      // lengan: bahu, siku, tangan. Kiri gambar menepuk bahu korban, kanan gambar memegang HP
      lengan.forEach((x, i) => {
        const a = i ? -1 : 1, sx = bx + a * 39, sy = by - 92, lain = i ? v.tanya : v.hp;
        let tx = bx + a * 50, ty = by - 14, kx = bx + a * 55, ky = by - 52;
        tx = antara(tx, i ? 110 : 241, lain); ty = antara(ty, i ? 212 - ketuk : 128, lain); kx = antara(kx, i ? 104 : 232, lain); ky = antara(ky, i ? 158 : 166, lain);
        tx = antara(tx, bx + a * 5, v.tangan); ty = antara(ty, y - 8, v.tangan); kx = antara(kx, (sx + bx + a * 5) / 2, v.tangan); ky = antara(ky, (sy + y - 8) / 2, v.tangan);
        const d = 'M' + r1(sx) + ' ' + r1(sy) + 'L' + r1(kx) + ' ' + r1(ky) + 'L' + r1(tx) + ' ' + r1(ty); x.setAttribute('d', d); lenganG[i].setAttribute('d', d);
      });
      if (v.lensa > 0.02) {
        const p = 17 * k, a = -24 + p, b = 29, w = 29 + 5 * k; tulangD.setAttribute('d', 'M-60-34L-30 ' + r1(-35 + p) + 'H32L60-34'); jt.setAttribute('d', 'M' + r1(-w) + ' ' + r1((a + b) / 2) + 'C' + r1(-w) + ' ' + r1(a - 2) + ' -12 ' + r1(a - 3) + ' 2 ' + r1(a) + 'C18 ' + r1(a - 3) + ' ' + r1(w + 3) + ' ' + r1(a) + ' ' + r1(w + 2) + ' ' + r1((a + b) / 2) + 'C' + r1(w) + ' ' + r1(b) + ' ' + r1(-w) + ' ' + r1(b) + ' ' + r1(-w) + ' ' + r1((a + b) / 2) + 'Z');
        nadi.setAttribute('d', 'M-20 4C-34 0-46-2-64-4'); const f = (t / PER) % 1; alir.forEach((c, i) => { const q = ((f < 0.5 ? f * 2 : 1) + i) / 5; c.setAttribute('cx', r1(-24 - 38 * q)); c.setAttribute('cy', r1(3 - 7 * q)); c.style.opacity = f < 0.5 ? 1 : 0.45; });
        ukur.setAttribute('d', 'M46-46V' + r1(-46 + p) + 'M41-46H51M41 ' + r1(-46 + p) + 'H51');
      }
      geser(pencacah, 314, 52, 1); cincin.setAttribute('r', r1(31 + 5 * (1 - k))); cincin.style.opacity = r1(0.35 + 0.65 * k);
      const no = Math.floor(t / PER + 0.5); hitung.textContent = (no % 30) + 1;
      if (no !== ke) { ke = no; if (v.pijat > 0.95) bunyi.ketuk(); }
    }
    return {
      el, ekstra: tb,
      nilai(id) {
        const n = ['cek', 'telepon', 'napas', 'tangan', 'tekan', 'guna', 'terus'].indexOf(id);
        return { turun: n >= 3 ? 1 : 0, tangan: n >= 3 ? 1 : 0, pijat: n >= 4 ? 1 : 0, lensa: n === 5 ? 1 : 0, hitung: n >= 4 ? 1 : 0, hp: n === 1 ? 1 : 0, tanya: n === 0 ? 1 : 0, bahu: n === 3 ? 1 : 0, mata: n === 2 ? 1 : 0 };
      },
      gambar(v) {
        kini = v;
        pudar(pencacah, v.hitung); geser(hp, 246, 104, 1.1); pudar(hp, v.hp); pudar(tanya, v.tanya); pudar(garisBahu, v.bahu); pudar(tP, v.bahu); pudar(mata, v.mata);
        L.letak(66, 74, 140, 214, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa); pudar(tO, v.lensa); tb.hidden = v.hitung < 0.5;
      },
      hidup(t) { gambarGerak(t); }
    };
  }
};
// Ketukan pendek lewat Web Audio. Baru dibuat setelah tombolnya ditekan
function suara() {
  let ctx = null, nyala = false;
  return { ganti() { nyala = !nyala; if (nyala && !ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { nyala = false; } } if (nyala && ctx.state === 'suspended') ctx.resume(); return nyala; },
    ketuk() { if (!nyala || !ctx) return; const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime; o.frequency.value = 880; v.gain.setValueAtTime(0.25, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + 0.08); } };
}
