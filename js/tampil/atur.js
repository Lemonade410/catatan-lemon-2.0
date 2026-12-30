/* Atur: nama, tampilan, template, lapor bayi, pindahan dari Catatan Lemon lama, dan data di perangkat. */
import { h, isi, ikon, tombol, toast, lembar, tanya, papan, pilihan, medan, centang, lipat, salin, tombolBeranda } from '../ui.js';
import { S, hapusSemua, pulihkan, terakhirEdit } from '../simpan.js';
import { setelan, simpanSetelan, HURUF, MAKS_TPL, idTpl, tplById, tplBawaan, kodePindah, terimaKode } from '../setelan.js';
import { JENIS } from '../data/template.js';
import { PF_SET, BAWAAN as BAYI } from '../mesin/bayi.js';
import { luarRefT, luarKet } from '../mesin/lab.js';
import { clean, numv, satuBaris } from '../mesin/teks.js';
import { SRC } from '../data/sumber.js';
import { awan, saatAwan } from '../awan.js';
import { nomorVersi } from '../versi.js';
import { jamHapus } from './beranda.js';
import { lupakanJejak } from './cppt.js';
import { kunci } from '../main.js';

const bagian = (id, judul, ket, ...x) => h('section', { class: 'at', id: 'atur-' + id }, h('h2', null, judul), ket ? h('p', { class: 'ket' }, ket) : null, x);
export function buat() {
  let p = null;
  const teks = (l, get, set, o) => medan(p, l, get, v => set(satuBaris(v)), Object.assign({ kelas: 'medan--penuh' }, o));
  /* ---------- Template ---------- */
  const tpl = h('div', { class: 'tumpuk' });
  function gambarTpl() {
    const T = setelan.tpl;
    isi(tpl, Object.keys(JENIS).map(j => { const L = T.list.filter(t => t.jenis === j); return L.length ? h('section', null, h('h3', null, JENIS[j]), h('ul', { class: 'tpl' }, L.map(t => h('li', null, h('button', { type: 'button', class: 'menu-b', onclick: () => ubahTpl(t) }, h('span', null, h('b', null, t.nama), h('small', null, t.id === T.def ? 'Isi awal tiap bed baru' : t.ket || clean(t.isi).split('\n').slice(0, 2).join(', ').slice(0, 90))), ikon('pena')))))) : null; }),
      h('div', { class: 'pils' }, tombol('Template baru', () => { if (T.list.length >= MAKS_TPL) { toast('Maksimal ' + MAKS_TPL + ' template'); return; } ubahTpl(null); }, { ikon: 'sisip' }), tombol('Kembalikan bawaan yang hilang', () => { const ada = new Set(T.list.map(t => t.id)), L = tplBawaan().filter(t => !ada.has(t.id)); if (!L.length) { toast('Semua template bawaan masih ada'); return; } L.forEach(t => T.list.push(t)); simpanSetelan(); gambarTpl(); toast(L.length + ' template bawaan dikembalikan'); }, { kelas: 'tb--polos' })));
  }
  function ubahTpl(t) {
    const nm = h('input', { id: 'tp-n', class: 'in', type: 'text', maxlength: '60', value: t ? t.nama : '', placeholder: 'mis. Konsul anak' }), x = h('textarea', { id: 'tp-i', class: 'in in--tpl', rows: '14', spellcheck: 'false', autocapitalize: 'off', value: t ? t.isi : '' }), galat = h('p', { class: 'galat', role: 'alert' });
    const q = { jenis: t ? t.jenis : 'pf', bag: t ? t.bag || null : 'O', def: t ? t.id === setelan.tpl.def : false }, pp = papan();
    const D = lembar(t ? 'Ubah template' : 'Template baru', h('div', { class: 'satu-kolom' }, h('label', { for: 'tp-n' }, 'Nama'), nm,
      pilihan(pp, 'Jenis', Object.keys(JENIS).map(j => ({ l: JENIS[j], v: j })), () => q.jenis, v => { q.jenis = v; if (v === 'catatan') q.bag = null; else q.def = false; }, { wajib: true }),
      pilihan(pp, 'Disisipkan ke bagian', ['S', 'O', 'P', 'plan'].map(b => ({ l: b, v: b })), () => q.bag, v => { q.bag = v; }, { bila: () => q.jenis !== 'catatan', ket: 'Kosongkan supaya disisipkan di posisi kursor.' }),
      centang(pp, 'Pakai sebagai isi awal tiap bed baru', () => q.def, v => { q.def = v; }, { bila: () => q.jenis === 'catatan' }),
      h('label', { for: 'tp-i' }, 'Isi'), x, h('p', { class: 'ket' }, 'Judul bagian ditulis di barisnya sendiri: dengan:, S:, O:, P:, plan:. Titik tiga (...) jadi isian yang bisa dilompati. {waktu} diganti pagi/siang/sore/malam, {nama} diganti nama di atas.'), galat), { bentuk: 'laci', kaki: [
      t ? tombol('Hapus', () => { if (setelan.tpl.list.filter(z => z.jenis === 'catatan').length < 2 && t.jenis === 'catatan') { galat.textContent = 'Ini satu-satunya isi catatan. Buat yang lain dulu sebelum menghapusnya.'; return; } const i = setelan.tpl.list.findIndex(z => z.id === t.id), dd = setelan.tpl.def; if (i < 0) { D.tutup(); return; } const x0 = setelan.tpl.list.splice(i, 1)[0]; if (dd === t.id) setelan.tpl.def = setelan.tpl.list.find(z => z.jenis === 'catatan').id; simpanSetelan(); D.tutup(); gambarTpl(); toast('Template dihapus', { aksi: { label: 'Urungkan', fn: () => { if (!tplById(x0.id)) setelan.tpl.list.splice(i, 0, x0); setelan.tpl.def = dd; simpanSetelan(); if (tpl.isConnected) gambarTpl(); } } }); }, { ikon: 'hapus', kelas: 'tb--bahaya' }) : null,
      tombol('Simpan', () => {
        const v = x.value.replace(/\r\n?/g, '\n').replace(/\s+$/, '');
        if (!clean(v)) { galat.textContent = 'Isi template masih kosong.'; x.focus(); return; }
        if (t && t.id === setelan.tpl.def && q.jenis !== 'catatan') { galat.textContent = 'Template ini dipakai sebagai isi awal bed baru. Pilih isi awal lain dulu.'; return; }
        const ada = t && tplById(t.id), o = ada || { id: t ? t.id : idTpl(), ket: t ? t.ket : '' };
        o.nama = satuBaris(nm.value).slice(0, 60) || 'Tanpa nama'; o.jenis = q.jenis; o.isi = v.slice(0, 20000);
        if (q.bag) o.bag = q.bag; else delete o.bag;
        if (!ada) setelan.tpl.list.push(o);
        if (q.def) setelan.tpl.def = o.id;
        simpanSetelan(); D.tutup(); gambarTpl(); toast('Template disimpan');
      }, { kelas: 'tb--utama' })] });
  }
  /* ---------- Pindahan ---------- */
  const kode = h('textarea', { class: 'in in--panjang', rows: '3', spellcheck: 'false', 'aria-label': 'Kode pindahan', placeholder: 'Tempel kode di sini' }), kGalat = h('p', { class: 'galat', role: 'alert' });
  const pindah = [h('div', { class: 'pils' }, tombol('Salin kode', () => salin(kodePindah(), 'Kode pengaturan dan template tersalin'), { ikon: 'salin' })), kode, kGalat,
    h('div', { class: 'pils' }, tombol('Terapkan kode', () => { kGalat.textContent = ''; const r = terimaKode(clean(kode.value)); if (!r) { kGalat.textContent = clean(kode.value) ? 'Kode tidak dikenali. Salin ulang seluruh kodenya.' : 'Tempel kodenya dulu.'; kode.focus(); return; } kode.value = ''; gambar(); toast(r); }, { kelas: 'tb--utama' }))];
  /* ---------- Data ---------- */
  const status = h('p', { class: 'ket', role: 'status' }), nomor = h('p', { class: 'ket', hidden: true });
  nomorVersi().then(v => { if (v) { nomor.hidden = false; nomor.textContent = 'Versi aplikasi ' + v; } });
  const kabar = () => { status.textContent = { menunggu: 'Menghubungi akun…', tidak: 'Pengaturan dan template tersimpan di perangkat ini saja. Untuk memindahkannya ke perangkat lain, pakai “Salin kode” di atas.', sama: 'Pengaturan dan template tersimpan di akun claude.ai, jadi sama di HP dan komputer.', menyimpan: 'Menyimpan pengaturan ke akun…', siap: 'Tersambung ke akun claude.ai. Pengaturan ikut tersimpan di sana begitu ada yang diubah.', gagal: 'Belum bisa menyimpan ke akun. Pengaturan tetap aman di perangkat ini.', besar: 'Template terlalu panjang untuk disimpan di akun (batas 250 KB). Pengaturan tetap aman di perangkat ini.' }[awan.status]; };
  let lepas = null;
  const isiEl = h('div', { class: 'at-isi' });
  function gambar() {
    p = papan(() => simpanSetelan());
    const s = setelan, B = s.bayi, G = s.gizi, bb = i => ['BB/U ' + ['gizi buruk di bawah', 'gizi kurang di bawah', 'gizi lebih di atas'][i], () => String(G.ambang[i]), v => { const n = numv(v); if (n != null && n > 0 && n < 300) { const a = G.ambang.slice(); a[i] = n; if (a[0] < a[1] && a[1] < a[2]) G.ambang = a; } }];
    const ref = Object.keys(s.labRef).filter(k => s.labRef[k].length);
    isi(isiEl,
      bagian('nama', 'Nama', 'Dipakai di kalimat “ini dengan …” pada konsul dan lapor bayi.', teks('Nama di konsul', () => s.nama, v => { s.nama = v; }, { contoh: 'mis. dr. Lemon', maks: 80 })),
      bagian('tampilan', 'Tampilan', null, pilihan(p, 'Tema', [{ l: 'Ikut perangkat', v: 'ikut' }, { l: 'Terang', v: 'terang' }, { l: 'Gelap', v: 'gelap' }], () => s.tema, v => { s.tema = v; }, { wajib: true }), pilihan(p, 'Huruf catatan', HURUF.map(x => cap1(x[0])), () => s.huruf, v => { s.huruf = v; }, { wajib: true }), centang(p, 'Kelopak sakura di beranda', () => s.kelopak, v => { s.kelopak = v; })),
      bagian('template', 'Template', 'Isi awal catatan, dan potongan yang bisa disisipkan dari tombol Sisip.', tpl),
      bagian('bayi', 'Lapor bayi', null, teks('Nama khusus lapor bayi', () => B.nama, v => { B.nama = v; }, { contoh: s.nama || 'sama dengan nama di konsul' }), teks('Nama RS', () => B.rs, v => { B.rs = v; }, { contoh: 'ditulis setelah lokasi lahir' }), teks('Salam', () => B.salam, v => { B.salam = v; }, { contoh: BAYI.salam }), teks('Penutup', () => B.penutup, v => { B.penutup = v; }, { contoh: BAYI.penutup }), centang(p, 'Tulis “ini dengan (nama)” di salam', () => B.kenal, v => { B.kenal = v; }),
        lipat('Pemeriksaan fisik bawaan', false, PF_SET.map(q => teks(q[1], () => B.pf[q[0]] || '', v => { if (v) B.pf[q[0]] = v; else delete B.pf[q[0]]; }, { contoh: q[2] })))),
      bagian('hitungan', 'Hitungan', null, h('div', { class: 'data' }, [0, 1, 2].map(i => { const q = bb(i); return medan(p, q[0], q[1], q[2], { satuan: '%', mode: 'decimal' }); })), h('p', { class: 'ket' }, 'Batas persen median CDC untuk skrining gizi. Bawaan 60, 80, dan 120.'),
        ref.length ? lipat('Nilai normal lab luar yang terkumpul', false, h('ul', { class: 'tpl' }, ref.map(k => s.labRef[k].map(e => h('li', { class: 'ref' }, h('span', null, h('b', null, k), ' ' + luarRefT(e.ref, e.unit), h('small', null, luarKet(e))), tombol('', () => { s.labRef[k] = s.labRef[k].filter(z => z !== e); if (!s.labRef[k].length) delete s.labRef[k]; simpanSetelan(); gambar(); }, { ikon: 'tutup', judul: 'Hapus nilai normal ' + k, kelas: 'tb--polos' })))))) : null),
      bagian('pindah', 'Pindahkan pengaturan', 'Kode ini berisi pengaturan dan template, tanpa data pasien. Kode dari Catatan Lemon lama juga diterima: tekan “Salin kode” di menu Template atau di Pengaturan sana, lalu tempel di sini.', pindah),
      bagian('data', 'Data di perangkat ini', 'Catatan pasien, lapor bayi, dan tugas disimpan terenkripsi di perangkat ini saja dan tidak pernah dikirim ke mana pun. Terhapus sendiri 12 jam setelah terakhir diedit, yaitu pukul ' + jamHapus(terakhirEdit()) + '.', status,
        h('div', { class: 'pils' }, tombol('Kunci sekarang', () => kunci(''), { ikon: 'kunci' }), tombol('Hapus semua catatan', () => tanya('Hapus semua catatan?', 'Semua bed, lapor bayi, dan tugas di perangkat ini dihapus. Pengaturan dan template tetap ada.', 'Hapus semua', () => { const lama = hapusSemua(); lupakanJejak(); dispatchEvent(new Event('lemon:tugas')); toast('Semua catatan dihapus', { aksi: { label: 'Urungkan', fn: () => { if (S.terkunci) return; pulihkan(lama); dispatchEvent(new Event('lemon:tugas')); } } }); }, { bahaya: true }), { ikon: 'hapus', kelas: 'tb--bahaya' }),
          h('claude-share', { hidden: true }, tombol('Bagikan aplikasi', null, { ikon: 'luar' }))), nomor),   // tombol bagikan tampil hanya bila claude.ai menyediakannya
      bagian('sumber', 'Rumus dan sumber', 'Kalau protokol RS berbeda, ikuti protokol RS.', lipat('Daftar rumus, ambang, dan rujukan', false, SRC.map(x => h('section', { class: 'src' }, h('h3', null, x.t), h('p', null, x.d), h('ul', { class: 'polos' }, x.r.map(r => h('li', null, r))))))),
      bagian('pintasan', 'Pintasan papan ketik', null, h('dl', { class: 'tabel-gl' }, [['Ctrl + Enter', 'Salin konsul WA'], ['Ctrl + Shift + Enter', 'Salin SOAP'], ['Alt + panah bawah atau atas', 'Isian kosong berikutnya atau sebelumnya'], ['Ctrl + Z, Ctrl + Shift + Z', 'Urungkan, ulangi'], ['riw. poli lalu Enter', 'Kerangka riwayat poli']].map(x => h('div', null, h('dt', null, x[0]), h('dd', null, x[1]))))));
    gambarTpl(); kabar();
  }
  const el = h('section', { class: 'hl hl--pudar atr' }, h('header', { class: 'kop' }, tombolBeranda(), h('h1', null, 'Atur')), isiEl);
  gambar();
  return { el, masuk() { lepas = saatAwan(kabar); }, keluar() { if (lepas) lepas(); },
    // pengaturan baru datang dari akun: digambar ulang, kecuali sedang ada yang diketik di halaman ini
    saatSetelan(dari) { if (dari !== 'awan') return; const a = document.activeElement; if (a && isiEl.contains(a) && /^(?:INPUT|TEXTAREA)$/.test(a.tagName)) { p.segar(); gambarTpl(); } else gambar(); } };
}
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);
