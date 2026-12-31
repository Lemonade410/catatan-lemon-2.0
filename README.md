# catatan-lemon-2.0

catatan lemon kedua

Aplikasi catatan CPPT per bed untuk dokter jaga. Tempelan EMR dan lab dirapikan, lalu disalin sebagai konsul WhatsApp atau SOAP. Ada juga tugas jaga, lapor bayi, edukasi dengan QR, obat dan dosis, EKG, ringkasan guideline, skor klinis, dan kalkulator cairan.

Alamat: https://lemonade410.github.io/catatan-lemon-2.0/

## Data

- Catatan pasien, lapor bayi, dan tugas disimpan terenkripsi di perangkat, dibuka dengan password, dan terhapus sendiri 12 jam setelah terakhir diedit. Tidak ada yang dikirim ke mana pun.
- Pengaturan dan template tersimpan di perangkat. Pindahkan ke perangkat lain lewat menu Atur, tombol "Salin kode".
- Materi edukasi dibaca dari Google Doc "Edukasi Pasien dan Keluarga". Salinan terakhirnya ada di `data/edukasi.json`, dipakai saat tidak ada internet.
- Halaman yang dibuka keluarga pasien dari QR masih memakai repo `catatan-lemon`.
- Skor, dosis, dan rumus mencantumkan sumbernya di aplikasi. Kalau protokol RS berbeda, ikuti protokol RS.
- Kartu skor dan obat dibaca dari Doc skor lewat `data/kartu.json`. Kartu guideline dari Doc dipakai selama acuannya tidak lebih lama dari ringkasan di `js/data/guideline.js`.
- Topik EKG disusun sendiri dan skemanya digambar di perangkat. Rekaman aslinya tidak disalin; tiap topik punya tautan ke halamannya di LITFL. Topik yang angkanya sudah dicocokkan ke sumber ditandai di halamannya.

## Sebelum push

Tidak ada langkah build. Cukup jalankan ini dari folder repo:

```
node perkakas/versi.mjs
```

Perintah itu menulis ulang daftar berkas dan nomor versi di `sw.js`. Kalau terlewat, perangkat yang sudah pernah membuka aplikasi tetap memakai versi lama.

## Isi folder

| Tempat | Isi |
|---|---|
| `index.html`, `css/app.css` | kerangka halaman dan semua tampilan |
| `js/main.js` | menu, kunci password, pergantian halaman |
| `js/simpan.js`, `js/setelan.js` | catatan terenkripsi, pengaturan, template |
| `js/versi.js`, `sw.js` | simpanan untuk pemakaian tanpa sinyal, pergantian versi |
| `js/mesin/` | perapi tempelan, skor, cairan, gizi, resep, alergi |
| `js/data/obat.js` | obat dan dosis dewasa serta anak, satu baris satu obat, dengan nomor sumbernya |
| `js/data/guideline.js` | ringkasan guideline, satu baris satu kartu, dengan sumber per halaman |
| `js/data/ekg.js` | topik EKG, satu baris satu topik, dengan halaman LITFL-nya |
| `js/data/ekg-gambar.js`, `js/mesin/ekg.js` | ukuran gelombang tiap skema EKG, dan yang menggambarnya |
| `js/data/`, `data/` lainnya | template bawaan, skor, singkatan, materi edukasi, kurva gizi |
| `js/tampil/` | halaman dan alat |
