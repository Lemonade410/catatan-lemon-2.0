/* Daftar alat. Tiap alat dimuat saat dibuka. */
export const ALAT = [
  { id: 'dosis', nama: 'Obat dan dosis', ket: 'Dewasa dan anak, dihitung per BB', ikon: 'obat', kata: 'obat dosis anak dewasa per bb formularium fornas', muat: () => import('./a-dosis.js') },
  { id: 'ekg', nama: 'EKG', ket: '131 topik: gambar, ciri, jebakan, langkah IGD', ikon: 'ekg', kata: 'ekg ecg elektrokardiogram aritmia stemi iskemia blok irama', muat: () => import('./a-ekg.js') },
  { id: 'ttv', nama: 'Skor TTV', ket: 'NEWS2, qSOFA, shock index, PEWS, PAT', ikon: 'detak', kata: 'news2 qsofa shock index pews pat map sepsis perburukan', muat: () => import('./a-ttv.js') },
  { id: 'pompa', nama: 'Syringe pump', ket: 'Norepinefrin, dopamin, dobutamin, dan lain', ikon: 'pompa', kata: 'penopang vasopresor norepinefrin epinefrin dopamin dobutamin milrinon vasopresin ml jam', muat: () => import('./a-pompa.js') },
  { id: 'cairan', nama: 'Cairan', ket: 'Syok, diare, DBD, luka bakar, tetesan', ikon: 'cairan', kata: 'resusitasi loading rumatan holliday parkland dbd diare luka bakar tetes tpm infus', muat: () => import('./a-cairan.js') },
  { id: 'dehidrasi', nama: 'Dehidrasi', ket: 'WHO, tabel RS, Maurice King, Daldiyono', ikon: 'cairan', kata: 'diare muntah who maurice king daldiyono turgor', muat: () => import('./a-dehidrasi.js') },
  { id: 'lab', nama: 'Hasil lab', ket: 'Tempel dari SIMRS, lab serial, lab luar', ikon: 'lab', kata: 'laboratorium simrs serial hb leukosit luar', muat: () => import('./a-lab.js') },
  { id: 'poli', nama: 'Riwayat poli', ket: 'Diagnosis dan resep kunjungan sebelumnya', ikon: 'poli', kata: 'resep obat rutin dpjp kontrol', muat: () => import('./a-poli.js') },
  { id: 'ginjal', nama: 'Fungsi ginjal', ket: 'CKD-EPI, Cockcroft-Gault, Schwartz', ikon: 'ginjal', kata: 'egfr crcl kreatinin ckd klirens', muat: () => import('./a-ginjal.js') },
  { id: 'gizi', nama: 'Status gizi anak', ket: 'WHO 2006, WHO 2007, CDC 2000', ikon: 'timbang', kata: 'bb tb imt zscore waterlow bbi kalori stunting', muat: () => import('./a-gizi.js') },
  { id: 'hitung', nama: 'Hitung cepat', ket: 'Usia kehamilan, IMT, BB ideal, MAP, Brinkman', ikon: 'hitung', kata: 'hpht hpl usia kehamilan imt bmi map brinkman rokok devine', muat: () => import('./a-hitung.js') }
];
export const alatById = id => ALAT.find(a => a.id === id) || null;
