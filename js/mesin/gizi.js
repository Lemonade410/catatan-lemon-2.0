/* Status gizi anak: WHO 2006 (0-60 bulan), WHO 2007 dan CDC 2000 (di atasnya sampai 18 tahun).
   Mesin hitung disalin utuh dari Catatan Lemon lama (sudah dicocokkan dengan kolom SD dan persentil resmi). */
import { numv, parseISO, todayMid, ymd, tglText, fmt } from './teks.js';

export const GZE = (() => {
  const LINES = [-3, -2, -1, 0, 1, 2, 3];
  const r2 = v => Math.round(v * 100) / 100;
  const r1 = v => Math.round(v * 10) / 10;
  const com = (v, d) => v.toFixed(d).replace('.', ',');
  const zOf = (X, L, M, S) => (Math.abs(L) < 1e-12 ? Math.log(X / M) / S : (Math.pow(X / M, L) - 1) / (L * S));
  const xOf = (z, L, M, S) => (Math.abs(L) < 1e-12 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L));
  // WHO: indikator berbasis berat di luar ±3 SD memakai "restricted LMS" (WHO Anthro)
  function zRestricted(X, L, M, S) {
    const z = zOf(X, L, M, S);
    if (z > 3) { const s3 = xOf(3, L, M, S), s2 = xOf(2, L, M, S); return 3 + (X - s3) / (s3 - s2); }
    if (z < -3) { const s3 = xOf(-3, L, M, S), s2 = xOf(-2, L, M, S); return -3 + (X - s3) / (s2 - s3); }
    return z;
  }
  // Interpolasi L, M, S menurut kolom x (usia bulan atau panjang cm). null bila di luar tabel.
  function at(tab, x) {
    if (!tab || !tab.length || x < tab[0][0] - 1e-9 || x > tab[tab.length - 1][0] + 1e-9) return null;
    let i = 0;
    while (i < tab.length - 2 && tab[i + 1][0] < x) i++;
    const a = tab[i], b = tab[i + 1] || a;
    const f = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
    return { L: a[1] + (b[1] - a[1]) * f, M: a[2] + (b[2] - a[2]) * f, S: a[3] + (b[3] - a[3]) * f, i: i, f: f };
  }
  const lineName = v => (v === 0 ? 'Median' : (v > 0 ? '+' : '') + v + ' SD');
  function band(z) {
    const z2 = r2(z);
    if (LINES.indexOf(z2) >= 0) return 'Z = ' + lineName(z2);
    if (z2 < -3) return 'Z < -3 SD';
    if (z2 > 3) return 'Z > +3 SD';
    const lo = Math.floor(z2);
    return lineName(lo) + ' < Z < ' + lineName(lo + 1);
  }
  // Kategori Permenkes 2/2020 (WHO), dari z yang dibulatkan 2 desimal; "sd" inklusif
  const CAT = {
    bbu: z => (z < -3 ? 'BB sangat kurang' : z < -2 ? 'BB kurang' : z <= 1 ? 'BB normal' : 'risiko BB lebih'),
    tbu: z => (z < -3 ? 'sangat pendek' : z < -2 ? 'pendek' : z <= 3 ? 'normal' : 'tinggi'),
    gizi: z => (z < -3 ? 'gizi buruk' : z < -2 ? 'gizi kurang' : z <= 1 ? 'gizi baik' : z <= 2 ? 'berisiko gizi lebih' : z <= 3 ? 'gizi lebih' : 'obesitas'),
    lk: z => (z < -2 ? 'mikrosefali' : z > 2 ? 'makrosefali' : 'normal'),
    imt07: z => (z < -3 ? 'gizi buruk' : z < -2 ? 'gizi kurang' : z <= 1 ? 'gizi baik' : z <= 2 ? 'gizi lebih' : 'obesitas'),
    tbu07: z => (z < -3 ? 'sangat pendek' : z < -2 ? 'pendek' : 'normal'),
    bbu07: z => (z < -3 ? 'BB sangat kurang' : z < -2 ? 'BB kurang' : 'BB normal')
  };
  const NORMAL = { 'BB normal': 1, normal: 1, 'gizi baik': 1, 'BB baik': 1 };
  // RDA menurut HA tepat (bulan). Tabel 6 PNPK Tata Laksana Stunting (KMK HK.01.07/MENKES/1928/2022)
  function rda(ha, sex) {
    if (ha < 6) return [120, 120];
    if (ha < 12) return [110, 110];
    if (ha < 48) return [100, 100];
    if (ha < 84) return [90, 90];
    if (ha < 120) return [80, 80];
    if (ha < 144) return sex === 1 ? [60, 70] : [50, 60];
    return sex === 1 ? [50, 60] : [40, 50];
  }
  // Label usia untuk rentang HA: dua baris yang mengapit
  function haText(a, b) {
    if (b < 24 || (a < 24 && b === 24)) return a === b ? a + ' bulan' : a + '-' + b + ' bulan';
    const ya = Math.floor(a / 12), ma = a % 12, yb = Math.floor(b / 12), mb = b % 12;
    if (a === b) return ya + ' tahun' + (ma ? ' ' + ma + ' bulan' : '');
    if (ya === yb) return ya + ' tahun ' + ma + '-' + mb + ' bulan';
    return ya + ' tahun ' + ma + ' bulan - ' + yb + ' tahun' + (mb ? ' ' + mb + ' bulan' : '');
  }
  // Cari usia saat median = nilai; tab: baris [usia, L, M, S, ...]. Kembalikan {ha, a, b (label bulan), ia, ib}
  function heightAge(tab, v, labelFn) {
    if (!tab || v < tab[0][2] || v > tab[tab.length - 1][2]) return null;
    for (let i = 0; i < tab.length - 1; i++) {
      const lo = tab[i][2], hi = tab[i + 1][2];
      if (v >= lo && v <= hi) {
        const f = hi === lo ? 0 : (v - lo) / (hi - lo);
        return { ha: tab[i][0] + (tab[i + 1][0] - tab[i][0]) * f, a: labelFn(tab[i][0]), b: labelFn(tab[i + 1][0]), ia: i, ib: i + 1 };
      }
    }
    return null;
  }
  // Pita persentil CDC di usia tepat (dari LMS)
  const ZP = { P3: -1.880793608, P5: -1.644853627, P10: -1.281551566, P25: -0.67448975, P50: 0, P75: 0.67448975, P85: 1.036433389, P90: 1.281551566, P95: 1.644853627, P97: 1.880793608 };
  function pBand(X, lms, cols) {
    const vals = cols.map(c => xOf(ZP[c], lms.L, lms.M, lms.S));
    if (X < vals[0]) return { t: '< ' + cols[0], lo: -1 };
    if (X > vals[vals.length - 1]) return { t: '> ' + cols[cols.length - 1], lo: cols.length - 1 };
    for (let i = 0; i < vals.length - 1; i++) if (X >= vals[i] && X <= vals[i + 1]) return { t: cols[i] + '-' + cols[i + 1], lo: i };
    return { t: '', lo: -1 };
  }
  const kg = v => com(v, 1) + ' kg';
  // input: {sex:1|2, ageMo, bb, tb, cara:0 berbaring|1 berdiri, lk, write:'cdc'|'who07', show07, showCdc, bbuT:[60,80,120], kkT}
  function calc(GZ, inp) {
    const res = { blocks: [], concl: '', miss: [], notes: [], tables: [] };
    const sx = inp.sex, age = inp.ageMo, bb = inp.bb, tb = inp.tb;
    if (sx !== 1 && sx !== 2) res.miss.push('jenis kelamin');
    if (age == null) res.miss.push('usia');
    if (bb == null) res.miss.push('BB');
    if (tb == null) res.miss.push('PB/TB');
    if (res.miss.length) return res;
    if (age > 216) { res.notes.push('Usia di atas 18 tahun, di luar rentang status gizi anak.'); return res; }
    const lying = inp.cara === 0;
    // Nilai untuk tabel panjang badan (berbaring) dan tinggi badan (berdiri), koreksi 0,7 cm aturan WHO
    const len = lying ? tb : tb + 0.7, hgt = lying ? tb - 0.7 : tb;
    // 0-60 bulan penuh: WHO 2006 (usia 60,x bulan dibaca di baris 60); di atasnya CDC 2000 dan WHO 2007
    if (Math.floor(age) <= 60) res.blocks.push(who06(GZ, age > 60 ? Object.assign({}, inp, { ageMo: 60 }) : inp, len, hgt));
    else {
      const cdc = cdcBlock(GZ, inp, hgt);
      const w07 = who07(GZ, inp, hgt, cdc);
      if (inp.show07 !== false) res.blocks.push(w07);
      if (inp.showCdc !== false) res.blocks.push(cdc);
      w07.write = inp.write === 'who07';
      cdc.write = inp.write !== 'who07';
    }
    res.blocks.forEach(b => { if (b.write === undefined) b.write = true; });
    const wb = res.blocks.filter(b => b.write)[0];
    res.concl = wb ? wb.concl : '';
    return res;
  }
  function energy(res, sex, ha, bbi, kkT, lab) {
    const R = rda(ha, sex), sfx = lab ? ' ' + lab : '';
    res.lines.push({ t: 'RDA' + sfx + ': ' + (R[0] === R[1] ? R[0] : R[0] + '-' + R[1]) + ' kkal/kgBB/hari' });
    const bbi1 = r1(bbi);
    let target;
    if (R[0] === R[1]) {
      target = Math.round(bbi1 * R[0]);
      res.lines.push({ t: 'KK' + sfx + ' = ' + target + ' kkal/hari' });
    } else {
      const a = Math.round(bbi1 * R[0]), b = Math.round(bbi1 * R[1]);
      const auto = Math.floor((a + b) / 2 / 50) * 50;
      target = kkT != null && kkT > 0 ? kkT : auto;
      res.lines.push({ t: 'KK' + sfx + ' = ' + a + '-' + b + ' kkal/hari --> ' + target + ' kkal/hari' });
      res.kkRange = [a, b, auto];
    }
    res.target = target;
    res.rda = R;
  }
  function addEnergyNotes(res) {
    if (res.target == null) return;
    if (res.giziCat === 'gizi buruk') res.lines.push({ t: 'Gizi buruk: energi ikut Pedoman Tata Laksana Gizi Buruk; bila pakai target BBI x RDA, mulai 50-75% target = ' + Math.round(res.target * 0.5) + '-' + Math.round(res.target * 0.75) + ' kkal/hari (cegah refeeding)', abn: true });
    if (res.giziCat === 'obesitas') res.lines.push({ t: 'Obesitas: kalori diturunkan bertahap sampai target', abn: true });
  }
  function concl(gizi, tbCat, bbCat) {
    const tbw = tbCat === 'normal' ? 'baik' : tbCat;
    let s = gizi + ', perawakan ' + tbw;
    if (bbCat) s += ', ' + (bbCat === 'BB normal' ? 'BB baik' : bbCat);
    return s;
  }
  function who06(GZ, inp, len, hgt) {
    const sx = inp.sex, age = inp.ageMo, W = GZ.who, u24 = age < 24;
    const res = { id: 'who06', title: 'Skrining gizi (WHO 2006):', lines: [], tables: [], notes: [] };
    // BB/U
    const wa = at(W.wfa[sx], age);
    const zBBU = zRestricted(inp.bb, wa.L, wa.M, wa.S), cBBU = CAT.bbu(r2(zBBU));
    res.lines.push({ t: 'BB/U: ' + band(zBBU), abn: !NORMAL[cBBU], cat: cBBU, z: zBBU });
    res.tables.push({ lab: 'BB/U (kg)', kind: 'sd', row: GZ.who.wfa[sx][Math.floor(age)], rowLab: Math.floor(age) + ' bulan', x: inp.bb });
    // PB/U atau TB/U
    const tabLH = u24 ? W.lfa[sx] : W.hfa[sx], vLH = u24 ? len : hgt;
    const la = at(tabLH, age);
    const zLH = zOf(vLH, la.L, la.M, la.S), cLH = CAT.tbu(r2(zLH));
    const labLH = u24 ? 'PB/U' : 'TB/U';
    res.lines.push({ t: labLH + ': ' + band(zLH), abn: !NORMAL[cLH], cat: cLH, z: zLH });
    const rowLH = tabLH.filter(rw => rw[0] === Math.floor(age))[0];
    res.tables.push({ lab: labLH + ' (cm)', kind: 'sd', row: rowLH, rowLab: Math.floor(age) + ' bulan', x: vLH });
    // BB/PB atau BB/TB
    const tabW = u24 ? W.wfl[sx] : W.wfh[sx], vW = u24 ? len : hgt, labW = u24 ? 'BB/PB' : 'BB/TB';
    const wl = at(tabW, vW);
    let cW = null;
    if (wl) {
      const zW = zRestricted(inp.bb, wl.L, wl.M, wl.S); cW = CAT.gizi(r2(zW));
      res.lines.push({ t: labW + ': ' + band(zW), abn: !NORMAL[cW], cat: cW, z: zW });
      const rows = [tabW[wl.i]]; if (wl.f > 0 && tabW[wl.i + 1]) rows.push(tabW[wl.i + 1]);
      res.tables.push({ lab: labW + ' (kg)', kind: 'sd', rows: rows, rowUnit: 'cm', x: inp.bb });
    } else res.lines.push({ t: labW + ': ' + (u24 ? 'PB' : 'TB') + ' di luar rentang tabel' });
    // IMT/U (dipakai untuk kesimpulan bila PB/TB di luar tabel BB/PB-BB/TB)
    const bmi = inp.bb / Math.pow(vW / 100, 2);
    const ba = at(u24 ? W.bfl[sx] : W.bfh[sx], age);
    const zBMI = ba ? zRestricted(bmi, ba.L, ba.M, ba.S) : null;
    // LK/U
    if (inp.lk != null) {
      const ha = at(W.hc[sx], age);
      const zLK = zOf(inp.lk, ha.L, ha.M, ha.S), cLK = CAT.lk(r2(zLK));
      res.lines.push({ t: 'LK/U: ' + band(zLK), abn: cLK !== 'normal', cat: cLK, z: zLK });
      res.tables.push({ lab: 'LK/U (cm)', kind: 'sd', row: W.hc[sx][Math.floor(age)], rowLab: Math.floor(age) + ' bulan', x: inp.lk });
    }
    // HA: tabel PB (0-24 bulan, berbaring) lalu TB (24-60 bulan, berdiri)
    let H = heightAge(W.lfa[sx], len, m => m), haTab = W.lfa[sx], haV = len, haLab = 'PB/U';
    if (!H) { H = heightAge(W.hfa[sx], hgt, m => m); haTab = W.hfa[sx]; haV = hgt; haLab = 'TB/U'; }
    const giziCat = cW || (zBMI != null ? CAT.gizi(r2(zBMI)) : null);
    res.giziCat = giziCat;
    if (!H) {
      res.lines.push({ t: 'HA: di luar rentang tabel' });
    } else {
      res.lines.push({ t: 'HA: ' + haText(H.a, H.b) });
      res.tables.push({ lab: 'HA: median ' + haLab + ' (cm)', kind: 'sd', rows: [haTab[H.ia], haTab[H.ib]], rowUnit: 'bulan', x: haV, ha: true });
      if (wl) {
        const bbi = r1(wl.M);
        res.bbi = bbi;
        res.lines.push({ t: 'BBI: ' + kg(bbi) });
        energy(res, inp.sex, H.ha, bbi, inp.kkT);
        addEnergyNotes(res);
      }
    }
    res.concl = giziCat ? concl(giziCat, cLH, cBBU) : '';
    return res;
  }
  function cdcBlock(GZ, inp, hgt) {
    const sx = inp.sex, age = inp.ageMo, C = GZ.cdc, cols = GZ.cdcCols;
    const res = { id: 'cdc', title: 'Skrining gizi (CDC 2000):', lines: [], tables: [], notes: [] };
    const T = inp.bbuT || [60, 80, 120];
    const w = at(C.wt[sx], age), s = at(C.st[sx], age), bm = at(C.bmi[sx], age);
    // Baris CDC di x,5 bulan mewakili bulan penuh x (usia 108,0-108,9 bulan -> baris 108,5)
    const rowAt = tab => tab.filter(rw => Math.floor(rw[0]) === Math.floor(age) && rw[0] % 1 !== 0)[0] || tab.filter(rw => Math.floor(rw[0]) === Math.floor(age))[0] || tab[tab.length - 1];
    const monthLab = a => Math.floor(a);
    // BB/U % median
    const pBBU = Math.round(inp.bb / w.M * 100);
    const cBBU = pBBU > T[2] ? 'BB lebih' : pBBU >= T[1] ? 'BB baik' : pBBU >= T[0] ? 'BB kurang' : 'BB sangat kurang';
    res.lines.push({ t: 'BB/U: ' + pBBU + '%', abn: cBBU !== 'BB baik', cat: cBBU });
    res.tables.push({ lab: 'BB/U (kg)', kind: 'p', cols: cols.wt, row: rowAt(C.wt[sx]), rowLab: monthLab(rowAt(C.wt[sx])[0]) + ' bulan', x: inp.bb, calc: com(inp.bb, inp.bb % 1 ? 1 : 0) + ' / ' + com(w.M, 1) + ' x 100% = ' + pBBU + '%' });
    // TB/U % median + pita persentil
    const pTBU = Math.round(hgt / s.M * 100), bTB = pBand(hgt, s, cols.st);
    const cTBU = bTB.t === '< P3' ? 'pendek' : bTB.t === '> P97' ? 'tinggi' : 'normal';
    res.lines.push({ t: 'TB/U: ' + pTBU + '% (' + bTB.t + ')', abn: cTBU !== 'normal', cat: cTBU });
    res.tables.push({ lab: 'TB/U (cm)', kind: 'p', cols: cols.st, row: rowAt(C.st[sx]), rowLab: monthLab(rowAt(C.st[sx])[0]) + ' bulan', x: hgt, calc: com(hgt, hgt % 1 ? 1 : 0) + ' / ' + com(s.M, 1) + ' x 100% = ' + pTBU + '%' });
    // HA dan BBI
    const H = heightAge(C.st[sx], hgt, monthLab);
    let bbi = null;
    if (H) {
      const wh = at(C.wt[sx], H.ha);
      if (wh) bbi = r1(wh.M);
    }
    // BB/TB (Waterlow) dan IMT/U
    const bmi = inp.bb / Math.pow(hgt / 100, 2), bB = pBand(bmi, bm, cols.bmi);
    let cW = null, pW = null;
    if (bbi) {
      pW = Math.round(inp.bb / bbi * 100);
      if (pW < 70) cW = 'gizi buruk';
      else if (pW <= 90) cW = 'gizi kurang';
      else if (pW <= 110) cW = 'gizi baik';
      else {
        const p85 = xOf(ZP.P85, bm.L, bm.M, bm.S), p95 = xOf(ZP.P95, bm.L, bm.M, bm.S);
        cW = bmi > p95 ? 'obesitas' : bmi > p85 ? 'gizi lebih' : 'gizi baik';
      }
      res.lines.push({ t: 'BB/TB: ' + pW + '%', abn: cW !== 'gizi baik', cat: cW });
    } else res.lines.push({ t: 'BB/TB: tidak dihitung (HA di luar rentang tabel)' });
    const imtAbn = bB.t === '< P3' || /P85-P90|P90-P95|P95-P97|> P97/.test(bB.t) || bB.t === 'P3-P5';
    res.lines.push({ t: 'IMT/U: ' + bB.t, abn: imtAbn });
    res.tables.push({ lab: 'IMT/U (kg/m²)', kind: 'p', cols: cols.bmi, row: rowAt(C.bmi[sx]), rowLab: monthLab(rowAt(C.bmi[sx])[0]) + ' bulan', x: bmi, calc: 'IMT = ' + com(inp.bb, inp.bb % 1 ? 1 : 0) + ' / (' + com(hgt / 100, 2) + ')² = ' + com(bmi, 1) });
    res.giziCat = cW;
    res.haInfo = H;
    if (!H) res.lines.push({ t: 'HA: di luar rentang tabel' });
    else {
      res.lines.push({ t: 'HA: ' + haText(H.a, H.b) });
      res.tables.push({ lab: 'HA: median TB/U (cm)', kind: 'p', cols: cols.st, rows: [C.st[sx][H.ia], C.st[sx][H.ib]], rowUnit: 'bulan', x: hgt, ha: true });
      if (bbi) {
        res.lines.push({ t: 'BBI: ' + kg(bbi) });
        const wa = C.wt[sx].filter(rw => rw[0] >= C.st[sx][H.ia][0] - 1e-9 && rw[0] <= C.st[sx][H.ib][0] + 1e-9);
        res.tables.push({ lab: 'BBI: median BB/U di usia tinggi (kg)', kind: 'p', cols: cols.wt, rows: wa, rowUnit: 'bulan', x: bbi, bbi: true, calc: 'BB/TB = ' + com(inp.bb, inp.bb % 1 ? 1 : 0) + ' / ' + com(bbi, 1) + ' x 100% = ' + pW + '%' });
        energy(res, inp.sex, H.ha, bbi, inp.kkT);
        addEnergyNotes(res);
      }
    }
    res.bbi = bbi;
    res.concl = cW ? concl(cW, cTBU, cBBU) : '';
    return res;
  }
  function who07(GZ, inp, hgt, cdc) {
    const sx = inp.sex, W = GZ.w07, age = Math.max(inp.ageMo, W.hfa[sx][0][0]);
    const res = { id: 'who07', title: 'Skrining gizi (WHO 2007):', lines: [], tables: [], notes: [], lmsOnly: true };
    let cBBU = null;
    if (age <= 120) {
      const wa = at(W.wfa[sx], age);
      const z = zRestricted(inp.bb, wa.L, wa.M, wa.S); cBBU = CAT.bbu07(r2(z));
      res.lines.push({ t: 'BB/U: ' + band(z), abn: cBBU !== 'BB normal', cat: cBBU, z: z });
      res.tables.push({ lab: 'BB/U (kg)', kind: 'lms', row: rowOf(W.wfa[sx], age), rowLab: Math.floor(age) + ' bulan', x: inp.bb });
    }
    const ha = at(W.hfa[sx], age);
    const zT = zOf(hgt, ha.L, ha.M, ha.S), cT = CAT.tbu07(r2(zT));
    res.lines.push({ t: 'TB/U: ' + band(zT), abn: cT !== 'normal', cat: cT, z: zT });
    res.tables.push({ lab: 'TB/U (cm)', kind: 'lms', row: rowOf(W.hfa[sx], age), rowLab: Math.floor(age) + ' bulan', x: hgt });
    const bmi = inp.bb / Math.pow(hgt / 100, 2);
    const ba = at(W.bfa[sx], age);
    const zB = zRestricted(bmi, ba.L, ba.M, ba.S), cB = CAT.imt07(r2(zB));
    res.lines.push({ t: 'IMT/U: ' + band(zB), abn: cB !== 'gizi baik', cat: cB, z: zB });
    res.tables.push({ lab: 'IMT/U (kg/m²)', kind: 'lms', row: rowOf(W.bfa[sx], age), rowLab: Math.floor(age) + ' bulan', x: bmi });
    res.giziCat = cB;
    // HA, BBI, RDA, KK selalu dari CDC
    const H = cdc.haInfo;
    if (!H) res.lines.push({ t: 'HA (CDC): di luar rentang tabel' });
    else {
      res.lines.push({ t: 'HA (CDC): ' + haText(H.a, H.b) });
      if (cdc.bbi) {
        res.lines.push({ t: 'BBI (CDC): ' + kg(cdc.bbi) });
        energy(res, inp.sex, H.ha, cdc.bbi, inp.kkT, '(CDC)');
        addEnergyNotes(res);
      }
    }
    res.concl = concl(cB, cT, cBBU);
    return res;
  }
  function rowOf(tab, age) { let i = 0; while (i < tab.length - 1 && tab[i + 1][0] <= Math.floor(age) + 1e-9) i++; return tab[i]; }
  return { calc: calc, band: band, zOf: zOf, xOf: xOf, zRestricted: zRestricted, at: at, haText: haText, rda: rda, ZP: ZP };
})();

