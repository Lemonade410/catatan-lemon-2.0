/* Tema dipasang sebelum halaman digambar supaya tidak berkedip. Bukan modul: harus jalan lebih dulu */
try {
  const t = (JSON.parse(localStorage.getItem('lemon2.setelan') || '{}') || {}).tema;
  if (t === 'terang' || t === 'gelap') document.documentElement.setAttribute('data-tema', t);
} catch (e) { /* penyimpanan tidak tersedia */ }
