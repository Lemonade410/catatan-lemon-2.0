/* Catatan Lemon 2.0: seluruh berkas aplikasi disimpan di perangkat, supaya terbuka cepat dan tetap jalan tanpa sinyal.
   Catatan pasien tidak pernah lewat sini.
   VERSI dan BERKAS ditulis oleh perkakas/versi.mjs. Jalankan itu setiap sebelum push, kalau tidak perangkat tetap memakai versi lama. */
const VERSI = '2027-01-02-df017615';
const BERKAS = {
  "css/animasi.css": "sha256-offDJ3tkSzWz/bM4fODwd36s0zbMoO5sQJeBszRSics=",
  "css/app.css": "sha256-6JDWUm4j/c9U3mEah86tYKiuUICp+Fbr5L7mcUZUJ4g=",
  "css/dasar.css": "sha256-G3uX99787HeiYteIdtEsBnP5QRHUS4ctZ4r04G27PYM=",
  "css/keluarga.css": "sha256-ADy2yzwaTeTwKpftQvS7KBDct0d6XBOv+rLo57ztJVg=",
  "data/edukasi.json": "sha256-nF4YIAY4xyz5SDcN19nj6vZWqxBkrfPHLKjLo8OnQyA=",
  "data/gizi.json": "sha256-IiQ+tO364lIYmoSmtMS5RJvjZNE2TdFS6YwhYZspcz4=",
  "data/kartu.json": "sha256-lqpwvtp/3aPz6XPR22heajuLAe3hHzoz+Ape+egobpo=",
  "edukasi/": "sha256-dfghbM5LZIje/MwOfZox3MAqUWyljEXezRWRl95oduI=",
  "fonts/atkinson-next-simbol.woff2": "sha256-KmSgU0tRcALnViUd0QiI05m22Xdy2klWxr3xHs+zTxo=",
  "fonts/atkinson-next.woff2": "sha256-CobygJwC029kyC+wa6uP64P3FI1t6/zB0XNhfY9TfF0=",
  "fonts/mplus-rounded-800.woff2": "sha256-zGhgCnzmEUeSqg4Byw1WMAqF+uIWQHKq87fsmBoLNco=",
  "ikon/pensil-192.png": "sha256-rCEFURWaNRXrigC37McoH/aS+2VIjgnAaAT8/rAEnkg=",
  "ikon/pensil-512.png": "sha256-gqnsBoAfCFa+NWsgI1lETJwtt4SyPcsu+iL81WMGSZU=",
  "ikon/pensil-apple.png": "sha256-AAhc9GDKV+FpV+Q6HsQd/1ld9SxW3P9S9mbzzqlwK0A=",
  "ikon/pensil-penuh-192.png": "sha256-zkzXdDz8nwX2MO9IDHz5p+DB5KZiI/wIDWJEyHEgRFw=",
  "ikon/pensil-penuh-512.png": "sha256-ei/Ni10H73sIJ/vbjt5ZUxhWvMG0Xnaos60Z3ABUWds=",
  "ikon/pensil.svg": "sha256-cmABfCaRLwZcRtCcYB/uRduL9cubzS5AdmlUCzieIOQ=",
  "./": "sha256-0BnaHdxUFI6FElwGqkyj8UlZthsX96cF3Hm1ZbYH97Q=",
  "js/animasi/alat-bantu.js": "sha256-t6So/YE/5eo34GR0JJYaiqZhTL1hrD+0mGAam2fIykI=",
  "js/animasi/badan.js": "sha256-bmjCn1zsF6muLRRGCJPNJdnTGVHM8o5k1JD1W+DQ0Tg=",
  "js/animasi/cuci-darah.js": "sha256-gtd+FSqp29ya4DxM+OR6zAmi9gVJfS0Ixb2lbzsiLA4=",
  "js/animasi/daftar.js": "sha256-8Md3BZ9QIHvuJR01P4bZGEvWArJZME00RnMq57djTUA=",
  "js/animasi/dbd.js": "sha256-WMlP994z6iEGcG4JDveZ05puJdqYTkM1nRPEz4FGiYA=",
  "js/animasi/ekg-berjalan.js": "sha256-loyhgOsNdn6ZZ4qA6tV0RCWDfTG5XV4HAvXdMTTLgzI=",
  "js/animasi/gagal-jantung.js": "sha256-6A0otIG82dgWKBpvP0jXpZ+kjf9sSw2G4IhEIa4EWis=",
  "js/animasi/infus-pusat.js": "sha256-s7OtI/iviUj9CISPnwgXJX0e+kmKehkDwMrhTNk1saQ=",
  "js/animasi/jantung.js": "sha256-9n+PlL0X4cXMpMoPT9KoEDN2/JNrgP4mkQCFl95cpmQ=",
  "js/animasi/kepala.js": "sha256-iqVQekip8JjnbsZiVCjc1BQZs111JBYxNYQh9xwzWpc=",
  "js/animasi/lokasi-stroke.js": "sha256-l8ExsjLTVNTFkAU/Yh1cnpYiRSjnFfuU17QZML1+adg=",
  "js/animasi/lukis.js": "sha256-VpLwTYP2fId1bkZ/i44bEaYfzazGWf6CNF6VavL4t18=",
  "js/animasi/otak.js": "sha256-Afy5kFX4Fts8t7M6GOso9jt7Czl/6Awzf9O/YhMAclo=",
  "js/animasi/pemutar.js": "sha256-03TEu2L1oJWGQ+GDoxyZ05tsWrlh8E28rtFx7oB8/vw=",
  "js/animasi/pijat-jantung.js": "sha256-uVi2v0dLxCNbqLHGsm4aLeAWJyc5cDmamxin88gYknk=",
  "js/animasi/ranjang.js": "sha256-X/C+sOeA9h4y8DrTAkluXdeXu7xvEb0XOgn698BecN8=",
  "js/animasi/selang-makan.js": "sha256-XapPvLhf3d9Lei+dndCIafkuN9v9BEQXDiG/OmBCGN0=",
  "js/animasi/selang-napas.js": "sha256-UyJfbDJRs+pxjHZ9NIdCVCODWXnu6515MWDlGMqHv7g=",
  "js/animasi/serangan-jantung.js": "sha256-ctHY6N5XB7ujsImdcqgCtYVdOor408H1XM4AdlgVkQ0=",
  "js/animasi/stroke-perdarahan.js": "sha256-j7nkCSmW6Hfq+vGrQPhLJf4/QLhig/tb0jm7GMsjaUw=",
  "js/animasi/stroke-sumbatan.js": "sha256-byGaenMU5QOEYtj0DRVFZY1imft2AX9Fc0IMZV0s+aU=",
  "js/animasi/syok-sepsis.js": "sha256-6bIjpvZ8YnEDxNpjTHRwt5m7c0ecAFf3/6M2KOfn5Cs=",
  "js/animasi/tipe-syok.js": "sha256-ROaSe1epFWllpBRMjAOpRV5zzgtszvD1fEtbIjy2RBM=",
  "js/awan.js": "sha256-4Qj/ETMrHNDl++jH8AqIlW/JLlkl/8SBixzmRe8QEXc=",
  "js/data/dosis.js": "sha256-7tgrtiOQa9FdXp4pE0MZWBeMTIOFdKP/ANLdxJaBuCk=",
  "js/data/ekg-gambar.js": "sha256-lRr17As3CoMJSHwo17oCi9pfaTGpkqRmjcPkBJbcTpQ=",
  "js/data/ekg.js": "sha256-bhHdWmADEM7VDeha8+f4shLaIlAX3yGgqxFenOfPmlo=",
  "js/data/fornas-nama.js": "sha256-yDIBOh5xp0v2f62+6+4+IZ10ocAvcYs1kkwa8V5EzyI=",
  "js/data/fornas.js": "sha256-x+mj323SAxPLRoUEZ4qvvJUTUM+o2MjFsjWDK5W7kTw=",
  "js/data/guideline.js": "sha256-H3mEkEbEr9rhttbV5x3EXeEj1Ho5o8ePzjsa2bXlWHk=",
  "js/data/isian.js": "sha256-InRsDOmbHXgQfeZBzq6Ej4eeRxFGWgqgMUbJXCf4NGs=",
  "js/data/obat-farmako.js": "sha256-45/O2TFLf5LXj94Emy86UhOGLgL1mjAZqNiLTnghe8A=",
  "js/data/obat.js": "sha256-8CFA7ubzLZLpUnnRb5JJceLI45YlQS01JdopVHM9Ogg=",
  "js/data/sambung.js": "sha256-/SY4SDQ5bf0e1pqPnOeW/HDTAWmw0dmp37JfhkaQhfA=",
  "js/data/singkatan.js": "sha256-3/dFAelxqTHOzLacMS+TEYR2LOapZm0O6rIoWppxsYA=",
  "js/data/skor-tambahan.js": "sha256-wo83ZqLCMKJWvirDQkyDWLqfvLe/en0aHolg6aimHqQ=",
  "js/data/sumber.js": "sha256-AxUhz/6gOnpFm2xRrOpfswC7gKF0UYHej6et1M0YPOI=",
  "js/data/template.js": "sha256-Q3icoxMYr95HsaHYKoOOB2PgK2xqYwdqazNU7eHjPMw=",
  "js/data/tkmkb.js": "sha256-ne6NVpMbkLY2MNWfm30SyB7I/zPXobOO7Bag3xbaSS0=",
  "js/elemen.js": "sha256-Fi7n1/gfmIHbYFqajlJLvNggnEYcW5pKnWva7Dhx+UE=",
  "js/keluarga.js": "sha256-BcJdU6zNAfpsEsivbvdsvLazYNAHaRHnfVKoaUjMbf8=",
  "js/main.js": "sha256-aIhbd0wqs0yVqEufKOie9QuPvZYkE/+x7vqL35NQT2Y=",
  "js/mesin/alergi.js": "sha256-E94/oVeYJDaMg8JFVKlqz+CipxGphLaCKeoPfIoeCfw=",
  "js/mesin/bayi.js": "sha256-bezBd84WE0OaLj0eJdgqR3s8V4mxp/mpjkAYwIYpacA=",
  "js/mesin/bb.js": "sha256-NW07M/uRx47c0vHxnFI4pG/xLJ7DctHkgk+mKxtYeDM=",
  "js/mesin/cairan.js": "sha256-10ke/z8eDu3glxPGwpLEbhnMg9/34lq+KEe1igWFlKk=",
  "js/mesin/catatan.js": "sha256-rWoLfxTLn995tN11xuMqUaUtxG0wFsvDilhspti0A+E=",
  "js/mesin/edukasi.js": "sha256-pgDh5oBZpfqA0PtbSycIta+fdRymL0PKzNHKfB/aFC4=",
  "js/mesin/ekg.js": "sha256-eLAG4WyFYpKf+45p71GE70xk81B36URh4Op5jAOLsJU=",
  "js/mesin/emr.js": "sha256-mYLdvZ3fjeHcaNrSu1SPAoS258XmiloqKZn3GPy2TtM=",
  "js/mesin/gizi.js": "sha256-LlK3MQVWM3zNKBtRxDrq53rUbv4BMKatirhpG4pW1VA=",
  "js/mesin/kalkulator.js": "sha256-jLCq4go62pADkod5Q6kk4vDfYkw0fjAQ6MNoktgD3dU=",
  "js/mesin/kartu.js": "sha256-D51I3q2zyLTYutJ0uIpCOKVmVcS837ZFJjaO8mSYYt4=",
  "js/mesin/lab.js": "sha256-PUQQbYwl/8g4B5oI2drYl7eZpw3QCD+xbW5MmzQC8KE=",
  "js/mesin/obat.js": "sha256-FVuxgaiCo+uZ/20YtjvxLDMUMVmMYqX6eUxRTQl/MMo=",
  "js/mesin/resep.js": "sha256-lnHjzvBBSxOacynWJpwdOIgsfDnitZ/CxjXowxT9bmQ=",
  "js/mesin/resusitasi.js": "sha256-7qI793ED8kj5bdHiBNdNZf3M7IF+O8Of7eAYBLB9kwk=",
  "js/mesin/skor.js": "sha256-Wmm7zkb09O17A6ss/fvCpjvAk/hWrYKwzCcIuSWx/R0=",
  "js/mesin/teks.js": "sha256-PF55Yl4BqoUwYCaLjusStrSICVQ5YX72F0k5F+Cjt0g=",
  "js/mesin/ttv.js": "sha256-ylKIwcwlP+Pq59TFm9MjUE45mzXEI5A5SxfqIOq8b54=",
  "js/qr.js": "sha256-c/h3KQJ3Judc/4oMKoTXn27KcP+fRezVLT9ivIVSu/o=",
  "js/rute.js": "sha256-3rZk+tGulHyCURq4pC3putS7izxblAyp+XekmNeyolE=",
  "js/setelan.js": "sha256-IN2nfw01HG0J2nXOfaT9mxcgNsxyr44x7arZuxrJ8NM=",
  "js/simpan.js": "sha256-IPVCDlSfqqCqPgWGAoW7EgB7y8nVBtOTIuZ6FiAifEI=",
  "js/tampil/a-animasi.js": "sha256-XG820dgj6OUI4lunNNmzRD7AipPJJLXIGqjd27Aggw0=",
  "js/tampil/a-cairan.js": "sha256-0+ngslXnl1DsYn2WWWHSb090xrvOSF6aYNVPDS/54jM=",
  "js/tampil/a-dehidrasi.js": "sha256-Uok+GMLY93nNK3mTfV1fWyltit8dZhAq8d4jHlvEO68=",
  "js/tampil/a-dosis.js": "sha256-VKgCR8dvQJAFvuE7TiGlnux0F09qEX8GmVM1R4ItSOQ=",
  "js/tampil/a-ekg.js": "sha256-LCn+IXqcUygcUKrH74NNZzmhXnlj36Z7TXa4zmzxZ9M=",
  "js/tampil/a-elektrolit.js": "sha256-3TcH/M6ERXBgz+YhUoj+u8oBToW9YWRYmwHKR6rqiKM=",
  "js/tampil/a-ginjal.js": "sha256-NESKrczfyvAykqG4hkfmRHxHS+6PUP0JAKL/AWvovxU=",
  "js/tampil/a-gizi.js": "sha256-vR9sT/YG63Nyh7rZmPNOdJZJB8ojN7edz5qoFb8zecE=",
  "js/tampil/a-hitung.js": "sha256-0URM+qvhkYZvofptyh/d5u/QThG/vMsDzLTR5wG+AE0=",
  "js/tampil/a-kalkulator.js": "sha256-MP4LjAV4B3XHLhOBAT8WyItixILb1f0bNsaUgRBXXII=",
  "js/tampil/a-lab.js": "sha256-D4xO5hMhnaUFgc19wMCbHjOB91RRvBqgveLGoV6udqs=",
  "js/tampil/a-poli.js": "sha256-vkpLJG3LMIfHYuNnb3Wids4EguQSWOqCD1xjeVsQ0xA=",
  "js/tampil/a-pompa.js": "sha256-DRw1RCLSZk5/DGSylxMYXksMBBhwuBJ1Dw7jgU935K8=",
  "js/tampil/a-resusitasi.js": "sha256-gPS6uUk46bf+n8u5tOdem5nSXBY+gqC7Kd7uKCW1v8A=",
  "js/tampil/a-ttv.js": "sha256-AJII44CFkSH1eGFF0baoloebNmsqM8ACP20pMLSRfO4=",
  "js/tampil/alat-daftar.js": "sha256-UxLPfQNKVuCi1SR5s9NZS+2vFF3FIk/DVIxBJ4gnl9k=",
  "js/tampil/alat-dasar.js": "sha256-QEjoEAgM/jCovfIwnJ3fIuZpSq47uTcUrKgVCsnimdU=",
  "js/tampil/alat-pakai.js": "sha256-BTFg0ccMpZE/oBLbyI5DYmMWgpfinugNm82ZaADYrQY=",
  "js/tampil/alat.js": "sha256-Q0WrXP1zHZV/Bry+CQ2BLmfY2AYeHhpHoc1xEy7bNbQ=",
  "js/tampil/atur.js": "sha256-kwgz1WuZPqy1O81P1vQfEq7DA3AEQKoIm6eJm9Q0f5M=",
  "js/tampil/bayi.js": "sha256-Q+PuSt+mpdSeqJwNHHlnUTsCHx6WzWSgUGflnEMCc0o=",
  "js/tampil/beranda.js": "sha256-1ZJtAbEHvfu39b/6WPL/4+/zK0fDBpvbqocdppcyrUw=",
  "js/tampil/cppt.js": "sha256-fnCqJ38/dOfZj3gp0ZrwzvkF5eacJs/AzIYRtkrQkr4=",
  "js/tampil/edukasi.js": "sha256-g5bBD6Kr5HwBuE5E9LjyT/3LZjfO0ATDkB60+EAOh8E=",
  "js/tampil/kalk-obat.js": "sha256-x8KCU59Dw4ayVumzz6gTyac5oOBQIz3C9DaNHRBevAY=",
  "js/tampil/kartu.js": "sha256-vqYGstlSU6SgF9pZkpQKFeXKGRf5rdaGZp1Q3NgLnZw=",
  "js/tampil/operan.js": "sha256-DLOxRGpUiIDvJZ9FoUSRfpAeFsz+YCiTvvzU27dPLmg=",
  "js/tampil/sisip.js": "sha256-8fd0+m6FU+o0EntDF8C1/5kNMXE4PPT6VxH6nmZnPIo=",
  "js/tampil/tugas.js": "sha256-prmM/IQH0ugJX410CVqKfbCqM16JV4c4ndXSfKB+V2s=",
  "js/tema.js": "sha256-lPgxjR5uFWQkWQuTPiRdxPNXK9fX67wPVDPDwAcsSeI=",
  "js/ui.js": "sha256-OInvhb4sq/tSDLFA3wjgjjFS8cVetUESKmSamoyRZGs=",
  "js/versi.js": "sha256-5RJ+vb/g2jPGfj4pPxmnkyfOwOT+oKIyZO0PTUaB9N4=",
  "js/warna.js": "sha256-US3wQ380nvj5Gad+nN/AQ7nw+9lWEEew8PYguMHOXLM=",
  "lib/qrcode.js": "sha256-GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=",
  "manifest.webmanifest": "sha256-K4ZLbBDu5kebekH0zCuVgQTugd7aqd20ZHK5sdxieZA="
};

