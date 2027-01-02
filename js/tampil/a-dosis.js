/* Obat dan dosis: dewasa dan anak, dihitung menurut BB dan usia pasien, dengan sumber di tiap obatnya. */
import { h, isi, ikon, taruh, dataPasien, kolomData, ketData, papan, isian, numv, salin, lipat } from './alat-pakai.js';
import { OBAT, SUMBER_OBAT } from '../data/obat.js';
import { FORNAS, FORNAS_SUMBER } from '../data/fornas.js';
import { NAMA_FORNAS } from '../data/fornas-nama.js';
import { hitungAnak, rumusAnak, hitungDewasa, slugObat, pasangFornas } from '../mesin/obat.js';
import { kalkulator, daftarSediaan } from './kalk-obat.js';
import { normTeks } from '../mesin/teks.js';
import { umurTeks } from '../mesin/ttv.js';
import { BB_MAKS } from '../mesin/bb.js';

const KELOMPOK = [['darurat', 'Darurat'], ['nyeri', 'Nyeri, demam'], ['antibiotik', 'Antibiotik'], ['cerna', 'Cerna'], ['napas', 'Napas'], ['alergi', 'Alergi, steroid'], ['saraf', 'Saraf, jiwa'], ['jantung', 'Jantung, TD'], ['darah', 'Darah'], ['gula', 'Gula, hormon'], ['cairan', 'Elektrolit, vitamin'], ['virus', 'Virus, jamur, parasit'], ['obgyn', 'Obstetri'], ['bius', 'Anestesi'], ['kulit', 'Kulit'], ['mata', 'Mata, THT'], ['kemih', 'Prostat, kemih'], ['vaksin', 'Vaksin, serum'], ['kanker', 'Kanker, imun'], ['lain', 'Diagnostik, gigi, lain']];
const SINGKATAN = [['AF', 'fibrilasi atrium'], ['AKI', 'cedera ginjal akut'], ['aPTT', 'waktu tromboplastin parsial teraktivasi'], ['CrCl', 'klirens kreatinin, mL/menit'], ['DVT', 'trombosis vena dalam'], ['HIT', 'trombosit turun karena heparin'], ['IKP', 'intervensi koroner perkutan'], ['INR', 'ukuran efek warfarin'], ['IO', 'intraoseus'], ['KAD', 'ketoasidosis diabetik'], ['MAOI', 'penghambat monoamin oksidase'], ['MSD, MSF, RCH, PCH', 'nama sumber: MSD Manual, Médecins Sans Frontières, RS anak Melbourne dan Perth'], ['NYHA', 'kelas gagal jantung I–IV'], ['OAINS', 'antiinflamasi nonsteroid'], ['PCC', 'konsentrat kompleks protrombin'], ['PGK', 'penyakit ginjal kronik'], ['PPI', 'penghambat pompa proton'], ['RSI', 'intubasi cepat'], ['SJS', 'sindrom Stevens-Johnson'], ['SKA', 'sindrom koroner akut'], ['STEMI, NSTE-ACS', 'SKA dengan atau tanpa elevasi ST'], ['SVT', 'takikardia supraventrikular'], ['TIK', 'tekanan intrakranial'], ['VF/pVT', 'fibrilasi ventrikel, takikardia ventrikel tanpa nadi'], ['WPW', 'sindrom Wolff-Parkinson-White']];
const NAMA_K = Object.fromEntries(KELOMPOK);
/* Obat yang sudah disusun (obat.js) ditambah obat FORNAS 2026 yang belum disusun. Yang belum disusun hanya membawa isi FORNAS-nya. */
const PF = pasangFornas(OBAT, FORNAS, NAMA_FORNAS);
const SEMUA = OBAT.map(o => Object.assign({ fr: PF.pas.get(o.n) || null }, o)).concat(PF.sisa.map(f => ({ n: f.n, k: f.k, fr: [f], baru: 1 }))).sort((x, y) => x.n.localeCompare(y.n, 'id'));
const teksFornas = fr => (fr || []).map(f => f.e.map(e => e[0].replace(/^[\d.]+ /, '') + ' ' + e[2]).join(' ')).join(' ');
const DAFTAR = SEMUA.map(o => ({ o, slug: slugObat(o.n), a: normTeks(o.n), b: normTeks(o.n + ' ' + (o.al || '')), c: normTeks([o.n, o.al, NAMA_K[o.k], (o.i || []).map(x => x[0]).join(' '), (o.d || []).map(d => d[0]).join(' '), (o.a || []).map(x => x.r).join(' '), teksFornas(o.fr)].join(' ')) }));
export const sediaanObat = o => daftarSediaan((o.fr || []).flatMap(f => f.e.flatMap(e => e[3].map(x => (typeof x === 'string' ? x : x[0])))).concat(o.s ? o.s.split(/,\s*/) : []));
export const JUMLAH = { semua: SEMUA.length, baru: PF.sisa.length, fornas: FORNAS.length };

