/* Beranda: langit menurut jam, irisan lemon yang berjalan dari mulai sampai selesai jaga, dan laci map berisi menu.
   HP: map bertumpuk dari atas ke bawah. Komputer: map sama tinggi di tepi bawah layar, hanya tab-nya yang menonjol; yang disorot naik. */
import { h, isi, ikon, gerakTenang } from '../ui.js';
import { S, infoTersimpan, UMUR_DATA } from '../simpan.js';
import { setelan, simpanSetelan } from '../setelan.js';
import { pad2, waktuSalam } from '../mesin/teks.js';
import { MENU } from '../rute.js';
import { kunci } from '../main.js';

// [sampai jam, langit atas, langit bawah, gelap?]
const LANGIT = [[4.5, '#101C40', '#2C467F', 1], [6, '#33457F', '#F3B3C6', 1], [10, '#86CBF6', '#FFEDC2', 0], [15, '#6FC2F5', '#DDF2FF', 0], [17.4, '#7DBDEB', '#FFDDB0', 0], [18.8, '#4F549C', '#FFB2A6', 1], [25, '#101C40', '#2C467F', 1]];
// Jaga dua shift: 08.00-20.00 dan 20.00-08.00
export function jagaKini(d) {
  const j = d.getHours() + d.getMinutes() / 60, pagi = j >= 8 && j < 20, lewat = pagi ? j - 8 : (j + 24 - 20) % 24, sisa = Math.ceil((12 - lewat) * 60 - 1e-6);
  return { nama: pagi ? 'Jaga pagi' : 'Jaga malam', mulai: pagi ? '08.00' : '20.00', selesai: pagi ? '20.00' : '08.00', p: lewat / 12, sisa };
}
const lama = m => (m >= 60 ? Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + (m % 60) + ' menit' : '') : m + ' menit');
export const jamHapus = t => { const d = new Date(t + UMUR_DATA); return pad2(d.getHours()) + '.' + pad2(d.getMinutes()); };

const NS = 'http://www.w3.org/2000/svg';
const gambar = (vb, kelas, dalam) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', kelas); s.setAttribute('aria-hidden', 'true'); s.innerHTML = dalam; return s; };
const bunga = (x, y, r, putar) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + putar + ') scale(' + r + ')">' + [0, 72, 144, 216, 288].map(a => '<path class="skr-k" transform="rotate(' + a + ')" d="M0 -1.500C-4.600 -4 -5.200 -9.500 -1.900 -12.600L0 -10.900L1.900 -12.600C5.200 -9.500 4.600 -4 0 -1.500Z"/>').join('') + '<circle class="skr-t" r="2"/></g>';
const kuncup = (x, y, a) => '<path class="skr-b" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')" d="M0 0C-3 -2.500 -3 -7 0 -9C3 -7 3 -2.500 0 0Z"/>';
const RANTING = '<path class="skr-r" d="M232 6C196 16 168 20 138 42C122 53 104 58 84 58M172 22C160 36 150 58 146 82M138 42C128 36 118 32 104 32M196 15C188 28 186 40 190 54"/>' +
  bunga(84, 58, 1.15, 10) + bunga(110, 55, .85, 40) + bunga(104, 31, 1, 0) + bunga(138, 41, 1.3, 25) + bunga(146, 82, 1.1, 15) + bunga(153, 60, .8, 50) + bunga(171, 23, 1.2, 5) + bunga(190, 54, 1, 30) + bunga(204, 13, 1.25, 20) + bunga(222, 26, .9, 60) +
  kuncup(94, 72, 160) + kuncup(134, 90, 200) + kuncup(122, 26, -40) + kuncup(180, 66, 190);
const awan = (x, y, s, o) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + o + '"><path class="awan" d="M10 40C-4 40 -4 20 12 20C14 4 38 0 46 14C58 6 74 14 72 27C86 27 86 40 74 40Z"/></g>';

