/* Daftar animasi. Adegannya dimuat saat dibuka.
   topik:  kode topik edukasi yang memakainya
   awal:   pilihan awal yang berbeda untuk topik tertentu
   khusus: hanya ikut ke halaman keluarga bila dinyalakan dokter, karena topiknya lebih luas daripada animasinya
   alat:   untuk dokter, dibuka di menu Alat (js/tampil/alat-daftar.js) */
export const ANIMASI = [
  { id: 'stroke-perdarahan', nama: 'Stroke perdarahan', topik: ['stroke-perdarahan'], muat: () => import('./stroke-perdarahan.js') },
  { id: 'stroke-sumbatan', nama: 'Stroke sumbatan', topik: ['stroke-sumbatan'], muat: () => import('./stroke-sumbatan.js') },
  { id: 'serangan-jantung', nama: 'Serangan jantung', topik: ['pjk'], muat: () => import('./serangan-jantung.js') },
  { id: 'gagal-jantung', nama: 'Gagal jantung', topik: ['chf'], muat: () => import('./gagal-jantung.js') },
  { id: 'syok-sepsis', nama: 'Syok karena infeksi berat', topik: ['syok'], khusus: true, muat: () => import('./syok-sepsis.js') },
  { id: 'dbd', nama: 'Demam berdarah', topik: ['dbd'], muat: () => import('./dbd.js') },
  { id: 'selang-napas', nama: 'Selang napas dan mesin bantu napas', topik: ['intubasi'], muat: () => import('./selang-napas.js') },
  { id: 'selang-makan', nama: 'Selang makan lewat hidung', topik: ['ngt'], muat: () => import('./selang-makan.js') },
  { id: 'infus-pusat', nama: 'Infus pembuluh besar', topik: ['cvc'], muat: () => import('./infus-pusat.js') },
  { id: 'cuci-darah', nama: 'Cuci darah', topik: ['hd', 'hd-supportif', 'cdl'], awal: { 'hd-supportif': { jenis: 's' }, cdl: { jenis: 's' } }, muat: () => import('./cuci-darah.js') },
  { id: 'pijat-jantung', nama: 'Pijat jantung di rumah', topik: ['rjp-awam'], muat: () => import('./pijat-jantung.js') },
  { id: 'ekg-berjalan', nama: 'EKG berjalan', topik: [], alat: 'irama', muat: () => import('./ekg-berjalan.js') },
  { id: 'tipe-syok', nama: 'Empat tipe syok', topik: [], alat: 'syok', muat: () => import('./tipe-syok.js') },
  { id: 'lokasi-stroke', nama: 'Lokasi stroke', topik: [], alat: 'stroke', muat: () => import('./lokasi-stroke.js') }
];
export const animasiById = id => ANIMASI.find(a => a.id === id) || null;
export const animasiTopik = kode => ANIMASI.find(a => a.topik.indexOf(kode) >= 0) || null;
// Topik EKG yang iramanya ada di EKG berjalan: { id topik: irama }
export const IRAMA_EKG = { normal: 'sinus', af: 'af', flutter: 'flutter', svt: 'svt', vt: 'vt', vf: 'vf', av1: 'av1', mobitz1: 'mobitz1', mobitz2: 'mobitz2', cavb: 'cavb', rbbb: 'rbbb', lbbb: 'lbbb', wpw: 'wpw' };

/* ---------- Animasi yang ikut ke halaman keluarga ----------
   Di link: a=id.pilihan-nilai.pilihan-nilai,id   a=0: tidak ada   tanpa a: semua yang cocok dengan topiknya, kecuali yang khusus */
// Animasi dari beberapa topik, masing-masing sekali: [{ a, topik: kode topik pertama yang memakainya }]
export function animasiDari(ids) { const L = []; ids.forEach(t => { const a = animasiTopik(t); if (a && !L.some(x => x.a === a)) L.push({ a, topik: t }); }); return L; }
// L: [[id, { pilihan: nilai }], …]
export const kodeAnimasi = L => L.map(([id, o]) => [id].concat(Object.keys(o || {}).map(k => k + '-' + o[k])).join('.')).join(',') || '0';
export function bacaKode(teks) { const M = new Map(); String(teks || '').toLowerCase().split(',').forEach(x => { const [id, ...p] = x.trim().split('.'); if (animasiById(id)) M.set(id, Object.fromEntries(p.map(y => y.split('-')).filter(y => y.length === 2 && y[0] && y[1]))); }); return M; }
