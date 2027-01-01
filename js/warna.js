/* Untuk peramban yang belum mengenal light-dark() dan color-mix(), mis. iPhone dengan iOS di bawah 17.5. Tanpa diganti, gambar animasinya jadi hitam.
   light-dark(terang, gelap) -> terang. color-mix() -> warna yang bagiannya lebih besar, yaitu keadaan sehatnya */
export function warnaLama(css) {
  const nama = /(light-dark|color-mix)\(/;
  for (let m; (m = nama.exec(css));) {
    const bagian = [];
    let i = m.index + m[0].length, mulai = i, dalam = 1;
    for (; i < css.length && dalam; i++) { const c = css[i]; if (c === '(') dalam++; else if (c === ')') dalam--; if (!dalam || (c === ',' && dalam === 1)) { bagian.push(css.slice(mulai, i).trim()); mulai = i + 1; } }
    const p = /^(.*?)\s+(?:var\(--[\w-]+,\s*)?(\d+)%\)?$/.exec(bagian[1]);   // "warna 75%" atau "warna var(--nama, 0%)"
    css = css.slice(0, m.index) + (m[1] === 'light-dark' ? bagian[0] : p && +p[2] >= 50 ? p[1] : bagian[2]) + css.slice(i);
  }
  return css;
}
