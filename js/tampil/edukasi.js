/* Edukasi: baca materinya sendiri, putar animasinya di depan keluarga, atau centang beberapa materi lalu tampilkan QR supaya bisa dibuka lagi di HP mereka.
   Ketuk judul = baca. Di HP bacaannya selayar penuh; di komputer muncul di kanan daftar, susunannya sama dengan halaman Alat. */
import { $, h, isi, ikon, tombol, toast, lembar, salin, susunBacaan, tombolBeranda, layarHP, pembatas } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { teksBed } from '../setelan.js';
import { ringkas } from '../mesin/catatan.js';
import { saranEdukasi, tautan, kategori, bagianTopik } from '../mesin/edukasi.js';
import { muatEdukasi, muatUlang, muatDiam } from '../awan.js';
import { normTeks, cap, tglText } from '../mesin/teks.js';
import { animasiTopik, animasiDari, kodeAnimasi } from '../animasi/daftar.js';
import { pemutar, rapikanPilihan } from '../animasi/pemutar.js';
import { gambarQR } from '../qr.js';
import { guidelineTopik } from '../data/sambung.js';

const ADA_ANIMASI = '_an';   // saringan "Ada animasi" di deretan bidang
export function buat(arg) {
  const D = S.data, cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari materi, mis. diare', 'aria-label': 'Cari materi', autocomplete: 'off', enterkeyhint: 'search' }), kotak = h('div', { class: 'ed-isi' }), daftar = h('div', { class: 'al-daftar' }), rinci = h('section', { class: 'al-rinci', 'aria-live': 'off' }), bar = h('div', { class: 'ed-bar', hidden: true }), saran = h('div', { class: 'ed-saran', hidden: true });
  let T = null, per = '', galat = '', memuat = false, kat = '', kini = arg || '', gulir = 0, GL = null;   // kini: kode topik yang dibaca, GL: judul kartu guideline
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
      h('label', { class: 'ed-cek', title: 'Pilih untuk QR' }, h('input', { type: 'checkbox', checked: on, 'aria-label': 'Pilih ' + t.judul + ' untuk QR', onchange: () => ganti(t.id) })),
      h('a', { class: 'al-a ed-a', href: '#edukasi-' + t.id, 'aria-current': kini === t.id ? 'page' : null }, h('span', null, h('b', null, t.judul), h('small', null, t.ringkas), belum !== T.length && !t.kurasi ? h('em', null, 'belum dikurasi') : null)),
      a ? h('button', { type: 'button', class: 'ed-main', 'aria-label': 'Putar animasi ' + a.nama, title: 'Putar animasi', onclick: () => putar(a, t.id) }, ikon('main')) : null);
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
  function gambarBaca() {
    const t = T && T.find(x => x.id === kini), a = t && animasiTopik(t.id), G = t && GL ? guidelineTopik(t.id).filter(k => GL.has(k)) : [], jd = h('h2', { tabindex: '-1' }, t ? t.judul : T ? 'Tidak ditemukan' : 'Memuat materi…');
    isi(rinci, h('div', { class: 'al-kop' }, h('a', { class: 'tb tb--ikon tb--polos al-balik', href: '#edukasi', 'aria-label': 'Semua materi' }, ikon('kiri')), jd, h('a', { class: 'tb tb--ikon tb--polos al-tutup', href: '#edukasi', 'aria-label': 'Tutup ' + jd.textContent, title: 'Tutup, kembali ke daftar' }, ikon('tutup'))),
      t ? h('article', { class: 'ed-baca' },
        t.kurasi ? null : h('p', { class: 'awas' }, 'Belum dikurasi.'),
        h('div', { class: 'pils' }, a ? tombol('Putar animasi', () => putar(a, t.id), { ikon: 'main' }) : null, tombol('QR untuk keluarga', () => beriQR(t.id), { ikon: 'qr' }), tombol('Salin teks', () => salin(polos(t), t.judul + ' tersalin'), { ikon: 'salin' })),
        G.length ? h('div', { class: 'ed-gl' }, h('p', { class: 'ket' }, 'Guideline terkait, untuk dokter'), h('ul', null, G.map(k => h('li', null, h('a', { href: '#kartu-' + k }, GL.get(k)))))) : null,
        h('div', { class: 'ed-teks' }, bagianTopik(t).map(b => h('section', { class: b.bahaya ? 'ed-segera' : null }, b.judul ? h('h3', null, b.bahaya ? ikon('awas') : null, b.judul) : null, susunBacaan(b.isi)))))
        : T ? h('p', { class: 'kosong-besar' }, 'Materi ini tidak ada di Doc. ', h('a', { href: '#edukasi' }, 'Lihat semua')) : galat ? h('p', { class: 'kosong-besar' }, galat, h('button', { type: 'button', class: 'taut', onclick: mulai }, 'Coba lagi')) : null);
    return jd;
  }
  function buka(kode) {
    const dulu = kini, hp = layarHP(), wadah = hp ? $('#isi') : daftar;
    if (kode && !el.dataset.arg) gulir = wadah.scrollTop;   // letak daftar diingat, supaya kembali ke tempat yang sama
    kini = kode || '';
    el.dataset.arg = kini ? '1' : '';
    gambar();
    if (!kini) {
      isi(rinci); wadah.scrollTop = gulir;
      const asal = dulu && $('.ed-a[href="#edukasi-' + dulu + '"]', kotak);
      if (asal) asal.focus({ preventScroll: true });
      return;
    }
    const jd = gambarBaca(), on = $('.ed-a[aria-current]', kotak);
    if (on && !hp) on.scrollIntoView({ block: 'nearest' });
    (hp ? $('#isi') : rinci).scrollTop = 0;
    jd.focus({ preventScroll: true });
  }
  const beriQR = id => { if (pilih().indexOf(id) < 0) { pilih().push(id); simpan(); gambar(); } tampilQR(); };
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
      tombol('QR untuk keluarga', () => { catat(topik).ikut = true; simpan(); L.tutup('senyap'); beriQR(topik); }, { ikon: 'qr' }),
      t && kini !== topik ? h('a', { class: 'tb', href: '#edukasi-' + topik, onclick: () => L.tutup('senyap') }, ikon('edukasi'), h('span', null, 'Baca materi')) : null)],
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
    if (kotak.isConnected) { gambar(); if (kini) gambarBaca(); }
  }
  const pasang = x => { T = x.topik; per = x.per; if (S.terkunci || !kotak.isConnected) return; D.edu = D.edu.filter(id => T.some(t => t.id === id)); gambar(); if (kini) gambarBaca(); };
  function mulai() {
    galat = '';
    muatEdukasi().then(x => { pasang(x); return muatDiam(); }, () => { galat = 'Materi tidak termuat. '; if (kotak.isConnected) { gambar(); if (kini) gambarBaca(); } }).then(x => { if (x) pasang(x); });
  }
  cari.addEventListener('input', gambar);
  isi(daftar, h('div', { class: 'ed-atas' }, cari, saran), kotak);
  const badan = h('div', { class: 'al-badan' }, daftar);
  badan.append(pembatas(badan, 'edukasi', { awal: 0.36, kiri: 270, kanan: 380, label: 'Lebar daftar materi' }), rinci);
  const el = h('section', { class: 'hl hl--sakura al ed' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Edukasi')), badan, bar);
  // judul kartu guideline, untuk sambungan di tiap materi
  import('./kartu.js').then(m => m.daftarKartu()).then(K => { GL = new Map(K.filter(k => k.jenis === 'tabel').map(k => [k.kode, k.judul])); if (kini && !S.terkunci && el.isConnected) gambarBaca(); }, () => {});
  return { el, arahkan: buka, masuk() { buka(arg); mulai(); } };
}
