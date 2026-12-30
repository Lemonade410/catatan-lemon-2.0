/* Skor dari TTV: NEWS2, qSOFA, shock index (dewasa); PEWS dan PAT (anak). */
import { h, isian, dataPasien, kolomData, ketData, hasil, kurang, saklar, tulisKah, kakiAlat, sumber, papan, pilihan, hidup, centang } from './alat-pakai.js';
import { news2, qsofa, shockIndex, pews, pat, patNilai, PAT, PEWS_B, PEWS_C, PEWS_R } from '../mesin/skor.js';
import { mapDari } from '../mesin/ttv.js';
import { fmt } from '../mesin/teks.js';

export function buat(ctx) {
  const st = isian(ctx, 'ttv'), D = dataPasien(ctx), p = papan(ctx.simpan), tl = k => ({ tulis: saklar(st, k, () => p.ubah()) });
  const dewasa = () => {
    const d = D.semua(), n = news2(d, st.s2), q = qsofa(d), s = shockIndex(d), m = mapDari(d.td);
    return [
      n.ok ? hasil('NEWS2', String(n.total), 'risiko ' + n.risk, n.total >= 7 ? 2 : n.total >= 5 || n.red ? 1 : 0, Object.assign(tl('news2'), { rinci: Object.keys(n.p).map(k => k + ' ' + n.p[k]).join(', '), ket: n.assumeAir ? 'Oksigen belum dipilih, dianggap udara ruang.' : null })) : kurang('NEWS2', n.miss),
      q.ok ? hasil('qSOFA', q.total + '/3', q.total >= 2 ? 'risiko luaran buruk' : 'di bawah 2', q.total >= 2 ? 2 : 0, Object.assign(tl('qsofa'), { rinci: ['RR ≥22', 'TD sistolik ≤100', 'kesadaran menurun'].map((t, i) => t + (q.c[i] ? ' ya' : ' tidak')).join(', '), ket: 'Penanda risiko pada curiga infeksi, bukan alat diagnosis sepsis.' })) : kurang('qSOFA', q.miss),
      s.ok ? hasil('Shock index', fmt(s.v, 2), s.v >= 1 ? 'mengarah ke syok' : 'normal sekitar 0,5-0,7', s.v >= 1 ? 2 : 0, Object.assign(tl('si'), { ket: m != null ? 'MAP ' + m + ' mmHg.' : null })) : kurang('Shock index', s.miss)
    ];
  };
  const anak = () => {
    const x = pews(D.semua(), st), berat = x.ok && (x.total >= 4 || x.B === 3 || x.C === 3 || x.R === 3), r = pat(patSt());
    return [
      x.ok ? hasil('PEWS (Brighton)', String(x.total), 'perilaku ' + x.B + ', KV ' + x.C + ', respirasi ' + x.R, berat ? 2 : x.total >= 2 ? 1 : 0, Object.assign(tl('pews'), { ket: 'Ambang eskalasi mengikuti protokol RS.' })) : hasil('PEWS (Brighton)', x.B == null ? 'Pilih perilaku untuk menghitung.' : 'Lengkapi komponen yang kosong.', '', null),
      r.ok ? hasil('PAT', r.cat, '', r.cat === 'stabil' ? 0 : 2, tl('pat')) : hasil('PAT', 'Muncul setelah ketiga sisi dinilai.', '', null)
    ];
  };
  const patSt = () => st.pat || (st.pat = {});
  const an = () => D.anak, dw = () => !D.anak;
  const formAnak = h('div', { class: 'tumpuk' },
    pilihan(p, 'Perilaku', PEWS_B, () => st.pB, v => { st.pB = v; }, { w: i => (i ? 1 : 0) }),
    pilihan(p, 'Kardiovaskular', PEWS_C, () => st.pC, v => { st.pC = v; }, { auto: () => pews(D.semua(), st).cA, ket: () => pews(D.semua(), st).cWhy }),
    pilihan(p, 'Respirasi', PEWS_R, () => st.pR, v => { st.pR = v; }, { auto: () => pews(D.semua(), st).rA, ket: () => pews(D.semua(), st).rWhy }),
    centang(p, 'Nebulisasi tiap 15 menit, atau muntah menetap pascaoperasi', () => st.pX, v => { st.pX = v; }, { poin: '+2' }),
    PAT.map(P => h('div', { class: 'baris', role: 'group', 'aria-label': 'PAT ' + P.lab }, h('div', { class: 'baris-l' }, 'PAT: ' + P.lab.toLowerCase()), h('div', { class: 'pils' }, hidup(p, () => [
      h('button', { type: 'button', class: 'pil', 'aria-pressed': patNilai(patSt(), P.id) === 0 ? 'true' : 'false', onclick: () => { const q = patSt(), on = patNilai(q, P.id) === 0; q[P.id] = on ? null : 0; q[P.id + 's'] = []; p.ubah(); } }, 'normal'),
      P.signs.map(t => { const q = patSt(), on = (q[P.id + 's'] || []).indexOf(t) >= 0; return h('button', { type: 'button', class: 'pil', 'aria-pressed': on ? 'true' : 'false', onclick: () => { const a = q[P.id + 's'] || (q[P.id + 's'] = []); if (on) a.splice(a.indexOf(t), 1); else a.push(t); q[P.id] = a.length ? 1 : null; p.ubah(); } }, t); })], 'pils')))));
  p.tambah(() => { formAnak.hidden = !an(); });
  const skala = centang(p, 'Skala SpO2 2 (target 88-92%, gagal napas hiperkapnia)', () => st.s2, v => { st.s2 = v; }, { bila: dw });
  const ambil = () => {
    const d = D.semua(), B = [], out = [];
    if (!D.anak) {
      const n = news2(d, st.s2), q = qsofa(d), s = shockIndex(d);
      if (n.ok && tulisKah(st, 'news2')) B.push(['NEWS2 ' + n.total + ' (risiko ' + n.risk + ')', n.total >= 5 || n.red]);
      if (q.ok && tulisKah(st, 'qsofa')) B.push(['qSOFA ' + q.total + '/3', q.total >= 2]);
      if (s.ok && tulisKah(st, 'si')) B.push(['shock index ' + fmt(s.v, 2), s.v >= 1]);
    } else {
      const x = pews(d, st), r = pat(patSt());
      if (x.ok && tulisKah(st, 'pews')) B.push(['PEWS ' + x.total + ' (perilaku ' + x.B + ', KV ' + x.C + ', respirasi ' + x.R + (st.pX ? ', +2 nebulisasi/muntah pascaoperasi' : '') + ')', x.total >= 4 || x.B === 3 || x.C === 3 || x.R === 3]);
      if (r.ok && tulisKah(st, 'pat')) out.push(r.cat === 'stabil' ? r.teks : r.teks.replace(/(kesan )(.+)$/, '$1*$2*'));
    }
    if (B.length) out.push('Skor: ' + B.map(b => (b[1] ? '*' + b[0] + '*' : b[0])).join(', '));
    return { bag: 'O', baris: out };
  };
  return h('div', { class: 'alat' },
    kolomData(p, D, ['anak', 'umur', 'td', 'n', 'rr', 's', 'spo2', 'o2', 'o2k', 'kes']), hidup(p, () => { const t = ketData(D, ctx); return t ? h('p', { class: 'ket' }, t) : null; }),
    skala, hidup(p, () => (D.anak ? anak() : dewasa()), 'hasil-jajar'), formAnak, kakiAlat(p, ctx, 'Skor', ambil), sumber('news2', 'qsofa', 'si', 'pews', 'pals', 'pat'));
}
