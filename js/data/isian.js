/* Bentuk klik dari kartu di Doc "Database Skor Klinis IGD". Poin, batas, dan artinya mengikuti kartu itu (dicek 21 Desember 2026).
   butir: ['teks', poin] = centang; { l, o: [['pilihan', poin], ...] } = pilih satu.
   nilai(total, x) -> { t: arti, w: 0 aman | 1 perlu perhatian | 2 berat }. x = indeks pilihan tiap butir (centang: 0/1).
   tulis(total, x, arti) = baris untuk catatan; bila tidak ada: "Skor <nama>: <total> (<arti>)". */
const c = (t, p) => ({ l: t, o: [['tidak', 0], ['ya', p]], cek: true, p });
const des = v => String(v).replace('.', ',');
const bila = (total, tingkat) => { for (const [batas, t, w] of tingkat) if (total >= batas) return { t, w }; return { t: '', w: 0 }; };

export const ISIAN = {
  alvarado: {
    nama: 'Alvarado', maks: 10,
    butir: [c('Nyeri berpindah ke kanan bawah', 1), c('Anoreksia (atau aseton urin)', 1), c('Mual atau muntah', 1), c('Nyeri tekan kuadran kanan bawah', 2), c('Nyeri lepas (rebound)', 1), c('Suhu ≥37,3°C', 1), c('Leukosit >10.000/µL', 2), c('Shift to the left (neutrofil >75%)', 1)],
    nilai: n => bila(n, [[9, 'sangat mungkin apendisitis', 2], [7, 'kemungkinan apendisitis', 2], [5, 'sesuai apendisitis, boleh observasi', 1], [4, 'di bawah kelompok observasi, nilai ulang bila ragu', 0], [0, 'risiko sangat rendah', 0]])
  },
  gcs: {
    nama: 'GCS', maks: 15, wajib: true,
    butir: [
      { l: 'Mata (E)', o: [['membuka spontan', 4], ['terhadap suara', 3], ['terhadap tekanan/nyeri', 2], ['tidak ada', 1]] },
      { l: 'Motorik (M)', o: [['ikut perintah', 6], ['melokalisasi nyeri', 5], ['fleksi normal (menarik)', 4], ['fleksi abnormal (dekortikasi)', 3], ['ekstensi (deserebrasi)', 2], ['tidak ada', 1]] },
      { l: 'Verbal (V)', o: [['orientasi baik', 5], ['bingung', 4], ['kata tidak tepat', 3], ['suara tanpa kata', 2], ['tidak ada', 1]] }],
    nilai: n => bila(n, [[13, 'ringan (cedera kepala)', 0], [9, 'sedang (cedera kepala)', 1], [0, 'berat, pertimbangkan amankan jalan napas', 2]]),
    tulis: (n, x) => 'GCS E' + (4 - x[0]) + 'M' + (6 - x[1]) + 'V' + (5 - x[2]) + ' (' + n + ')'
  },
  qsofa: {
    nama: 'qSOFA', maks: 3, alat: 'ttv',
    butir: [c('RR ≥22 x/menit', 1), c('Perubahan status mental (GCS <15)', 1), c('TDS ≤100 mmHg', 1)],
    nilai: n => bila(n, [[2, 'risiko luaran buruk tinggi, nilai SOFA dan laktat', 2], [0, 'tidak menyingkirkan sepsis, ulangi bila kondisi berubah', 0]])
  },
  sofa: {
    nama: 'SOFA', maks: 24, wajib: true,
    butir: [
      { l: 'Respirasi, PaO2/FiO2 (mmHg)', o: [['≥400', 0], ['<400', 1], ['<300', 2], ['<200 dengan bantuan napas', 3], ['<100 dengan bantuan napas', 4]] },
      { l: 'Trombosit (x10³/µL)', o: [['≥150', 0], ['<150', 1], ['<100', 2], ['<50', 3], ['<20', 4]] },
      { l: 'Bilirubin (mg/dL)', o: [['<1,2', 0], ['1,2–1,9', 1], ['2,0–5,9', 2], ['6,0–11,9', 3], ['≥12', 4]] },
      { l: 'Kardiovaskular (dosis µg/kg/menit)', o: [['MAP ≥70', 0], ['MAP <70', 1], ['dopamin ≤5 atau dobutamin', 2], ['dopamin 5,1–15, atau epinefrin/norepinefrin ≤0,1', 3], ['dopamin >15, atau epinefrin/norepinefrin >0,1', 4]] },
      { l: 'GCS', o: [['15', 0], ['13–14', 1], ['10–12', 2], ['6–9', 3], ['<6', 4]] },
      { l: 'Ginjal, kreatinin (mg/dL) atau urin', o: [['<1,2', 0], ['1,2–1,9', 1], ['2,0–3,4', 2], ['3,5–4,9 atau urin <500 mL/hari', 3], ['≥5,0 atau urin <200 mL/hari', 4]] }],
    nilai: n => bila(n, [[2, 'sepsis bila naik akut ≥2 dari baseline karena infeksi', 2], [0, 'belum naik ≥2 (baseline dianggap 0 bila tanpa disfungsi organ sebelumnya)', 0]])
  },
  news2: { nama: 'NEWS2', alat: 'ttv' },
  curb65: {
    nama: 'CURB-65', maks: 5,
    butir: [c('Confusion: bingung baru', 1), c('Ureum >42 mg/dL (urea >7 mmol/L, BUN >19 mg/dL)', 1), c('RR ≥30 x/menit', 1), c('TDS <90 atau TDD ≤60 mmHg', 1), c('Usia ≥65 tahun', 1)],
    nilai: n => { const m = ['0,7%', '3,2%', '13%', '17%', '41,5%', '57%'][n]; return { t: (n >= 3 ? 'pneumonia berat, rawat inap' + (n >= 4 ? ', nilai kebutuhan ICU' : '') : n === 2 ? 'rawat inap singkat atau rawat jalan dengan pengawasan ketat' : 'pertimbangkan rawat jalan') + '; mortalitas 30 hari ' + m, w: n >= 3 ? 2 : n === 2 ? 1 : 0 }; }
  },
  wellsdvt: {
    nama: 'Wells DVT', maks: 9,
    butir: [c('Kanker aktif (terapi ≤6 bulan atau paliatif)', 1), c('Paralisis, paresis, atau gips tungkai bawah baru', 1), c('Tirah baring >3 hari atau operasi besar ≤12 minggu', 1), c('Nyeri tekan sepanjang vena dalam', 1), c('Seluruh tungkai bengkak', 1), c('Betis bengkak >3 cm dibanding sisi lain', 1), c('Edema pitting hanya di tungkai bergejala', 1), c('Vena superfisial kolateral (bukan varises)', 1), c('Riwayat DVT terdokumentasi', 1), c('Diagnosis lain sama atau lebih mungkin', -2)],
    nilai: n => ({ t: (n >= 2 ? 'DVT likely, USG kompresi' : 'DVT unlikely, D-dimer') + '; 3 tingkat: ' + (n >= 3 ? 'tinggi' : n >= 1 ? 'sedang' : 'rendah'), w: n >= 2 ? 2 : n >= 1 ? 1 : 0 })
  },
  wellspe: {
    nama: 'Wells PE', maks: 12.5,
    butir: [c('Tanda dan gejala klinis DVT', 3), c('PE diagnosis paling mungkin (atau sama mungkin)', 3), c('HR >100 x/menit', 1.5), c('Imobilisasi ≥3 hari atau operasi ≤4 minggu', 1.5), c('Riwayat PE/DVT terdiagnosis objektif', 1.5), c('Hemoptisis', 1), c('Keganasan (terapi ≤6 bulan atau paliatif)', 1)],
    nilai: n => ({ t: (n > 4 ? 'PE likely, CTPA' : 'PE unlikely, D-dimer (PERC dulu bila gestalt sangat rendah)') + '; 3 tingkat: ' + (n > 6 ? 'tinggi' : n >= 2 ? 'sedang' : 'rendah'), w: n > 4 ? 2 : n >= 2 ? 1 : 0 })
  },
  perc: {
    nama: 'PERC', maks: 8, satuan: 'kriteria ya',
    butir: [c('Usia ≥50 tahun', 1), c('HR ≥100 x/menit', 1), c('SpO2 udara bebas <95%', 1), c('Bengkak tungkai unilateral', 1), c('Hemoptisis', 1), c('Operasi atau trauma ≤4 minggu (rawat inap/anestesi umum)', 1), c('Riwayat PE atau DVT', 1), c('Pemakaian hormon (KB oral, terapi hormon, estrogen)', 1)],
    nilai: n => (n ? { t: 'tidak bisa menyingkirkan PE, periksa D-dimer', w: 1 } : { t: 'PE tersingkir tanpa tes lanjut, hanya bila gestalt <15%', w: 0 }),
    tulis: (n, x, a) => 'PERC: ' + (n ? n + ' kriteria positif' : 'negatif') + ' (' + a + ')'
  },
  heart: {
    nama: 'HEART', maks: 10, wajib: true,
    butir: [
      { l: 'History', o: [['sedikit curiga', 0], ['sedang', 1], ['sangat curiga', 2]] },
      { l: 'EKG', o: [['normal', 0], ['gangguan repolarisasi nonspesifik (LBBB, LVH, digoksin)', 1], ['deviasi ST bermakna', 2]] },
      { l: 'Usia', o: [['<45', 0], ['45–64', 1], ['≥65', 2]] },
      { l: 'Faktor risiko (HT, kolesterol tinggi, DM, IMT >30, merokok, riwayat keluarga)', o: [['tidak ada', 0], ['1–2', 1], ['≥3 atau riwayat aterosklerosis', 2]] },
      { l: 'Troponin awal', o: [['≤batas normal', 0], ['1–3x', 1], ['>3x', 2]] }],
    nilai: n => bila(n, [[7, 'MACE 6 minggu 50–65%, strategi invasif dini, konsul kardiologi', 2], [4, 'MACE 6 minggu 12–16,6%, observasi/rawat', 1], [0, 'MACE 6 minggu 0,9–1,7%, pertimbangkan pulang dengan tindak lanjut', 0]])
  },
  timi: {
    nama: 'TIMI UA/NSTEMI', maks: 7,
    butir: [c('Usia ≥65 tahun', 1), c('≥3 faktor risiko PJK (HT, kolesterol tinggi, DM, riwayat keluarga, merokok)', 1), c('PJK diketahui (stenosis ≥50%)', 1), c('Pakai aspirin dalam 7 hari terakhir', 1), c('Angina berat (≥2 episode dalam 24 jam)', 1), c('Deviasi ST ≥0,5 mm', 1), c('Penanda jantung positif', 1)],
    nilai: n => ({ t: 'risiko kejadian 14 hari ' + ['4,7%', '4,7%', '8,3%', '13,2%', '19,9%', '26,2%', '40,9%', '40,9%'][n], w: n >= 5 ? 2 : n >= 3 ? 1 : 0 })
  },
  cha2ds2va: {
    nama: 'CHA2DS2-VA', maks: 8,
    butir: [c('Gagal jantung', 1), c('Hipertensi', 1), { l: 'Usia', o: [['<65', 0], ['65–74', 1], ['≥75', 2]] }, c('Diabetes', 1), c('Riwayat stroke, TIA, atau tromboemboli arteri', 2), c('Penyakit vaskular (MI, PAD, plak aorta)', 1), Object.assign(c('Perempuan (hanya versi CHA2DS2-VASc)', 0), { sc: true })],
    nilai: (n, x) => { const f = x[6] === 1, sc = n + (f ? 1 : 0); return { t: (n >= 2 ? 'OAC dianjurkan (ESC 2024)' : n === 1 ? 'OAC dipertimbangkan (ESC 2024)' : 'risiko rendah') + '; CHA2DS2-VASc ' + sc + (sc >= (f ? 3 : 2) ? ', OAC dianjurkan (AHA 2023)' : sc === (f ? 2 : 1) ? ', OAC masuk akal (AHA 2023)' : ''), w: n >= 2 ? 2 : n === 1 ? 1 : 0 }; }
  },
  hasbled: {
    nama: 'HAS-BLED', maks: 9,
    butir: [c('Hipertensi tidak terkontrol (TDS >160)', 1), c('Fungsi ginjal abnormal (dialisis, transplan, kreatinin >2,26 mg/dL)', 1), c('Fungsi hati abnormal (sirosis, atau bilirubin >2x dengan AST/ALT/ALP >3x normal)', 1), c('Riwayat stroke', 1), c('Riwayat perdarahan mayor atau predisposisi', 1), c('INR labil (time in therapeutic range <60%)', 1), c('Usia >65 tahun', 1), c('Obat (antiplatelet, OAINS)', 1), c('Alkohol ≥8 gelas/minggu', 1)],
    nilai: n => (n >= 3 ? { t: 'risiko perdarahan tinggi, perbaiki faktor yang bisa diubah', w: 2 } : { t: 'di bawah batas risiko tinggi (≥3)', w: 0 })
  },
  gbs: {
    nama: 'Glasgow-Blatchford', maks: 23, wajib: true,
    butir: [
      { l: 'Ureum (mg/dL)', o: [['<39', 0], ['39–<48', 2], ['48–<60', 3], ['60–<150', 4], ['≥150', 6]] },
      { l: 'Hb (g/dL)', o: [['L ≥13, P ≥12', 0], ['L 12–<13, P 10–<12', 1], ['L 10–<12', 3], ['<10', 6]] },
      { l: 'TDS (mmHg)', o: [['≥110', 0], ['100–109', 1], ['90–99', 2], ['<90', 3]] },
      c('Nadi ≥100', 1), c('Melena', 1), c('Sinkop', 2), c('Penyakit hati', 2), c('Gagal jantung', 2)],
    nilai: n => (n >= 2 ? { t: 'rawat, makin tinggi makin mungkin perlu transfusi/endoskopi', w: n >= 7 ? 2 : 1 } : { t: 'risiko sangat rendah, boleh rawat jalan dengan endoskopi elektif', w: 0 })
  },
  bisap: {
    nama: 'BISAP', maks: 5,
    butir: [c('BUN >25 mg/dL (ureum >53 mg/dL)', 1), c('Gangguan status mental', 1), c('SIRS ≥2 kriteria (nadi >90; RR >20 atau PaCO2 <32; suhu >38 atau <36; leukosit >12.000 atau <4.000 atau batang >10%)', 1), c('Usia >60 tahun', 1), c('Efusi pleura', 1)],
    nilai: n => (n >= 3 ? { t: 'mortalitas 5–20%, pertimbangkan HCU/ICU', w: 2 } : n === 2 ? { t: 'mortalitas sekitar 2%', w: 1 } : { t: 'mortalitas <1%', w: 0 })
  },
  childpugh: {
    nama: 'Child-Pugh', maks: 15, wajib: true,
    butir: [
      { l: 'Bilirubin total (mg/dL)', o: [['<2', 1], ['2–3', 2], ['>3', 3]] },
      { l: 'Albumin (g/dL)', o: [['>3,5', 1], ['2,8–3,5', 2], ['<2,8', 3]] },
      { l: 'INR', o: [['<1,7', 1], ['1,7–2,3', 2], ['>2,3', 3]] },
      { l: 'Asites', o: [['tidak ada', 1], ['ringan', 2], ['sedang-berat', 3]] },
      { l: 'Ensefalopati', o: [['tidak ada', 1], ['derajat 1–2', 2], ['derajat 3–4', 3]] }],
    nilai: n => bila(n, [[10, 'kelas C, dekompensasi', 2], [7, 'kelas B, gangguan fungsi bermakna', 1], [0, 'kelas A, terkompensasi', 0]])
  },
  cchr: {
    nama: 'Canadian CT Head Rule', maks: 7, satuan: 'kriteria',
    syarat: ['Tidak berlaku bila usia <16 tahun, minum antikoagulan, atau kejang setelah cedera.'],
    butir: [c('GCS <15 pada 2 jam setelah cedera', 1), c('Curiga fraktur terbuka atau depresi', 1), c('Tanda fraktur basis kranii (hemotimpanum, raccoon eyes, Battle sign, otore/rinore LCS)', 1), c('Muntah ≥2 kali', 1), c('Usia ≥65 tahun', 1), c('Amnesia retrograd ≥30 menit', 1), c('Mekanisme berbahaya (pejalan kaki ditabrak, terlempar dari kendaraan, jatuh >1 m atau >5 anak tangga)', 1)],
    nilai: (n, x) => (n ? { t: 'CT kepala' + (x.slice(0, 5).some(Boolean) ? ' (ada kriteria risiko tinggi)' : ' (kriteria risiko sedang)'), w: 2 } : { t: 'CT tidak diperlukan menurut aturan ini', w: 0 }),
    tulis: (n, x, a) => 'Canadian CT Head Rule: ' + (n ? n + ' kriteria positif, ' : 'semua negatif, ') + a
  },
  nihss: {
    nama: 'NIHSS', maks: 42, wajib: true,
    butir: [
      { l: '1a Kesadaran', o: [['sadar', 0], ['bangun dengan rangsang ringan', 1], ['perlu rangsang berulang/nyeri', 2], ['hanya refleks/tak respons', 3]] },
      { l: '1b Tanya usia dan bulan', o: [['dua benar', 0], ['satu benar', 1], ['tidak ada', 2]] },
      { l: '1c Perintah (buka-tutup mata, kepal)', o: [['dua benar', 0], ['satu benar', 1], ['tidak ada', 2]] },
      { l: '2 Gerak mata', o: [['normal', 0], ['palsi parsial', 1], ['deviasi paksa/palsi total', 2]] },
      { l: '3 Lapang pandang', o: [['normal', 0], ['hemianopia parsial', 1], ['hemianopia komplet', 2], ['bilateral', 3]] },
      { l: '4 Wajah', o: [['normal', 0], ['minor', 1], ['parsial', 2], ['komplet', 3]] },
      ...['5 Lengan kiri', '5 Lengan kanan'].map(l => ({ l: l + ' (tahan 10 detik)', o: [['tidak drift', 0], ['drift', 1], ['ada usaha lawan gravitasi', 2], ['tak ada usaha lawan gravitasi', 3], ['tidak bergerak', 4]] })),
      ...['6 Tungkai kiri', '6 Tungkai kanan'].map(l => ({ l: l + ' (tahan 5 detik)', o: [['tidak drift', 0], ['drift', 1], ['ada usaha lawan gravitasi', 2], ['tak ada usaha lawan gravitasi', 3], ['tidak bergerak', 4]] })),
      { l: '7 Ataksia anggota gerak', o: [['tidak ada', 0], ['1 anggota', 1], ['2 anggota', 2]] },
      { l: '8 Sensorik', o: [['normal', 0], ['ringan-sedang', 1], ['berat', 2]] },
      { l: '9 Bahasa', o: [['normal', 0], ['afasia ringan-sedang', 1], ['berat', 2], ['global/mutisme', 3]] },
      { l: '10 Disartria', o: [['normal', 0], ['ringan-sedang', 1], ['berat', 2]] },
      { l: '11 Neglect/ekstingsi', o: [['tidak ada', 0], ['1 modalitas', 1], ['>1 modalitas', 2]] }],
    nilai: n => bila(n, [[21, 'berat', 2], [16, 'sedang-berat', 2], [5, 'sedang', 1], [1, 'ringan', 0], [0, 'tanpa defisit', 0]])
  },
  centor: {
    nama: 'Centor (McIsaac)', maks: 5,
    butir: [c('Demam >38°C', 1), c('Tidak batuk', 1), c('Pembesaran dan nyeri tekan KGB servikal anterior', 1), c('Pembengkakan atau eksudat tonsil', 1), { l: 'Usia (tahun)', o: [['3–14', 1], ['15–44', 0], ['≥45', -1]], awal: 1 }],
    nilai: n => bila(n, [[4, 'antibiotik empiris dapat dipertimbangkan (ACP)', 2], [1, 'RADT/kultur, antibiotik bila positif', 1], [-9, 'risiko rendah, terapi simtomatik', 0]])
  },
  dehidrasi: { nama: 'Dehidrasi WHO', alat: 'dehidrasi' },
  apgar: {
    nama: 'APGAR', maks: 10, wajib: true,
    butir: [
      { l: 'Appearance (warna)', o: [['biru/pucat seluruh tubuh', 0], ['badan merah, ekstremitas biru', 1], ['merah seluruh tubuh', 2]] },
      { l: 'Pulse (laju jantung)', o: [['tidak ada', 0], ['<100', 1], ['≥100', 2]] },
      { l: 'Grimace (respons rangsang)', o: [['tidak ada', 0], ['meringis', 1], ['bersin/batuk/menangis', 2]] },
      { l: 'Activity (tonus)', o: [['lemas', 0], ['sedikit fleksi', 1], ['gerak aktif', 2]] },
      { l: 'Respiration', o: [['tidak ada', 0], ['lambat, tidak teratur', 1], ['baik, menangis', 2]] }],
    nilai: n => bila(n, [[7, 'normal (menit 5)', 0], [4, 'sedang (menit 5), nilai ulang tiap 5 menit sampai 20 menit', 1], [0, 'rendah (menit 5), nilai ulang tiap 5 menit sampai 20 menit', 2]])
  },
  westley: {
    nama: 'Croup Westley', maks: 17, wajib: true,
    butir: [
      { l: 'Kesadaran', o: [['normal (termasuk tidur)', 0], ['disorientasi', 5]] },
      { l: 'Sianosis', o: [['tidak ada', 0], ['saat agitasi', 4], ['saat istirahat', 5]] },
      { l: 'Stridor', o: [['tidak ada', 0], ['saat agitasi', 1], ['saat istirahat', 2]] },
      { l: 'Air entry', o: [['normal', 0], ['menurun', 1], ['sangat menurun', 2]] },
      { l: 'Retraksi', o: [['tidak ada', 0], ['ringan', 1], ['sedang', 2], ['berat', 3]] }],
    nilai: n => bila(n, [[12, 'gagal napas mengancam', 2], [6, 'berat', 2], [3, 'sedang', 1], [0, 'ringan', 0]])
  }
};
// Skala nyeri anak dari Catatan Lemon lama (tidak ada di Doc)
export const TAMBAHAN = [
  {
    kode: 'flacc', judul: 'FLACC (nyeri anak)', kat: 'Anak', singkatan: 'FLACC = Face, Legs, Activity, Cry, Consolability.', src: 'flacc',
    isian: {
      nama: 'FLACC', maks: 10, wajib: true,
      butir: [
        { l: 'Wajah', o: [['santai/tersenyum', 0], ['kadang meringis, menarik diri', 1], ['dagu gemetar, rahang mengatup', 2]] },
        { l: 'Kaki', o: [['normal, rileks', 0], ['gelisah, tegang', 1], ['menendang/ditekuk', 2]] },
        { l: 'Aktivitas', o: [['tenang, bergerak mudah', 0], ['menggeliat, tegang', 1], ['melengkung, kaku, menyentak', 2]] },
        { l: 'Menangis', o: [['tidak menangis', 0], ['merintih, sesekali mengeluh', 1], ['menangis terus, menjerit', 2]] },
        { l: 'Ketenangan', o: [['tenang, rileks', 0], ['tenang bila disentuh/diajak bicara', 1], ['sulit ditenangkan', 2]] }],
      nilai: n => bila(n, [[7, 'nyeri berat', 2], [4, 'nyeri sedang', 1], [1, 'nyeri ringan', 0], [0, 'tidak nyeri', 0]]),
      tulis: (n, x, a) => 'Skala nyeri FLACC: ' + n + '/10 (' + a + ')'
    }
  },
  {
    kode: 'nelwan', judul: 'Skor Nelwan (demam tifoid)', kat: 'Infeksi', singkatan: '', sumber: ['Kemenkes RI. PNPK Tata Laksana Demam Tifoid pada Dewasa. KMK HK.01.07/MENKES/875/2026, tabel 4, hal 27–28.'],
    ket: ['Dari penelitian pada pasien dewasa di Indonesia. Skor tinggi mendukung diagnosis klinis, tidak menggantikan kultur darah.'],
    isian: {
      nama: 'Nelwan', maks: 20,
      butir: [{ l: 'Demam', o: [['tidak', 0], ['≤1 minggu', 1], ['>1 minggu', 2]] }, c('Sakit kepala', 1), c('Kelemahan', 1), c('Mual', 1), c('Sakit perut', 1), c('Anoreksia', 1), c('Muntah', 1), c('Gangguan pola BAB', 1), c('Insomnia', 1), c('Hepatomegali', 1), c('Splenomegali', 1), c('Bradikardia relatif', 2), c('Lidah tifoid', 2), c('Melena', 2), c('Kesadaran terganggu', 2)],
      nilai: n => bila(n, [[10, 'nilai diagnostik tinggi untuk demam tifoid', 2], [0, 'belum mendukung, nilai ulang bersama pemeriksaan lain', 0]])
    }
  }
];

// x = indeks pilihan tiap butir (null = belum dipilih). Centang yang kosong dihitung "tidak"
export function hitung(def, x) {
  const v = def.butir.map((b, i) => (x[i] != null ? x[i] : b.cek ? 0 : b.awal != null ? b.awal : null));
  const kurang = def.butir.filter((b, i) => v[i] == null).map(b => b.l);
  const total = def.butir.reduce((a, b, i) => a + (v[i] == null ? 0 : b.o[v[i]][1]), 0);
  if (kurang.length) return { ok: false, total, kurang, v };
  const r = def.nilai(total, v);
  return { ok: true, total, arti: r.t, w: r.w, v, teks: def.tulis ? def.tulis(total, v, r.t) : 'Skor ' + def.nama + ': ' + des(total) + ' (' + r.t + ')' };
}
export { des };
