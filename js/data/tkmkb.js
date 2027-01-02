/* Rekomendasi TKMKB Pusat atas hasil audit medis, Bagian I (BPJS Kesehatan, cetakan Januari 2025, beredar Mei 2025). Satu baris satu topik.
   Isinya hanya dari buku itu, halaman ditulis di "hal" (nomor halaman buku, bukan halaman PDF; PDF = buku + 18).
   baris: catatan singkat seperti kartu guideline. materi: isi lengkap per bagian buku.
   Cara menulis materi: "## " judul bagian, "- " butir, "| a | b |" baris tabel (baris pertama judul kolom), "! " catatan aplikasi bila bukunya meragukan, lainnya paragraf.
   sumber: rujukan primer yang tertulis di bagian Referensi buku. Semua berstatus belum dikurasi sampai pemiliknya memeriksa. */
export const BUKU_TKMKB = 'Rekomendasi TKMKB Pusat atas Hasil Audit Medis Bagian I (BPJS Kesehatan, 2025)';
export const TKMKB = [
{kode:"tkmkb-stroke",judul:"Stroke",hal:"3–5",lihat:[["#kartu-gl-stroke","Guideline: stroke iskemik"],["#kartu-gl-ich","Guideline: stroke perdarahan"]],
baris:[["Definisi","Disfungsi neurologis akut pada otak, medula spinalis, atau retina, sebagian atau menyeluruh, menetap ≥24 jam atau menyebabkan kematian, karena gangguan pembuluh darah"],["Menegakkan","Anamnesis, pemeriksaan neurologis, dan penunjang sesuai indikasi (mis. CT scan)"],["CT kepala","Diperlukan dan dianjurkan segera untuk menyingkirkan stroke perdarahan"],["Yang menangani","Sp.N dan/atau Sp.BS sebagai konsulen. Spesialis lain sesuai indikasi atau penyakit penyerta, dalam tim stroke"],["Rekam medis","Pemeriksaan klinis dan penunjang ditulis lengkap, jadi bagian dokumen penagihan"],["Koding","Kode spesifik sesuai diagnosis (I60–I69), dengan kaidah PMK 26/2021 tentang INA-CBG"]],
sumber:["KMK HK.01.07/MENKES/394/2019 tentang PNPK Tata Laksana Stroke"],
materi:`## Definisi
Menurut PNPK Tata Laksana Stroke (KMK HK.01.07/MENKES/394/2019), stroke adalah manifestasi klinis akut akibat disfungsi neurologis pada otak, medula spinalis, dan retina, sebagian atau menyeluruh, yang menetap ≥24 jam atau menimbulkan kematian akibat gangguan pembuluh darah.
## Kode ICD-10
- Blok I00–I99 (Diseases of the circulatory system)
- Kode diagnosis I60–I69 (Cerebrovascular diseases)
## Temuan audit
- Diagnosis stroke ditambahkan pada penyakit serebrovaskular lain yang belum sesuai ketentuan
- Diagnosis stroke ditegakkan tanpa pemeriksaan klinis maupun penunjang
- Ada potensi upcoding dalam satu kondisi
## Rekomendasi medis
- Pemeriksaan klinis dan penunjang mengacu pada PNPK Tata Laksana Stroke 2019
- Diagnosis stroke perlu anamnesis, pemeriksaan klinis neurologis, dan penunjang (seperti CT scan) sesuai indikasi
- CT scan kepala diperlukan dan dianjurkan segera untuk menyingkirkan stroke perdarahan
- Diagnosis dan terapi selama perawatan dapat diberikan Sp.N dan/atau Sp.BS selaku konsulen. Spesialis lain dapat memberi layanan sesuai indikasi atau penyakit penyerta, sebagai pendukung dalam tim pelayanan stroke
## Rekomendasi manajerial
- Pemeriksaan klinis dan penunjang ditulis lengkap di rekam medis dan menjadi bagian yang tidak terpisahkan dari dokumen penagihan
- Koding memakai kode spesifik sesuai penegakan diagnosis, mempertimbangkan sumber daya, mengacu pada PMK 26/2021 tentang Pedoman INA-CBG
## Data utilisasi JKN
Kasus stroke rawat jalan dan rawat inap di FKRTL tahun 2023: 5.602.323 kasus, biaya Rp6,83 triliun (2022: 4.260.007 kasus, Rp4,45 triliun).`},

{kode:"tkmkb-asma",judul:"Asma bronkial",hal:"5–11",lihat:[["#kartu-gl-asma","Guideline: asma akut (GINA)"]],
baris:[["Mengancam nyawa","Mengantuk, bingung, silent chest: konsul ICU, SABA dan oksigen, siapkan intubasi"],["Ringan–sedang","Bicara dalam kalimat/frasa, lebih suka duduk, tidak gelisah, RR naik, tanpa otot bantu napas, nadi 100–120, SpO2 90–95%, PEF >50%"],["Terapi ringan–sedang","SABA (alur: nebul SABA + ICS dosis tinggi tiap 20 menit selama 1 jam), pertimbangkan ipratropium, O2 target SpO2 93–95%, kortikosteroid oral"],["Berat","Bicara kata per kata, duduk membungkuk, gelisah, RR >30, otot bantu napas, nadi >120 (teks hal 6 menulis >100), SpO2 <90%, PEF <50%"],["Terapi berat","SABA + ipratropium, O2 93–95%, kortikosteroid oral atau IV, pertimbangkan MgSO4 IV dan ICS dosis tinggi"],["Nilai ulang 1 jam","FEV1/PEF 60–80% atau membaik: rencanakan pulang. <60% atau respons sedikit: lanjut seperti berat, evaluasi ulang. Memburuk: tata sebagai berat, nilai untuk ICU"],["Termasuk gawat darurat","Dewasa: persisten sedang–berat. Anak: episode sering dan persisten. Dibuktikan dengan pemberian bronkodilator dan kortikosteroid sistemik"]],
sumber:["KMK 1023/Menkes/SK/XI/2008 tentang Pedoman Pengendalian Penyakit Asma","PMK 47/2018 tentang Pelayanan Kegawatdaruratan","PERPARI. Panduan Penatalaksanaan Serangan Asma pada Orang Dewasa, 2023","GINA 2022","Tabel 4: PDPI, Asma Pedoman dan Penatalaksanaan di Indonesia, 2004","Tabel 5: Rahajoe N, dkk. Pedoman Nasional Asma Anak, UKK Pulmonologi PP IDAI, 2004"],
materi:`## Definisi
Menurut KMK 1023/Menkes/SK/XI/2008, asma bronkial adalah penyakit inflamasi kronis saluran napas dengan mengi episodik, batuk, dan rasa sesak di dada akibat penyumbatan saluran napas.
## Kode ICD-10
- Blok J00–J99 (Diseases of the respiratory system)
- J45 (Asthma), J46 (Status asthmaticus)
## Temuan audit
Belum jelas kriteria asma bronkial yang termasuk gawat darurat di rumah sakit.
## Penanganan asma dewasa di RS
- Ada rasa mengantuk, kebingungan, dan silent chest: konsul ke ICU, mulai SABA (beta-2 agonis kerja pendek) dan oksigen, siapkan intubasi
- Tanpa tanda itu, triase menilai status klinis
- Ringan sampai sedang: berbicara dalam frasa, lebih suka duduk daripada berbaring, tidak gelisah, napas meningkat, otot aksesori tidak dipakai, nadi 100–120x/menit, SpO2 90–95%, PEF >50% prediksi. Terapi: SABA, pertimbangkan ipratropium bromida, oksigen terkontrol untuk SpO2 93–95%, kortikosteroid oral
- Berat: berbicara terbata-bata, duduk membungkuk ke depan, gelisah, napas >30x/menit, memakai otot aksesori, nadi >100x/menit, SpO2 <90%, PEF <50% prediksi. Terapi: SABA, ipratropium bromida, oksigen terkontrol untuk SpO2 93–95%, kortikosteroid oral atau IV, pertimbangkan MgSO4 IV, pertimbangkan ICS dosis tinggi
- Bila terus memburuk: obati sebagai berat dan nilai kembali untuk ICU
- Nilai perbaikan klinis dan fungsi paru 1 jam setelah terapi awal. FEV1 atau PEF 60–80% prediksi atau gejala membaik: pertimbangkan rencana pulang. FEV1 atau PEF <60% atau respons sedikit: lanjutkan seperti kondisi berat dan evaluasi ulang
! Nadi serangan berat ditulis >100x/menit di teks (hal 6), tetapi >120x/menit di Tabel 3 dan Gambar 2 (hal 7 dan 9).
## Tabel 3. Tingkat keparahan serangan asma (hal 7)
| Gejala dan tanda | Ringan/sedang | Berat | Mengancam nyawa |
| Kemampuan bicara | Bicara dalam kalimat | Bicara kata per kata | Mengantuk |
| Posisi tubuh | Memilih duduk daripada terlentang | Memilih membungkuk ke depan | |
| Status mental | Tidak agitasi | Agitasi | Bingung |
| Frekuensi napas | Meningkat | >30 kali/menit | Napas pelan |
| Otot napas tambahan | Tidak ada | Ada | |
| Frekuensi nadi | 100–120 kali/menit | >120 kali/menit | |
| SpO2 udara ruangan | 90–95% | <90% | |
| PEF | >50% nilai prediksi/terbaik | <50% nilai prediksi/terbaik | |
## Gambar 2. Alur serangan asma dewasa (hal 9)
- Ringan/sedang: nebulisasi SABA + ICS dosis tinggi (budesonid) tiap 20 menit selama 1 jam, pertimbangkan ipratropium bromida, O2 target SpO2 93–95%, kortikosteroid oral
- Berat: nebulisasi SABA + ICS dosis tinggi (budesonid) + ipratropium bromida tiap 20 menit selama 1 jam, O2 target SpO2 93–95%, kortikosteroid oral atau IV, pertimbangkan MgSO4 IV
- Penurunan kesadaran atau silent chest, atau tidak membaik dalam 1 jam: konsultasi ICU dan persiapan intubasi, bersamaan dengan tata laksana derajat berat
- Respons 1 jam baik pada derajat ringan/sedang: rawat jalan
- Derajat berat: rawat inap. Nebulisasi SABA + ICS dosis tinggi (budesonid) + ipratropium, O2 SpO2 93–95%, kortikosteroid IV, pertimbangkan MgSO4 IV, pantau PEF, SpO2, dan tanda vital
- Rawat inap respons baik: rawat jalan. Tidak respons: rawat ICU (persiapan intubasi dan ventilasi mekanik, pertimbangkan MgSO4 IV, pertimbangkan xanthine). ICU tidak respons: lanjut perawatan ICU
- Rawat jalan: kombinasi inhalasi ICS + LABA, kortikosteroid oral dilanjutkan 5–7 hari, edukasi kepatuhan dan cara memakai inhaler, evaluasi faktor risiko, kontrol dalam 1 minggu
## Kapan termasuk gawat darurat
- Dewasa: persisten sedang sampai persisten berat (KMK 1023/2008)
- Anak: episode sering dan persisten (KMK 1023/2008)
- Kriteria gawat darurat PMK 47/2018, salah satu: mengancam nyawa atau membahayakan diri, orang lain, atau lingkungan; gangguan jalan napas, pernapasan, dan sirkulasi; penurunan kesadaran (GCS ≤8); gangguan hemodinamik; memerlukan tindakan segera
- Asma yang termasuk kegawatdaruratan adalah asma akut (persisten sedang dan berat pada dewasa, episode sering dan persisten pada anak) yang memerlukan tindakan segera (Perpres 82/2018 dan PMK 47/2018). Tindakan segera dibuktikan dengan pemberian bronkodilator dan kortikosteroid sistemik
## Tabel 4. Derajat asma dewasa menurut gambaran klinis (hal 8)
| Derajat | Gejala | Gejala malam | Faal paru |
| Intermiten (bulanan) | <1x/minggu, tanpa gejala di luar serangan, serangan singkat | ≤2 kali sebulan | VEP1 ≥80% prediksi, APE ≥80% terbaik, variabilitas APE <20% |
| Persisten ringan (mingguan) | >1x/minggu tetapi <1x/hari, serangan dapat mengganggu aktivitas dan tidur | >2 kali sebulan | VEP1 ≥80% prediksi, APE ≥80% terbaik, variabilitas APE 20–30% |
| Persisten sedang (harian) | Setiap hari, serangan mengganggu aktivitas dan tidur, butuh bronkodilator setiap hari | >2 kali sebulan | VEP1 60–80% prediksi, APE 60–80% terbaik, variabilitas APE >30% |
| Persisten berat (kontinu) | Terus-menerus, sering kambuh, aktivitas fisik terbatas | Sering | VEP1 ≤60% prediksi, APE ≤60% terbaik, variabilitas APE >30% |
## Tabel 5. Derajat asma anak (hal 10)
| Parameter | Kolom 1 | Kolom 2 | Kolom 3 |
| Frekuensi serangan | <1x/bulan | >1x/bulan | Sering |
| Lama serangan | <1 minggu | >1 minggu | Hampir sepanjang tahun, tidak ada periode bebas serangan |
| Intensitas serangan | Biasanya ringan | Biasanya sedang | Biasanya berat |
| Di antara serangan | Tanpa gejala | Sering ada gejala | Gejala siang dan malam |
| Tidur dan aktivitas | Tidak terganggu | Sering terganggu | Sangat terganggu |
| Pemeriksaan fisik di luar serangan | Normal | Mungkin terganggu | Tidak pernah normal |
| Obat pengendali (antiinflamasi) | Tidak perlu | Perlu | Perlu |
| Uji faal paru di luar serangan | PEF atau FEV1 >80% | PEF atau FEV1 60–80% | PEF atau FEV1 <60% |
| Variabilitas faal paru (bila ada serangan) | >15% | >30% | 20–30% atau >50% |
! Tabel 5 di buku tidak memberi judul kolom. Teks di atasnya menyebut "episode sering dan persisten"; pada pedoman IDAI 2004 ketiga kolom ini biasanya episodik jarang, episodik sering, dan persisten. Cek ke sumber aslinya.
## Data utilisasi JKN
Asma rawat jalan dan rawat inap di FKRTL tahun 2023: 384.827 kasus, Rp123,4 miliar (2022: 277.380 kasus, Rp83,7 miliar).`},

{kode:"tkmkb-pneumonia",judul:"Pneumonia dewasa",hal:"11–17",lihat:[["#kartu-gl-pneumonia","Guideline: pneumonia komunitas"],["#kartu-curb65","Skor CURB-65"],["#kartu-psi","Skor PSI"]],
baris:[["Diagnosis pasti","Radiologi: infiltrat baru atau progresif, opasitas, konsolidasi, atau air bronchogram, ditambah awitan akut beberapa gejala dan tanda"],["Gejala dan tanda","Batuk, nyeri dada, sesak, sputum berubah/purulen, suhu ≥38°C aksila atau riwayat demam, tanda konsolidasi/napas bronkial/ronki, leukosit ≥10.000 atau <4.500 dengan netrofil batang atau granulosit imatur naik"],["Rawat jalan atau inap","Wajib dengan CURB-65 atau PSI"],["CURB-65","0–1 rawat jalan; 2 dapat dipertimbangkan rawat; ≥3 rawat sebagai pneumonia berat; 4–5 pertimbangkan perawatan intensif"],["PSI","Rawat inap bila >70. <70 tetap rawat bila RR >30, PaO2/FiO2 <250, infiltrat multilobus, TDS <90, TDD <60, atau pengguna NAPZA"],["Dirawat","Kultur atau gram sputum sesuai kemampuan lab RS. Evaluasi antibiotik paling cepat 72 jam"],["Rekam medis","Indikasi rawat, skor, dan derajat ditulis lengkap. Diagnosis di resume harus sama dengan dokumen penagihan"]],
sumber:["KMK HK.01.07/MENKES/2147/2023 tentang PNPK Tata Laksana Pneumonia pada Dewasa"],
materi:`## Definisi
Menurut PNPK Pneumonia Dewasa (KMK HK.01.07/MENKES/2147/2023), pneumonia adalah peradangan akut parenkim paru karena patogen (bakteri, virus, jamur, parasit), tidak termasuk Mycobacterium tuberculosis. Dibedakan atas pneumonia komunitas (CAP), didapat di rumah sakit (HAP), dan akibat ventilator (VAP).
## Kode ICD-10
- Blok J00–J99
- J12 viral; J13 S. pneumoniae; J14 H. influenzae; J15 bakteri lain; J16 organisme infeksius lain; J17 pada penyakit lain; J18 organisme tidak spesifik; J85.1 abses paru dengan pneumonia
## Temuan audit 1
Diagnosis pneumonia dicantumkan sebagai diagnosis utama atau sekunder tanpa penegakan yang jelas. Diagnosis di resume tidak sama dengan penagihan, mis. resume menulis dyspnea, penagihan menulis pneumonia.
## Rekomendasi 1, medis
- Diagnosis berdasarkan anamnesis, pemeriksaan fisik, penunjang (radiologi, laboratorium, dll.) sesuai PNPK. Bukti pemeriksaan harus jelas dan terhubung sampai diagnosis akhir
- Diagnosis pasti: pada radiologi ada infiltrat baru atau progresif, opasitas, konsolidasi, atau air bronchogram, ditambah awitan akut beberapa gejala dan tanda berikut
- Batuk
- Nyeri dada
- Sesak napas
- Perubahan karakteristik sputum atau purulen
- Suhu ≥38°C (aksila) atau riwayat demam
- Pemeriksaan fisik: tanda konsolidasi, suara napas bronkial, dan ronki
- Leukosit ≥10.000 sel/µL atau <4.500 sel/µL dengan peningkatan netrofil batang atau immature granulocytes
- Penanganan harus disertai pemeriksaan gram atau kultur bakteri untuk memastikan terapi yang tepat
- Diagnosis utama dan sekunder sesuai perjalanan penyakit dan terapi
## Rekomendasi 1, manajerial
Pemeriksaan penegakan diagnosis ditulis lengkap di rekam medis dan jadi bagian dokumen penagihan. Rekam medis harus menggambarkan pasien sebagai individu yang unik (tidak sama antara satu pasien dan lainnya), dari data umum, pemeriksaan awal, proses diagnosis, penunjang yang terhubung dengan penilaian klinis, sampai resume medis dan cara pulang.
## Temuan audit 2
Indikasi rawat jalan atau rawat inap tidak memakai CURB-65 atau PSI, mis. CURB-65 belum mencapai 2 tetapi pasien dirawat. Ada kecenderungan rawat inap pneumonia dengan LOS pendek.
## Tabel 6. Skor CURB-65 (hal 14–15)
| Komponen | Skor 1 bila | Skor 0 bila |
| Confusion | Uji mental/disorientasi ≤ nilai 8 | > nilai 8 |
| Ureum | >40 mg/dL | ≤40 mg/dL |
| Respiratory rate | >30x/menit | ≤30x/menit |
| Blood pressure | <90/60 mmHg | ≥90/60 mmHg |
| Umur | ≥65 tahun | <65 tahun |
- Skor 0–1: risiko kematian rendah, dapat berobat jalan
- Skor 2: risiko kematian sedang, dapat dipertimbangkan dirawat
- Skor ≥3: risiko kematian tinggi, dirawat dan ditata laksana sebagai pneumonia berat
- Skor 4 atau 5: harus dipertimbangkan perawatan intensif
## Tabel 7. Pneumonia Severity Index (hal 15–16)
| Karakteristik | Nilai |
| Umur laki-laki | Umur (tahun) |
| Umur perempuan | Umur (tahun) – 10 |
| Penghuni panti werda | +10 |
| Keganasan | +30 |
| Penyakit hati | +20 |
| Gagal jantung kongestif | +10 |
| Penyakit serebrovaskular | +10 |
| Penyakit ginjal | +10 |
| Gangguan kesadaran | +20 |
| Frekuensi napas >30x/menit | +20 |
| TDS <90 mmHg | +20 |
| Suhu <35°C atau >40°C | +15 |
| Nadi >125x/menit | +10 |
| pH <7,35 | +30 |
| Ureum >64,2 mg/dL | +20 |
| Natrium <130 mEq/L | +20 |
| Glukosa >250 mg/dL | +10 |
| Hematokrit <30% | +10 |
| PaO2 <60 mmHg | +10 |
| Efusi pleura | +10 |
- PSI untuk indikasi rawat inap pneumonia komunitas: skor >70
- Skor <70 tetap dirawat bila ada salah satu: RR >30x/menit; PaO2/FiO2 <250 mmHg; radiologi infiltrat, opasitas, atau konsolidasi multilobus; TDS <90 mmHg; TDD <60 mmHg
- Pneumonia pada pengguna NAPZA
## Tabel 8. Kelas risiko PSI (hal 17)
| Total poin | Risiko | Kelas | Angka kematian | Perawatan |
| Tidak diprediksi | Rendah | I | 0,1% | Rawat jalan |
| ≤70 | Rendah | II | 0,6% | Rawat jalan |
| 71–90 | Rendah | III | 2,8% | Rawat inap/rawat jalan |
| 91–130 | Sedang | IV | 8,2% | Rawat inap |
| >130 | Berat | V | 29,2% | Rawat inap |
## Rekomendasi 2
- Pasien dirawat: pemberian dan evaluasi antibiotik paling cepat 72 jam (PNPK 2023 hal 50)
- Pasien rawat inap diperiksa mikrobiologi sputum (kultur atau gram sesuai kemampuan lab RS) (PNPK 2023 hal 13–14), untuk mencegah resistensi antimikroba
- Manajerial: indikasi rawat, skor, dan derajat pneumonia ditulis lengkap di rekam medis dan jadi bagian dokumen penagihan
## Data utilisasi JKN
Pneumonia rawat jalan dan rawat inap di FKRTL tahun 2023: 2.128.298 kasus, Rp8,96 triliun (2022: 1.513.995 kasus, Rp5,81 triliun).`},

{kode:"tkmkb-gerd",judul:"GERD",hal:"18–19",lihat:[],
baris:[["Menegakkan","PPI test minimal 2 minggu, atau kuesioner GERD-Q"],["Tidak respons 4 minggu","Endoskopi, dan harus ditemukan mucosal break esofagus"],["Tanpa mucosal break","Diagnosis GERD tidak dapat ditegakkan"],["GERD berulang","Endoskopi untuk menegakkan diagnosis"],["Temuan audit","Dispepsia didiagnosis GERD tanpa klinis dan penunjang yang sesuai, mis. tanpa endoskopi"],["Kode","K21.0 dengan esofagitis; K21.9 tanpa esofagitis"]],
sumber:["KMK HK.01.07/MENKES/1186/2022 tentang PPK bagi Dokter di Fasilitas Pelayanan Kesehatan Tingkat Pertama"],
materi:`## Definisi
Menurut PPK FKTP (KMK HK.01.07/MENKES/1186/2022), GERD adalah refluks melalui sfingter esofagus. Keluhan: rasa panas dan terbakar di retrosternal atau epigastrium yang dapat menjalar ke leher, disertai muntah, atau rasa asam di mulut.
## Kode ICD-10
- Blok K00–K93
- K21.0 GERD dengan esofagitis; K21.9 GERD tanpa esofagitis
## Temuan audit
Pasien dengan gejala dispepsia didiagnosis GERD walaupun manifestasi klinis dan penunjangnya tidak sesuai panduan, mis. tanpa endoskopi.
## Rekomendasi
- Penegakan GERD dengan PPI test minimal 2 minggu atau form GERD-Q. Bila tidak ada respons dalam 4 minggu, harus dilakukan endoskopi dan ditemukan mucosal break esofagus
- Bila tidak ditemukan mucosal break pada endoskopi, diagnosis GERD tidak dapat ditegakkan
- GERD berulang: endoskopi untuk menegakkan diagnosis
## Data utilisasi JKN
GERD rawat inap di FKRTL tahun 2023: 131.065 kunjungan, klaim Rp494,4 miliar.`},

{kode:"tkmkb-gea",judul:"Diare dan gastroenteritis akut (GEA)",hal:"19–21",lihat:[["#alat-dehidrasi","Hitung derajat dehidrasi"],["#kartu-gl-diare-anak","Guideline: diare anak"]],
baris:[["Definisi","Peradangan mukosa lambung dan usus halus dengan diare ≥3x dalam 24 jam; >30 hari disebut kronis"],["Rawat inap","Rekam medis wajib mencantumkan derajat dehidrasi sedang–berat (4–10%)"],["Dehidrasi minimal (<3% BB)","Sadar baik, minum normal, nadi dan napas normal, mata normal, air mata ada, mulut basah, turgor baik, CRT normal, akral hangat"],["Ringan–sedang (3–9% BB)","Lemas atau gelisah, sangat haus, nadi normal–naik, mata sedikit cekung, air mata menurun, mulut kering, turgor <2 detik, CRT memanjang, akral dingin, urin menurun"],["Berat (>9% BB)","Apatis, letargi, atau tidak sadar; tidak bisa minum; takikardi (berat: bradikardi), nadi lemah/tidak teraba, napas dalam, mata sangat cekung, tanpa air mata, mulut pecah-pecah, turgor >2 detik, urin minimal"],["Kode","A09 (infeksi/tidak spesifik); K52 (noninfeksi)"]],
sumber:["KMK HK.01.07/MENKES/1186/2022 tentang PPK bagi Dokter di Fasilitas Pelayanan Kesehatan Tingkat Pertama"],
materi:`## Definisi
Menurut PPK FKTP (KMK HK.01.07/MENKES/1186/2022), gastroenteritis adalah peradangan mukosa lambung dan usus halus dengan diare ≥3 kali dalam 24 jam. Diare >30 hari disebut gastroenteritis kronis. Lebih sering pada anak karena daya tahan tubuh belum optimal.
## Kode ICD-10
- Blok A00–A09 dan K00–K93
- A09 (Other gastroenteritis and colitis of infectious and unspecified origin); K52 (Other noninfective gastroenteritis and colitis)
## Temuan audit
- Kasus GEA rawat inap naik tajam, sebagian besar masuk dari IGD
- Belum jelas kriteria gawat darurat dan kriteria rawat inap GEA
## Tabel 9. Derajat dehidrasi (hal 20–21)
| Gejala | Minimal (<3% BB) | Ringan–sedang (3–9% BB) | Berat (>9% BB) |
| Status mental | Baik, sadar penuh | Normal, lemas, atau gelisah, iritabel | Apatis, letargi, tidak sadar |
| Rasa haus | Minum normal, mungkin menolak minum | Sangat haus, sangat ingin minum | Tidak dapat minum |
| Denyut jantung | Normal | Normal sampai meningkat | Takikardi, pada kasus berat bradikardi |
| Kualitas nadi | Normal | Normal sampai menurun | Lemah atau tidak teraba |
| Pernapasan | Normal | Normal, cepat | Dalam |
| Mata | Normal | Sedikit cekung | Sangat cekung |
| Air mata | Ada | Menurun | Tidak ada |
| Mulut dan lidah | Basah | Kering | Pecah-pecah |
| Turgor kulit | Baik | <2 detik | >2 detik |
| Isian kapiler | Normal | Memanjang | Memanjang, minimal |
| Ekstremitas | Hangat | Dingin | Dingin |
| Urin | Normal sampai menurun | Menurun | Minimal |
## Rekomendasi
Gastroenteritis yang dirawat inap harus mencantumkan kriteria dehidrasinya (sedang sampai berat, atau 4–10%) di rekam medis, yang menandakan dehidrasi sedang–berat (PPK FKTP 2022).
! Buku menulis batas ringan–sedang 3–9% di Tabel 9, dan 4–10% di kalimat rekomendasi.
## Data utilisasi JKN
Tahun 2023: rawat jalan (terutama IGD) 412.294 kunjungan, Rp83,5 miliar; rawat inap 776.975 kunjungan, Rp1,52 triliun.`},

{kode:"tkmkb-ikterus",judul:"Ikterus neonatus",hal:"21–25",lihat:[],
baris:[["Definisi","Ikterus neonatal: kuning sebelum usia 28 hari. Ikterus istilah klinis; hiperbilirubinemia harus dari pemeriksaan bilirubin (TSB ≥5 mg/dL)"],["Diagnosis","Tanda klinis dan bilirubin serum, dengan TcB meter"],["TcB","TcB >15 mg/dL: ambil TSB. TcB <15 bisa dipakai karena akurat. Setelah fototerapi, TcB akurat hanya setelah 1x24 jam"],["Kremer","Tidak disarankan. Bila pemeriksaan sangat terbatas boleh dipakai dan dikonversi ke bilirubin, diikuti TcB/TSB. Visual tidak untuk menentukan derajat, terutama kulit gelap"],["Fototerapi tanpa lab","Daerah terbatas: kuning usia >1 minggu dengan Kremer ≥3 boleh difototerapi"],["Fisiologis saat rawat lahir","Jelaskan di resume pulang, kontrol ke FKTP, rujuk ke FKRTL sesuai indikasi"],["Pasca fototerapi","Cek ulang bilirubin"]],
sumber:["KMK HK.01.07/MENKES/240/2019 tentang PNPK Tata Laksana Hiperbilirubinemia"],
materi:`## Definisi
Menurut PNPK Hiperbilirubinemia (KMK HK.01.07/MENKES/240/2019), ikterus neonatorum adalah pewarnaan kuning pada kulit dan sklera bayi akibat akumulasi bilirubin tak terkonjugasi yang berlebih. Ikterus mulai tampak bila bilirubin darah 5–7 mg/dL. Hiperbilirubinemia adalah bilirubin serum total ≥5 mg/dL (86 µmol/L). Keadaan ini transien dan sering pada bayi cukup bulan (50–70%) maupun prematur (80–90%).
## Kode ICD-10
- Blok P00–P96
- P58 (jaundice karena hemolisis berlebih lain); P59 (jaundice karena sebab lain dan tidak spesifik)
## Temuan audit
Rekam medis dan resume berbeda dengan data klinis terkait kriteria ikterus menurut PNPK, serta tata kelola dan penegakan diagnosis tidak sesuai. Pertanyaan yang muncul: tanda ikterus patologis dan fisiologis, cara menegakkan yang tepat, tata laksana yang bermutu, dan perlu tidaknya lab ulang pasca fototerapi.
## Rekomendasi
- Penegakan diagnosis dan tata kelola mengacu pada PNPK Tata Laksana Hiperbilirubinemia
- Ikterus neonatal adalah ikterus yang timbul sebelum usia 28 hari. Ikterus adalah istilah klinis, sedangkan hiperbilirubinemia harus berdasarkan pemeriksaan bilirubin
- Diagnostik berdasarkan tanda klinis dan bilirubin serum dengan TcB meter: TcB >15 mg/dL maka diambil TSB; TcB <15 mg/dL bisa dipakai karena akurat; TcB setelah fototerapi hanya akurat setelah 1x24 jam
- Pemeriksaan Kremer tidak disarankan karena banyak variasi dan subjektif. Bila pemeriksaan sangat terbatas, status Kremer dapat dikonversi ke nilai bilirubin. Mulai dari inspeksi visual progresivitas sefalokaudal, diikuti TcB/TSB. Estimasi visual tidak dapat menentukan derajat ikterus, terutama pada kulit gelap
- Bayi kuning usia >1 minggu dengan luas sesuai Kremer ≥3 (di daerah dengan keterbatasan pemeriksaan bilirubin) dapat difototerapi, karena mungkin bukan fisiologis. Namun inspeksi visual tidak andal memprediksi bilirubin serum; hanya untuk melihat ada tidaknya ikterus
- Ikterus fisiologis saat rawat inap kelahiran: beri penjelasan tambahan di resume pulang, bayi kontrol ke FKTP untuk evaluasi ulang, dan bila perlu dirujuk ke FKRTL sesuai indikasi medis
- Evaluasi pasca fototerapi: cek ulang bilirubin (PNPK 2019)
## Tabel 10. Faktor risiko jaundice (hal 24)
| Kelompok | Faktor |
| Mayor | Sebelum pulang, TSB atau TcB di zona risiko tinggi |
| Mayor | Ikterus muncul dalam 24 jam pertama |
| Mayor | Inkompatibilitas golongan darah dengan tes antiglobulin direk positif, atau penyakit hemolitik lain (defisiensi G6PD) |
| Mayor | Usia kehamilan 35–36 minggu |
| Mayor | Riwayat saudara kandung mendapat fototerapi |
| Mayor | Sefalhematoma atau memar bermakna |
| Mayor | ASI eksklusif dengan cara perawatan yang tidak baik |
| Mayor | Ras Asia Timur |
| Minor | Sebelum pulang, TSB atau TcB di zona risiko sedang |
| Minor | Usia kehamilan 37–38 minggu |
| Minor | Sebelum pulang bayi tampak kuning |
| Minor | Riwayat saudara kandung kuning |
| Minor | Bayi makrosomia dari ibu DM |
| Minor | Umur ibu ≥25 tahun |
| Minor | Bayi laki-laki |
| Mengurangi risiko | TSB atau TcB di zona risiko rendah |
| Mengurangi risiko | Usia kehamilan ≥41 minggu |
| Mengurangi risiko | Susu formula penuh |
| Mengurangi risiko | Kulit hitam |
| Mengurangi risiko | Dipulangkan setelah 72 jam |
## Data utilisasi JKN
Tahun 2023: 324.924 kasus, Rp1,27 triliun (2019: 263.141 kasus, Rp886,91 miliar).`},

{kode:"tkmkb-asfiksia",judul:"Asfiksia neonatus",hal:"25–29",lihat:[["#kartu-gl-resus-neonatus","Guideline: resusitasi neonatus"],["#kartu-apgar","Skor APGAR"],["#kartu-downes","Skor Downes"]],
baris:[["Kriteria diagnosis","Apgar <5 pada menit ke-5 dan ke-10, SpO2 (ditulis 95%) pada menit ke-5 dan ke-10, kelainan frekuensi nadi dan napas, dan ada upaya VTP hingga 10 menit"],["Setelah VTP 10 menit","Masih asfiksia: lanjut support ventilasi (ventilator)"],["Oksimetri","Hanya di faskes dengan sarana terbatas; kondisi ideal pakai AGD"],["CPAP","Downes >3 indikasi CPAP; CPAP dipastikan terpasang di menit ke-10"],["Bukan asfiksia","Apgar menit ke-10 sudah >6. O2 nasal bukan tata laksana khusus asfiksia"],["Penilai Apgar","Petugas kompeten, idealnya DPJP penolong persalinan (obgin), dokter anestesi, dan/atau DPJP pediatri"],["Lama rawat","Asfiksia butuh rawat inap hingga 3 minggu; rawat 1 hari pulang sembuh tidak dimungkinkan"],["Berkas klaim","Tabel Apgar, skor Downes, lembar observasi (TTV, advis DPJP, setting CPAP, alat bantu napas, FiO2, laju O2 per menit), lembar resusitasi"]],
sumber:["KMK HK.01.07/MENKES/214/2019 tentang PNPK Tata Laksana Asfiksia","UKK Neonatologi PP IDAI. Buku Panduan Pelayanan Neonatal, 2018"],
materi:`## Definisi
Menurut PNPK Asfiksia (KMK HK.01.07/MENKES/214/2019), asfiksia neonatorum adalah kegagalan bayi bernapas spontan dan teratur saat lahir atau beberapa saat setelah lahir, ditandai hipoksemia, hiperkarbia, dan asidosis (IDAI 2004). WHO: kegagalan bernapas spontan dan teratur segera setelah lahir. Nilai Apgar sendirian sensitivitas dan spesifisitasnya rendah sebagai penanda asfiksia.
## Kode ICD-10
- Blok P00–P96
- P21.0 asfiksia berat; P21.1 ringan dan sedang; P21.9 tidak spesifik
## Temuan audit
- Rekam medis dan resume berbeda dengan data klinis terkait kriteria asfiksia menurut PNPK, penulisan tidak konsisten
- Tata kelola dan penegakan diagnosis tidak sesuai PNPK
- Apgar tidak dinilai tenaga kesehatan yang kompeten. Hampir semua berkas (>90%) menulis Apgar 5–6 tanpa dokumentasi evaluasi Apgar dan tindakan ventilasi (penambahan tidal volume) pada menit ke-10
## Rekomendasi medis
- Kriteria diagnosis asfiksia: Apgar <5 pada menit ke-5 dan ke-10, dan SpO2 95% pada menit ke-5 dan ke-10, dan menunjukkan kelainan frekuensi nadi dan napas serta ada upaya VTP hingga 10 menit
- Bila masih asfiksia setelah VTP 10 menit, dilanjutkan support ventilasi (ventilator)
- Oksimetri hanya dipakai di faskes dengan sarana terbatas. Kondisi ideal memakai analisis gas darah
- CPAP: skor Downe >3 merupakan indikasi; CPAP dipastikan sudah terpasang di menit ke-10
! Buku menulis "SpO2 95%" tanpa tanda lebih atau kurang dari (hal 27).
## Tabel 11. Skor Downe (hal 28)
| Pemeriksaan | 0 | 1 | 2 |
| Laju napas | <60x/menit | 60–80x/menit | >80x/menit |
| Retraksi | Tidak ada | Ringan | Berat |
| Sianosis | Tidak ada | Hilang dengan O2 | Menetap walau diberi O2 |
| Air entry | Udara masuk | Penurunan ringan udara masuk | Tidak ada udara masuk |
| Merintih | Tidak merintih | Dapat didengar dengan stetoskop | Dapat didengar tanpa alat bantu |
## Catatan buku
- Apgar menit ke-10 sudah di atas 6 bukan termasuk kriteria asfiksia
- O2 nasal bukan termasuk tata laksana khusus bayi asfiksia
- Penilaian Apgar oleh petugas kompeten (idealnya DPJP penolong persalinan (obgin), dokter anestesi, dan/atau DPJP pediatri)
- Bayi baru lahir dengan asfiksia membutuhkan rawat inap hingga 3 minggu, sehingga rawat inap 1 hari dengan kondisi pulang sembuh tidak dimungkinkan
## Rekomendasi manajerial
- Faskes wajib punya PPK yang sesuai PNPK
- Rekam medis mengikuti kaidah 3C (correct, clear, complete), dan kelengkapannya dimonitor berkala
- Optimalkan Tim Pencegahan Kecurangan JKN di RS dan Dinkes kabupaten/kota (PMK 16/2019)
- Berkas klaim bayi asfiksia dilengkapi tabel penilaian Apgar, skor Downe sebagai acuan perawatan dan pemasangan alat bantu napas, lembar observasi (TTV, advis terapi DPJP, setting CPAP, alat bantu napas, FiO2, laju O2 per menit), dan lembar resusitasi
## Data utilisasi JKN
Tahun 2023: 308.317 klaim, Rp2,02 triliun, naik 64% dari 2019 (188.248 kasus, Rp1,23 triliun).`},

{kode:"tkmkb-hipoglikemia-neonatus",judul:"Hipoglikemia neonatus",hal:"29–32",lihat:[["#kartu-gl-hipoglikemia","Guideline: hipoglikemia"]],
baris:[["Batas","GD <47 mg/dL darah vena, atau <50 mg/dL kapiler (kapiler 10–18 mg/dL lebih tinggi). Periksa usia 2–4 jam, saat titik nadir"],["Tanda klinis","Berkeringat, sulit menyusu, merintih, tremor, hipotermia, iritabel, stupor/letargi, hipotonia, kejang, koma, apnea, takipnea, sianosis"],["Klasifikasi","Simtomatik dan asimtomatik. Cantumkan faktor risiko ibu dan bayi"],["Asimtomatik 27–46","Minum oral, cek GD 1 jam. ≥47: minum tiap 2–3 jam, cek sebelum minum berikutnya, stop setelah 2x berturut ≥47. Tetap 27–46: infus"],["<27 atau simtomatik/kejang","Bolus D10% 2 mL/kgBB, lalu infus glukosa GIR 6 mg/kg/menit, cek GD 1 jam setelah infus"],["Naik–turun GIR","Stabil 24 jam (2x ≥47): turunkan GIR 2 tiap 6 jam dengan minum oral; stop infus saat GIR 4 dan stabil. Masih rendah: naikkan GIR 2 sampai euglikemia, maks 12, evaluasi hipoglikemia persisten"],["Klaim","Harus memenuhi kriteria dan disertai tata laksana khusus"]],
sumber:["UKK Neonatologi PP IDAI. Buku Panduan Pelayanan Neonatal, 2018 (hal 635–636)","Abramowski A, Ward R, Hamdan AH. Neonatal Hypoglycemia. StatPearls, NCBI, 2023"],
materi:`## Definisi
Menurut Buku Panduan Pelayanan Neonatal UKK Neonatologi IDAI 2018, hipoglikemia neonatus adalah gula darah <47 mg/dL dari sampel vena. Sampel kapiler 10–18 mg/dL lebih tinggi. Gula darah diperiksa pada usia 2–4 jam karena saat itu kadarnya mencapai titik nadir.
## Kode ICD-10
- Blok P00–P96
- P70.4 Other neonatal hypoglycaemia
## Temuan audit
Belum jelas kapan hipoglikemia bayi fisiologis dan kapan patologis.
## Rekomendasi medis
- Klasifikasi hipoglikemia neonatus: simtomatik dan asimtomatik
- Hipoglikemia ditentukan oleh GD <47 mg/dL (vena) atau <50 mg/dL (kapiler), dan tanda klinis: berkeringat, kesulitan menyusu, merintih, tremor, hipotermia, iritabilitas, stupor/letargi, hipotonia, kejang, koma, apnea, takipnea, sianosis
- Harus mencantumkan faktor risiko ibu dan bayi
- Kondisi hipoglikemia: ada faktor risiko, simtomatik, atau disertai masalah minum, hipotermi, kelainan kongenital, dan lain-lain
## Bayi berisiko hipoglikemia (IDAI 2018 hal 635–636)
- Bayi dari ibu diabetes (IDM)
- Besar masa kehamilan (BMK)
- Kecil masa kehamilan (KMK)
- Kurang bulan dan lewat waktu
- Bayi sakit atau stres (RDS, hipotermia)
- Bayi puasa
- Polisitemia
- Eritroblastosis
- Kelainan inborn error of metabolism
- Obat yang diminum ibu, mis. steroid, beta simpatomimetik, penyekat beta
## Gambar 3. Alur hipoglikemia neonatus (hal 32)
- Titik awal: hipoglikemia, GD <47 mg/dL
- Asimtomatik, GD 27–46 mg/dL: beri minum per oral, cek GD 1 jam kemudian
- Bila GD ≥47: minum sesuai kebutuhan tiap 2–3 jam, cek GD sebelum minum berikutnya, stop setelah 2 kali pengukuran berturut-turut ≥47, pastikan tidak ada masalah minum sebelum pulang
- Bila setelah 1 jam GD masih 27–46: infus glukosa
- Asimtomatik <27 mg/dL, atau simtomatik termasuk kejang: bolus dekstrosa 10% 2 mL/kgBB
- Lalu infus glukosa GIR 6 mg/kg/menit, cek GD 1 jam setelah cairan IV
- GD ≥47: bila stabil 24 jam dengan cairan IV (2 kali pengukuran ≥47), turunkan GIR 2 mg/kg/menit tiap 6 jam dengan minum per oral, cek GD tiap 6 jam. Stop cairan IV saat GIR 4 mg/kg/menit dan bayi stabil. Stop pemantauan bila GD ≥47 dengan minum per oral
- Cabang kedua: naikkan GIR 2 mg/kg/menit sampai euglikemia, hingga maksimal 12 mg/kg/menit, lalu evaluasi hipoglikemia persisten
! Di buku, cabang "naikkan GIR" juga diberi label "GD ≥47 mg/dL". Dari alurnya tampaknya maksudnya GD masih <47. Cek ke buku IDAI 2018.
## Rekomendasi manajerial
Penagihan klaim bayi hipoglikemia harus memenuhi kriteria dan disertai tata laksana khusus sesuai penyakitnya.
## Data utilisasi JKN
Tahun 2023: 4.917 kasus, Rp408 miliar (2019: 1.756 kasus, Rp230 miliar).`},

{kode:"tkmkb-sepsis",judul:"Sepsis",hal:"33–37",lihat:[["#kartu-gl-sepsis","Guideline: sepsis dewasa"],["#kartu-gl-sepsis-anak","Guideline: sepsis anak"],["#kartu-sofa","Skor SOFA"],["#kartu-pelod2","Skor PELOD-2"]],
baris:[["Anak","Bukti infeksi dan ≥2 tanda SIRS (demam/hipotermia, takikardia atau bradikardia pada bayi, takipnea), cari tanda bahaya; sepsis bila PELOD-2 ≥10"],["Dewasa","Kriteria ESICM/SCCM: disfungsi organ karena infeksi, kenaikan akut SOFA ≥2"],["qSOFA (penapisan)","RR ≥22, perubahan status mental, TDS ≤100"],["Kultur darah","Sering hanya positif pada 30–50% kasus, jadi penilaian SOFA/qSOFA penting"],["Resume medis","Wajib memuat skor SOFA (dewasa) atau PELOD-2 (anak) beserta nilai dan pemeriksaan penunjangnya"],["Kriteria sepsis","Minimal 2 SIRS: suhu >38,5 atau <36°C; nadi >90; RR >20 atau PaCO2 <32; leukositosis dengan bukti kultur darah bakteremia"],["Antibiotik","Spektrum luas segera setelah diagnosis, strategi deeskalasi. Empiris: karbapenem, sefalosporin generasi 4, piperasilin-tazobaktam (PNPK 2017)"]],
sumber:["KMK HK.01.07/MENKES/342/2017 tentang PNPK Tata Laksana Sepsis","KMK HK.01.07/MENKES/4722/2021 tentang PNPK Tata Laksana Sepsis pada Anak","UKK Neonatologi PP IDAI. Buku Panduan Pelayanan Neonatal, 2018"],
materi:`## Acuan dan definisi
Tata laksana sepsis mengacu pada PNPK Sepsis pada Anak (KMK HK.01.07/MENKES/4722/2021) dan PNPK Tata Laksana Sepsis (KMK HK.01.07/MENKES/342/2017) untuk dewasa. Sepsis adalah respons sistemik pejamu terhadap infeksi, saat patogen atau toksin masuk ke sirkulasi dan mengaktifkan inflamasi.
## Kode ICD-10
- Blok A00–B99
- A40 (Streptococcal sepsis); A41 (Other sepsis)
## Temuan audit
Belum jelas penegakan diagnosis dan tata laksana sepsis.
## Diagnosis sepsis anak
- Definisi: disfungsi organ yang mengancam kehidupan karena disregulasi imun sebagai respons terhadap infeksi
- Perlu bukti infeksi dan minimal dua dari empat tanda SIRS: demam atau hipotermia, takikardia atau bradikardia (pada bayi), dan takipnea
- Disfungsi organ dinilai dengan PELOD-2, titik potong ≥10 untuk diagnosis sepsis
- Kultur darah, urin, feses, dan pencitraan untuk mencari fokus infeksi. Serologi dan PCR untuk mendeteksi patogen
- Setelah SIRS teridentifikasi, cari tanda bahaya (warning signs) risiko disfungsi organ. Bila ada tanda bahaya dan PELOD-2 ≥10, sepsis dapat ditegakkan
! Buku menyebut empat tanda SIRS tetapi hanya menuliskan tiga.
## Diagnosis sepsis dewasa
- Mengikuti ESICM dan SCCM: disfungsi organ karena infeksi, dinilai dengan SOFA. Kenaikan akut ≥2 poin jadi indikator utama sepsis
- SOFA menilai enam organ: respirasi, koagulasi, hati, kardiovaskular, ginjal, dan saraf pusat
- qSOFA untuk penapisan cepat: laju napas ≥22x/menit; perubahan status mental (penurunan kesadaran atau kebingungan); TDS ≤100 mmHg
- Kultur darah sering hanya positif pada 30–50% kasus, sehingga penilaian klinis dengan SOFA atau qSOFA penting, terutama pada pasien diabetes, penyakit ginjal kronis, atau imunokompromais
## Kewajiban dokumentasi
Hasil SOFA (dewasa) dan PELOD-2 (anak) wajib dilengkapi di resume medis, termasuk pemeriksaan penunjang yang dipakai dan nilai skornya.
## Kriteria sepsis
- Minimal 2 tanda SIRS
- Suhu >38,5°C atau <36°C
- Denyut jantung >90x/menit
- Frekuensi napas >20x/menit atau PaCO2 <32 mmHg (AGD)
- Respons tubuh terhadap fokus infeksi, peradangan, dan stres dengan leukositosis, dan wajib melampirkan bukti kultur darah dengan bakteremia
- Bila diagnosis sepsis ditegakkan harus diikuti tata laksana sepsis. Antibiotik spektrum luas segera setelah diagnosis dengan strategi deeskalasi: mulai empiris, lalu disesuaikan atau dihentikan menurut respons klinis dan/atau kultur. PNPK 2017: "antibiotik spektrum luas untuk terapi empiris adalah golongan karbapenem, sefalosporin generasi 4, piperacilin tazobactam"
## Rekomendasi manajerial
- Diagnosis sepsis berdasarkan SPO RS (PPK, clinical pathway, pedoman) yang sesuai PNPK Sepsis 2017
- Optimalisasi dan advokasi manajemen RS untuk rujukan parsial pemeriksaan kultur kuman
## Data utilisasi JKN
Sepsis anak dan dewasa, rawat jalan dan rawat inap tahun 2023: 109.362 kunjungan, Rp2,04 triliun (2022: 104.746 kasus, Rp1,61 triliun).`},

{kode:"tkmkb-tifoid",judul:"Demam tifoid",hal:"37–38",lihat:[["#kartu-gl-tifoid","Guideline: demam tifoid"]],
baris:[["Diagnosis","Kultur Salmonella (baku emas) atau serologi (Tubex atau enzyme immunoassay)"],["Tanpa kultur/serologi","Widal serial, supaya tidak positif palsu"],["Widal positif","Titer aglutinin O minimal 1/320, atau naik 4 kali pada pemeriksaan ulang dengan jarak 5–7 hari"],["Tanpa Widal serial","Diagnosis demam tifoid tidak dapat diterima"],["Temuan audit","Tifoid ditambahkan sebagai diagnosis sekunder tanpa Widal ulangan"],["Kode","A01 (Typhoid and paratyphoid fevers)"]],
sumber:["KMK HK.01.07/MENKES/1186/2022 tentang PPK bagi Dokter di Fasilitas Pelayanan Kesehatan Tingkat Pertama"],
materi:`## Definisi
Menurut WHO, demam tifoid adalah infeksi yang mengancam jiwa karena Salmonella typhi, yang tertelan lalu berkembang biak dan menyebar ke aliran darah. Penularan lewat makanan dan air yang tercemar, juga kontak dekat dengan pembawa. Gejala: demam tinggi, sakit kepala, sakit perut, dan sembelit atau diare.
## Kode ICD-10
- Blok A00–B99
- A01 (Typhoid and paratyphoid fevers)
## Temuan audit
- Ada penambahan diagnosis sekunder
- Diagnosis tifoid tanpa pemeriksaan Widal ulangan
## Rekomendasi
- Perlu kultur Salmonella (gold standard) atau serologi (Tubex atau enzyme immunoassay test) (PPK FKTP 2022). Bila faskes tidak bisa kultur atau serologi karena keterbatasan sarana, lakukan Widal serial supaya tidak positif palsu
- Interpretasi positif: titer aglutinin O minimal 1/320, atau kenaikan titer hingga 4 kali lipat pada pemeriksaan ulang dengan interval 5–7 hari
- Bila tidak dilakukan Widal serial, diagnosis demam tifoid tidak dapat diterima
## Data utilisasi JKN
Tifoid sebagai diagnosis sekunder rawat inap tahun 2023: 43.225 kasus, Rp248 miliar.`},

{kode:"tkmkb-dbd",judul:"Demam berdarah dengue (DBD)",hal:"39–42",lihat:[["#kartu-gl-dengue","Guideline: dengue dewasa"],["#kartu-gl-dengue-anak","Guideline: dengue anak"]],
baris:[["DBD vs DD","Bedanya kebocoran plasma: hematokrit naik >20% dari normal"],["Kriteria WHO 2011 (semua)","Demam mendadak tinggi 2–7 hari; manifestasi perdarahan; trombosit ≤100.000/mm³; minimal satu tanda kebocoran plasma"],["Kebocoran plasma","Ht naik ≥20% dari standar umur dan kelamin; Ht turun >20% setelah cairan; atau efusi pleura, asites, hipoproteinemia/hipoalbuminemia"],["Lab","Darah lengkap serial, terutama Ht dan trombosit, selama perawatan"],["Dewasa, rawat inap","Ada kedaruratan (syok, kejang, kesadaran turun, perdarahan, muntah/asupan oral kurang, Ht naik, nyeri perut hebat, letargi/gelisah, tinggal sendiri/jauh dari faskes, lemas/pusing berputar, akral pucat dingin basah, oliguria, komorbid), atau demam ≥3 hari dengan trombosit ≤100.000"],["Dewasa, rawat jalan","Demam ≥3 hari dengan trombosit >100.000, atau demam <3 hari: kontrol setiap hari sampai demam reda"],["Anak","Grup A tanpa warning signs: rawat jalan. Grup B (warning signs, atau bayi, DM, penyakit jantung/paru/hati/ginjal, hemolitik, sosial buruk): rawat inap. Grup C (kebocoran berat dengan syok/distres, perdarahan berat, gagal organ): rawat inap"],["Temuan audit","DBD ditambahkan sebagai diagnosis sekunder tanpa darah lengkap serial"]],
sumber:["KMK HK.01.07/MENKES/9845/2020 tentang PNPK Tata Laksana Infeksi Dengue pada Dewasa","KMK HK.01.07/MENKES/4636/2021 tentang PNPK Tata Laksana Infeksi Dengue Anak dan Remaja","KMK HK.01.07/MENKES/1186/2022 tentang PPK bagi Dokter di FKTP","WHO 2011 (kriteria diagnosis); WHO 2009 (dasar alur anak)"],
materi:`## Definisi
Infeksi dengue adalah infeksi virus akut dengan demam 2–7 hari disertai manifestasi perdarahan, trombositopenia, dan hemokonsentrasi karena kebocoran plasma (hematokrit naik, asites, efusi pleura, hipoalbuminemia). Dapat disertai nyeri kepala, nyeri otot dan tulang, ruam, atau nyeri belakang bola mata. Vektor: Aedes aegypti dan Aedes albopictus.
## Kode ICD-10
- Blok A00–B99
- A91 (Dengue haemorrhagic fever)
## Temuan audit
- Ada penambahan diagnosis sekunder DBD, yang menaikkan severity level CBG
- Diagnosis DBD tanpa darah lengkap serial
## Rekomendasi
- Darah lengkap atau darah rutin, terutama hematokrit dan trombosit, diperiksa serial sesuai PNPK Dengue Anak dan Remaja (KMK 4636/2021), untuk menilai efektivitas terapi selama perawatan
- DBD dibedakan dari demam dengue (DD) oleh kebocoran plasma, yaitu hematokrit naik >20% dari normal. DBD ditegakkan bila ada demam dengue disertai hematokrit naik
- Kriteria WHO 2011, semua terpenuhi: demam mendadak tinggi 2–7 hari; manifestasi perdarahan (tes torniket positif, petekie, ekimosis atau purpura, perdarahan mukosa, saluran cerna, tempat suntikan, atau tempat lain); trombosit ≤100.000 sel/mm³; minimal satu tanda kebocoran plasma
- Tanda kebocoran plasma: hematokrit naik ≥20% dibanding standar umur dan jenis kelamin; hematokrit turun >20% setelah terapi cairan dibanding sebelumnya; dan/atau efusi pleura, asites, atau hipoproteinemia/hipoalbuminemia
- Beda utama DD dan DBD: DBD ada kebocoran plasma, DD tidak
## Gambar 4. Alur dengue dewasa (hal 41, dari PNPK 2020)
Titik awal: demam mendadak tinggi <7 hari, sakit kepala, pegal-pegal, artralgia, nyeri retro-orbital, di lingkungan ada penderita DBD.
- Ada kedaruratan: rawat inap. Kedaruratan: syok, kejang, kesadaran menurun, perdarahan, muntah dan/atau asupan oral inadekuat, Ht cenderung meningkat, nyeri perut hebat, letargi dan/atau gelisah, tinggal sendiri atau jauh dari faskes, lemas atau pusing berputar, akral pucat, dingin, dan basah, oliguria, komorbid
- Tidak ada kedaruratan, demam ≥3 hari: periksa Hb, Ht, leukosit, trombosit. Trombosit ≤100.000/µL: rawat inap. Trombosit >100.000/µL: rawat jalan
- Tidak ada kedaruratan, demam <3 hari: rawat jalan
- Rawat jalan: kontrol setiap hari hingga demam reda
## Gambar 5. Alur dengue anak dan remaja (hal 42, dari PNPK 2021)
- Diagnosis: tinggal di atau bepergian ke daerah endemis, demam, dan dua kriteria: mual dan muntah; ruam; nyeri dan pegal (nyeri kepala, nyeri mata, pegal otot, nyeri sendi); tanda bahaya; tes torniket positif; leukopenia
- Warning signs: nyeri perut berat atau nyeri tekan; muntah terus-menerus; perdarahan mukosa; pembesaran hati >2 cm; akumulasi cairan klinis; letargi, gelisah; Ht naik bersamaan dengan trombosit turun cepat
- Grup A, rawat jalan: tidak ada warning signs
- Grup B, rawat inap: ada warning signs, atau keadaan penyerta (bayi, diabetes melitus, penyakit jantung bawaan, penyakit paru kronik, kelainan hati kronik, penyakit hemolitik, gagal ginjal, kondisi sosial buruk)
- Grup C, rawat inap: kebocoran plasma berat dengan syok dan/atau akumulasi cairan dengan distres napas, perdarahan berat, atau kegagalan organ berat
! Pada Gambar 4, batas trombosit rawat inap tercetak "≤100.00/µl"; di teks dan di kotak sebelahnya 100.000.
## Data utilisasi JKN
DBD sebagai diagnosis sekunder rawat inap tahun 2023: 24.595 kasus, Rp143,3 miliar.`},

{kode:"tkmkb-katarak",judul:"Katarak: fakoemulsifikasi",hal:"42–44",lihat:[],
baris:[["Sebelum operasi","Visus dengan dilatasi pupil, lalu grading sebagai acuan layanan sesuai PNPK"],["FKTP","Periksa dengan Snellen chart, trial lens, dan pinhole. Katarak dengan visus >6/18 tidak perlu dirujuk, kontrol 3 bulan"],["Alat","Sterilisasi wajib sesuai panduan pencegahan dan pengendalian infeksi"],["Manajerial","Sesuai PNPK Katarak Dewasa; RS menjaga mutu, mengatur waktu dan jumlah tindakan, monev bersama komite mutu, komite medik, TKMKB, dan tim anti fraud"],["Kode","13.41 Phacoemulsification and aspiration of cataract (termasuk top up)"]],
sumber:["KMK HK.01.07/MENKES/557/2018 tentang PNPK Tata Laksana Katarak pada Dewasa"],
materi:`## Definisi
Menurut PNPK Katarak Dewasa (KMK HK.01.07/MENKES/557/2018), fakoemulsifikasi menghancurkan lensa menjadi lebih lunak supaya mudah dikeluarkan lewat luka kecil (2–3 mm), memakai getaran kristal piezoelektrik berfrekuensi ultrasound pada phaco handpiece. Kelebihannya insisi kecil yang pulih sendiri.
## Kode prosedur
13.41 Phacoemulsification and aspiration of cataract, untuk fakoemulsifikasi dan top up.
## Temuan audit
Pengajuan prosedur fakoemulsifikasi belum sesuai ketentuan.
## Rekomendasi medis
- Pemeriksaan visus disertai dilatasi pupil, lalu grading sebagai acuan layanan sesuai PNPK
- Buku menulis: "Untuk visus tidak lazim dengan 0,33 sehingga dengan 1 digit 6/18"
- FKTP memeriksa kasus mata dengan Snellen chart, trial lens, dan pinhole
- Katarak diperiksa di FKTP; bila Snellen baik, yaitu visus >6/18, tidak perlu dirujuk dan pasien kontrol 3 bulan
- Sterilisasi alat wajib sesuai panduan pencegahan dan pengendalian penyakit
! Kalimat tentang visus 0,33 tidak jelas maksudnya di buku (hal 43). Angka 0,33 setara 6/18.
## Rekomendasi manajerial
- Tindakan fakoemulsifikasi sesuai PNPK Katarak Dewasa
- RS memastikan kepatuhan mutu, pengaturan waktu, dan jumlah tindakan
- RS monitoring dan evaluasi mutu bersama Komite Mutu, Komite Medik, TKMKB, dan Tim Anti Fraud
## Data utilisasi JKN
Tahun 2023: 579.380 tindakan, Rp4,18 triliun (2022: 461.583 tindakan, Rp3,31 triliun).`},

{kode:"tkmkb-ventilator",judul:"Ventilator",hal:"44–49",lihat:[],
baris:[["Indikasi, gagal napas","Apnea; ventilasi inadekuat (RR <10 atau >28 dan pengembangan dada tidak adekuat); oksigenasi inadekuat (SpO2 <90%, pO2 <60, atau P/F <300, dengan distres napas, retraksi, dan gangguan kesadaran)"],["Indikasi lain","Insufisiensi kardiak/syok; disfungsi neurologis; hipoventilasi sentral/apnea sering; GCS ≤8; tidak mampu mempertahankan jalan napas"],["Catat indikasi","RR, SpO2, FiO2, retraksi dinding dada, dan lainnya di rekam medis"],["AGD","Sebaiknya sebelum intubasi, dan dievaluasi setelahnya"],["Bukan gagal napas primer","Tulis diagnosis utama jelas (mis. syok sepsis karena peritonitis, asidosis berat karena KAD), dan koreksi penyebabnya setelah intubasi"],["Monitoring","Mode ventilator, PEEP, FiO2, SIMV, dll. lengkap di CPPT atau lembar ICU"],["Waktu","Jam tindakan, pengambilan darah, hasil, serta pasang dan lepas intubasi dicatat detail. Triase, EWS, dan skala nyeri real time"],["Kode","96.71 <96 jam berturut-turut; 96.72 ≥96 jam. Tagihan >96 jam harus sesuai kebutuhan klinis"]],
sumber:["KMK HK.01.07/MENKES/1541/2022 tentang PNPK Tata Laksana Anestesiologi dan Terapi Intensif"],
materi:`## Definisi
Ventilasi mekanis adalah alat bantu napas yang memberi tekanan udara positif pada paru, untuk membantu atau menggantikan respirasi pasien kritis dengan gagal napas. Dipakai untuk mempertahankan hidup pada kondisi akut atau darurat, terutama gangguan saluran napas, oksigenasi, dan ventilasi.
## Kode prosedur
- 96.70 ventilasi mekanis invasif kontinu, durasi tidak spesifik
- 96.71 kurang dari 96 jam berturut-turut
- 96.72 96 jam berturut-turut atau lebih
## Temuan audit
- Diagnosis gagal napas terlambat sehingga ventilator tidak lagi adekuat (no medical value)
- Penanganan pasien kritis di ruang rawat terlambat karena code blue tidak berjalan
- Indikasi ventilator tidak tergambar spesifik, mis. AGD baru setelah ventilator (intubasi 13.30, AGD 18.44)
- Waktu dan kondisi pengambilan sampel lab termasuk AGD tidak jelas (jam ambil dan jam hasil)
- Hasil triase tidak konsisten, mis. GCS 5 tetapi skala nyeri 8; pencatatan EWS tidak konsisten
- Monitoring ventilator tidak lengkap: hemodinamik, terapi, dan kondisi pasien tidak tergambar kontinu, hanya mode dengan setting yang hampir sama (PEEP, FiO2/PO2, SIMV)
- Source control tidak terintegrasi, mis. CKD stage V dengan asidosis metabolik dan edema paru diintubasi tanpa HD, diuretik, atau koreksi elektrolit; perdarahan intrakranial tidak segera dioperasi; CVC pada asidosis tidak segera dipasang, padahal bisa satu paket dengan intubasi
- Tagihan ventilator >96 jam pada pasien yang secara klinis hanya butuh <96 jam
- Kematian ICU tinggi dengan LOS 1–2 hari dan ventilator (di RS sampel >95%), audit kematian tidak rutin dilaporkan ke Dinkes
- SDM pelaksana dan sarana prasarana belum ideal
- Penyebab kematian tidak tertulis lengkap di surat kematian dan resume
## Rekomendasi medis
Indikasi ventilasi mekanis menurut PNPK Anestesiologi dan Terapi Intensif 2022 (peringkat bukti IV, rekomendasi C):
- Gagal napas (peringkat bukti Ic, rekomendasi A): apnea atau henti napas
- Ventilasi inadekuat: hipoventilasi (RR <10x/menit atau >28x/menit) dan pengembangan dada tidak adekuat (volume tidal kurang dari normal)
- Oksigenasi inadekuat: hipoksemia, SpO2 <90%, dan/atau pO2 <60 mmHg, dan/atau P/F ratio <300, disertai tanda klinis distres napas, retraksi dinding dada, serta gangguan kesadaran
- Insufisiensi kardiak atau syok
- Disfungsi neurologis
- Hipoventilasi sentral atau apnea yang sering
- Penurunan kesadaran, GCS ≤8
- Ketidakmampuan mempertahankan jalan napas (peringkat bukti Ic, rekomendasi A)
Selain itu:
- Indikasi ventilator harus jelas dan tergambar di catatan medis, mis. distres atau gagal napas ditulis lengkap: RR, SpO2, FiO2, retraksi dinding dada, dan lain-lain
- AGD sebaiknya sebelum intubasi atau pemasangan ventilator, dan dievaluasi setelahnya
- Anamnesis, pemeriksaan fisik, dan penunjang (lab, rontgen, lainnya) harus terkait dengan indikasi ventilator dan perawatan ICU, tercatat lengkap
- SPO source control sesuai diagnosis utama. Bila intubasi bukan karena gagal napas primer (pneumonia, ARDS), diagnosis utama ditulis jelas, mis. intubasi karena syok sepsis akibat peritonitis generalisata, atau karena asidosis berat akibat KAD. Setelah intubasi, penyebab utama gangguan napas karena gangguan metabolik harus dikoreksi sesuai PNPK/PPK
- Monitoring ventilator lengkap termasuk mode. Di CPPT atau lembar monitoring ICU (PEEP, FiO2, SIMV, dll.) tercatat lengkap sehingga menggambarkan perkembangan pasien yang sebenarnya
## Rekomendasi manajerial
- Waktu tindakan dan pengambilan darah dicatat detail
- Triase, EWS, skala nyeri, dan pemantauan lain dicatat real time sesuai kondisi
- SPO atau PPK RS dibuat atau direviu sesuai ketentuan
- RS memastikan tim code blue tersedia, termasuk di ICU
- Kompetensi dan sertifikasi perawat dan dokter ICU dipastikan dan ditingkatkan berkala; rasio SDM sesuai ketentuan, tidak terbatas di IGD dan ICU tetapi juga ruang rawat
- Penyebab kematian tertulis di surat kematian dan rekam medis
- Laporan dan audit kematian rutin, dievaluasi Komite Mutu, Komite Medik, Casemix, TKMKB, Tim Anti Fraud, dan disampaikan ke Dinkes
- ICU memakai sistem manajemen closed system
- Rekam medis lengkap termasuk waktu pasang dan lepas intubasi, dengan rekam medis elektronik
- SDM dan sarana prasarana sesuai standar, ruang rawat sesuai PMK 40/2022`},

{kode:"tkmkb-pci",judul:"PCI pada sindrom koroner kronik",hal:"50–60",lihat:[],
baris:[["Angiografi (AKP/CAG) bila","Rencana operasi jantung terbuka usia >40 tahun; atau angina tipikal masih bergejala dengan >2 obat antiangina selama 1 bulan plus tes noninvasif risiko sedang/tinggi, atau inkonklusif pada ≥2 tes noninvasif berbeda"],["Risiko tinggi noninvasif","LVEF <35% dengan angina tipikal; uji beban ST depresi >2 mm di beban rendah atau menetap saat istirahat, ST elevasi, VT/VF; Duke <-11; iskemia ≥10%; CT stenosis ≥70% proksimal 3 pembuluh atau proksimal LAD, atau ≥50% LM; CT-FFR ≤0,75"],["Indikasi IKP (contoh)","Stenosis ≥90% pada AKP; 50–90% dengan FFR <0,8; ≥70% non-LM dengan risiko sedang/tinggi; ≥50% LM dengan SYNTAX 0–32; 3VD dengan SYNTAX ≤22"],["AKP tanpa IKP ad hoc bila","Rencana bedah jantung; eGFR ≤60; perlu FFR/iFR; lesi kompleks (kelainan katup, LM bifurkasi, 3VD, stent >60 mm, ISR, graft vena, CTO, bifurkasi 2 stent, kalsifikasi berat)"],["Heart team","Wajib untuk LM bifurkasi kompleks, 3VD ± LMD, CAD dengan kelainan katup/struktural butuh bedah, PCI kompleks. Minimal 2 dokter (Sp.JP/Sp.PD KKV intervensionis + Sp.BTKV, atau 2 intervensionis bila tak ada BTKV). Kecuali kegawatdaruratan"],["Gagal jantung sebagai diagnosis sekunder","Baru muncul saat rawat, atau sudah ada tetapi tidak terkontrol, dan butuh tata laksana tambahan di luar terapi diagnosis utama"],["Kode","36.07 DES; 00.66 PTCA atau aterektomi koroner"]],
sumber:["KMK HK.01.07/MENKES/1419/2023 tentang PNPK Tata Laksana Angina Pektoris Stabil","PERKI. PNPK Intervensi Koroner Perkutan, 2021"],
materi:`## Definisi
IKP atau PCI adalah prosedur invasif nonbedah untuk meringankan penyempitan atau oklusi arteri koroner dan memperbaiki suplai darah ke jaringan iskemik. Strategi revaskularisasi disarankan memakai skor SYNTAX, yang menilai kompleksitas anatomi pada lesi LM atau tiga pembuluh (3VD).
## Kode prosedur
36.07 Insertion of drug-eluting coronary artery stent(s); 00.66 PTCA or coronary atherectomy.
## Temuan audit 1
Angiografi dan stent tanpa alasan jelas; ada pemasangan stent 3 kali berturut-turut dalam 1–1,5 bulan tanpa alasan tercatat.
## Indikasi angiografi koroner perkutan (AKP/CAG), salah satu
- Rencana operasi jantung terbuka dengan usia >40 tahun
- Angina tipikal masih bergejala walau >2 obat antiangina selama 1 bulan, dan tes noninvasif memenuhi salah satu kriteria risiko sedang atau tinggi
- Angina tipikal masih bergejala walau >2 obat antiangina selama 1 bulan, dengan hasil inkonklusif pada minimal 2 tes noninvasif yang berbeda
## Tabel 12. Stratifikasi risiko tes noninvasif (hal 52–54)
Risiko tinggi (kematian atau infark per tahun >3%):
- Disfungsi ventrikel kiri berat saat istirahat (LVEF <35%) dengan angina tipikal
- EKG uji beban: depresi ST >2 mm pada beban rendah atau bertahan sampai istirahat, elevasi ST, atau VT/VF
- Duke Treadmill Score <-11
- Uji beban ekokardiografi/MRI/CT/SPECT/PET: iskemia ≥10% miokardium ventrikel kiri. Eko/MRI ≥3 dari 16 segmen hipokinesia/akinesia dengan dobutamin/latihan; MRI/CT ≥2 dari 16 segmen (atau 4 dari 32 subsegmen) defek perfusi dengan vasodilator; nuklir iskemia ≥10%
- CT koroner: stenosis ≥70% pada proksimal ketiga pembuluh, atau proksimal LAD, atau ≥50% LM
- CT-FFR ≤0,75
Risiko sedang (kematian atau infark per tahun 1–3%):
- LVEF 35–49% dengan angina tipikal
- EKG uji beban: depresi ST ≥1 mm disertai gejala
- Duke Treadmill Score 4 sampai -10
- Iskemia 5 sampai <10% miokardium. Eko/MRI 1–2 dari 16 segmen; MRI/CT 1–2 dari 16 segmen (atau 2–3 dari 32 subsegmen); nuklir 5 sampai <10%
- CT koroner stenosis ≥50% pembuluh besar tetapi tidak masuk risiko tinggi
- CT-FFR 0,76–0,8
Risiko rendah:
- Uji beban EKG: Duke >5, atau tanpa perubahan ST baru dan tanpa nyeri dada sampai latihan maksimal
- Iskemia <5% miokardium
- CT koroner normal atau stenosis <50%
! Buku menulis risiko rendah juga "kematian atau infark per tahun 1–3%", sama dengan risiko sedang (hal 54). Buku juga menulis LVEF 35–49% sebagai "disfungsi berat" pada risiko sedang.
## Obat antiangina yang dimaksud
- Penyekat beta: bisoprolol, carvedilol, nebivolol, metoprolol, atenolol
- Penyekat kalsium dihidropiridin: amlodipin, nifedipin, lercanidipin, felodipin, nimodipin
- Penyekat kalsium nondihidropiridin: verapamil, diltiazem
- Nitrat kerja panjang; ivabradin; trimetazidin; ranolazin; nikorandil
## Indikasi IKP, salah satu
- 3VD dengan SYNTAX ≤22
- Lesi kompleks dengan risiko tinggi CABG: STS >4, usia >85 tahun, gangguan paru/ginjal/hati lanjut
- Stenosis ≥90% pada AKP
- Stenosis 50–90% dengan FFR <0,8 (atau QFR/iFR/DFR bermakna)
- Stenosis ≥70% non-LM dengan risiko sedang atau tinggi pada tes noninvasif
- Stenosis ≥70% melibatkan proksimal LAD dengan SYNTAX rendah (0–22) atau sedang (23–32)
- Stenosis ≥70% 3VD dengan SYNTAX rendah (0–22)
- Stenosis ≥50% LM dengan SYNTAX rendah atau sedang (0–32)
- Stenosis ≥50% pada 2VD atau 3VD dengan risiko tinggi noninvasif
- Stenosis ≥50% dengan LVEF ≤35% dan risiko tinggi noninvasif, atau dengan tanda viabilitas miokardium
- Total oklusi dengan risiko tinggi noninvasif, atau dengan tanda viabilitas
- IVUS atau OCT: lesi LM dengan luas lumen minimal <4,5 mm²; non-LM <3 mm², atau 3–4 mm² dengan plak >70%
## Tabel 13. Tanda viabilitas (hal 56)
| Modalitas | Viabel bila, setidaknya pada sebagian segmen teritori terkait |
| Ekokardiografi | Istirahat: kontraksi hipokinetik sampai normokinetik. Dobutamin: kinetik berubah dari normokinetik ke hipokinetik (iskemia) atau membaik dibanding istirahat |
| MRI | Kontras: tanpa skar iskemik, atau skar transmural ≤50%, atau 51–75% dengan tebal >4 mm dan masih ada kinetik. Dobutamin dosis rendah: kinetik meningkat |
| CT | Dinding tebal >4 mm dan densitas >30 HU |
| Nuklir | Uptake radioisotop ≥50% (skor 0–2) pada studi istirahat |
Manajerial: rekam medis dengan kaidah 3C (clear, correct, complete).
## Temuan audit 2 dan rekomendasinya
Angiografi tidak dilanjutkan intervensi tanpa dasar jelas, mis. 6 kali angiografi per pasien tanpa intervensi.
AKP tidak dilanjutkan IKP ad hoc bila salah satu:
- Rencana operasi jantung terbuka
- Gangguan ginjal dengan eGFR ≤60 mL/min/m²
- Perlu diagnosis fungsional (FFR atau QFR/iFR/DFR)
- Lesi kompleks: CAD dengan kelainan katup atau struktur yang butuh bedah; LM bifurkasi kompleks; 3VD dengan atau tanpa LM; panjang stent diperkirakan >60 mm; restenosis dalam stent; lesi graft vena; oklusi total kronik (CTO); bifurkasi yang butuh 2 stent; kalsifikasi berat yang butuh alat bantu (rotablator, OAS, IVL, dll.)
AKP dan IKP langsung (ad hoc PCI) bila tidak ada kriteria di atas, atau IKP untuk revaskularisasi komplit. Dikecualikan, dan IKP dibuat bertahap, bila: eGFR <60 mL/min/1,73 m²; kontras melebihi 4x eGFR (untuk eGFR >60); fluoroskopi >60 menit; DAP >500 Gray.cm²; atau komplikasi yang dapat atau sudah menimbulkan kegawatdaruratan.
Manajerial: sediakan stent berbagai ukuran.
## Temuan audit 3: cardiac conference
Belum ada atau tidak terdokumentasi, mis. 3 stent, 1 balon, 1 CAG, 1 MSCT pada pasien DM tanpa HbA1c dan tanpa bukti conference; PCI 3 kali berturut-turut tanpa bukti tertulis.
- Bentuk Tim Jantung (heart team) multidisiplin untuk CAD kompleks
- Wajib diputuskan heart team: LM bifurkasi kompleks; 3VD dengan atau tanpa LMD; CAD dengan kelainan katup atau struktural yang butuh bedah; PCI kompleks (bifurkasi dengan cabang >2,5 mm dan lesi ostial >10 mm, lesi >60 mm, >3 stent di satu pembuluh, atau total oklusi)
- Minimal 2 dokter: Sp.JP intervensionis + Sp.BTKV; Sp.PD KKV intervensionis + Sp.BTKV; atau bila tidak ada BTKV, dua intervensionis (Sp.JP atau Sp.PD KKV)
- Pengecualian: pasien stabil yang berubah menjadi gawat darurat
## Temuan audit 4: gagal jantung sebagai diagnosis sekunder
IKP dengan LOS pendek dan heart failure sebagai diagnosis sekunder. Heart failure boleh dicatat sebagai diagnosis sekunder bila:
- Baru muncul saat rawat inap dan butuh tata laksana tambahan di luar terapi diagnosis utama, atau
- Sudah ada tetapi tidak terkontrol dan butuh tata laksana tambahan, atau
- Terapinya antara lain spironolakton, ACE inhibitor, ARB, ARNI, penyekat beta, SGLT-2 inhibitor; bila perlu ditambah furosemid dan/atau digoksin sesuai klinis
## Data utilisasi JKN
Tahun 2023: 55.703 tindakan PCI, Rp2,18 triliun (2022: 43.062 tindakan, Rp1,62 triliun).`},

{kode:"tkmkb-eswl",judul:"ESWL batu saluran kemih",hal:"61–64",lihat:[],
baris:[["Indikasi","Batu ginjal 10–20 mm; batu ureter maks 20 mm dengan panduan C-arm dan USG; ginjal >20 mm bila kontraindikasi endourologi, didahului DJ stent"],["Syarat batu","Densitas maks 1.000 HU; jarak kulit ke batu maks 10 cm"],["Laporan","Ukuran, lokasi, dan densitas batu; informed consent; dasar USG dan NCCT"],["Diulang","Tulis frekuensi dan alasannya; imaging baru sebelum ESWL ulang"],["Batas","Maks 4 kali per sisi per tahun (akumulasi semua batu); lebih dari itu berbahaya dan Sp.U wajib menyusun rencana terapi lain"],["Kewenangan","Dokter spesialis urologi"],["Kode","98.51 ESWL ginjal, ureter"]],
sumber:["KMK HK.01.07/MENKES/1560/2022 tentang PNPK Tata Laksana Batu Saluran Kemih"],
materi:`## Indikasi (PNPK Batu Saluran Kemih, KMK HK.01.07/MENKES/1560/2022)
- Batu ginjal 10–20 mm
- Batu ureter maksimal 20 mm, dengan guiding C-arm dan USG
- Dapat pada batu ginjal >20 mm yang kontraindikasi endourologi, didahului pemasangan DJ stent
- Densitas batu maksimal 1.000 HU
- Jarak kulit ke batu maksimal 10 cm
- Kewenangan ESWL pada dokter spesialis urologi
## Kode prosedur
98.51 Extracorporeal shockwave lithotripsy (ESWL) of the kidney, ureter.
## Temuan audit
ESWL berulang dan indikasinya belum jelas.
## Rekomendasi medis
- Tata laksana sesuai PNPK Batu Saluran Kemih 2022
- Laporan ESWL mencantumkan ukuran dan letak batu
- Indikasi mencantumkan ukuran, lokasi, dan densitas batu. ESWL dengan panduan USG untuk batu ginjal dan BMI <30
- Informed consent sebelum ESWL, dan pelaksanaan didasarkan hasil USG dan NCCT yang memenuhi syarat
- Bila berulang, tulis frekuensi dan alasannya (batu keras, komorbid, dll.)
- Evaluasi dengan USG atau BNO; sebelum ESWL ulang perlu imaging baru untuk menilai efektivitas yang sebelumnya
- Efektivitas dibuktikan dokumen kondisi sebelum dan sesudah tindakan
- Pasien yang sudah ESWL maksimal 4 kali pada satu sisi dalam 1 tahun (akumulasi semua batu) dan tidak efektif: dokter urologi wajib menyusun rencana terapi selanjutnya. Batas batu ginjal maksimal 3.500 ketukan, dengan jarak 2–4 minggu untuk ESWL ulang di sisi yang sama
- ESWL yang sudah 4 kali tidak dilakukan lagi karena berbahaya. Interval pembentukan batu baru paling cepat 4 bulan, dibuktikan CT scan
- Target terapi dilihat dengan USG atau CT. Batu 1–2 mm dapat diberi obat untuk membantu keluar dan edukasi aktivitas fisik
- Komorbid berat risiko tinggi boleh ESWL dengan data pendukung yang dikonfirmasi DPJP diagnosis terkait
- Penunjang sesuai jenis tindakan: tindakan invasif dianjurkan CT; tindakan noninvasif seperti ESWL tidak terlalu butuh CT, kecuali untuk mengetahui densitas batu
## Rekomendasi manajerial
- Pelaksanaan ESWL mengacu PNPK
- Faskes membuat turunan PNPK dalam bentuk PPK dan clinical pathway
## Data utilisasi JKN
Tahun 2023: 119.676 tindakan, Rp566,2 miliar (2022: 86.161 tindakan, Rp385,2 miliar).`},

{kode:"tkmkb-rehab",judul:"Rehabilitasi medik",hal:"64–67",lihat:[],
baris:[["Standar","Frekuensi kunjungan, waktu re-asesmen, dan goal terapi mengacu Standar Pelayanan Medik PERDOSRI"],["Isi SOAP tiap konsul/re-asesmen","Keluhan; perkembangan objektif (PF, uji fungsi, penunjang); diagnosis medis dan diagnosis fungsi; goal of treatment; program; edukasi; frekuensi kunjungan; rencana re-asesmen; rencana tindak lanjut"],["Re-asesmen","Oleh Sp.KFR, dikomunikasikan ke DPJP perujuk lewat catatan terintegrasi"],["Goal tidak tercapai","Re-asesmen Sp.KFR, DPJP perujuk, spesialis terkait, atau rujuk ke faskes lebih tinggi atau subspesialis KFR"],["VAS 2–3","Kembalikan ke DPJP utama atau rehabilitasi mandiri. Goal tercapai: terminasi, home program, atau kembali ke DPJP perujuk"],["LBP mekanik","Di FKTP sesuai SKDI, bagian rehabilitasi medik dasar"],["Heat therapy","Sebelum atau sesudah latihan, tanpa fragmentasi tindakan"]],
sumber:["PERDOSRI. Panduan Praktik Klinis Kedokteran Fisik dan Rehabilitasi"],
materi:`## Definisi
Pelayanan rehabilitasi medik adalah pelayanan terhadap gangguan fungsi akibat sakit, penyakit, atau cedera, lewat intervensi medik, keterapian fisik, dan/atau rehabilitatif untuk mencapai fungsi optimal.
## Kode
Prosedur terapi rehabilitasi medik berdasarkan ICD-9-CM 2010.
## Temuan audit
- Kunjungan 13–17 kali sebulan dan rehabilitasi menahun (ada sampai 5 tahun), sebagian besar tanpa lembar re-asesmen
- Tindakan tidak sesuai standar pelayanan rehabilitasi medik
- Tidak ada evaluasi DPJP utama setelah masa terapi
- Terapi melebihi jumlah atau frekuensi yang ditentukan DPJP
## Rekomendasi medis
- Standardisasi pelayanan (frekuensi kunjungan, waktu re-asesmen, goal terapi) mengacu Standar Pelayanan Medik PERDOSRI
- Tiap konsultasi atau re-asesmen ditulis di rekam medis minimal dalam SOAP, berisi: anamnesis/keluhan; catatan perkembangan objektif (PF, uji fungsi, penunjang); diagnosis medis dan diagnosis fungsi; goal of treatment; tata laksana/program; edukasi; frekuensi kunjungan; rencana re-asesmen; rencana tindak lanjut bila perlu
- Re-asesmen oleh Sp.KFR untuk menilai klinis dan fungsional, menentukan program berikutnya dengan goal dan prognosis, dan dikomunikasikan ke DPJP perujuk dalam catatan perkembangan terintegrasi
- Goal tidak tercapai menurut SPM PERDOSRI: re-asesmen oleh Sp.KFR, DPJP perujuk, spesialis lain terkait, atau dirujuk ke faskes lebih tinggi atau subspesialis KFR
- Pasien yang terapi definitifnya operasi tetapi menolak atau tidak memungkinkan: re-asesmen untuk membuat goal dan edukasi, tercatat di rekam medis
- Target yang tidak bisa diukur dengan VAS dinilai dengan penilaian fungsional sesuai goal
- VAS 2–3 dapat dikembalikan ke DPJP utama atau rehabilitasi mandiri. Goal tercapai: program diterminasi dan diberi home program atau dikembalikan ke DPJP perujuk
- Low back pain mekanik dilakukan di FKTP sesuai SKDI, sebagai rehabilitasi medik dasar
- Heat therapy dilakukan sebelum atau sesudah latihan tanpa fragmentasi tindakan
- Tiap konsultasi atau asesmen dilengkapi diagnosis fungsi dan goal terapi
- Ada lembar rujukan balik dari DPJP rehabilitasi medik ke DPJP utama berisi hasil pengobatan
## Rekomendasi manajerial
- Alur pelayanan disesuaikan pedoman
- Hasil asesmen, re-asesmen, dan uji fungsi jadi panduan rencana terapi, didokumentasikan di rekam medis dan dilampirkan saat penagihan
- RS memastikan sarana prasarana sesuai ketentuan dan melakukan kajian utilisasi mandiri
- KIE untuk pasien, terutama lansia
## Data utilisasi JKN
Tahun 2023: 15.209.569 tindakan, Rp2,30 triliun, peringkat 2 CBG terbanyak nasional (2022: 10.876.428 tindakan, Rp1,46 triliun).`}
];
