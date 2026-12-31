/* Catatan Lemon 2.0: seluruh berkas aplikasi disimpan di perangkat, supaya terbuka cepat dan tetap jalan tanpa sinyal.
   Catatan pasien tidak pernah lewat sini.
   VERSI dan BERKAS ditulis oleh perkakas/versi.mjs. Jalankan itu setiap sebelum push, kalau tidak perangkat tetap memakai versi lama. */
const VERSI = '2027-01-01-ea199ce2';
const BERKAS = {
  "css/app.css": "sha256-8zppAEoU/AwGR3gs9TzLlpbBW9x9DXViBo/KFgWLaUs=",
  "data/edukasi.json": "sha256-O2kQ6WyBvOyW05U8i5FqneQ0EzilCtquHKbXO2sBlp8=",
  "data/gizi.json": "sha256-IiQ+tO364lIYmoSmtMS5RJvjZNE2TdFS6YwhYZspcz4=",
  "data/kartu.json": "sha256-lqpwvtp/3aPz6XPR22heajuLAe3hHzoz+Ape+egobpo=",
  "fonts/atkinson-next-simbol.woff2": "sha256-KmSgU0tRcALnViUd0QiI05m22Xdy2klWxr3xHs+zTxo=",
  "fonts/atkinson-next.woff2": "sha256-CobygJwC029kyC+wa6uP64P3FI1t6/zB0XNhfY9TfF0=",
  "fonts/mplus-rounded-800.woff2": "sha256-zGhgCnzmEUeSqg4Byw1WMAqF+uIWQHKq87fsmBoLNco=",
  "ikon/pensil-192.png": "sha256-rCEFURWaNRXrigC37McoH/aS+2VIjgnAaAT8/rAEnkg=",
  "ikon/pensil-512.png": "sha256-gqnsBoAfCFa+NWsgI1lETJwtt4SyPcsu+iL81WMGSZU=",
  "ikon/pensil-apple.png": "sha256-AAhc9GDKV+FpV+Q6HsQd/1ld9SxW3P9S9mbzzqlwK0A=",
  "ikon/pensil-penuh-192.png": "sha256-zkzXdDz8nwX2MO9IDHz5p+DB5KZiI/wIDWJEyHEgRFw=",
  "ikon/pensil-penuh-512.png": "sha256-ei/Ni10H73sIJ/vbjt5ZUxhWvMG0Xnaos60Z3ABUWds=",
  "ikon/pensil.svg": "sha256-cmABfCaRLwZcRtCcYB/uRduL9cubzS5AdmlUCzieIOQ=",
  "./": "sha256-TJdvjlxd1mXU+detyS1z+3w4T0rqqD6QT1bRVKrL10E=",
  "js/awan.js": "sha256-ms1VN/fegzEMKJ/XJ0oKE2Wl5jZNgG25oUtbtfNDvjk=",
  "js/data/dosis.js": "sha256-7tgrtiOQa9FdXp4pE0MZWBeMTIOFdKP/ANLdxJaBuCk=",
  "js/data/ekg-gambar.js": "sha256-lRr17As3CoMJSHwo17oCi9pfaTGpkqRmjcPkBJbcTpQ=",
  "js/data/ekg.js": "sha256-bhHdWmADEM7VDeha8+f4shLaIlAX3yGgqxFenOfPmlo=",
  "js/data/guideline.js": "sha256-bQ3MRwPDvwIjyz2V25kgr8umG0KE55c+ETyhN6IXKKY=",
  "js/data/isian.js": "sha256-/NqcZgO5WAWrqyitUxfyjBQRmRYRRwLB4mrVsum3Kb0=",
  "js/data/obat.js": "sha256-iUqUH3toyV2x/NPIRZT0GdquSU0tABV1hWisPzz7SeQ=",
  "js/data/singkatan.js": "sha256-3/dFAelxqTHOzLacMS+TEYR2LOapZm0O6rIoWppxsYA=",
  "js/data/sumber.js": "sha256-KJOcbNZJvahO3+vScMMQUU2thJJLgLC7wEdUPqkIM8Y=",
  "js/data/template.js": "sha256-Q3icoxMYr95HsaHYKoOOB2PgK2xqYwdqazNU7eHjPMw=",
  "js/main.js": "sha256-aIhbd0wqs0yVqEufKOie9QuPvZYkE/+x7vqL35NQT2Y=",
  "js/mesin/alergi.js": "sha256-GlHZ6DKWD42+6mQgTz7z0o/wesB+Xq06tZPCcn1jzrw=",
  "js/mesin/bayi.js": "sha256-bezBd84WE0OaLj0eJdgqR3s8V4mxp/mpjkAYwIYpacA=",
  "js/mesin/bb.js": "sha256-NW07M/uRx47c0vHxnFI4pG/xLJ7DctHkgk+mKxtYeDM=",
  "js/mesin/cairan.js": "sha256-10ke/z8eDu3glxPGwpLEbhnMg9/34lq+KEe1igWFlKk=",
  "js/mesin/catatan.js": "sha256-rWoLfxTLn995tN11xuMqUaUtxG0wFsvDilhspti0A+E=",
  "js/mesin/edukasi.js": "sha256-KlP97dYxpFyw5r770CpzSr06NFrh6cMCfGvslXwm/jA=",
  "js/mesin/ekg.js": "sha256-5/HZzuYjSU87w47AbKGOhhr1zd91szBYTRfh015YcdE=",
  "js/mesin/emr.js": "sha256-mYLdvZ3fjeHcaNrSu1SPAoS258XmiloqKZn3GPy2TtM=",
  "js/mesin/gizi.js": "sha256-LlK3MQVWM3zNKBtRxDrq53rUbv4BMKatirhpG4pW1VA=",
  "js/mesin/kartu.js": "sha256-PB7TWZuYLVBiUXUnOX9TRXIuXXsWRnpb8JRTJLq5L6s=",
  "js/mesin/lab.js": "sha256-PUQQbYwl/8g4B5oI2drYl7eZpw3QCD+xbW5MmzQC8KE=",
  "js/mesin/obat.js": "sha256-d4uNh9J3z7CTHhVTvZTXuWJDICRxj2SxYdv9K2PfOYc=",
  "js/mesin/resep.js": "sha256-lnHjzvBBSxOacynWJpwdOIgsfDnitZ/CxjXowxT9bmQ=",
  "js/mesin/skor.js": "sha256-S1WjeQYoR2TUOz9Kw/kM/I17AYuH7eouVkAoZOwmp2A=",
  "js/mesin/teks.js": "sha256-tPxYL7sN5FmDVWB67yw9p5JZsvTxb1d25Do+P1i7jQA=",
  "js/mesin/ttv.js": "sha256-6Zq/EUCUJkC/EQmVfpY4vSH8XWTSIbfnlpv+o/xRawI=",
  "js/rute.js": "sha256-3rZk+tGulHyCURq4pC3putS7izxblAyp+XekmNeyolE=",
  "js/setelan.js": "sha256-IN2nfw01HG0J2nXOfaT9mxcgNsxyr44x7arZuxrJ8NM=",
  "js/simpan.js": "sha256-o6g2ayqhJMORwK+Q2qFjIdcpBQsqV4TEXsPR3FXN3fo=",
  "js/tampil/a-cairan.js": "sha256-0+ngslXnl1DsYn2WWWHSb090xrvOSF6aYNVPDS/54jM=",
  "js/tampil/a-dehidrasi.js": "sha256-Uok+GMLY93nNK3mTfV1fWyltit8dZhAq8d4jHlvEO68=",
  "js/tampil/a-dosis.js": "sha256-sLfCf85Zewev8wTbRFzVFtUJuKSaBLfKd5lwh/yLY40=",
  "js/tampil/a-ekg.js": "sha256-kT/HtJUKEoHDdTIDbce2FpAh7NA6mv0zHwWPJcP9fRU=",
  "js/tampil/a-ginjal.js": "sha256-NESKrczfyvAykqG4hkfmRHxHS+6PUP0JAKL/AWvovxU=",
  "js/tampil/a-gizi.js": "sha256-vR9sT/YG63Nyh7rZmPNOdJZJB8ojN7edz5qoFb8zecE=",
  "js/tampil/a-hitung.js": "sha256-DaBcUJktHu9JuTP9nwlLqbW3VjYP4fmOB97Gp1OJ0l4=",
  "js/tampil/a-lab.js": "sha256-D4xO5hMhnaUFgc19wMCbHjOB91RRvBqgveLGoV6udqs=",
  "js/tampil/a-poli.js": "sha256-vkpLJG3LMIfHYuNnb3Wids4EguQSWOqCD1xjeVsQ0xA=",
  "js/tampil/a-pompa.js": "sha256-DRw1RCLSZk5/DGSylxMYXksMBBhwuBJ1Dw7jgU935K8=",
  "js/tampil/a-ttv.js": "sha256-AJII44CFkSH1eGFF0baoloebNmsqM8ACP20pMLSRfO4=",
  "js/tampil/alat-daftar.js": "sha256-h9JFwr4prOfOsteih7tdosnUKd0zuo8k+DdPfye6KwA=",
  "js/tampil/alat-dasar.js": "sha256-yWuIIhdR1RQCq9dBHHcXh89t3DkAXccRySJFhrJ6+Wk=",
  "js/tampil/alat-pakai.js": "sha256-BTFg0ccMpZE/oBLbyI5DYmMWgpfinugNm82ZaADYrQY=",
  "js/tampil/alat.js": "sha256-sX6EK2F1z0GvipTF+3WuZZlMziiHJ8z9IV7hJb8reR8=",
  "js/tampil/atur.js": "sha256-kwgz1WuZPqy1O81P1vQfEq7DA3AEQKoIm6eJm9Q0f5M=",
  "js/tampil/bayi.js": "sha256-Q+PuSt+mpdSeqJwNHHlnUTsCHx6WzWSgUGflnEMCc0o=",
  "js/tampil/beranda.js": "sha256-1ZJtAbEHvfu39b/6WPL/4+/zK0fDBpvbqocdppcyrUw=",
  "js/tampil/cppt.js": "sha256-E83EAbiBvvuhE5l6POwfpboU44vKFMl9Y38OFiDLQfo=",
  "js/tampil/edukasi.js": "sha256-aq9YXZkV0oJNAzjSX7wPjXu/EaPyYFXMGYXRUm94nT4=",
  "js/tampil/kartu.js": "sha256-RiUZQ64ZC70AnwPMIWJxJimYSOG+jO/owRDZeklyvgw=",
  "js/tampil/operan.js": "sha256-DLOxRGpUiIDvJZ9FoUSRfpAeFsz+YCiTvvzU27dPLmg=",
  "js/tampil/sisip.js": "sha256-8fd0+m6FU+o0EntDF8C1/5kNMXE4PPT6VxH6nmZnPIo=",
  "js/tampil/tugas.js": "sha256-prmM/IQH0ugJX410CVqKfbCqM16JV4c4ndXSfKB+V2s=",
  "js/tema.js": "sha256-lPgxjR5uFWQkWQuTPiRdxPNXK9fX67wPVDPDwAcsSeI=",
  "js/ui.js": "sha256-DgkLdwO4QTUlTWKgRN3JO5VBrWJsU9e7ZeHeiimesvU=",
  "js/versi.js": "sha256-5RJ+vb/g2jPGfj4pPxmnkyfOwOT+oKIyZO0PTUaB9N4=",
  "lib/qrcode.js": "sha256-GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=",
  "manifest.webmanifest": "sha256-K4ZLbBDu5kebekH0zCuVgQTugd7aqd20ZHK5sdxieZA="
};

