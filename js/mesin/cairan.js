/* Kalkulator cairan: tiap pedoman ditampilkan berdampingan dengan batas dan sumbernya. */
import { numv, fmt, ribuan } from './teks.js';

export const KONDISI = ['Syok/hipotensi', 'Diare/dehidrasi', 'DBD', 'Luka bakar'];
export const FASE_DBD = ['tanda bahaya, tanpa syok', 'syok terkompensasi', 'syok hipotensif'];

const mlf = v => ribuan(v);
const ml = v => mlf(v) + ' ml';
const mlr = (a, b) => mlf(a) + '-' + mlf(b) + ' ml';
const mlh = v => mlf(v) + ' ml/jam';
const mlhr = (a, b) => mlf(a) + '-' + mlf(b) + ' ml/jam';
const fnum = v => (Number.isInteger(v) ? String(v) : fmt(v, 1));

// Rumatan 24 jam Holliday-Segar
export const hollidaySegar = bb => (bb <= 10 ? 100 * bb : bb <= 20 ? 1000 + 50 * (bb - 10) : 1500 + 20 * (bb - 20));
const mineRow = (bb, f) => ({ id: 'mine', mine: true, src: 'Kebiasaan sendiri', f: f || '10-20 ml/kgBB bolus', res: [mlr(10 * bb, 20 * bb)], p: 'Loading RL ' + mlr(10 * bb, 20 * bb) + ' (10-20 ml/kgBB)', lim: 'Nilai ulang tiap bolus; batas mengikuti pedoman di bawah.' });
// Tiap baris: src, f (formula), res (hasil), p (teks ke Plan), lim (batas dari sumber), ref (sumber singkat)
// bb = BB yang dipakai; d = {anak, umur (bulan)}; f = {cond, dx, dbd, tbsa, jam, listrik}; dal = hasil Daldiyono (dewasa) bila sudah diisi
export function baris(bb, d, f, dal) {
  const child = !!d.anak, am = d.umur, y = am == null ? null : am / 12;
  const rows = [], notes = [];
  if (f.cond === 0) {
    rows.push(mineRow(bb));
    if (!child) {
      rows.push({ id: 'ssc', src: 'Sepsis: SSC 2021/2026', f: 'minimal 30 ml/kg kristaloid dalam 3 jam pertama', res: ['≥' + ml(30 * bb) + ' dalam 3 jam'], p: 'Loading RL ' + ml(30 * bb) + ' (30 ml/kgBB) dalam 3 jam',
        lim: 'Tanpa batas atas: 30 ml/kg adalah jumlah minimal (rasional SSC menghitungnya dengan BB ideal). Setelah itu cairan dipandu penilaian ulang status volume dan perfusi.', ref: 'Evans 2021; Prescott 2026' });
      rows.push({ id: 'atls', src: 'Perdarahan/trauma: ATLS 10', f: 'bolus kristaloid hangat 1 L diberikan hati-hati; produk darah dini bila tidak respons', res: ['1.000 ml'], p: 'Loading RL hangat 1.000 ml, nilai respons',
        lim: 'Setelah 1 L beralih ke produk darah; resusitasi agresif sebelum perdarahan terkontrol menaikkan mortalitas. Kristaloid ≥1,5 L di IGD berhubungan dengan kematian lebih tinggi.', ref: 'ATLS 10; Ley 2011' });
      notes.push('Nilai ulang tiap bolus (perfusi, TD, ronki, JVP). Pada gagal jantung atau syok kardiogenik, kecilkan volume dan nilai ulang lebih sering (catatan aplikasi, bukan kutipan pedoman).');
    } else {
      rows.push({ id: 'sscA', src: 'Syok sepsis anak: SSC 2020', f: '10-20 ml/kg per bolus; jam pertama sampai 40-60 ml/kg bila ada ICU', res: [mlr(10 * bb, 20 * bb) + ' per bolus', 'total jam pertama ' + mlr(40 * bb, 60 * bb)], p: 'Loading RL ' + mlr(10 * bb, 20 * bb) + ' (10-20 ml/kgBB), nilai ulang tiap bolus',
        lim: 'Batas jam pertama 40-60 ml/kg (ada ICU). Tanpa ICU dengan hipotensi: sampai 40 ml/kg (' + ml(40 * bb) + '). Tanpa ICU dan tanpa hipotensi: jangan bolus, cukup rumatan. Hentikan bila muncul edema paru atau hepatomegali baru/bertambah.', ref: 'Weiss 2020, volume sama di pembaruan 2026' });
      rows.push({ id: 'pals', src: 'PALS 2020', f: '10 atau 20 ml/kg per bolus dengan penilaian ulang sering', res: [mlr(10 * bb, 20 * bb) + ' per bolus'], p: 'Loading RL ' + mlr(10 * bb, 20 * bb) + ' (10-20 ml/kgBB), nilai ulang tiap bolus',
        lim: 'Tidak ada batas volume tertulis; kelebihan cairan menambah morbiditas.', ref: 'Topjian 2020 (AHA)' });
      rows.push({ id: 'etat', src: 'WHO ETAT 2016', f: '10-20 ml/kg dalam 30-60 menit; bila masih syok 10 ml/kg dalam 30 menit', res: [mlr(10 * bb, 20 * bb) + ' dalam 30-60 menit', 'lalu ' + ml(10 * bb) + ' dalam 30 menit bila masih syok'], p: 'Loading RL ' + mlr(10 * bb, 20 * bb) + ' (10-20 ml/kgBB) dalam 30-60 menit, bila masih syok ' + ml(10 * bb) + ' (10 ml/kgBB) dalam 30 menit',
        lim: 'Syok = ketiga tanda (akral dingin, CRT >3 detik, nadi cepat lemah). Hentikan bila ada tanda kelebihan cairan, gagal jantung, atau perburukan neurologis. Sirkulasi buruk tanpa syok: jangan infus cepat.', ref: 'WHO 2016' });
      rows.push({ id: 'sam', src: 'Gizi buruk: WHO 2016', f: '10-15 ml/kg dalam 1 jam pertama', res: [mlr(10 * bb, 15 * bb) + ' dalam 1 jam'], p: 'RL ' + mlr(10 * bb, 15 * bb) + ' (10-15 ml/kgBB) dalam 1 jam',
        lim: 'Tidak membaik setelah 1 jam: transfusi darah 10 ml/kg (' + ml(10 * bb) + ') pelan minimal 3 jam, bukan bolus cairan lagi.', ref: 'WHO 2016' });
      rows.push({ id: 'atls', src: 'Trauma: ATLS 10', f: bb < 40 ? '20 ml/kg kristaloid hangat (BB <40 kg)' : 'kristaloid hangat 1 L (BB ≥40 kg)', res: [bb < 40 ? ml(20 * bb) : '1.000 ml'], p: 'Loading RL hangat ' + (bb < 40 ? ml(20 * bb) + ' (20 ml/kgBB)' : '1.000 ml') + ', nilai respons',
        lim: 'Diberikan hati-hati; bila tidak respons, produk darah.', ref: 'ATLS 10' });
      notes.push('Nilai ulang tiap bolus; hentikan bila muncul ronki, hepatomegali, atau napas makin berat. Pedoman nasional dan internasional tidak memberi batas ml per bolus untuk anak; batasnya berupa ml/kg kumulatif seperti di atas.');
    }
  } else if (f.cond === 1) {
    const dx = f.dx;
    rows.push(mineRow(bb, '10-20 ml/kgBB bolus bila syok'));
    if (child) rows.push({ id: 'b', src: 'Rencana B: MTBS 2015', f: 'oralit 75 ml/kg dalam 3 jam (WHO: 4 jam)', res: [ml(75 * bb) + ' dalam 3 jam'], p: 'Oralit ' + ml(75 * bb) + ' (75 ml/kgBB) dalam 3 jam', fit: dx === 1,
      lim: 'Boleh lebih bila anak masih mau minum. Hentikan oralit bila kelopak mata bengkak (tanda kelebihan cairan).', ref: 'MTBS 2015; WHO 2005' });
    else rows.push({ id: 'b', src: 'Rencana B: WHO 2005', f: 'oralit 75 ml/kg dalam 4 jam', res: [ml(75 * bb) + ' dalam 4 jam'], p: 'Oralit ' + ml(75 * bb) + ' (75 ml/kgBB) dalam 4 jam', fit: dx === 1,
      lim: 'Tabel WHO untuk usia ≥15 tahun atau BB ≥30 kg: 2.200-4.000 ml dalam 4 jam; dewasa bisa minum sampai 750 ml/jam. Hentikan oralit bila kelopak mata sembab.', ref: 'WHO 2005' });
    const inf = child && am != null && am < 12;
    const t1 = inf ? '1 jam' : '30 menit', t2 = inf ? '5 jam' : '2,5 jam';
    rows.push({ id: 'c', src: 'Rencana C: ' + (child ? 'WHO/MTBS' : 'WHO 2005'), f: 'RL 100 ml/kg: 30 ml/kg dalam ' + t1 + ', lalu 70 ml/kg dalam ' + t2 + (child ? (inf ? ' (bayi <12 bulan)' : ' (usia ≥12 bulan)') : ''), res: [ml(30 * bb) + ' dalam ' + t1, 'lalu ' + ml(70 * bb) + ' dalam ' + t2, 'total ' + ml(100 * bb)], p: 'IVFD RL ' + ml(30 * bb) + ' (30 ml/kgBB) dalam ' + t1 + ', lalu ' + ml(70 * bb) + ' (70 ml/kgBB) dalam ' + t2, fit: dx === 2,
      lim: 'WHO tidak memberi batas atas, termasuk untuk dewasa: 100 ml/kg (' + ml(100 * bb) + ') setara defisit 10% BB pada dehidrasi berat. Tahap pertama diulang sekali bila nadi radial masih sangat lemah (WHO); MTBS: bila nadi belum teraba, tetesan dipercepat. Nilai ulang tiap 15-30 menit dan beri oralit sekitar 5 ml/kg/jam begitu pasien bisa minum.', ref: 'WHO 2005; MTBS 2015' });
    if (child && am == null) notes.push('Usia belum diisi, dipakai jadwal usia ≥12 bulan. Bayi <12 bulan: 30 ml/kg dalam 1 jam, lalu 70 ml/kg dalam 5 jam.');
    if (!child) {
      if (dal) {
        const d = dal;
        rows.push({ id: 'dal', src: 'Daldiyono', f: 'skor/15 × 10% × BB × 1 liter (skor ' + d.total + ')', res: [d.total > 0 ? ml(d.total / 15 * 0.1 * bb * 1000) : 'skor ' + d.total], p: d.total > 0 ? 'Rehidrasi ' + ml(d.total / 15 * 0.1 * bb * 1000) + ' (Daldiyono skor ' + d.total + ')' : null,
          lim: 'Konsensus tidak memberi batas skor atau lama pemberian. Skor 15 setara 10% BB (' + ml(0.1 * bb * 1000) + ').', ref: 'PGI 2024' });
      } else notes.push('Untuk cara Daldiyono, isi dulu tanda-tandanya di alat Skor dehidrasi.');
    }
    if (dx === 0) notes.push('Tanpa dehidrasi: rencana A (oralit tiap BAB cair), bukan resusitasi.');
    notes.push('Setelah rehidrasi selesai, klasifikasikan ulang lalu lanjut rencana A, B, atau C.');
  } else if (f.cond === 2) {
    const show = i => f.dbd == null || f.dbd === i;
    rows.push(mineRow(bb));
    if (show(0)) rows.push({ id: 'ws', src: 'Tanda bahaya, tanpa syok (WHO 2009)', f: '5-7 ml/kg/jam 1-2 jam, lalu 3-5 ml/kg/jam 2-4 jam, lalu 2-3 ml/kg/jam atau kurang', res: [mlhr(5 * bb, 7 * bb) + ' 1-2 jam', 'lalu ' + mlhr(3 * bb, 5 * bb) + ' 2-4 jam', 'lalu ' + mlhr(2 * bb, 3 * bb)], p: 'IVFD RL ' + mlhr(5 * bb, 7 * bb) + ' (5-7 ml/kgBB/jam) 1-2 jam, lalu ' + mlhr(3 * bb, 5 * bb) + ' 2-4 jam, lalu ' + mlhr(2 * bb, 3 * bb) + ' sesuai respons',
      lim: 'Beri volume minimal yang menjaga perfusi dan urin sekitar 0,5 ml/kg/jam (' + mlh(0.5 * bb) + '). Cairan IV biasanya hanya perlu 24-48 jam.', ref: 'WHO 2009' });
    if (show(1)) rows.push({ id: 'cs', src: 'Syok terkompensasi (WHO 2009)', f: '5-10 ml/kg/jam selama 1 jam; bila membaik turun bertahap 5-7, 3-5, lalu 2-3 ml/kg/jam', res: [mlhr(5 * bb, 10 * bb) + ' selama 1 jam', 'bila membaik ' + mlhr(5 * bb, 7 * bb) + ' 1-2 jam,', mlhr(3 * bb, 5 * bb) + ' 2-4 jam, lalu ' + mlhr(2 * bb, 3 * bb)], p: 'IVFD RL ' + mlhr(5 * bb, 10 * bb) + ' (5-10 ml/kgBB/jam) selama 1 jam, evaluasi',
      lim: 'Belum membaik: cek hematokrit; bila naik, bolus kedua 10-20 ml/kg/jam (' + mlhr(10 * bb, 20 * bb) + ') selama 1 jam; bila turun, curigai perdarahan.', ref: 'WHO 2009' });
    if (show(2)) rows.push({ id: 'hs', src: 'Syok hipotensif (WHO 2009)', f: '20 ml/kg dalam 15 menit; bila membaik 10 ml/kg/jam selama 1 jam lalu turun bertahap', res: [ml(20 * bb) + ' dalam 15 menit', 'bila membaik ' + mlh(10 * bb) + ' selama 1 jam,', 'lalu turun bertahap'], p: 'Loading RL ' + ml(20 * bb) + ' (20 ml/kgBB) dalam 15 menit, evaluasi',
      lim: 'Belum membaik: cek hematokrit untuk memilih bolus kedua atau transfusi. Beri volume minimal yang menjaga perfusi.', ref: 'WHO 2009' });
    const bbc = Math.min(bb, 50), M = hollidaySegar(bbc), D5 = 0.05 * bbc * 1000;
    rows.push({ id: 'cap', src: 'Batas total fase kritis 48 jam', f: 'rumatan 24 jam (Holliday-Segar) + defisit 5% BB' + (bb > 50 ? ', BB dipakai maksimal 50 kg' : ''), res: ['M ' + ml(M) + ' + 5% ' + ml(D5), '= ' + ml(M + D5) + ' dalam 48 jam'], p: 'Batas total cairan fase kritis 48 jam ' + ml(M + D5) + ' (M + 5%)',
      lim: 'Batas maksimal BB 50 kg dari pedoman nasional Sri Lanka. Pasien gemuk: pakai BB ideal (WHO 2009).', ref: 'WHO SEARO 2011 via Madanayake 2021 (sumber sekunder)' });
    notes.push('Regimen WHO 2009 sama untuk dewasa dan anak. Nilai ulang tanda vital, perfusi, hematokrit, dan urin.');
  } else if (f.cond === 3) {
    const tb = numv(f.tbsa), jam = numv(f.jam) || 0;
    const kid = child && (y == null || y < 14);
    const k = f.listrik ? 4 : kid ? 3 : 2;
    rows.push(mineRow(bb, '10-20 ml/kgBB bolus bila syok'));
    if (tb == null || tb <= 0) notes.push('Isi luas luka bakar (% TBSA) untuk formula.');
    else {
      const burn = (kk, id, src, why, lim, ref) => {
        const tot = kk * bb * tb, half = tot / 2, left = 8 - jam, r2 = half / 16;
        const r1 = left > 0 ? half / left : null;
        const res = ['total 24 jam ' + ml(tot)];
        res.push(left > 0 ? (jam > 0 ? 'sisa ' + fnum(left) + ' jam dari 8 jam pertama: ' : '8 jam pertama: ') + ml(half) + ' (' + mlh(r1) + ')' : '8 jam pertama sudah lewat');
        res.push('16 jam berikutnya: ' + ml(half) + ' (' + mlh(r2) + ')');
        rows.push({ id: id, src: src, f: kk + ' ml × ' + fnum(bb) + ' kg × ' + fnum(tb) + '%' + why + '; separuh dalam 8 jam pertama sejak kejadian', res: res,
          p: 'IVFD RL ' + (left > 0 ? ml(half) + ' dalam ' + fnum(left) + ' jam (' + mlh(r1) + '), lalu ' : '') + ml(half) + ' dalam 16 jam (' + mlh(r2) + ') sesuai ' + src + ' ' + kk + ' ml/kgBB/%TBSA', lim: lim, ref: ref });
      };
      burn(k, 'atls', 'ABA/ATLS 10', f.listrik ? ' (trauma listrik)' : kid ? ' (anak <14 tahun)' : ' (dewasa ≥14 tahun)',
        'Titrasi dengan urin. Waspada fluid creep bila lebih dari 5-7 ml/kg/%TBSA (' + mlr(5 * bb * tb, 7 * bb * tb) + ' per 24 jam).', 'ABLS 2018; Pham 2008');
      burn(4, 'park', 'Parkland', '', 'ABA 2024 (dewasa ≥20% TBSA): pertimbangkan mulai dari 2 ml/kg/%TBSA.', 'Baxter 1968; Cartotto 2024');
      rows.push({ id: 'lim', src: 'Batas waspada 24 jam', f: '>250 ml/kg per 24 jam', res: ['>' + ml(250 * bb)], p: null,
        lim: 'Di atas angka ini risiko komplikasi berat naik, termasuk sindrom kompartemen abdomen; ukur tekanan kandung kemih.', ref: 'JTS 2025; Ivy 2000' });
      if (jam >= 8) notes.push('Sudah ≥8 jam sejak kejadian: sesuaikan dengan cairan yang sudah masuk.');
    }
    const uo = f.listrik ? [1, 2] : bb < 30 ? [1, 1] : [0.5, 0.5];
    const uoTxt = uo[0] === uo[1] ? mlh(uo[0] * bb) : mlhr(uo[0] * bb, uo[1] * bb);
    rows.push({ id: 'uo', src: 'Target urin', f: (uo[0] === uo[1] ? fnum(uo[0]) : '1-2') + ' ml/kg/jam' + (f.listrik ? ' (trauma listrik dewasa)' : bb < 30 ? ' (anak <30 kg)' : ' (dewasa)'), res: [uoTxt], p: 'Target urin ' + uoTxt, ref: 'ABLS 2018' });
    notes.push('Hitung hanya luka bakar derajat II-III. Formula dipakai bila luas >20% (dewasa) atau >10% (anak). Tidak ada batas %TBSA di formula.' + (child && bb < 30 ? ' Anak <30 kg: tambah cairan rumatan berdekstrosa.' : '') + ' Syok di jam-jam awal jarang karena luka bakarnya sendiri; cari penyebab lain.');
  }
  return { rows: rows, notes: notes };
}

/* ---------- Tetesan infus ---------- */
// makro 20 tetes/ml, mikro 60 tetes/ml (faktor set infus bisa beda; tertulis di kemasannya)
export function tetesan(vol, jam, faktor) {
  const v = numv(vol), j = numv(jam);
  if (v == null || j == null || v <= 0 || j <= 0) return null;
  return { mlJam: v / j, tpm: (v * faktor) / (j * 60) };
}
