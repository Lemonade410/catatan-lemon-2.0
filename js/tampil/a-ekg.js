/* EKG: daftar topik dan halaman tiap topik. Skemanya digambar di perangkat ini; rekaman aslinya dibuka di LITFL. */
import { h, isi, ikon, tombol, salin, isian, lipat } from './alat-pakai.js';
import { EKG, KEL_EKG, SUMBER_EKG, LITFL, DICEK_EKG } from '../data/ekg.js';
import { GAMBAR } from '../data/ekg-gambar.js';
import { svgEkg } from '../mesin/ekg.js';
import { singkatanEkg } from '../data/singkatan.js';
import { normTeks } from '../mesin/teks.js';
import { IRAMA_EKG } from '../animasi/daftar.js';

const isiTabel = tb => (tb ? tb.k.concat(...tb.b).join(' ') : '');
const semuaTeks = e => [e.n, e.i].concat(e.c || [], e.j || [], e.t || [], isiTabel(e.tb), isiTabel(e.tb2), e.tb2 ? e.tb2.ket : '').join(' ');
const kalimat = e => [e.n + ' ' + e.al, e.i].concat(e.c || [], e.j || [], (e.tb ? e.tb.b : []).map(b => b.join(' ')));   // tiap butir dicari sendiri: temuannya harus ada di satu butir
// Kata lain untuk temuan yang sama, supaya "inversi t" dan "t terbalik" sama-sama ketemu
const LAIN = [[/terbalik/g, 'terbalik inversi inverted'], [/elevasi/g, 'elevasi naik'], [/depresi/g, 'depresi turun'], [/aksis kiri/g, 'aksis kiri lad'], [/aksis kanan/g, 'aksis kanan rad']];
const luas = t => normTeks(LAIN.reduce((x, [p, g]) => x.replace(p, g), t.toLowerCase()));
const DAFTAR = EKG.map(e => ({ e, a: normTeks(e.n), b: normTeks(e.n + ' ' + e.al), k: kalimat(e).map(luas), c: luas(e.al + ' ' + semuaTeks(e)) }));
export const topikEkg = id => EKG.find(e => e.id === id) || null;

/* Urutan hasil cari: namanya diawali kata itu, nama atau istilah lain, satu butir memuat semuanya, lalu tersebar di isinya. Yang perlu tindakan segera didahulukan */
export function cariEkg(teks) {
  const q = normTeks(teks).trim();
  if (!q) return EKG;
  const w = q.split(' '), semua = t => w.every(x => t.indexOf(x) >= 0), awal = t => w.every(x => t.indexOf(' ' + x) >= 0);
  const nilai = d => (d.a.indexOf(' ' + q) === 0 ? 0 : d.b.indexOf(' ' + q + ' ') >= 0 ? 1 : awal(d.b) ? 2 : d.k.some(awal) ? 3 : awal(d.c) ? 4 : q.length > 3 && semua(d.b) ? 5 : 9);
  return DAFTAR.map(d => [nilai(d), d.e]).filter(x => x[0] < 9).sort((x, y) => x[0] - y[0] || (y[1].aw || 0) - (x[1].aw || 0)).map(x => x[1]);
}

