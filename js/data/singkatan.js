/* Singkatan khusus yang muncul di ringkasan guideline. Yang dipakai sehari-hari (TD, IV, BB, SpO2, IGD) tidak ditulis. */
export const SINGKATAN = [
  ['AF', 'fibrilasi atrium'], ['AGD', 'analisis gas darah'], ['AKI', 'cedera ginjal akut'], ['APE', 'arus puncak ekspirasi'], ['aPTT', 'waktu tromboplastin parsial teraktivasi'],
  ['BiPAP', 'tekanan positif jalan napas dua tingkat'], ['BUN', 'nitrogen urea darah, ureum dibagi 2,14'], ['CHA2DS2-VA', 'skor risiko stroke pada AF'], ['CPAP', 'tekanan positif jalan napas terus-menerus'],
  ['CPP', 'tekanan perfusi serebral, MAP dikurangi TIK'], ['CrCl', 'klirens kreatinin, mL/menit'], ['CRT', 'waktu pengisian kapiler'], ['CURB-65', 'skor berat pneumonia'], ['DHP', 'dihidroartemisinin-piperakuin'],
  ['DOAC', 'antikoagulan oral langsung'], ['DWI-FLAIR', 'dua sekuens MRI untuk memperkirakan umur stroke'], ['EDH', 'perdarahan epidural'], ['EF', 'fraksi ejeksi'], ['ETT', 'pipa endotrakeal'],
  ['FFP', 'plasma beku segar'], ['FiO2', 'fraksi oksigen inspirasi'], ['FKTP', 'fasilitas kesehatan tingkat pertama'], ['G6PD', 'enzim glukosa-6-fosfat dehidrogenase'], ['GRACE', 'skor risiko SKA'],
  ['HAS-BLED', 'skor risiko perdarahan'], ['HEART', 'skor nyeri dada'], ['HIE', 'ensefalopati hipoksik-iskemik'], ['HRIG', 'imunoglobulin rabies manusia'], ['HTIG', 'imunoglobulin tetanus manusia'],
  ['ICH', 'perdarahan intraserebral'], ['ICS', 'steroid inhalasi'], ['ID', 'suntikan intradermal'], ['IKP', 'intervensi koroner perkutan'], ['INR', 'ukuran efek warfarin'], ['ISDN', 'isosorbid dinitrat'],
  ['KAD', 'ketoasidosis diabetik'], ['LJ', 'laju jantung'], ['LMWH', 'heparin berat molekul rendah'], ['LP', 'pungsi lumbal'], ['MAP', 'tekanan arteri rata-rata'], ['MEWS', 'skor peringatan dini yang dimodifikasi'],
  ['MRSA', 'Staphylococcus aureus yang resisten metisilin'], ['NEWS2', 'skor peringatan dini nasional Inggris'], ['NIHSS', 'skor berat stroke'], ['NIV', 'ventilasi noninvasif'], ['NSTE-ACS', 'SKA tanpa elevasi ST'],
  ['NSTEMI', 'infark tanpa elevasi ST'], ['OAINS', 'antiinflamasi nonsteroid'], ['OMA', 'otitis media akut'], ['PaCO2', 'tekanan CO2 arteri'], ['PaO2', 'tekanan O2 arteri'],
  ['PCC', 'konsentrat kompleks protrombin'], ['PEB', 'preeklampsia berat'], ['PEEP', 'tekanan positif akhir ekspirasi'], ['PELOD-2', 'skor gangguan organ pada anak'], ['PICU', 'ICU anak'], ['PMN', 'neutrofil'],
  ['PPI', 'penghambat pompa proton'], ['PRC', 'sel darah merah pekat'], ['RDT', 'tes diagnostik cepat'], ['SAR', 'serum antirabies'], ['SDH', 'perdarahan subdural'], ['SHH', 'status hiperglikemia hiperosmolar'],
  ['SIRS', 'sindrom respons inflamasi sistemik'], ['SKA', 'sindrom koroner akut'], ['SSP', 'susunan saraf pusat'], ['STEMI', 'infark dengan elevasi ST'], ['TDD', 'tekanan darah diastolik'],
  ['TDS', 'tekanan darah sistolik'], ['TEE', 'ekokardiografi lewat esofagus'], ['TIK', 'tekanan intrakranial'], ['TIMI', 'skor risiko SKA'], ['TT', 'vaksin tetanus toksoid'], ['VAR', 'vaksin antirabies'],
  ['VTP', 'ventilasi tekanan positif'], ['WPW', 'sindrom Wolff-Parkinson-White']
];
/* Yang muncul di topik EKG */
export const SINGKATAN_EKG = [
  ['AIVR', 'irama idioventrikular yang dipercepat'], ['ARVC', 'kardiomiopati aritmogenik ventrikel kanan'], ['AV', 'atrioventrikular'], ['AVNRT', 'takikardia reentri di nodus AV'], ['AVRT', 'takikardia reentri lewat jalur aksesori'], ['AVSD', 'defek septum atrioventrikular'],
  ['BBB', 'blok berkas cabang'], ['CPVT', 'VT polimorfik katekolaminergik'], ['DCM', 'kardiomiopati dilatasi'], ['DHP', 'dihidroartemisinin-piperakuin'], ['HCM', 'kardiomiopati hipertrofik'], ['ICD', 'defibrilator yang ditanam'], ['LAD', 'arteri descenden anterior kiri'],
  ['LAE', 'pembesaran atrium kiri'], ['LAFB', 'blok fasikulus anterior kiri'], ['LBBB', 'blok berkas cabang kiri'], ['LCx', 'arteri sirkumfleksa kiri'], ['LGL', 'sindrom Lown-Ganong-Levine'], ['LMCA', 'arteri koroner kiri utama'], ['LPFB', 'blok fasikulus posterior kiri'],
  ['LQTS', 'sindrom QT panjang bawaan'], ['LV', 'ventrikel kiri'], ['LVH', 'hipertrofi ventrikel kiri'], ['MAT', 'takikardia atrium multifokal'], ['OMI', 'infark karena oklusi koroner'], ['PAC', 'ekstrasistol atrium'], ['PEA', 'aktivitas listrik tanpa nadi'], ['PJC', 'ekstrasistol junctional'],
  ['PP', 'jarak P ke P'], ['PRWP', 'progresi gelombang R yang buruk'], ['PVC', 'ekstrasistol ventrikel'], ['QTc', 'QT yang dikoreksi dengan laju'], ['RAE', 'pembesaran atrium kanan'], ['RBBB', 'blok berkas cabang kanan'], ['RCA', 'arteri koroner kanan'], ['RJP', 'resusitasi jantung paru'],
  ['RP', 'jarak R ke P sesudahnya'], ['RR', 'jarak R ke R'], ['RVH', 'hipertrofi ventrikel kanan'], ['RVOT', 'alur keluar ventrikel kanan'], ['SA', 'sinoatrial'], ['SVT', 'takikardia supraventrikular'], ['TCA', 'antidepresan trisiklik'], ['TP', 'garis dasar dari akhir T ke awal P'], ['TSH', 'hormon perangsang tiroid'],
  ['VF', 'fibrilasi ventrikel'], ['VSD', 'defek septum ventrikel'], ['VT', 'takikardia ventrikel']
];
const lolos = s => s.replace(/[-/]/g, '\\$&'), pola = L => L.map(x => [new RegExp('(?:^|[^A-Za-z0-9])' + lolos(x[0]) + '(?![A-Za-z0-9])'), x]), POLA = pola(SINGKATAN);
const POLA_EKG = pola(SINGKATAN_EKG.concat(SINGKATAN.filter(x => !SINGKATAN_EKG.some(y => y[0] === x[0]))).sort((a, b) => a[0].localeCompare(b[0], 'id')));
// Singkatan yang ada di satu teks, menurut abjad
export const singkatanDi = teks => POLA.filter(x => x[0].test(teks)).map(x => x[1]);
export const singkatanEkg = teks => POLA_EKG.filter(x => x[0].test(teks)).map(x => x[1]);