/* Urutan hasil cari: namanya diawali kata itu, lalu nama atau merek lain, lalu keperluannya */
export function cariObat(teks) {
  const q = normTeks(teks).trim();
  if (!q) return DAFTAR;
  const w = q.split(' '), semua = t => w.every(x => t.indexOf(x) >= 0), awal = t => w.every(x => t.indexOf(' ' + x) >= 0);
  const nilai = d => (d.a.indexOf(' ' + q) === 0 ? 0 : awal(d.b) ? 1 : semua(d.b) ? 2 : awal(d.c) ? 3 : 9);
  return DAFTAR.map(d => [nilai(d), d]).filter(x => x[0] < 9).sort((x, y) => x[0] - y[0]).map(x => x[1]);
}
// Anak bila usia <18 tahun; usia kosong tetapi BB kecil juga dianggap anak
export const caraObat = (bb, umur) => (umur != null ? (umur < 216 ? 'anak' : 'dewasa') : bb > 0 && bb < 35 ? 'anak' : 'semua');
const hasilAnak = r => r.t + (r.ml && r.ml.length ? ' = ' + r.ml[0] : '');
// Satu baris kecil di bawah nama obat
export function ringkasObat(o, cara, bb, umur) {
  if (cara === 'anak') {
    if (!o.a) return o.d ? 'belum ada dosis anak' : 'indikasi dan dosis belum bersumber';
    const L = o.a.map(x => [x, hitungAnak(x, bb, umur)]).filter(x => !x[1].luar);
    if (!L.length) return 'di luar usia atau BB di sumber';
    return L[0][0].r + ': ' + (L[0][1].t ? hasilAnak(L[0][1]) : rumusAnak(L[0][0]));
  }
  if (!o.d && !o.a) return 'indikasi dan dosis belum bersumber';
  const u = cara === 'dewasa' ? '' : 'dewasa, ';   // pasiennya belum jelas dewasa atau anak: disebut, supaya dosis dewasa tidak terbaca untuk anak
  return o.d ? u + o.d[0][0] + ': ' + o.d[0][1] : 'anak, ' + o.a[0].r + ': ' + (o.a[0].t || rumusAnak(o.a[0]) || o.a[0].usia && o.a[0].usia[0][2] || '');
}
const bbSah = D => { const v = numv(D.get('bb')); return v > 0 && v <= BB_MAKS ? v : null; };
// Untuk hasil cari di halaman Alat dan laci Sisip: baris kecilnya memakai BB dan usia pasien yang sama dengan alat ini
export function peringkas(ctx) { const D = dataPasien(ctx), bb = bbSah(D), u = D.umur, cara = caraObat(bb, u); return o => ringkasObat(o, cara, bb, u); }
const RUTE = /\b(oral|IV pelan|IV\/IM\/IO|IV\/IM|IV\/IO|IM\/SC|SC\/IM|IV|IM|SC|sublingual|rektal|bukal\/intranasal|intranasal|nebul)\b/i;
const rute = r => { const m = RUTE.exec(r); return m ? ' ' + (/^[A-Z]{2}/.test(m[1]) ? m[1] : m[1].toLowerCase()) : ''; };
const TIDAK = /^(?:Jangan|Tidak|sama dengan)/i;