/* ---------- Halaman satu topik ---------- */
function gambar(e) {
  return (GAMBAR[e.id] ? GAMBAR[e.id]() : []).map(f => {
    const s = f.svg ? f : svgEkg(f), kotak = h('div', { class: 'ek-gl', tabindex: s.w > 88 ? '0' : null }), dalam = h('div', { style: 'min-width:' + Math.round(s.w * 3.7) + 'px;max-width:' + Math.round(s.w * (f.skala || 6.2)) + 'px' });
    dalam.innerHTML = s.svg;   // teks SVG dari berkas aplikasi sendiri, bukan dari ketikan
    kotak.append(dalam);
    return h('figure', { class: 'ek-gb' }, kotak, h('figcaption', { class: 'ket' }, f.ket));
  });
}
function tabel(tb) {
  if (!tb) return null;
  const kepala = h('thead', null, h('tr', null, tb.k.map(k => h('th', { scope: 'col' }, k)))), baris = b => h('tr', null, b.map((x, i) => h(i ? 'td' : 'th', i ? null : { scope: 'row' }, x)));
  return h('div', { class: 'gulir-x' }, h('table', { class: 'ek-tb' + (tb.k.length > 3 ? ' ek-tb--rapat' : '') }, kepala, h('tbody', null, tb.b.map(baris))), tb.ket ? h('p', { class: 'ket' }, tb.ket) : null);
}
const bagian = (judul, L, kelas) => (L && L.length ? h('section', { class: 'ek-b' + (kelas ? ' ' + kelas : '') }, h('h3', null, judul), h('ul', { class: 'polos' }, L.map(x => h('li', null, x)))) : null);
const teksWA = e => {
  const L = ['*' + e.n.toUpperCase() + '*', e.i], blok = (j, x) => { if (x && x.length) L.push('', '*' + j + '*', ...x.map(y => '- ' + y)); };
  [e.tb, e.tb2].forEach(t => { if (t) blok(t.k.join(' | '), t.b.map(b => b.length === 2 ? b[0] + ': ' + b[1] : b.join(' | '))); });
  blok('Ciri', e.c); blok('Jebakan', e.j); blok('Di IGD', e.t);
  return L.concat('', 'Rekaman asli: ' + LITFL + e.l + '/').join('\n');
};
const judulLitfl = l => { const t = EKG.find(x => x.l === l); return 'topik ' + (t ? t.n : l); };
function isiTopik(e, ctx) {
  const S = singkatanEkg(semuaTeks(e)), sumber = [].concat(e.ck || []).map(c => (c === 1 ? ['LITFL, halaman topik ini', LITFL + e.l + '/'] : ['LITFL, ' + judulLitfl(c), LITFL + c + '/'])).concat((e.s || []).map(k => SUMBER_EKG[k])), taut = (href, t) => h('a', { class: 'pil', href }, t);
  return h('div', { class: 'alat ek' },
    h('div', null, e.aw ? h('p', { class: 'ek-segera' }, ikon('awas', 18), 'Perlu tindakan segera') : null, h('p', { class: 'ek-inti' }, e.i), !S.length ? null : S.length > 9 ? lipat('Singkatan di topik ini', false, h('dl', { class: 'istilah' }, S.map(x => h('div', null, h('dt', null, x[0]), h('dd', null, x[1]))))) : h('p', { class: 'ket ket--singkatan' }, S.map(x => x[0] + ' = ' + x[1]).join('; ') + '.')),
    gambar(e), e.id === 'qt' ? h('p', null, h('a', { class: 'tb', href: '#alat-hitung' }, ikon('hitung'), h('span', null, 'Hitung QTc'))) : null, IRAMA_EKG[e.id] ? h('p', null, h('a', { class: 'tb', href: '#alat-irama', onclick: () => { isian(ctx, 'ekg-berjalan').irama = IRAMA_EKG[e.id]; ctx.simpan(); } }, ikon('main'), h('span', null, 'Lihat impulsnya berjalan'))) : null, tabel(e.tb), tabel(e.tb2), bagian(e.tb ? 'Selain itu' : 'Ciri di EKG', e.c), bagian('Jangan terkecoh', e.j), bagian('Di IGD', e.t, 'ek-b--igd'),
    e.lihat ? h('section', { class: 'ek-b' }, h('h3', null, 'Dosis dan pedoman'), h('div', { class: 'pils' }, e.lihat.map(x => taut(x[0], x[1])))) : null,
    e.r ? h('section', { class: 'ek-b' }, h('h3', null, 'Topik terkait'), h('div', { class: 'pils' }, e.r.map(id => taut('#ekg-' + id, topikEkg(id).n)))) : null,
    h('p', { class: 'ket' }, 'Gambar di atas skema buatan sendiri, bukan rekaman pasien. ', sumber.length ? [e.sb ? 'Sebagian angkanya' : 'Angkanya', ' dicocokkan per ' + DICEK_EKG + ' ke: ', sumber.map((x, i) => [i ? '; ' : '', h('a', { href: x[1], target: '_blank', rel: 'noopener' }, x[0])]), e.sb ? '. Sisanya cek lewat tombol LITFL.' : '.'] : 'Angka di topik ini belum dicocokkan ke sumbernya, jadi cek dulu lewat tombol LITFL.', ' Keputusan tetap dari pasien, EKG serial, dan protokol RS.'),
    h('div', { class: 'kaki' }, h('div', { class: 'kaki-b' }, tombol('Salin untuk WA', () => salin(teksWA(e), e.n + ' tersalin'), { ikon: 'salin' }),
      h('a', { class: 'tb tb--utama', href: LITFL + e.l + '/', target: '_blank', rel: 'noopener' }, ikon('luar'), h('span', null, 'EKG asli di LITFL')))));
}

