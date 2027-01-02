/* Daftar alat. Tiap alat dimuat saat dibuka. gerak: animasi, bukan alat hitung. */
const gerak = id => () => import('./a-animasi.js').then(m => m.alatGerak(id));
export const ALAT = [
  { id: 'dosis', nama: 'Obat dan dosis', ket: 'Dewasa dan anak, dihitung per BB', ikon: 'obat', kata: 'obat dosis anak dewasa per bb formularium fornas', muat: () => import('./a-dosis.js') },
  { id: 'kalkulator', nama: 'Kalkulator obat', ket: 'Dosis ke mL, tablet, tetes, dan mL/jam', ikon: 'hitung', kata: 'kalkulator obat dosis ml tablet pengenceran vial infus tetes tpm ml jam sediaan', muat: () => import('./a-kalkulator.js') },
  { id: 'resusitasi', nama: 'Timer resusitasi', ket: 'Siklus 2 menit, epinefrin 3–5 menit, catatan kejadian', ikon: 'jam', kata: 'rjp cpr henti jantung arrest acls pals timer stopwatch epinefrin adrenalin kejut defibrilasi vf asistol pea rosc kode biru code blue', muat: () => import('./a-resusitasi.js') },
  { id: 'ekg', nama: 'EKG', ket: '131 topik: gambar, ciri, jebakan, langkah IGD', ikon: 'ekg', kata: 'ekg ecg elektrokardiogram aritmia stemi iskemia blok irama', muat: () => import('./a-ekg.js') },
  { id: 'irama', nama: 'EKG berjalan', ket: 'Impuls di jantung dan jejaknya, 13 irama', ikon: 'main', gerak: true, kata: 'animasi ekg irama aritmia hantaran impuls sa av his blok af flutter svt vt vf rbbb lbbb wpw', muat: gerak('ekg-berjalan') },
  { id: 'ttv', nama: 'Skor TTV', ket: 'NEWS2, qSOFA, shock index, PEWS, PAT', ikon: 'detak', kata: 'news2 qsofa shock index pews pat map sepsis perburukan', muat: () => import('./a-ttv.js') },
  { id: 'pompa', nama: 'Syringe pump', ket: 'Norepinefrin, dopamin, dobutamin, dan lain', ikon: 'pompa', kata: 'penopang vasopresor norepinefrin epinefrin dopamin dobutamin milrinon vasopresin ml jam', muat: () => import('./a-pompa.js') },
  { id: 'cairan', nama: 'Cairan', ket: 'Syok, diare, DBD, luka bakar, tetesan', ikon: 'cairan', kata: 'resusitasi loading rumatan holliday parkland dbd diare luka bakar tetes tpm infus', muat: () => import('./a-cairan.js') },
  { id: 'dehidrasi', nama: 'Dehidrasi', ket: 'WHO, tabel RS, Maurice King, Daldiyono', ikon: 'cairan', kata: 'diare muntah who maurice king daldiyono turgor', muat: () => import('./a-dehidrasi.js') },
  { id: 'lab', nama: 'Hasil lab', ket: 'Tempel dari SIMRS, lab serial, lab luar', ikon: 'lab', kata: 'laboratorium simrs serial hb leukosit luar', muat: () => import('./a-lab.js') },
  { id: 'poli', nama: 'Riwayat poli', ket: 'Diagnosis dan resep kunjungan sebelumnya', ikon: 'poli', kata: 'resep obat rutin dpjp kontrol', muat: () => import('./a-poli.js') },
  { id: 'ginjal', nama: 'Fungsi ginjal', ket: 'CKD-EPI, Cockcroft-Gault, Schwartz', ikon: 'ginjal', kata: 'egfr crcl kreatinin ckd klirens', muat: () => import('./a-ginjal.js') },
  { id: 'elektrolit', nama: 'Elektrolit', ket: 'Na koreksi, osmolalitas, anion gap, Ca koreksi', ikon: 'lab', kata: 'natrium koreksi osmolalitas osmolaritas anion gap kalsium albumin kad shh asidosis hiponatremia', muat: () => import('./a-elektrolit.js') },
  { id: 'gizi', nama: 'Status gizi anak', ket: 'WHO 2006, WHO 2007, CDC 2000', ikon: 'timbang', kata: 'bb tb imt zscore waterlow bbi kalori stunting', muat: () => import('./a-gizi.js') },
  { id: 'hitung', nama: 'Hitung cepat', ket: 'Usia kehamilan, IMT, BB ideal, MAP, QTc', ikon: 'hitung', kata: 'hpht hpl qt qtc bazett fridericia usia kehamilan imt bmi map brinkman rokok devine', muat: () => import('./a-hitung.js') },
  { id: 'syok', nama: 'Empat tipe syok', ket: 'Apa yang rusak dan kenapa obatnya beda', ikon: 'main', gerak: true, kata: 'animasi syok shock hipovolemik kardiogenik distributif obstruktif sepsis svr pcwp tamponade', muat: gerak('tipe-syok') },
  { id: 'stroke', nama: 'Lokasi stroke', ket: 'Ketuk daerah otaknya, lihat defisitnya', ikon: 'main', gerak: true, kata: 'animasi stroke lokasi topis defisit mca aca pca lakunar talamus pons wallenberg weber serebelum afasia neglect', muat: gerak('lokasi-stroke') }
];
export const alatById = id => ALAT.find(a => a.id === id) || null;