// Tabel pertumbuhan (±200 KB) dimuat hanya saat Status gizi dibuka
let tabel = null, janji = null;
export const tabelGizi = () => tabel;
export function muatGizi() {
  if (!janji) janji = fetch(new URL('../../data/gizi.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('tabel tidak terbaca'); return r.json(); }).then(j => (tabel = j), e => { janji = null; throw e; });
  return janji;
}
// Usia tepat dari tanggal lahir: bulan kalender penuh + sisa hari / 30,4375; tanpa tanggal lahir pakai usia biasa (bulan)
export function usiaGizi(dob, tgl, umurBln) {
  const d0 = parseISO(dob);
  if (d0) {
    const d1 = parseISO(tgl) || todayMid(), days = Math.round((d1 - d0) / 86400000);
    if (days >= 0) { const q = ymd(d0, d1); return { mo: q[0] * 12 + q[1] + q[2] / 30.4375, days, exact: true, d0, d1 }; }
  }
  return umurBln == null ? null : { mo: umurBln, exact: false };
}
export function teksUsiaGizi(a, tgl) {
  if (!a) return '';
  if (a.exact) { const q = ymd(a.d0, a.d1); return 'Usia ' + (q[0] ? q[0] + ' tahun ' : '') + q[1] + ' bulan ' + q[2] + ' hari (' + fmt(a.mo, 1) + ' bulan), dihitung sampai ' + (tgl ? tglText(a.d1) : 'hari ini') + '.'; }
  return 'Usia ' + fmt(a.mo, 1) + ' bulan, kurang presisi. Isi tanggal lahir supaya tepat.';
}
const pos = v => (v != null && v > 0 ? v : null);
// d = {sex 0|1, umur (bulan), bb, tb}, g = {dob, tgl, cara, lk, kkT}, p = {write, show07, showCdc}
export function hitungGizi(d, g, p, ambang) {
  if (!tabel) return null;
  const a = usiaGizi(g.dob, g.tgl, d.umur), cara = g.cara != null ? g.cara : a == null ? null : a.mo < 24 ? 0 : 1;
  const inp = { sex: d.sex == null ? null : d.sex + 1, ageMo: a ? a.mo : null, bb: pos(numv(d.bb)), tb: pos(numv(d.tb)), cara, lk: pos(numv(g.lk)), write: p.write, show07: p.show07, showCdc: p.showCdc, bbuT: ambang, kkT: pos(numv(g.kkT)) };
  let r;
  try { r = GZE.calc(tabel, inp); } catch (e) { r = { blocks: [], concl: '', miss: [], notes: ['Tidak bisa dihitung, periksa isian usia, BB, dan PB/TB.'] }; }
  r.inp = inp; r.usia = a;
  return r;
}
export const blokTulis = r => (r ? r.blocks.filter(b => b.write)[0] || null : null);