export function buat(ctx) {
  const st = isian(ctx, 'dosis', { q: '', kel: '' }), D = dataPasien(ctx), p = papan(ctx.simpan), buka = new Set();
  if (ctx.obat) { const d = DAFTAR.find(x => x.slug === ctx.obat); if (d) { st.q = d.o.n; st.kel = ''; buka.add(d.o.n); } }   // dibuka dari tautan satu obat
  const kotak = h('div', { class: 'ob' }), kabar = h('p', { class: 'luar-layar', role: 'status' });
  const cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari obat, merek, atau keperluan', 'aria-label': 'Cari obat', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', value: st.q });
  cari.addEventListener('input', () => { st.q = cari.value; ctx.simpan(); gambar(); });
  const pils = h('div', { class: 'pils pils--geser', role: 'group', 'aria-label': 'Kelompok obat' }, [['', 'Semua']].concat(KELOMPOK).map(([id, l]) => { const b = h('button', { type: 'button', class: 'pil pil--kecil', onclick: () => { st.kel = st.kel === id ? '' : id; ctx.simpan(); tandai(); gambar(); } }, l); b.dataset.k = id; return b; }));
  const tandai = () => { for (const b of pils.children) b.setAttribute('aria-pressed', (st.kel || '') === b.dataset.k ? 'true' : 'false'); };

  // Tombol kecil di kanan baris: masuk ke P bila ada bed, selain itu disalin
  const pakai = (o, r, teks) => {
    const t = o.n.replace(/ \(.*\)$/, '') + rute(r) + ' ' + teks;
    return ctx.masuk ? h('button', { type: 'button', class: 'ob-pakai', 'aria-label': 'Masukkan ' + t + ' ke P', title: 'Masukkan ke P', onclick: () => ctx.masuk('P', [t], o.n) }, ikon('sisip', 18)) : h('button', { type: 'button', class: 'ob-pakai', 'aria-label': 'Salin ' + t, title: 'Salin', onclick: () => salin(t, o.n + ' tersalin') }, ikon('salin', 18));
  };
  const brs = (label, nilai, kecil, tb, em) => h('li', { class: tb ? null : 'ob-tanpa' }, h('div', null, h('span', { class: 'ob-l' }, label), h('p', { class: 'ob-v' }, nilai, em ? h('em', null, em) : null), kecil.filter(Boolean).map(t => h('p', { class: 'ket' }, t))), tb);
  const dewasa = (o, bb) => h('ul', { class: 'ob-b' }, o.d.map(d => { const H = d[2] && bb > 0 && bb >= 30 ? hitungDewasa(d[2], bb) : null; return brs(d[0], d[1], [H && 'BB ' + String(bb).replace('.', ',') + ' kg: ' + H.join('; '), d[3] != null ? kecilSumber(d[3]) : null], pakai(o, d[0], d[1] + (H ? ' (BB ' + String(bb).replace('.', ',') + ' kg: ' + H.join('; ') + ')' : ''))); }));
  function anak(o, bb, u, hitung) {
    const R = o.a.map(x => [x, hitung ? hitungAnak(x, bb, u) : { no: '' }]), L = R.filter(x => !x[1].luar);
    return [hitung && !L.length ? h('p', { class: 'ket' }, 'Usia atau BB ini di luar yang tertulis di sumber. Dosis di bawah untuk usia lain.') : null, h('ul', { class: 'ob-b' }, (L.length ? L : R).map(([x, r]) => {
      const rumus = rumusAnak(x), tabel = x.usia ? x.usia.map((q, i) => (q[1] > 9000 ? '≥' + thn(q[0]) : i ? thn(q[0]) + '–<' + thn(q[1]) : '<' + thn(q[1])) + ' ' + q[2]).join('; ') : x.pita ? x.pita.map((q, i) => (q[0] > 9000 ? (x.sd ? '>' : '≥') + kg(x.pita[i - 1][0]) : (x.sd ? '≤' : '<') + kg(q[0])) + ' ' + q[1]).join('; ') : '';
      const besar = r.t ? r.t + (x.h ? ', ' + x.h : '') : (x.t || rumus || tabel) + (x.h ? ', ' + x.h : '');
      const kecil = [r.ml && r.ml.length ? '= ' + r.ml.join(' atau ') : '', [r.t && !x.t && !(r.t === x.lain) ? rumus || tabel : '', x.k].filter(Boolean).join('; '), r.no ? 'Dihitung setelah ' + r.no.replace('isi ', '') + ' diisi' : ''];
      return brs(x.r, besar, kecil, r.t && !TIDAK.test(r.t) ? pakai(o, x.r, hasilAnak(r) + (x.h ? ', ' + x.h : '')) : null, r.kena ? 'kena batas' : null);
    }))];
  }
  const kg = v => String(v).replace('.', ',') + ' kg', thn = m => (m < 24 && m % 12 ? m + ' bln' : m / 12 + ' th');
  const tautan = i => { const s = SUMBER_OBAT[i]; return !s ? null : !s[1] ? s[0] : s[1][0] === '#' ? h('a', { href: s[1] }, s[0]) : h('a', { href: s[1], target: '_blank', rel: 'noopener' }, s[0]); };
  const kecilSumber = i => (i == null ? null : h('small', { class: 'ob-sb' }, 'sumber: ', tautan(i)));
  // Indikasi dari sumber: [[indikasi, nomor sumber], …]
  const indikasi = o => (o.i ? h('section', null, h('h3', null, 'Indikasi'), h('ul', { class: 'ob-ind' }, o.i.map(x => h('li', null, x[0], ' ', kecilSumber(x[1]))))) : null);
  const TANDA = { P: 'program Kemenkes', Ca: 'terapi kanker', '*': 'bisa rujuk balik' };
  function fornas(o) {
    if (!o.fr) return h('p', { class: 'ket' }, 'Tidak ditemukan di teks FORNAS 2026.');
    return h('details', { class: 'ob-lain ob-fornas' }, h('summary', null, 'FORNAS 2026'), o.fr.map(f => [
      f.t ? h('p', { class: 'ket' }, 'Tanda: ' + f.t.match(/Ca|P|\*/g).map(x => TANDA[x]).join(', ') + '.') : null,
      f.e.map(e => h('div', { class: 'ob-fe' }, h('p', null, h('b', null, e[0]), ' · hal ' + e[1]), e[2] ? h('p', null, e[2]) : null,
        h('ul', null, e[3].map(x => h('li', null, typeof x === 'string' ? x : [x[0], h('br'), h('small', null, x[1])])))))]),
      h('p', { class: 'ket' }, 'Disalin otomatis dari PDF ', FORNAS_SUMBER[0], '. Tanda air di PDF bisa membuat kata tertukar: cek halamannya bila ragu.'));
  }
  // Farmakodinamik dan farmakokinetik dimuat saat dibuka, supaya daftar obat tetap ringan
  let FK = null;
  function farmako(o) {
    const isiF = h('div'), el = h('details', { class: 'ob-lain' }, h('summary', null, 'Farmakologi singkat'), isiF);
    const tulis = () => { const x = FK[slugObat(o.n)]; isi(isiF, x ? [h('p', null, h('b', null, 'Farmakodinamik: '), x[0]), h('p', null, h('b', null, 'Farmakokinetik: '), x[1]), h('p', { class: 'ket' }, 'Sumber: ', x[2].map((i, k) => [k ? '; ' : '', tautan(i)]))] : h('p', { class: 'ket' }, 'Belum bersumber.')); };
    el.addEventListener('toggle', () => { if (!el.open || isiF.firstChild) return; if (FK) tulis(); else import('../data/obat-farmako.js').then(m => { FK = m.FARMAKO; tulis(); }, () => isi(isiF, h('p', { class: 'ket' }, 'Gagal dimuat. Coba lagi saat ada sinyal.'))); });
    return el;
  }
  const stK = isian(ctx, 'kalk', {});
  function kalk(o) {
    const L = sediaanObat(o);
    const tempat = h('div'), el = h('details', { class: 'ob-lain ob-kalk' }, h('summary', null, 'Kalkulator obat'), tempat);
    el.addEventListener('toggle', () => {
      if (!el.open || tempat.firstChild) return;
      const k = slugObat(o.n), q = papan(ctx.simpan), nama = o.n.replace(/ \(.*\)$/, '');
      taruh(tempat, kalkulator(q, stK[k] || (stK[k] = {}), { nama, sediaan: L, bb: () => bbSah(D), masuk: ctx.masuk ? t => ctx.masuk('P', [t], o.n) : null }));
      p.tambah(() => q.segar());
    });
    return el;
  }
  function rinci(o, cara, bb, u) {
    if (!o.d && !o.a) return [indikasi(o), h('p', { class: 'ob-belum' }, 'Indikasi dan dosis belum bersumber. Isi dari FORNAS di bawah hanya restriksi pemakaiannya, bukan dosis.'), fornas(o), farmako(o), kalk(o)];
    const A = o.a ? h('section', null, h('h3', null, cara === 'anak' ? 'Anak' + (bb ? ' ' + kg(bb) : '') : 'Anak'), anak(o, bb, u, cara === 'anak')) : cara === 'anak' ? h('p', { class: 'ket' }, 'Belum ada dosis anak dari sumber yang sudah dicek.') : null;
    const muda = cara === 'anak' && !(u >= 144);   // ≥12 tahun: dosis dewasa ikut dibuka, karena banyak sumber memakainya
    const W = o.d ? h('section', null, h('h3', null, 'Dewasa'), dewasa(o, muda ? null : bb)) : null;
    return [indikasi(o), cara === 'anak' ? [A, W && (muda ? h('details', { class: 'ob-lain' }, h('summary', null, 'Dosis dewasa'), dewasa(o, null)) : W)] : cara === 'dewasa' ? [W || h('p', { class: 'ket' }, 'Belum ada dosis dewasa dari sumber yang sudah dicek.'), o.a ? h('details', { class: 'ob-lain' }, h('summary', null, 'Dosis anak'), anak(o, null, null, false)) : null] : [W, A],
      o.p ? h('p', { class: 'ob-awas' }, h('b', null, 'Perhatian: '), o.p) : null,
      o.lihat ? h('p', null, h('a', { href: '#alat-' + o.lihat }, 'Hitung mL/jam di Syringe pump')) : null,
      o.s && !/^belum/.test(o.s) ? h('p', { class: 'ket' }, 'Sediaan: ' + o.s + '.') : null,
      fornas(o), farmako(o), kalk(o),
      h('details', { class: 'ob-lain ob-sumber' }, h('summary', null, 'Sumber'), h('ul', null, o.b.map(i => h('li', null, tautan(i)))))];
  }
  function gambar() {
    const bb = bbSah(D), u = D.umur, cara = caraObat(bb, u), L = cariObat(st.q).filter(d => !st.kel || d.o.k === st.kel), q = normTeks(st.q);
    isi(kotak, L.map(({ o, slug, a }) => {
      const badan = h('div', { class: 'ob-isi' }), terbuka = buka.has(o.n) || (q.trim() && (L.length === 1 || a === q));   // hasil tunggal atau namanya persis: langsung terbuka
      const sm = h('summary', null, h('span', { class: 'ob-nama' }, h('b', null, o.n), h('small', null, ringkasObat(o, cara, bb, u))), ikon('bawah', 18));
      const el = h('details', { class: 'ob-d', 'data-obat': slug, open: terbuka || null }, sm, badan);
      const muat = () => { if (!badan.firstChild) taruh(badan, rinci(o, cara, bb, u)); };
      sm.addEventListener('click', () => { if (el.open) buka.delete(o.n); else { buka.add(o.n); muat(); } });
      el.addEventListener('toggle', () => { if (el.open) muat(); });
      if (terbuka) muat();
      return el;
    }));
    if (!L.length) isi(kotak, h('p', { class: 'kosong-besar' }, st.kel && cariObat(st.q).length ? 'Tidak ada di kelompok ' + NAMA_K[st.kel] + '. Pilih Semua untuk melihat yang lain.' : 'Tidak ada obat yang cocok dengan “' + st.q.trim() + '”. Coba nama generiknya.'));
    kabar.textContent = st.q.trim() ? L.length + ' obat' : '';
  }
  p.tambah(gambar); tandai();
  const ket = h('p', { class: 'ket' });
  // BB atau usia yang diketik berbeda dari catatan pasiennya: disebut, supaya dosisnya tidak dihitung dengan angka pasien lain
  const beda = () => [['bb', 'BB ', ' kg', numv], ['umur', 'usia ', '', umurTeks]].filter(([k, , , f]) => D.auto[k] && f(D.get(k) || '') !== f(D.auto[k]));
  p.tambah(() => {
    const t = ketData(D, ctx), kosong = numv(D.get('bb')) == null && D.umur == null, L = beda();
    ket.className = L.length ? 'ket ob-beda' : 'ket';
    isi(ket, L.length ? ['Di catatan ' + ctx.bed + ': ' + L.map(([k, l, s]) => l + D.auto[k] + s).join(', ') + '. ' + (L.some(([k]) => D.get(k)) ? 'Dosis di bawah memakai angka yang diketik. ' : ''), h('button', { type: 'button', class: 'taut', onclick: () => { L.forEach(([k]) => D.set(k, D.auto[k])); p.ubah(); } }, 'Pakai yang di catatan')]
      : kosong ? 'Isi BB dan usia untuk menghitung dosis anak dan dosis per kg.' : t);
    ket.hidden = !ket.firstChild;
  });
  const el = h('div', { class: 'alat alat--obat' }, kolomData(p, D, ['bb', 'umur']), ket, cari, pils, kabar, kotak,
    h('p', { class: 'awas' }, 'Cek ulang dengan formularium dan protokol RS sebelum memberi. Dosis anak tidak boleh melebihi dosis dewasa.'),
    lipat('Singkatan', false, h('dl', { class: 'istilah' }, SINGKATAN.map(x => h('div', null, h('dt', null, x[0]), h('dd', null, x[1]))))));
  return el;
}
