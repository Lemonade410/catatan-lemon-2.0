/* Hasil lab: tempel tabel SIMRS (beberapa tanggal sekaligus) dan lab luar, keluar sebagai lab serial. */
import { h, isian, dataPasien, papan, kakiAlat, lipat, tombol, toast, idBaru, isi } from './alat-pakai.js';
import { labBaca, labTulis, LUAR_T, luarArah, luarCatat, luarOpsi, luarAuto, luarRefT, luarKet, labBelajar, labCuplik, labAbn } from '../mesin/lab.js';
import { setelan, simpanSetelan } from '../setelan.js';
import { uid, hariIni, kemarin, clean, waBold, boldT, splitLines } from '../mesin/teks.js';

const MAKS = 10;
export function buat(ctx) {
  const st = isian(ctx, 'lab', { sets: [], lain: '' }), sets = st.sets, D = dataPasien(ctx), p = papan(ctx.simpan), tempat = h('div', { class: 'tumpuk' });
  const kel = () => ({ who: D.anak ? 'anak' : 'dewasa', sex: D.get('sex') === 0 || D.get('sex') === 1 ? D.get('sex') : null, age: D.anak && D.umur != null ? Math.round(D.umur / 12 * 10) / 10 : null });
  const penuh = () => { if (sets.length < MAKS) return false; toast('Maksimal ' + MAKS + ' set lab'); return true; };
  const waktu = (x, nama) => {
    const tgl = h('input', { class: 'in', type: 'date', value: x.tgl || '', 'aria-label': 'Tanggal ' + nama, onchange: () => { x.tgl = /^\d{4}-\d{2}-\d{2}$/.test(tgl.value) ? tgl.value : ''; segar(); p.ubah(); } });
    const jam = h('input', { class: 'in', type: 'time', value: x.jam || '', 'aria-label': 'Jam ' + nama + ', boleh kosong', onchange: () => { x.jam = /^\d{2}:\d{2}$/.test(jam.value) ? jam.value : ''; p.ubah(); } });
    const C = [['Hari ini', hariIni()], ['Kemarin', kemarin()]].map(q => h('button', { type: 'button', class: 'pil', onclick: () => { x.tgl = q[1]; tgl.value = q[1]; segar(); p.ubah(); } }, q[0]));
    const segar = () => C.forEach((c, i) => c.setAttribute('aria-pressed', x.tgl === [hariIni(), kemarin()][i] ? 'true' : 'false'));
    segar();
    return h('div', { class: 'pils' }, C, tgl, jam);
  };
  const kopSet = (x, nama) => h('div', { class: 'set-kop' }, h('h3', null, nama), tombol('Hapus', () => { sets.splice(sets.indexOf(x), 1); gambar(); p.ubah(); }, { ikon: 'hapus', kelas: 'tb--polos', label: 'Hapus ' + nama }));
  const setTempel = (x, no) => {
    const id = idBaru(), t = h('textarea', { id, class: 'in in--panjang', rows: '4', spellcheck: 'false', placeholder: 'Tempel tabel hasil dari SIMRS', value: x.raw || '' }), info = h('p', { class: 'ket' });
    let tB = 0;
    const cek = () => { const r = labBaca(x.raw || ''); info.textContent = r.length ? r.length + ' pemeriksaan terbaca, ' + r.filter(y => y.flag).length + ' di luar normal: ' + labCuplik(r).slice(0, 4).join(', ') + (r.length > 4 ? '…' : '') : clean(x.raw) ? 'Belum terbaca. Pastikan menyalin tabel langsung dari SIMRS.' : ''; };
    t.addEventListener('input', () => { x.raw = t.value; cek(); p.ubah(); clearTimeout(tB); tB = setTimeout(() => { const a = JSON.stringify(setelan.labRef); labBelajar(setelan.labRef, x.raw, kel()); if (JSON.stringify(setelan.labRef) !== a) simpanSetelan(); }, 900); });
    cek();
    return h('section', { class: 'gugus' }, kopSet(x, 'Lab ' + no), waktu(x, 'lab ' + no), h('label', { for: id, class: 'luar-layar' }, 'Hasil lab ' + no), t, info);
  };
  const barisLuar = (x, t) => {
    const ab = t[0], e = x.it[ab] || (x.it[ab] = { v: '', ref: null, unit: '' });
    if (e.ref == null) { const a = luarAuto(setelan.labRef, ab, kel()); e.ref = a ? a.ref : ''; e.unit = a ? a.unit : ''; }
    const v = h('input', { class: 'in', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: e.v, 'aria-label': ab }), sel = h('select', { class: 'in', 'aria-label': 'Nilai normal ' + ab });
    const tanda = () => { const a = luarArah(e.v, e.ref); v.classList.toggle('in--abn', !!a); };
    const oR = h('input', { class: 'in', type: 'text', placeholder: 'mis. 12 - 16', 'aria-label': 'Nilai normal ' + ab }), oU = h('input', { class: 'in', type: 'text', value: t[2], placeholder: 'satuan', 'aria-label': 'Satuan ' + ab });
    const sendiri = h('div', { class: 'luar-sendiri', hidden: true }, oR, oU, tombol('Simpan', () => { if (!clean(oR.value)) { toast('Isi nilai normalnya dulu, mis. 12 - 16', { galat: true }); oR.focus(); return; } e.ref = clean(oR.value).slice(0, 30); e.unit = clean(oU.value).slice(0, 20); luarCatat(setelan.labRef, ab, e.ref, e.unit, kel()); simpanSetelan(); sendiri.hidden = true; pilih(); tanda(); p.ubah(); }, {}), h('p', { class: 'ket' }, 'Masuk daftar untuk ' + luarKet(Object.assign({ a0: null }, kel())) + '.'));
    let opsi = [];
    const pilih = () => {
      opsi = luarOpsi(setelan.labRef, ab);
      if (e.ref && !opsi.some(o => o.ref === e.ref && o.unit === e.unit)) opsi.push({ ref: e.ref, unit: e.unit, ket: 'dipakai' });
      isi(sel, h('option', { value: '' }, 'tanpa nilai normal' + (t[2] ? ' (' + t[2] + ')' : '')), opsi.map((o, k) => h('option', { value: String(k), selected: o.ref === e.ref && o.unit === e.unit }, luarRefT(o.ref, o.unit) + (o.ket ? ' (' + o.ket + ')' : ''))), h('option', { value: 'own' }, 'Ketik sendiri…'));
    };
    pilih(); tanda();
    v.addEventListener('input', () => { e.v = v.value; tanda(); p.ubah(); });
    sel.addEventListener('change', () => { if (sel.value === 'own') { sendiri.hidden = false; oR.focus(); return; } sendiri.hidden = true; const o = opsi[+sel.value]; e.ref = o && sel.value !== '' ? o.ref : ''; e.unit = o && sel.value !== '' ? o.unit : ''; tanda(); p.ubah(); });
    return h('li', null, h('b', null, ab), v, sel, sendiri);
  };
  const setLuar = (x, no) => { x.it = x.it || {}; return h('section', { class: 'gugus' }, kopSet(x, 'Lab luar ' + no), waktu(x, 'lab luar ' + no), h('ul', { class: 'luar-daftar' }, LUAR_T.map(t => barisLuar(x, t)))); };
  function gambar() {
    let a = 0, b = 0;
    isi(tempat, sets.map(x => (x.luar ? setLuar(x, ++b) : setTempel(x, ++a))),
      h('div', { class: 'pils' }, tombol(a ? 'Tempel lab ulang' : 'Tempel hasil lab', () => { if (penuh()) return; sets.push({ id: uid('L'), tgl: hariIni(), jam: '', raw: '' }); gambar(); const t = tempat.querySelectorAll('textarea'); if (t.length) t[t.length - 1].focus(); }, { ikon: 'tempel' }),
        tombol(b ? 'Lab luar lagi' : 'Lab luar', () => { if (penuh()) return; sets.push({ id: uid('L'), tgl: hariIni(), jam: '', raw: '', luar: true, it: {} }); gambar(); }, { ikon: 'sisip' })));
  }
  gambar();
  const lain = h('textarea', { class: 'in in--panjang', rows: '2', spellcheck: 'false', placeholder: 'mis. GDS stik 333', 'aria-label': 'Lab lain, ketik bebas', value: st.lain || '', oninput: () => { st.lain = lain.value; p.ubah(); } });
  // di catatan, angka (hi)/(low) ditebalkan sendiri; hasil kualitatif yang tidak normal diberi bintang
  const ambil = () => { const T = labTulis(sets), L = splitLines(st.lain); return { bag: 'O', baris: T.map(x => { const t = x.map(q => q.t).join(''); return x.some(q => q.abn) && !labAbn(t) ? boldT(t) : t; }).concat(L), salin: T.map(waBold).concat(L) }; };
  return h('div', { class: 'alat' }, h('p', { class: 'ket' }, 'Nilai normal dan tanda * ikut dari tabel SIMRS. Beberapa tanggal digabung jadi serial, urut dari yang paling lama; jam boleh kosong.'), tempat, lipat('Lab lain, ketik bebas', !!clean(st.lain), lain), kakiAlat(p, ctx, 'Hasil lab', ambil));
}