/* ---------- Daftar topik ---------- */
export const barisEkg = (e, on) => h('li', null, h('a', { class: 'al-a ek-a', href: '#ekg-' + e.id, 'aria-current': on ? 'page' : null }, h('span', null, h('b', null, e.n, e.aw ? h('em', { class: 'ek-tanda' }, 'segera') : null), h('small', null, e.i))));
export const kelompokEkg = (L, kini) => KEL_EKG.map(([k, nama]) => { const M = L.filter(e => e.k === k); return M.length ? h('section', null, h('h3', { class: 'al-kel' }, nama), h('ul', { class: 'al-kartu ek-l' }, M.map(e => barisEkg(e, kini === 'ekg-' + e.id)))) : null; });
export function buat(ctx) {
  const e = ctx.ekg ? topikEkg(ctx.ekg) : null;
  if (e) return isiTopik(e, ctx);
  const st = isian(ctx, 'ekg', { q: '', kel: '' }), kotak = h('div', { class: 'ek-daftar' }), kabar = h('p', { class: 'luar-layar', role: 'status' });
  const cari = h('input', { class: 'in', type: 'search', placeholder: 'Cari topik atau temuan, mis. T terbalik V2', 'aria-label': 'Cari topik atau temuan EKG', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', value: st.q });
  const pils = h('div', { class: 'pils pils--geser', role: 'group', 'aria-label': 'Kelompok topik' }, [['', 'Semua'], ['aw', 'Segera']].concat(KEL_EKG).map(([k, l]) => { const b = h('button', { type: 'button', class: 'pil pil--kecil', onclick: () => { st.kel = st.kel === k ? '' : k; ctx.simpan(); gambarL(); } }, l); b.dataset.k = k; return b; }));
  function gambarL() {
    for (const b of pils.children) b.setAttribute('aria-pressed', (st.kel || '') === b.dataset.k ? 'true' : 'false');
    const semua = cariEkg(st.q), L = semua.filter(x => !st.kel || (st.kel === 'aw' ? x.aw : x.k === st.kel)), q = st.q.trim();
    isi(kotak, L.length ? (q || st.kel && st.kel !== 'aw' ? h('ul', { class: 'al-kartu ek-l' }, L.map(x => barisEkg(x))) : kelompokEkg(L))
      : h('p', { class: 'kosong-besar' }, semua.length ? ['Tidak ada di kelompok ini. ', h('button', { type: 'button', class: 'taut', onclick: () => { st.kel = ''; ctx.simpan(); gambarL(); } }, 'Cari di semua')] : 'Tidak ada topik yang cocok dengan “' + q + '”. Coba nama temuannya, misalnya “elevasi aVR” atau “QRS lebar”.'));
    kabar.textContent = q ? L.length + ' topik' : '';
  }
  cari.addEventListener('input', () => { st.q = cari.value; ctx.simpan(); gambarL(); });
  gambarL();
  return h('div', { class: 'alat ek' }, cari, pils, kabar, kotak, h('p', { class: 'ket' }, 'Gambarnya skema buatan sendiri. Rekaman pasien asli dibuka lewat tombol LITFL di tiap topik, dan butuh internet.'));
}
