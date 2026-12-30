/* Catatan Lemon 2.0: seluruh berkas aplikasi disimpan di perangkat, supaya terbuka cepat dan tetap jalan tanpa sinyal.
   Catatan pasien tidak pernah lewat sini.
   VERSI dan BERKAS ditulis oleh perkakas/versi.mjs. Jalankan itu setiap sebelum push, kalau tidak perangkat tetap memakai versi lama. */
const VERSI = '2026-12-30-14a0ba69';
const BERKAS = {
  "css/app.css": "sha256-DBqwf3va3uDlRnCNXIKAjRYQ8lnZnzrGN06tQXDqnZo=",
  "data/edukasi.json": "sha256-O2kQ6WyBvOyW05U8i5FqneQ0EzilCtquHKbXO2sBlp8=",
  "data/gizi.json": "sha256-IiQ+tO364lIYmoSmtMS5RJvjZNE2TdFS6YwhYZspcz4=",
  "data/kartu.json": "sha256-lqpwvtp/3aPz6XPR22heajuLAe3hHzoz+Ape+egobpo=",
  "fonts/atkinson-next-simbol.woff2": "sha256-KmSgU0tRcALnViUd0QiI05m22Xdy2klWxr3xHs+zTxo=",
  "fonts/atkinson-next.woff2": "sha256-CobygJwC029kyC+wa6uP64P3FI1t6/zB0XNhfY9TfF0=",
  "fonts/mplus-rounded-800.woff2": "sha256-zGhgCnzmEUeSqg4Byw1WMAqF+uIWQHKq87fsmBoLNco=",
  "ikon/apple-touch-icon.png": "sha256-fZAq1CxuoZulHE7T2uN6l7Go/zRIaTwozv4PQsmZ3rk=",
  "ikon/ikon-192.png": "sha256-qP4HTFHc0V5Sx+V60uen74Dcc/8m6daJtGiNorCTmLI=",
  "ikon/ikon-512.png": "sha256-ZmqgJfbLQwnl2c2pyjazlWh6AACKswR/1I4CzEY9AIo=",
  "ikon/ikon.svg": "sha256-qnKcLOmghojzc2fEWE9N0m2RfHXKbnLBqtGCnOcsjwQ=",
  "ikon/maskable-192.png": "sha256-Oa8Gi+m9hpfL6TEoY0mMLicuh1RSvYiwn4rB1xm29qY=",
  "ikon/maskable-512.png": "sha256-HosfyvRE4WTGFXkzRCIhZ5BUdhzDZvMrEVu6QhU8dr0=",
  "./": "sha256-327e1FIvlZVLJej7kLYUn6j7lwNrb83kuG+xVRNZgxw=",
  "js/awan.js": "sha256-ms1VN/fegzEMKJ/XJ0oKE2Wl5jZNgG25oUtbtfNDvjk=",
  "js/data/dosis.js": "sha256-jlfJGJF9Sfa8LYc2Y7EuQzww7UlPxpwz4JPI8U0sj0M=",
  "js/data/isian.js": "sha256-4nRi+XcbQT6bO8q0L0SsMTbHJTQ3w6zH3sHifOTEvhk=",
  "js/data/sumber.js": "sha256-KJOcbNZJvahO3+vScMMQUU2thJJLgLC7wEdUPqkIM8Y=",
  "js/data/template.js": "sha256-Q3icoxMYr95HsaHYKoOOB2PgK2xqYwdqazNU7eHjPMw=",
  "js/main.js": "sha256-Sd3xCf7cKWoFOy524Z62yTAEAV36FzvGHS/QFym9ha0=",
  "js/mesin/alergi.js": "sha256-GlHZ6DKWD42+6mQgTz7z0o/wesB+Xq06tZPCcn1jzrw=",
  "js/mesin/bayi.js": "sha256-fBVArGwMoI0pQHLiJuZZKEbzGgVODB/q7/4KuL8FSpA=",
  "js/mesin/cairan.js": "sha256-10ke/z8eDu3glxPGwpLEbhnMg9/34lq+KEe1igWFlKk=",
  "js/mesin/catatan.js": "sha256-138J15/C0MAsxOeSc9kwNaDDhFfiKSIQGQjIa+d8m7U=",
  "js/mesin/edukasi.js": "sha256-KlP97dYxpFyw5r770CpzSr06NFrh6cMCfGvslXwm/jA=",
  "js/mesin/emr.js": "sha256-mYLdvZ3fjeHcaNrSu1SPAoS258XmiloqKZn3GPy2TtM=",
  "js/mesin/gizi.js": "sha256-LlK3MQVWM3zNKBtRxDrq53rUbv4BMKatirhpG4pW1VA=",
  "js/mesin/kartu.js": "sha256-IDqwp7k5s2QYoqmfwTBw0pZNSbvXkWterRH3wcAdvsU=",
  "js/mesin/lab.js": "sha256-PUQQbYwl/8g4B5oI2drYl7eZpw3QCD+xbW5MmzQC8KE=",
  "js/mesin/resep.js": "sha256-lnHjzvBBSxOacynWJpwdOIgsfDnitZ/CxjXowxT9bmQ=",
  "js/mesin/skor.js": "sha256-S1WjeQYoR2TUOz9Kw/kM/I17AYuH7eouVkAoZOwmp2A=",
  "js/mesin/teks.js": "sha256-tPxYL7sN5FmDVWB67yw9p5JZsvTxb1d25Do+P1i7jQA=",
  "js/mesin/ttv.js": "sha256-6Zq/EUCUJkC/EQmVfpY4vSH8XWTSIbfnlpv+o/xRawI=",
  "js/rute.js": "sha256-igXDLFLXwRMwHNfy9Kyt2XRts8IiO1SuKkgDhBuNK5c=",
  "js/setelan.js": "sha256-IN2nfw01HG0J2nXOfaT9mxcgNsxyr44x7arZuxrJ8NM=",
  "js/simpan.js": "sha256-xNrANu9HU+BiNTd6NPwLUQEsSMJROO1PU4DVK/SLgAM=",
  "js/tampil/a-cairan.js": "sha256-0+ngslXnl1DsYn2WWWHSb090xrvOSF6aYNVPDS/54jM=",
  "js/tampil/a-dehidrasi.js": "sha256-Uok+GMLY93nNK3mTfV1fWyltit8dZhAq8d4jHlvEO68=",
  "js/tampil/a-dosis.js": "sha256-Hbn84Izk8EiKfL+QR93LZVelfg2A2rVVRsh3CDuRmUU=",
  "js/tampil/a-ginjal.js": "sha256-NESKrczfyvAykqG4hkfmRHxHS+6PUP0JAKL/AWvovxU=",
  "js/tampil/a-gizi.js": "sha256-vR9sT/YG63Nyh7rZmPNOdJZJB8ojN7edz5qoFb8zecE=",
  "js/tampil/a-hitung.js": "sha256-DaBcUJktHu9JuTP9nwlLqbW3VjYP4fmOB97Gp1OJ0l4=",
  "js/tampil/a-lab.js": "sha256-D4xO5hMhnaUFgc19wMCbHjOB91RRvBqgveLGoV6udqs=",
  "js/tampil/a-poli.js": "sha256-vkpLJG3LMIfHYuNnb3Wids4EguQSWOqCD1xjeVsQ0xA=",
  "js/tampil/a-pompa.js": "sha256-DRw1RCLSZk5/DGSylxMYXksMBBhwuBJ1Dw7jgU935K8=",
  "js/tampil/a-ttv.js": "sha256-AJII44CFkSH1eGFF0baoloebNmsqM8ACP20pMLSRfO4=",
  "js/tampil/alat-daftar.js": "sha256-XnCmrcy/xdbfoeHo6CJW8x82hJ7EBdz4uNiovAYjtM8=",
  "js/tampil/alat-dasar.js": "sha256-lLWjOtoSIyINxLfHFbHuHRDTTUY8oTbelXnl8qG6dMs=",
  "js/tampil/alat-pakai.js": "sha256-BTFg0ccMpZE/oBLbyI5DYmMWgpfinugNm82ZaADYrQY=",
  "js/tampil/alat.js": "sha256-10ltYfELPFAec4ACarrI68WBnzvXkJomhYD5x5v/aKo=",
  "js/tampil/atur.js": "sha256-Dxoy36D2hQXEQLW402+hgF4iJHLcSdLiStrBDr/04iI=",
  "js/tampil/bayi.js": "sha256-W8RH2PK3MHNAjhaSOw1DNVq+Q1kPNYzquu8ODmqMNgw=",
  "js/tampil/beranda.js": "sha256-gYlulWHjfGARrf0dARHZmfb0kQn82f/hF583+cBKTT4=",
  "js/tampil/cppt.js": "sha256-nqTJz9s12xTrfTV7fgr2wlU/70UmR4nGu6xR+ASUAQI=",
  "js/tampil/edukasi.js": "sha256-aq9YXZkV0oJNAzjSX7wPjXu/EaPyYFXMGYXRUm94nT4=",
  "js/tampil/kartu.js": "sha256-+bgbr0hDu0vccuQ+TLclizPAsdKM7l/UstYUmELUnd0=",
  "js/tampil/operan.js": "sha256-M2+DF/YFZMe31iSrgGCJNm9kiB3jxSVqkRabmWi1QRI=",
  "js/tampil/sisip.js": "sha256-Mh1QcFkjX8/SVHuVsCAvU5hX1xHDZYaQqQnjg8GhheE=",
  "js/tampil/tugas.js": "sha256-Ta/nC3LFHvE1vylhq1XXZvVMJ/yZrg/0HwkDWsWfn3E=",
  "js/tema.js": "sha256-lPgxjR5uFWQkWQuTPiRdxPNXK9fX67wPVDPDwAcsSeI=",
  "js/ui.js": "sha256-4c0vU2/tDseKNQ3aAEXwnGuRl4SnwUJoWLppUSTf93Q=",
  "js/versi.js": "sha256-5RJ+vb/g2jPGfj4pPxmnkyfOwOT+oKIyZO0PTUaB9N4=",
  "lib/qrcode.js": "sha256-GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=",
  "manifest.webmanifest": "sha256-P0i2wVunsX1XNzOH/TGkSt9PYCx2se9Ik3QYkBqgZ/A="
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
