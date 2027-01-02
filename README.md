# catatan-lemon-2.0

catatan lemon kedua

Aplikasi catatan CPPT per bed untuk dokter jaga. Tempelan EMR dan lab dirapikan, lalu disalin sebagai konsul WhatsApp atau SOAP. Ada juga tugas jaga, lapor bayi, timer resusitasi, edukasi dengan animasi dan QR, obat dan dosis, EKG, ringkasan guideline, skor klinis, dan kalkulator cairan.

Alamat aplikasi: https://lemonade410.github.io/catatan-lemon-2.0/
Halaman keluarga pasien, dibuka dari QR: https://lemonade410.github.io/catatan-lemon-2.0/edukasi/?t=kode-topik

## Data

- Catatan pasien, lapor bayi, dan tugas disimpan terenkripsi di perangkat, dibuka dengan password, dan terhapus sendiri 12 jam setelah terakhir diedit. Tidak ada yang dikirim ke mana pun.
- Pengaturan dan template tersimpan di perangkat. Pindahkan ke perangkat lain lewat menu Atur, tombol "Salin kode".
- Materi edukasi dibaca dari Google Doc "Edukasi Pasien dan Keluarga". Salinan terakhirnya ada di `data/edukasi.json`, dipakai saat tidak ada internet.
- Halaman keluarga (`edukasi/`) terbuka tanpa password, jadi skripnya (`js/keluarga.js`) tidak boleh mengimpor apa pun yang menyentuh catatan pasien. Ada tesnya.
- QR lama yang mengarah ke repo `catatan-lemon` dialihkan ke sini. Kode topik di Doc jangan diganti, karena tercetak di QR.
- Skor, dosis, dan rumus mencantumkan sumbernya di aplikasi. Kalau protokol RS berbeda, ikuti protokol RS.
- Kartu skor dan obat dibaca dari Doc skor lewat `data/kartu.json`. Skor yang tidak ada di Doc ditulis di `js/data/skor-tambahan.js`. Kartu guideline dari Doc dipakai selama acuannya tidak lebih lama dari ringkasan di `js/data/guideline.js`.
- Topik EKG disusun sendiri dan skemanya digambar di perangkat. Rekaman aslinya tidak disalin; tiap topik punya tautan ke halamannya di LITFL. Topik yang angkanya sudah dicocokkan ke sumber ditandai di halamannya.

## Sebelum push

Tidak ada langkah build. Dari folder repo (Node 22 ke atas):

```
node perkakas/versi.mjs
node --test
```

Yang pertama menulis ulang daftar berkas dan nomor versi di `sw.js`. Kalau terlewat, perangkat yang sudah pernah membuka aplikasi tetap memakai versi lama. Yang kedua menjalankan semua tes di `uji/`.

## Animasi

Tiap animasi satu berkas di `js/animasi/`, didaftarkan di `js/animasi/daftar.js`. Bentuk adegannya dijelaskan di atas `js/animasi/pemutar.js`: daftar langkah, pilihan, dan satu fungsi yang mengubah angka jadi gambar. Semuanya SVG yang digambar sendiri, tanpa pustaka dan tanpa gambar dari luar.

- Animasi keluarga diputar di menu Edukasi dan ikut ke halaman keluarga. `topik` di `daftar.js` menentukan materi mana yang memakainya.
- Animasi dokter (EKG berjalan, empat tipe syok, lokasi stroke) ada di menu Alat.
- Langkah bertanda `dok: true` tidak pernah tampil di halaman keluarga.
- Link QR membawa pilihan dokter, mis. `&a=stroke-perdarahan.sisi-ki.uk-b`. Tanpa `a`, semua animasi yang cocok ikut, kecuali yang bertanda `khusus`.

## Skor klinis

- Skor baru ditulis di `js/data/skor-tambahan.js`. Bentuk butirnya dijelaskan di atas `js/data/isian.js`: centang, pilihan, angka yang diketik, dan butir yang hanya muncul bila syaratnya terpenuhi.
- Kartu WA-nya disusun sendiri dari definisi itu, jadi teks dan hitungannya selalu sama.
- Tiap skor perlu sumber yang benar-benar dibaca dan kasus contoh di `uji/skor.test.mjs`, dengan hasil yang dihitung tangan dari sumbernya.
- Skor muncul di kartu guideline lewat `lihat` di `js/data/guideline.js`, dan sebaliknya otomatis.

## Edukasi dan guideline

`js/data/sambung.js` memasangkan kode topik edukasi dengan kode kartu guideline. Sambungannya muncul di dua sisi, hanya di aplikasi dokter. Topik baru yang punya guideline ditambahkan di sana.

Materi dari buku Rekomendasi TKMKB ada di `js/data/tkmkb.js` dan tampil sebagai kartu guideline kelompok sendiri: catatan singkat di atas, materi lengkap dilipat di bawahnya. Isinya hanya dari buku itu, dengan halaman bukunya. Yang meragukan di buku ditulis sebagai catatan.

## Isi folder

| Tempat | Isi |
|---|---|
| `index.html`, `css/app.css` | kerangka aplikasi dan tampilannya |
| `css/dasar.css` | huruf, warna, tombol; dipakai aplikasi dan halaman keluarga |
| `edukasi/`, `js/keluarga.js`, `css/keluarga.css` | halaman yang dibuka keluarga pasien dari QR |
| `js/animasi/`, `css/animasi.css` | animasi dan pemutarnya |
| `js/main.js` | menu, kunci password, pergantian halaman |
| `js/elemen.js`, `js/ui.js` | pembuat elemen dan ikon; dialog, pemberitahuan, isian |
| `js/simpan.js`, `js/setelan.js` | catatan terenkripsi, pengaturan, template |
| `js/versi.js`, `sw.js` | simpanan untuk pemakaian tanpa sinyal, pergantian versi |
| `js/mesin/` | perapi tempelan, skor, cairan, gizi, resep, alergi, hitungan timer resusitasi |
| `js/data/obat.js` | obat dan dosis dewasa serta anak, satu baris satu obat, dengan nomor sumbernya |
| `js/data/guideline.js` | ringkasan guideline, satu baris satu kartu, dengan sumber per halaman |
| `js/data/isian.js`, `js/data/skor-tambahan.js` | bentuk klik skor dari Doc dan penghitungnya; skor lain beserta sumbernya |
| `js/data/sambung.js` | pasangan materi edukasi dan guideline |
| `js/data/tkmkb.js` | Buku Rekomendasi TKMKB Pusat (BPJS, 2025): 16 topik, catatan singkat dan materi lengkap, dengan halaman bukunya |
| `js/data/ekg.js` | topik EKG, satu baris satu topik, dengan halaman LITFL-nya |
| `js/data/ekg-gambar.js`, `js/mesin/ekg.js` | ukuran gelombang tiap skema EKG, dan yang menggambarnya |
| `js/data/`, `data/` lainnya | template bawaan, kartu dari Doc, singkatan, materi edukasi, kurva gizi |
| `js/tampil/` | halaman dan alat |
| `uji/` | tes otomatis: lab, TTV, CPPT, hitungan, skor, edukasi, animasi, dan aturan tetap |