/* Simpanan dipakai bersama semua aplikasi di alamat github.io yang sama, jadi yang disentuh hanya yang berawalan ini */
const AWAL = 'lemon2-', NAMA = AWAL + VERSI;
const alamat = u => new URL(u, registration.scope).href;
// Halaman yang dibuka dari simpanan: aplikasi, dan halaman keluarga supaya versinya selalu sama dengan skrip yang dipakainya
const HALAMAN = { '': './', 'index.html': './', 'edukasi/': 'edukasi/', 'edukasi/index.html': 'edukasi/' };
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
  const pergi = r.mode === 'navigate', hal = pergi ? HALAMAN[u.pathname.slice(new URL(registration.scope).pathname.length)] : null;
  if (pergi && !hal) return;
  if (pergi) e.waitUntil(lengkapi());
  e.respondWith(caches.open(NAMA).then(c => c.match(pergi ? alamat(hal) : r, { ignoreSearch: true, ignoreVary: true })).then(ada => ada || fetch(r)));
});
// Simpanan bisa terhapus dari luar, mis. oleh aplikasi lain di alamat yang sama: isi lagi yang kurang
async function lengkapi() {
  const c = await caches.open(NAMA), ada = new Set((await c.keys()).map(r => r.url)), kurang = Object.keys(BERKAS).filter(u => !ada.has(alamat(u)));
  if (kurang.length) await c.addAll(kurang.map(minta)).catch(() => {});
}
