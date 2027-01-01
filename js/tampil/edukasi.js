/* Edukasi: pilih satu atau beberapa materi, putar animasinya di depan keluarga, lalu tampilkan QR supaya bisa dibuka lagi di HP mereka. */
import { h, isi, ikon, tombol, toast, lembar, salin, susunBacaan, tombolBeranda } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { teksBed } from '../setelan.js';
import { ringkas } from '../mesin/catatan.js';
import { saranEdukasi, tautan, kategori } from '../mesin/edukasi.js';
import { muatEdukasi, muatUlang, muatDiam } from '../awan.js';
import { normTeks, cap, tglText } from '../mesin/teks.js';
import { animasiTopik, animasiDari, kodeAnimasi } from '../animasi/daftar.js';
import { pemutar, rapikanPilihan } from '../animasi/pemutar.js';
import { gambarQR } from '../qr.js';

const ADA_ANIMASI = '_an';   // saringan "Ada animasi" di deretan bidang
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
  function kosongkan() {
    const lama = [pilih().slice(), D.anim];
    D.edu = []; D.anim = {}; simpan(); gambar();
    toast('Pilihan dikosongkan', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; [D.edu, D.anim] = lama; simpan(); gambar(); } } });
  }
  function gambarBar() {
    const n = pilih().length;
    bar.hidden = !n;
    isi(bar, h('p', null, h('b', null, n + ' materi'), h('span', null, pilih().map(nm).join(', '))), tombol('Kosongkan', kosongkan, { kelas: 'tb--polos' }), tombol('Tampilkan QR', tampilQR, { ikon: 'qr', kelas: 'tb--utama' }));
  }
  function baris(t, belum) {
    const on = pilih().indexOf(t.id) >= 0, a = animasiTopik(t.id);
    return h('li', { class: on ? 'ed-on' : null },
      h('label', { class: 'ed-cek' }, h('input', { type: 'checkbox', checked: on, onchange: () => ganti(t.id) }), h('span', null, h('b', null, t.judul), h('small', null, t.ringkas), belum !== T.length && !t.kurasi ? h('em', null, 'belum dikurasi') : null)),
      a ? h('button', { type: 'button', class: 'ed-main', 'aria-label': 'Putar animasi ' + a.nama, title: 'Putar animasi', onclick: () => putar(a, t.id) }, ikon('main')) : null,
      tombol('Baca', () => baca(t), { kelas: 'tb--polos', label: 'Baca ' + t.judul }));
  }
  function gambar() {
    if (!T) { isi(kotak, h('p', { class: 'kosong-besar' }, galat || 'Memuat materi…', galat ? h('button', { type: 'button', class: 'taut', onclick: mulai }, 'Coba lagi') : null)); return; }
    const masuk = (t, k) => !k || (k === ADA_ANIMASI ? !!animasiTopik(t.id) : t.kat === k), q = normTeks(cari.value).trim(), ok = t => masuk(t, kat) && (!q || q.split(' ').every(w => normTeks(t.judul + ' ' + t.ringkas + ' ' + t.kata + ' ' + t.id).indexOf(w) >= 0)), K = kategori(T);
    const L = T.filter(ok), belum = T.filter(t => !t.kurasi).length;
    isi(kotak, h('div', { class: 'pils ed-kat', role: 'group', 'aria-label': 'Bidang' }, [['', 'Semua']].concat(K.map(k => [k, cap(k)]), [[ADA_ANIMASI, 'Ada animasi']]).map(k => h('button', { type: 'button', class: 'pil', 'aria-pressed': kat === k[0] ? 'true' : 'false', onclick: () => { kat = k[0]; gambar(); } }, k[1], h('small', null, T.filter(t => masuk(t, k[0])).length)))),
      belum ? h('p', { class: 'awas' }, belum === T.length ? 'Semua materi belum dikurasi. Baca dulu isinya sebelum diberikan ke keluarga, termasuk teks di animasinya.' : belum + ' materi belum dikurasi dan ditandai di daftar.') : null,
      L.length ? K.filter(k => L.some(t => t.kat === k)).map(k => h('section', null, h('h2', null, cap(k)), h('ul', { class: 'ed-daftar' }, L.filter(t => t.kat === k).map(t => baris(t, belum)))))
        : h('p', { class: 'kosong-besar' }, q ? 'Tidak ada materi yang cocok dengan “' + cari.value.trim() + '”.' : 'Belum ada materi di pilihan ini.'),
      h('p', { class: 'al-doc' }, 'Materi dari Doc Edukasi, per ' + tglText(new Date(per)) + '. ', h('button', { type: 'button', class: 'taut', disabled: memuat, onclick: segar }, memuat ? 'Memuat ulang…' : 'Muat ulang dari Doc')));
    gambarSaran(); gambarBar();
  }

  /* ---------- Baca dan putar ---------- */
  const polos = t => [ '*' + t.judul + '*' ].concat(t.isi.map(x => (x.j ? '\n*' + x.j + '*' : (x.d != null ? (x.n ? x.n + '. ' : '- ') + x.d : x.p).replace(/\*\*([^*]+)\*\*/g, '*$1*')))).join('\n');
  function baca(t) {
    const on = () => pilih().indexOf(t.id) >= 0, a = animasiTopik(t.id);
    const b = tombol(on() ? 'Batal pilih' : 'Pilih materi', () => { ganti(t.id); L.tutup(); }, { kelas: 'tb--utama' });
    const L = lembar(t.judul, [t.kurasi ? null : h('p', { class: 'awas' }, 'Belum dikurasi.'), a ? tombol('Putar animasi', () => { L.tutup('senyap'); putar(a, t.id); }, { ikon: 'main', kelas: 'ed-putar' }) : null, susunBacaan(t.isi)], { bentuk: 'laci', kaki: [tombol('Salin teks', () => salin(polos(t), t.judul + ' tersalin'), { ikon: 'salin' }), b] });
  }
  // Pilihan animasi diingat per topik: sisi dan luas perdarahan, tempat selang, dan seterusnya
  const catat = topik => D.anim[topik] || (D.anim[topik] = { o: {}, ikut: null });
  const pilihan = (a, A, topik) => rapikanPilihan(A, Object.assign({}, A.awal, a.awal && a.awal[topik], (D.anim[topik] || {}).o));
  const ikut = (a, topik) => { const x = D.anim[topik]; return x && x.ikut != null ? x.ikut : !a.khusus; };
  async function putar(a, topik, sesudah) {
    let A;
    try { A = (await a.muat()).default; } catch (e) { toast('Animasi tidak termuat. Periksa internet, lalu coba lagi.', { galat: true }); return; }
    if (S.terkunci || !kotak.isConnected) return;
    const P = pemutar(A, { dokter: true, navLuar: true, pilih: pilihan(a, A, topik), saatPilih: o => { catat(topik).o = o; simpan(); } }), t = T.find(x => x.id === topik);
    const L = lembar(a.nama, [P.el, sesudah ? null : h('div', { class: 'pils' },
      tombol('QR untuk keluarga', () => { if (pilih().indexOf(topik) < 0) pilih().push(topik); catat(topik).ikut = true; simpan(); L.tutup('senyap'); gambar(); tampilQR(); }, { ikon: 'qr' }),
      t ? tombol('Baca materi', () => { L.tutup('senyap'); baca(t); }, { ikon: 'edukasi' }) : null)],
    { bentuk: 'laci', kelas: 'lembar--an', kaki: [P.nav], saatTutup: () => { P.tutup(); if (sesudah) sesudah(); } });
  }

  /* ---------- QR ---------- */
  function tampilQR() {
    const ids = pilih().slice(), AN = animasiDari(ids), kode = h('div', { class: 'qr', role: 'img', 'aria-label': 'Kode QR materi edukasi' }, h('p', { class: 'kosong-besar' }, 'Menyiapkan QR…')), ikutan = h('div', { class: 'qr-an', hidden: !AN.length });
    const buka = h('a', { class: 'tb', target: '_blank', rel: 'noopener' }, ikon('luar'), h('span', null, 'Buka halaman')), cetak = h('a', { class: 'tb', target: '_blank', rel: 'noopener' }, ikon('cetak'), h('span', null, 'Versi cetak'));
    let url = tautan(ids), no = 0;
    async function segarkan() {
      const n = ++no, M = await Promise.all(AN.map(x => x.a.muat().then(m => m.default, () => null)));   // adegannya dimuat untuk tahu pilihannya
      if (n !== no || S.terkunci) return;
      const L = AN.map(({ a, topik }, i) => ({ a, topik, A: M[i], ada: !!M[i] && !!(M[i].opsi || []).length, ikut: ikut(a, topik), o: M[i] ? pilihan(a, M[i], topik) : {} }));
      // tanpa kode animasi, halaman keluarga memutar semua yang bukan khusus dengan gambar bawaannya
      const kd = L.every(x => x.ikut === !x.a.khusus && !(x.ikut && x.ada)) ? '' : kodeAnimasi(L.filter(x => x.ikut).map(x => [x.a.id, x.o]));
      url = tautan(ids, kd); buka.href = url; cetak.href = tautan(ids, kd, true);
      isi(ikutan, L.map(x => h('div', null,
        h('label', { class: 'centang' }, h('input', { type: 'checkbox', checked: x.ikut, onchange: () => { catat(x.topik).ikut = !x.ikut; simpan(); segarkan(); } }), h('span', { class: 'centang-t' }, 'Sertakan animasi ' + x.a.nama.charAt(0).toLowerCase() + x.a.nama.slice(1), x.ada && x.ikut ? h('small', null, x.A.opsi.map(q => q.l + ': ' + q.p.find(p => p[0] === x.o[q.k])[1].toLowerCase()).join(', ')) : null)),
        x.ada && x.ikut ? tombol('Ubah', () => putar(x.a, x.topik, segarkan), { kelas: 'tb--polos', label: 'Ubah gambar animasi ' + x.a.nama }) : null)));
      gambarQR(url).then(s => { if (n === no) isi(kode, s); }, () => { if (n === no) isi(kode, h('p', { class: 'kosong-besar' }, 'QR belum bisa dibuat. Salin linknya saja dulu.')); });
    }
    lembar('Tunjukkan ke keluarga pasien', h('div', { class: 'qr-isi' }, kode, h('ol', null, ids.map(i => h('li', null, nm(i)))), ikutan, h('p', { class: 'ket' }, 'Dipindai dengan kamera HP. Halaman materinya terbuka tanpa password.'), h('div', { class: 'pils' }, buka, cetak)), { kaki: [tombol('Salin link', () => salin(url, 'Link tersalin, bisa ditempel ke WhatsApp keluarga'), { ikon: 'salin', kelas: 'tb--utama' })] });
    segarkan();
  }

  /* ---------- Isi dari Doc ---------- */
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