// Busur jaga: titik-titik untuk seluruh jaga, garis penuh untuk yang sudah lewat. Di komputer tiap jam ada bulatannya, seperti muka jam
function busur(p) {
  const t = n => { const a = Math.PI * (1 - n); return (50 + 46 * Math.cos(a)).toFixed(2) + ' ' + (50 - 46 * Math.sin(a)).toFixed(2); }, garis = (a, z) => Array.from({ length: 41 }, (_, i) => t(a + (z - a) * i / 40)).join('L');
  const s = gambar('0 0 100 50', 'br-busur', '<path class="br-sisa" d="M' + garis(p, 1) + '"/><path class="br-lewat" d="M' + garis(0, p) + '"/><path class="br-jam-t" d="' + Array.from({ length: 13 }, (_, i) => 'M' + t(i / 12) + 'h.001').join('') + '"/>');
  s.setAttribute('preserveAspectRatio', 'none');
  return s;
}
export function buat() {
  let tJ = 0;
  const judul = h('h1', { class: 'br-salam' }), jam = h('p', { class: 'br-jam' }), tgl = h('p', { class: 'br-tgl' }), jaga = h('p', { class: 'br-jaga' }), langit = h('div', { class: 'br-langit' }), lintas = h('div', { class: 'br-lintas' }), kelopak = h('div', { class: 'br-kelopak', 'aria-hidden': 'true' });
  const alat = h('div', { class: 'br-alat' }), lacian = h('ul', { class: 'laci-map' }), kabar = [h('p', { class: 'br-kabar br-kabar--pc' }), h('p', { class: 'br-kabar br-kabar--hp' })];
  const matahari = h('div', { class: 'br-lemon' }, gambar('0 0 48 48', 'lemon', '<circle cx="24" cy="24" r="22" class="lm-kulit"/><circle cx="24" cy="24" r="18.500" class="lm-putih"/>' + Array.from({ length: 8 }, (_, i) => '<path class="lm-isi" transform="rotate(' + i * 45 + ' 24 24)" d="M24 21.200 L18.600 9.600 Q24 5.700 29.400 9.600 Z"/>').join('')));

  function waktu() {
    const d = new Date(), j = d.getHours() + d.getMinutes() / 60, L = LANGIT.find(x => j < x[0]), g = jagaKini(d);
    el.classList.toggle('br--malam', !!L[3]);
    langit.style.background = 'linear-gradient(' + L[1] + ',' + L[2] + ')';
    judul.textContent = 'Selamat ' + waktuSalam(d);
    jam.textContent = pad2(d.getHours()) + '.' + pad2(d.getMinutes());
    isi(tgl, new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(d), h('span', { class: 'br-tgl-j' }, ', ' + jam.textContent));   // HP: jam menempel di tanggal
    isi(jaga, h('b', null, g.nama), ' selesai ' + lama(g.sisa) + ' lagi');
    // letak lemon di busur setengah lingkaran
    const a = Math.PI * (1 - g.p);
    lintas.style.setProperty('--x', (50 + 46 * Math.cos(a)).toFixed(2) + '%');
    lintas.style.setProperty('--y', (100 - 92 * Math.sin(a)).toFixed(2) + '%');
    isi(lintas, busur(g.p), h('span', { class: 'br-mulai' }, g.mulai), h('span', { class: 'br-selesai' }, g.selesai), matahari);
  }
  function gambarKelopak() {
    const nyala = setelan.kelopak && !gerakTenang();
    kelopak.textContent = '';
    if (nyala) for (let i = 0; i < 14; i++) kelopak.append(h('i', { style: '--kx:' + Math.round(20 + Math.random() * 84) + '%;--kd:' + (9 + Math.random() * 8).toFixed(1) + 's;--kt:-' + (Math.random() * 17).toFixed(1) + 's;--kg:' + Math.round(-60 - Math.random() * 130) + 'px;--ks:' + (0.7 + Math.random() * 0.7).toFixed(2) }));
  }
  function gambarMenu() {
    const buka = !S.terkunci, D = S.data, tersimpan = buka ? null : infoTersimpan();
    const jml = !buka ? {} : { cppt: D.bed.filter(b => b.ed).length, tugas: D.tugas.filter(t => !t.selesai).length, bayi: D.bayi.filter(b => b.ed).length };
    const teks = { cppt: n => n + ' bed terisi', tugas: n => n + ' belum selesai', bayi: n => n + ' laporan' };
    isi(lacian, MENU.map((m, i) => h('li', { style: '--i:' + i }, h('a', { class: 'map map--' + m.warna, href: '#' + m.id },
      h('span', { class: 'map-tab' }, ikon(m.ikon), h('b', null, m.nama), m.id === 'tugas' && jml.tugas ? h('em', { class: 'map-n', 'aria-hidden': 'true' }, jml.tugas) : null), h('span', { class: 'map-isi' }, h('span', null, jml[m.id] ? teks[m.id](jml[m.id]) : m.ket), ikon('kanan', 20))))));
    isi(alat,
      gerakTenang() ? null : h('button', { type: 'button', class: 'br-tb', 'aria-pressed': setelan.kelopak ? 'true' : 'false', title: 'Kelopak sakura', 'aria-label': 'Kelopak sakura jatuh', onclick: e => { setelan.kelopak = !setelan.kelopak; simpanSetelan(); gambarKelopak(); e.currentTarget.setAttribute('aria-pressed', setelan.kelopak ? 'true' : 'false'); } }, gambar('0 0 24 24', 'ikon ikon--isi', '<g transform="translate(12 13.500) scale(.78)">' + [0, 72, 144, 216, 288].map(a => '<path transform="rotate(' + a + ')" d="M0 -1.500C-4.600 -4 -5.200 -9.500 -1.900 -12.600L0 -10.900L1.900 -12.600C5.200 -9.500 4.600 -4 0 -1.500Z"/>').join('') + '</g>')),
      h('a', { class: 'br-tb', href: '#atur', 'aria-label': 'Atur', title: 'Atur' }, ikon('atur')),
      buka ? h('button', { type: 'button', class: 'br-tb', 'aria-label': 'Kunci sekarang', title: 'Kunci sekarang', onclick: () => kunci('') }, ikon('kunci')) : null);
    // Hanya kalau ada yang perlu diketahui. Komputer: di sebelah tombol kiri atas; HP: di bawah jam jaga
    const k = buka ? 'Terkunci sendiri setelah 15 menit tidak dipakai' : tersimpan && tersimpan.isi ? 'Ada catatan tersimpan, terhapus pukul ' + jamHapus(tersimpan.t) : '';
    kabar.forEach(x => { x.textContent = k; x.hidden = !k; });
    alat.append(kabar[0]);
  }
  const el = h('section', { class: 'br' }, langit,
    gambar('0 0 400 90', 'br-awan', awan(4, 34, .9, .95) + awan(112, 52, .7, .8) + awan(228, 26, 1.05, .9) + awan(330, 54, .8, .85)),
    gambar('0 0 232 100', 'br-ranting', RANTING), kelopak,
    h('div', { class: 'br-kiri' }, lintas, h('div', { class: 'br-kop' }, judul, jam, alat, h('div', { class: 'br-teks' }, tgl, jaga, kabar[1]))),
    h('nav', { class: 'br-laci', 'aria-label': 'Menu' }, lacian));
  waktu(); gambarKelopak(); gambarMenu();
  return { el, masuk() { tJ = setInterval(waktu, 20000); }, keluar() { clearInterval(tJ); }, saatSetelan() { gambarMenu(); gambarKelopak(); } };
}
