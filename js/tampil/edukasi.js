/* Edukasi: pilih satu atau beberapa materi, tampilkan QR untuk keluarga pasien. */
import { h, isi, ikon, tombol, toast, lembar, salin, tebalkan, tombolBeranda } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { teksBed } from '../setelan.js';
import { ringkas } from '../mesin/catatan.js';
import { saranEdukasi, tautan, kategori } from '../mesin/edukasi.js';
import { muatEdukasi, muatUlang, muatDiam } from '../awan.js';
import { normTeks, cap, tglText } from '../mesin/teks.js';

let qrJ = null;
// Pembuat QR (lib/qrcode.js) dimuat hanya saat dibutuhkan
const muatQR = () => qrJ || (qrJ = new Promise((ok, no) => { if (globalThis.qrcode) { ok(); return; } const s = document.createElement('script'); s.src = new URL('../../lib/qrcode.js', import.meta.url).href; s.onload = () => ok(); s.onerror = () => { qrJ = null; no(new Error('QR')); }; document.head.append(s); }));

export function buat() {
  const D = S.data, cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari materi, mis. diare', 'aria-label': 'Cari materi', autocomplete: 'off', enterkeyhint: 'search' }), kotak = h('div', { class: 'ed-isi' }), bar = h('div', { class: 'ed-bar', hidden: true }), saran = h('div', { class: 'ed-saran', hidden: true });
  let T = null, per = '', galat = '', memuat = false, kat = '';
  const pilih = () => D.edu, nm = id => { const t = T.find(x => x.id === id); return t ? t.judul : id; };
  const ganti = id => { const i = pilih().indexOf(id); if (i >= 0) pilih().splice(i, 1); else pilih().push(id); simpan(); gambar(); };
  function gambarSaran() {
    const b = D.bed.find(x => x.id === D.aktif && x.ed), r = b && T ? ringkas(teksBed(b)) : null, L = r ? saranEdukasi(T, r.dx.concat(r.plan).join('\n')).filter(id => pilih().indexOf(id) < 0) : [];
    saran.hidden = !L.length;
    isi(saran, L.length ? [h('p', null, h('b', null, 'Cocok dengan diagnosis ' + b.nama)), h('div', { class: 'pils' }, L.map(id => h('button', { type: 'button', class: 'pil', onclick: () => ganti(id) }, ikon('sisip', 16), nm(id))))] : null);
  }
  function gambarBar() {
    const n = pilih().length;
    bar.hidden = !n;
    isi(bar, h('p', null, h('b', null, n + ' materi'), h('span', null, pilih().map(nm).join(', '))), tombol('Kosongkan', () => { const lama = pilih().slice(); D.edu = []; simpan(); gambar(); toast('Pilihan dikosongkan', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; D.edu = lama; simpan(); gambar(); } } }); }, { kelas: 'tb--polos' }), tombol('Tampilkan QR', tampilQR, { ikon: 'qr', kelas: 'tb--utama' }));
  }
  function gambar() {
    if (!T) { isi(kotak, h('p', { class: 'kosong-besar' }, galat || 'Memuat materi…', galat ? h('button', { type: 'button', class: 'taut', onclick: mulai }, 'Coba lagi') : null)); return; }
    const q = normTeks(cari.value).trim(), ok = t => (!kat || t.kat === kat) && (!q || q.split(' ').every(w => normTeks(t.judul + ' ' + t.ringkas + ' ' + t.kata + ' ' + t.id).indexOf(w) >= 0)), K = kategori(T);
    const L = T.filter(ok), belum = T.filter(t => !t.kurasi).length;
    isi(kotak, h('div', { class: 'pils ed-kat', role: 'group', 'aria-label': 'Bidang' }, [['', 'Semua']].concat(K.map(k => [k, cap(k)])).map(k => h('button', { type: 'button', class: 'pil', 'aria-pressed': kat === k[0] ? 'true' : 'false', onclick: () => { kat = k[0]; gambar(); } }, k[1], h('small', null, k[0] ? T.filter(t => t.kat === k[0]).length : T.length)))),
      belum ? h('p', { class: 'awas' }, belum === T.length ? 'Semua materi belum dikurasi. Baca dulu isinya sebelum diberikan ke keluarga.' : belum + ' materi belum dikurasi dan ditandai di daftar.') : null,
      L.length ? K.filter(k => L.some(t => t.kat === k)).map(k => h('section', null, h('h2', null, cap(k)), h('ul', { class: 'ed-daftar' }, L.filter(t => t.kat === k).map(t => { const on = pilih().indexOf(t.id) >= 0; return h('li', { class: on ? 'ed-on' : null }, h('label', { class: 'ed-cek' }, h('input', { type: 'checkbox', checked: on, onchange: () => ganti(t.id) }), h('span', null, h('b', null, t.judul), h('small', null, t.ringkas), belum !== T.length && !t.kurasi ? h('em', null, 'belum dikurasi') : null)), tombol('Baca', () => baca(t), { kelas: 'tb--polos', label: 'Baca ' + t.judul })); }))))
        : h('p', { class: 'kosong-besar' }, 'Tidak ada materi yang cocok dengan “' + cari.value.trim() + '”.'),
      h('p', { class: 'al-doc' }, 'Materi dari Doc Edukasi, per ' + tglText(new Date(per)) + '. ', h('button', { type: 'button', class: 'taut', disabled: memuat, onclick: segar }, memuat ? 'Memuat ulang…' : 'Muat ulang dari Doc')));
    gambarSaran(); gambarBar();
  }
  function isiMateri(t) {
    const el = h('div', { class: 'bacaan' });
    let ul = null;
    t.isi.forEach(x => {
      if (x.d != null) { const tag = x.n ? 'OL' : 'UL'; if (!ul || ul.tagName !== tag) { ul = document.createElement(tag); el.append(ul); } ul.append(h('li', null, tebalkan(x.d, true))); return; }
      ul = null;
      el.append(x.j ? h('h3', null, x.j) : h('p', null, tebalkan(x.p, true)));
    });
    return el;
  }
  const polos = t => [ '*' + t.judul + '*' ].concat(t.isi.map(x => (x.j ? '\n*' + x.j + '*' : (x.d != null ? (x.n ? x.n + '. ' : '- ') + x.d : x.p).replace(/\*\*([^*]+)\*\*/g, '*$1*')))).join('\n');
  function baca(t) {
    const on = () => pilih().indexOf(t.id) >= 0;
    const b = tombol(on() ? 'Batal pilih' : 'Pilih materi', () => { ganti(t.id); L.tutup(); }, { kelas: 'tb--utama' });
    const L = lembar(t.judul, [t.kurasi ? null : h('p', { class: 'awas' }, 'Belum dikurasi.'), isiMateri(t)], { bentuk: 'laci', kaki: [tombol('Salin teks', () => salin(polos(t), t.judul + ' tersalin'), { ikon: 'salin' }), b] });
  }
  function tampilQR() {
    const ids = pilih().slice(), url = tautan(ids), kode = h('div', { class: 'qr', role: 'img', 'aria-label': 'Kode QR materi edukasi' }, h('p', { class: 'kosong-besar' }, 'Menyiapkan QR…'));
    lembar('Tunjukkan ke keluarga pasien', h('div', { class: 'qr-isi' }, kode, h('ol', null, ids.map(i => h('li', null, nm(i)))), h('p', { class: 'ket' }, 'Dipindai dengan kamera HP. Halaman materinya terbuka tanpa password.'), h('div', { class: 'pils' }, h('a', { class: 'tb', href: url, target: '_blank', rel: 'noopener' }, ikon('luar'), h('span', null, 'Buka halaman')), h('a', { class: 'tb', href: tautan(ids, true), target: '_blank', rel: 'noopener' }, ikon('cetak'), h('span', null, 'Versi cetak')))), { kaki: [tombol('Salin link', () => salin(url, 'Link tersalin, bisa ditempel ke WhatsApp keluarga'), { ikon: 'salin', kelas: 'tb--utama' })] });
    muatQR().then(() => {
      const q = globalThis.qrcode(0, 'M'); q.addData(url); q.make();
      const n = q.getModuleCount(), m = 3, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), jl = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) jl.push('M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z');
      s.setAttribute('viewBox', '0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m)); s.setAttribute('shape-rendering', 'crispEdges');
      const pt = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pt.setAttribute('d', jl.join('')); s.append(pt);
      isi(kode, s);
    }).catch(() => isi(kode, h('p', { class: 'kosong-besar' }, 'QR belum bisa dibuat. Salin linknya saja dulu.')));
  }
  async function segar() {
    memuat = true; gambar();
    try { const x = await muatUlang('edukasi'); T = x.topik; per = x.per; toast('Materi dimuat ulang dari Doc'); } catch (e) { toast('Belum bisa memuat ulang: ' + e.message + '. Materi yang ada tetap dipakai.', { galat: true }); }
    memuat = false;
    if (kotak.isConnected) gambar();
  }
  const pasang = x => { T = x.topik; per = x.per; if (S.terkunci || !kotak.isConnected) return; D.edu = D.edu.filter(id => T.some(t => t.id === id)); gambar(); };
  function mulai() {
    galat = '';
    muatEdukasi().then(x => { pasang(x); return muatDiam(); }, () => { galat = 'Materi tidak termuat. '; if (kotak.isConnected) gambar(); }).then(x => { if (x) pasang(x); });
  }
  cari.addEventListener('input', gambar);
  const el = h('section', { class: 'hl hl--sakura ed' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Edukasi')), h('div', { class: 'ed-badan' }, h('div', { class: 'ed-atas' }, cari, saran), kotak), bar);
  gambar();
  return { el, masuk: mulai };
}