/* Simpanan dipakai bersama semua aplikasi di alamat github.io yang sama, jadi yang disentuh hanya yang berawalan ini */
const AWAL = 'lemon2-', NAMA = AWAL + VERSI;
const alamat = u => new URL(u, registration.scope).href;
// integrity: berkas dari versi lain ditolak, jadi versi yang tercampur tidak pernah terpasang
const minta = u => new Request(alamat(u), { cache: 'no-cache', integrity: BERKAS[u] });

addEventListener('install', e => { e.waitUntil(caches.open(NAMA).then(c => c.addAll(Object.keys(BERKAS).map(minta)))); });
addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith(AWAL) && k !== NAMA).map(k => caches.delete(k)))).then(() => clients.claim()));
});
addEventListener('message', e => {
  if (e.data === 'pasang') skipWaiting();
  else if (e.data === 'versi' && e.ports[0]) e.ports[0].postMessage(VERSI);
});
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !u.href.startsWith(registration.scope)) return;   // Google Docs dan alamat lain tidak lewat sini
  const pergi = r.mode === 'navigate', akar = new URL(registration.scope).pathname;
  if (pergi && u.pathname !== akar && u.pathname !== akar + 'index.html') return;
  if (pergi) e.waitUntil(lengkapi());
  e.respondWith(caches.open(NAMA).then(c => c.match(pergi ? alamat('./') : r, { ignoreSearch: true, ignoreVary: true })).then(ada => ada || fetch(r)));
});
// Simpanan bisa terhapus dari luar, mis. oleh aplikasi lain di alamat yang sama: isi lagi yang kurang
async function lengkapi() {
  const c = await caches.open(NAMA), ada = new Set((await c.keys()).map(r => r.url)), kurang = Object.keys(BERKAS).filter(u => !ada.has(alamat(u)));
  if (kurang.length) await c.addAll(kurang.map(minta)).catch(() => {});
}
