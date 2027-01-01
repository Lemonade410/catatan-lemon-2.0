/* Skor yang tidak ada di Doc "Database Skor Klinis IGD". Bentuk butirnya dijelaskan di js/data/isian.js.
   kel    = kelompok di daftar skor, boleh lebih dari satu (urutannya KEL_SKOR di bawah)
   untuk  = dipakai pada siapa, kata = kata cari tambahan, arti = baris interpretasi untuk kartu WA, ref = rujukan pendek untuk WA
   artiUntuk = keterangan di judul interpretasinya, tabel = baris tambahan, kriteria = pengganti daftar butir, tanpaPoin = pilihannya sudah bernama kelas
   ket    = keterbatasan, sumber = yang dibaca waktu kartunya ditulis (Januari 2027), lihat = kartu lain yang berhubungan
   Kartu WA-nya disusun dari sini oleh teksSkor() di js/mesin/kartu.js, jadi teks dan hitungannya tidak bisa berbeda.
   Kalau suatu kode nanti ada juga di Doc, yang di Doc yang dipakai. */
import { c, s, a, bila, des } from './isian.js';
import { DOWNES } from '../mesin/bayi.js';

export const KEL_SKOR = ['Trauma', 'Anak dan bayi', 'Jantung dan pembuluh', 'Saraf dan kesadaran', 'Paru', 'Infeksi dan sepsis', 'Perut, hati, dan tiroid', 'ICU dan bangsal', 'Kulit dan jaringan lunak', 'Kandungan'];
// Kelompok untuk kartu yang berasal dari Doc
export const KEL_DOC_SKOR = {
  alvarado: ['Perut, hati, dan tiroid'], gcs: ['Trauma', 'Saraf dan kesadaran'], qsofa: ['Infeksi dan sepsis'], sofa: ['Infeksi dan sepsis', 'ICU dan bangsal'], news2: ['Infeksi dan sepsis', 'ICU dan bangsal'],
  curb65: ['Paru'], wellsdvt: ['Jantung dan pembuluh'], wellspe: ['Jantung dan pembuluh'], perc: ['Jantung dan pembuluh'], heart: ['Jantung dan pembuluh'], timi: ['Jantung dan pembuluh'],
  cha2ds2va: ['Jantung dan pembuluh'], hasbled: ['Jantung dan pembuluh'], gbs: ['Perut, hati, dan tiroid'], bisap: ['Perut, hati, dan tiroid'], childpugh: ['Perut, hati, dan tiroid'],
  cchr: ['Trauma'], nihss: ['Saraf dan kesadaran'], centor: ['Infeksi dan sepsis'], dehidrasi: ['Anak dan bayi'], apgar: ['Anak dan bayi', 'Kandungan'], westley: ['Anak dan bayi']
};

const ada = (v, ...i) => i.some(n => v[n]), tegak = b => Object.assign(b, { tegak: true }), ya = (t, k, o) => c(t, 1, Object.assign({ k }, o));
const bayi = v => v[0] === 0, besar = v => v[0] === 1;   // PECARN: <2 tahun, 2–17 tahun
const mekanisme = m => 'Terlempar dari kendaraan, kendaraan terguling, atau penumpang lain meninggal; pejalan kaki atau pesepeda tanpa helm ditabrak kendaraan bermotor; jatuh >' + m + ' m; kepala terbentur benda berkecepatan tinggi.';
const rendahC = v => !ada(v, 0, 1, 2);   // Canadian C-Spine: tidak ada tanda risiko tinggi
const MATA_KAKI = v => v[0] === 0 || v[0] === 2, TENGAH_KAKI = v => v[0] === 1 || v[0] === 2;

/* ---------- Batas menurut usia ---------- */
const USIA_ANAK = ['<1 bulan', '1–11 bulan', '12–23 bulan', '2–4 tahun', '5–11 tahun', '12–17 tahun'];
const MAP_PHOENIX = [[31, 17], [39, 25], [44, 31], [45, 32], [49, 36], [52, 38]];                                                   // mulai angka ini 0 poin, mulai angka kedua 1 poin, di bawahnya 2
const MAP_PELOD = [[46, 31, 17], [55, 39, 25], [60, 44, 31], [62, 46, 32], [65, 49, 36], [67, 52, 38]];                                // 0, 2, 3, di bawahnya 6 poin
const KREA_PELOD = [70, 23, 35, 51, 59, 93];                                                                                          // µmol/L, mulai angka ini 2 poin
// Baris tabel menurut usia untuk kartu WA: ≥31 | 17–30 | <17
const perUsia = (judul, L) => ['*' + judul + '*'].concat(USIA_ANAK.map((u, i) => '- ' + u + ': ' + L[i])), jenjang = b => ['≥' + b[0]].concat(b.slice(1).map((n, i) => n + '–' + (b[i] - 1)), '<' + b[b.length - 1]).join(' | ');

/* ---------- GRACE: peluang meninggal selama dirawat menurut totalnya ---------- */
const GRACE = [[60, 0.2], [70, 0.3], [80, 0.4], [90, 0.6], [100, 0.8], [110, 1.1], [120, 1.6], [130, 2.1], [140, 2.9], [150, 3.9], [160, 5.4], [170, 7.3], [180, 9.8], [190, 13], [200, 18], [210, 23], [220, 29], [230, 36], [240, 44], [250, 52]];
function peluangGrace(n) {
  if (n <= 60) return '≤0,2%';
  if (n >= 250) return '≥52%';
  const i = GRACE.findIndex(g => g[0] >= n);
  return GRACE[i][0] === n ? des(GRACE[i][1]) + '%' : des(GRACE[i - 1][1]) + '–' + des(GRACE[i][1]) + '%';
}
const antara = (n, v, t, maks) => Math.min(maks, Math.max(t, v[n]));   // nilai lab yang dijepit untuk MELD

const DISFUNGSI = [ya('Hipotensi yang perlu dopamin ≥5 µg/kg/menit atau norepinefrin', null, { g: 'Derajat III: gangguan organ' }), ya('Kesadaran menurun'), ya('PaO2/FiO2 <300'), ya('Oliguria, atau kreatinin >2,0 mg/dL'), ya('INR >1,5'), ya('Trombosit <100.000/µL')];
const tokyo = (v, suspek, pasti, d3, d2, TATA) => {
  if (!suspek) return { v: 'Belum terpenuhi', t: 'kriteria Tokyo belum cukup untuk diagnosis', w: 0 };
  const d = d3 ? 3 : d2 ? 2 : 1;
  return { v: (pasti ? 'Pasti' : 'Dugaan') + ', derajat ' + ['I', 'II', 'III'][d - 1], t: TATA[d - 1], w: d === 1 ? 1 : 2 };
};

export const TAMBAHAN = [
  /* ---------- Trauma ---------- */
  {
    kode: 'pecarn', judul: 'PECARN: CT kepala anak', kat: 'Cedera kepala anak, perlu CT atau tidak', kel: ['Trauma', 'Anak dan bayi'], kata: 'ct scan kepala anak bayi trauma kapitis jatuh benjol',
    singkatan: 'PECARN = Pediatric Emergency Care Applied Research Network; LCS = cairan serebrospinal', untuk: 'Usia <18 tahun, cedera kepala tumpul ≤24 jam, GCS 14–15', ref: 'Kuppermann N. Lancet 2009;374:1160-70',
    isian: {
      nama: 'PECARN', aturan: true,
      syarat: ['Hanya untuk usia <18 tahun, cedera ≤24 jam, GCS 14–15. Jangan dipakai pada cedera tembus, VP shunt, tumor otak, gangguan perdarahan, atau kelainan saraf yang menyulitkan penilaian.'],
      butir: [
        s('Usia', ['<2 tahun', 0], ['2–17 tahun', 0]),
        ya('GCS 14 atau kesadaran berubah', 'Gelisah, mengantuk, bertanya berulang, atau lambat merespons', { g: 'Risiko tinggi', bila: v => v[0] != null }),
        ya('Teraba fraktur tengkorak, atau perabaannya meragukan', null, { bila: bayi }),
        ya('Tanda fraktur basis kranii', 'Hemotimpanum, raccoon eyes, Battle sign, LCS keluar dari hidung atau telinga', { bila: besar }),
        ya('Hematoma kulit kepala di belakang, samping, atau pelipis', 'Oksipital, parietal, atau temporal. Hematoma dahi tidak dihitung', { g: 'Risiko sedang', bila: bayi }),
        ya('Pingsan ≥5 detik', null, { bila: bayi }), ya('Mekanisme berat', mekanisme('0,9'), { bila: bayi }), ya('Tidak seperti biasanya menurut orang tua', null, { bila: bayi }),
        ya('Pingsan, berapa pun lamanya', null, { g: 'Risiko sedang', bila: besar }), ya('Muntah', null, { bila: besar }), ya('Mekanisme berat', mekanisme('1,5'), { bila: besar }), ya('Nyeri kepala berat', null, { bila: besar })],
      nilai(n, v) {
        const m = bayi(v), k = v.slice(4).filter(Boolean).length;
        if (ada(v, 1, 2, 3)) return { v: 'Risiko tinggi', t: 'CT kepala, risiko cedera otak bermakna ' + (m ? '4,4%' : '4,3%'), w: 2 };
        if (k) return { v: 'Risiko sedang', t: k > 1 ? 'CT lebih dipilih, risiko cedera otak bermakna 0,9%' : 'observasi di RS, risiko cedera otak bermakna 0,9%', r: k > 1 ? 'Ada lebih dari satu kriteria. Libatkan orang tua dalam keputusannya.' : 'CT bila keluhan memburuk atau usia <3 bulan. Libatkan orang tua dalam keputusannya.', w: 1 };
        return { v: 'Risiko sangat rendah', t: 'CT tidak dianjurkan, risiko cedera otak bermakna ' + (m ? '<0,02%' : '<0,05%'), w: 0 };
      },
      tulis: (n, v, t, r) => 'PECARN (usia ' + (bayi(v) ? '<2' : '2–17') + ' tahun): ' + r.v.toLowerCase() + ', ' + t
    },
    kriteria: ['*Usia <2 tahun*', 'Risiko tinggi:', '- GCS 14 atau kesadaran berubah', '- Teraba fraktur tengkorak, atau meragukan', 'Risiko sedang:', '- Hematoma oksipital, parietal, atau temporal', '- Pingsan ≥5 detik', '- Mekanisme berat (jatuh >0,9 m)', '- Tidak seperti biasanya menurut orang tua', '',
      '*Usia 2–17 tahun*', 'Risiko tinggi:', '- GCS 14 atau kesadaran berubah', '- Tanda fraktur basis kranii', 'Risiko sedang:', '- Pingsan', '- Muntah', '- Mekanisme berat (jatuh >1,5 m)', '- Nyeri kepala berat'],
    arti: ['Risiko tinggi (4,3–4,4%): CT kepala', 'Risiko sedang (0,9%): observasi atau CT. CT bila >1 kriteria, memburuk, atau usia <3 bulan', 'Tidak ada satu pun (<0,02% dan <0,05%): CT tidak dianjurkan'],
    ket: ['Cedera otak bermakna (ciTBI) = meninggal, perlu bedah saraf, intubasi >24 jam, atau rawat ≥2 malam karena cedera otaknya.', 'Jatuh dari motor tidak disebut khusus di aturan aslinya. Nilai dari cara terbentur dan kecepatannya.', 'Curiga kekerasan pada anak: aturan ini tidak cukup, ikuti alur tersendiri.'],
    lihat: [['#kartu-pecarn-leher', 'PECARN leher'], ['#kartu-gcs-anak', 'GCS bayi'], ['#kartu-cchr', 'Dewasa: Canadian CT Head Rule']],
    sumber: ['Kuppermann N, dkk. Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study. Lancet. 2009;374(9696):1160-70. doi:10.1016/S0140-6736(09)61558-0', 'Canadian Paediatric Society, 2025. Bagan cedera kepala akut anak, Figure 1 dan 2 (persen risiko dan tindakan). cps.ca', 'Babl FE, dkk. A prospective observational study to assess the diagnostic accuracy of clinical decision rules for children presenting to emergency departments after head injuries (protocol): the Australasian Paediatric Head Injury Rules Study (APHIRST). BMC Pediatr. 2014;14:148. doi:10.1186/1471-2431-14-148 (definisi mekanisme berat dan kesadaran berubah)']
  },
  {
    kode: 'pecarn-leher', judul: 'PECARN: leher anak', kat: 'Cedera leher anak, CT atau foto polos', kel: ['Trauma', 'Anak dan bayi'], kata: 'ct scan foto servikal cervical spine tulang leher anak',
    singkatan: 'AVPU = Alert, Verbal, Pain, Unresponsive (sadar, respons suara, respons nyeri, tidak respons)', untuk: 'Usia <18 tahun dengan cedera tumpul yang mungkin mengenai leher', ref: 'Leonard JC. Lancet Child Adolesc Health 2024;8:482-90',
    isian: {
      nama: 'PECARN leher', aturan: true,
      butir: [
        ya('GCS 3–8, atau AVPU U', null, { g: 'Ada satu: CT leher' }), ya('Jalan napas, napas, atau sirkulasi tidak normal'), ya('Defisit neurologis fokal', 'Termasuk kesemutan, kebas, atau lemah'),
        ya('GCS 9–14, AVPU V atau P, atau kesadaran berubah', null, { g: 'Ada satu: foto polos leher dulu' }), ya('Nyeri leher'), ya('Nyeri tekan di garis tengah belakang leher'), ya('Cedera kepala yang perlu dirawat atau dioperasi'), ya('Cedera dada, perut, atau panggul yang perlu dirawat atau dioperasi')],
      nilai: (n, v) => (ada(v, 0, 1, 2) ? { v: 'Risiko tinggi', t: 'CT leher', w: 2 } : n ? { v: 'Risiko sedang', t: 'foto polos leher dulu', w: 1 } : { v: 'Risiko sangat rendah', t: 'leher tidak perlu pencitraan', w: 0 })
    },
    arti: ['Ada tanda risiko tinggi: CT leher', 'Hanya tanda lainnya: foto polos leher dulu', 'Tidak ada satu pun: tidak perlu pencitraan'],
    ket: ['Sensitivitas 94,3% dan nilai duga negatif 99,9%. Masih bisa ada yang lolos, jadi nilai ulang bila keluhannya menetap.'],
    lihat: [['#kartu-pecarn', 'PECARN kepala'], ['#kartu-ccsr', 'Dewasa: Canadian C-Spine']], sumber: ['Leonard JC, dkk. PECARN prediction rule for cervical spine imaging of children presenting to the emergency department with blunt trauma: a multicentre prospective observational study. Lancet Child Adolesc Health. 2024;8(7):482-490. doi:10.1016/S2352-4642(24)00104-4']
  },
  {
    kode: 'ccsr', judul: 'Canadian C-Spine Rule', kat: 'Cedera leher dewasa, perlu pencitraan atau tidak', kel: ['Trauma'], kata: 'ccr foto ct servikal tulang leher collar brace', singkatan: 'C-spine = cervical spine, tulang leher',
    untuk: 'Usia ≥16 tahun, GCS 15, stabil, cedera leher atau kepala', ref: 'Stiell IG. JAMA 2001;286:1841-8',
    isian: {
      nama: 'Canadian C-Spine Rule', aturan: true, kosong: 'Centang yang ada pada pasien.', syarat: ['Hanya untuk usia ≥16 tahun, GCS 15, dan kondisinya stabil.'],
      butir: [
        ya('Usia ≥65 tahun', null, { g: 'Ada satu: langsung pencitraan' }), ya('Mekanisme berbahaya', 'Jatuh ≥1 m atau 5 anak tangga, beban jatuh di kepala (mis. menyelam), tabrakan >100 km/jam, terguling, terlempar, kendaraan rekreasi bermotor, atau tabrakan sepeda'), ya('Kesemutan di lengan atau tungkai'),
        ya('Ditabrak dari belakang, tabrakan sederhana', null, { g: 'Ada satu: gerak leher boleh dinilai', bila: rendahC }), ya('Duduk di IGD', null, { bila: rendahC }), ya('Pernah berjalan sesudah cedera', null, { bila: rendahC }), ya('Nyeri leher tidak langsung muncul', null, { bila: rendahC }), ya('Tidak ada nyeri tekan di garis tengah leher', null, { bila: rendahC }),
        Object.assign(s('Menoleh sendiri 45° ke kiri dan ke kanan', ['bisa', 0], ['tidak bisa', 1]), { bila: v => rendahC(v) && ada(v, 3, 4, 5, 6, 7) })],
      nilai: (n, v) => (!rendahC(v) ? { v: 'Perlu pencitraan', t: 'ada faktor risiko tinggi', w: 2 } : !ada(v, 3, 4, 5, 6, 7) ? { v: 'Perlu pencitraan', t: 'gerak leher tidak aman dinilai', w: 2 } : v[8] ? { v: 'Perlu pencitraan', t: 'tidak bisa menoleh 45°', w: 2 } : { v: 'Tidak perlu pencitraan', t: 'bisa menoleh 45° ke dua sisi', w: 0 })
    },
    arti: ['Ada faktor risiko tinggi: pencitraan', 'Tidak ada satu pun faktor risiko rendah: pencitraan', 'Ada faktor risiko rendah: minta menoleh 45° ke kiri dan kanan. Bisa = tidak perlu pencitraan, tidak bisa = pencitraan'],
    ket: ['Sensitivitas 100%, spesifisitas 42,5% pada penelitian aslinya.', 'Jangan menyuruh menoleh sebelum faktor risiko tinggi disingkirkan.'],
    lihat: [['#kartu-nexus', 'NEXUS'], ['#kartu-pecarn-leher', 'Anak: PECARN leher']], sumber: ['Stiell IG, dkk. The Canadian C-spine rule for radiography in alert and stable trauma patients. JAMA. 2001;286(15):1841-8. doi:10.1001/jama.286.15.1841', 'Moeri M, dkk. Cervical spine clearance after blunt trauma: current state of the art. EFORT Open Rev. 2020;5(4):253-259. doi:10.1302/2058-5241.5.190047 (rincian mekanisme berbahaya)']
  },
  {
    kode: 'nexus', judul: 'NEXUS', kat: 'Cedera leher, perlu pencitraan atau tidak', kel: ['Trauma'], kata: 'foto ct servikal cervical spine tulang leher collar', singkatan: 'NEXUS = National Emergency X-Radiography Utilization Study',
    untuk: 'Cedera tumpul yang mungkin mengenai leher', ref: 'Hoffman JR. N Engl J Med 2000;343:94-9',
    isian: {
      nama: 'NEXUS', satuan: 'kriteria', aturan: true,
      butir: [ya('Nyeri tekan di garis tengah belakang leher'), ya('Defisit neurologis fokal'), ya('Kesadaran tidak penuh'), ya('Mabuk atau dalam pengaruh obat'), ya('Ada cedera lain yang sangat nyeri', 'Cukup nyeri untuk mengalihkan perhatian dari nyeri leher')],
      nilai: n => (n ? { t: 'perlu pencitraan leher', w: 2 } : { t: 'tidak perlu pencitraan leher', w: 0 }), tulis: (n, v, t) => 'NEXUS: ' + (n ? n + ' kriteria positif' : 'semua negatif') + ', ' + t
    },
    arti: ['Ada satu saja: pencitraan leher', 'Tidak ada satu pun: tidak perlu pencitraan leher'],
    ket: ['Sensitivitas 99,0% untuk cedera tulang leher.', 'Kurang bisa diandalkan pada anak kecil dan lansia.'], lihat: [['#kartu-ccsr', 'Canadian C-Spine Rule']], sumber: ['Hoffman JR, dkk. Validity of a set of clinical criteria to rule out injury to the cervical spine in patients with blunt trauma. National Emergency X-Radiography Utilization Study Group. N Engl J Med. 2000;343(2):94-9. doi:10.1056/NEJM200007133430203', 'Baratloo A, dkk. NEXUS vs. Canadian C-Spine Rule (CCR) in Predicting Cervical Spine Injuries; a Systematic Review and Meta-analysis. Arch Acad Emerg Med. 2023;11(1):e66. doi:10.22037/aaem.v11i1.2143 (pada anak dan lansia)']
  },
  {
    kode: 'ottawa-kaki', judul: 'Ottawa: pergelangan kaki dan kaki', kat: 'Keseleo, perlu foto atau tidak', kel: ['Trauma'], kata: 'ankle foot foto rontgen terkilir maleolus navikular metatarsal', singkatan: '', untuk: 'Cedera baru di pergelangan kaki atau kaki; dewasa dan anak >5 tahun', ref: 'Stiell IG. JAMA 1994;271:827-32',
    isian: {
      nama: 'Ottawa kaki', aturan: true,
      butir: [
        s('Nyerinya di', ['sekitar mata kaki', 0], ['tengah kaki', 0], ['keduanya', 0]),
        ya('Nyeri tekan tulang di mata kaki dalam', 'Ujungnya, atau tepi belakang 6 cm terbawah tibia', { g: 'Sekitar mata kaki', bila: MATA_KAKI }), ya('Nyeri tekan tulang di mata kaki luar', 'Ujungnya, atau tepi belakang 6 cm terbawah fibula', { bila: MATA_KAKI }),
        ya('Nyeri tekan tulang navikular', null, { g: 'Tengah kaki', bila: TENGAH_KAKI }), ya('Nyeri tekan pangkal metatarsal 5', null, { bila: TENGAH_KAKI }),
        ya('Tidak bisa menumpu 4 langkah', 'Baik sesudah kejadian maupun di IGD', { g: 'Menumpu', bila: v => v[0] != null })],
      nilai(n, v) {
        const p = MATA_KAKI(v) && ada(v, 1, 2, 5), k = TENGAH_KAKI(v) && ada(v, 3, 4, 5);
        return p || k ? { v: 'Perlu foto', t: p && k ? 'pergelangan kaki dan kaki' : p ? 'pergelangan kaki' : 'kaki', w: 1 } : { v: 'Tidak perlu foto', t: 'fraktur sangat kecil kemungkinannya', w: 0 };
      },
      tulis: (n, v, t, r) => 'Ottawa kaki: ' + r.v.toLowerCase() + (r.w ? ' ' + t : '')
    },
    kriteria: ['*Foto pergelangan kaki, bila nyeri sekitar mata kaki dan ada satu*', '- Nyeri tekan ujung mata kaki dalam atau tepi belakang 6 cm terbawah tibia', '- Nyeri tekan ujung mata kaki luar atau tepi belakang 6 cm terbawah fibula', '- Tidak bisa menumpu 4 langkah, sesudah kejadian dan di IGD', '',
      '*Foto kaki, bila nyeri di tengah kaki dan ada satu*', '- Nyeri tekan tulang navikular', '- Nyeri tekan pangkal metatarsal 5', '- Tidak bisa menumpu 4 langkah, sesudah kejadian dan di IGD'],
    arti: ['Tidak ada satu pun: tidak perlu foto'],
    ket: ['Sensitivitas gabungan pada anak >5 tahun 98,5%. Hasil positif belum tentu fraktur, hanya perlu difoto.'], lihat: [['#kartu-ottawa-lutut', 'Ottawa lutut']], sumber: ['Stiell IG, dkk. Implementation of the Ottawa ankle rules. JAMA. 1994;271(11):827-32. PMID 8114236', 'Halabchi F, dkk. Acute ankle sprain in athletes: Clinical aspects and algorithmic approach. World J Orthop. 2020;11(12):534-558. doi:10.5312/wjo.v11.i12.534', 'Gould SJ, dkk. Sideline coverage: when to get radiographs? A review of clinical decision tools. Sports Health. 2014;6(3):274-8. doi:10.1177/1941738114529701 (pada anak)']
  },
  {
    kode: 'ottawa-lutut', judul: 'Ottawa: lutut', kat: 'Cedera lutut, perlu foto atau tidak', kel: ['Trauma'], kata: 'knee foto rontgen patella fibula', singkatan: '', untuk: 'Cedera lutut yang baru', ref: 'Stiell IG. Ann Emerg Med 1995;26:405-13',
    isian: {
      nama: 'Ottawa lutut', satuan: 'kriteria', aturan: true,
      butir: [ya('Usia ≥55 tahun'), ya('Nyeri tekan di kaput fibula'), ya('Nyeri tekan hanya di patella', 'Tulang lutut lainnya tidak nyeri'), ya('Tidak bisa menekuk lutut 90°'), ya('Tidak bisa menumpu 4 langkah', 'Baik sesudah kejadian maupun di IGD')],
      nilai: n => (n ? { t: 'perlu foto lutut', w: 1 } : { t: 'tidak perlu foto lutut', w: 0 }), tulis: (n, v, t) => 'Ottawa lutut: ' + (n ? n + ' kriteria positif' : 'semua negatif') + ', ' + t
    },
    arti: ['Ada satu saja: foto lutut', 'Tidak ada satu pun: tidak perlu foto lutut'], ket: ['Hasil positif belum tentu fraktur, hanya perlu difoto.'], lihat: [['#kartu-ottawa-kaki', 'Ottawa kaki']], sumber: ['Stiell IG, dkk. Derivation of a decision rule for the use of radiography in acute knee injuries. Ann Emerg Med. 1995;26(4):405-13. doi:10.1016/s0196-0644(95)70106-0', 'Stiell IG, dkk. Prospective validation of a decision rule for the use of radiography in acute knee injuries. JAMA. 1996;275(8):611-5. PMID 8594242']
  },

  /* ---------- Anak dan bayi ---------- */
  {
    kode: 'gcs-anak', judul: 'GCS bayi (≤2 tahun)', kat: 'Kesadaran bayi yang belum bicara', kel: ['Anak dan bayi', 'Trauma', 'Saraf dan kesadaran'], kata: 'pediatric glasgow coma scale pgcs kesadaran balita', singkatan: 'GCS = Glasgow Coma Scale; E = mata, M = motorik, V = suara', untuk: 'Anak ≤2 tahun yang belum bicara', ref: 'Holmes JF. Acad Emerg Med 2005;12:814-9',
    isian: {
      nama: 'GCS bayi', maks: 15, wajib: true,
      butir: [
        s('Mata (E)', ['membuka spontan', 4], ['terhadap suara', 3], ['terhadap nyeri', 2], ['tidak ada', 1]),
        s('Motorik (M)', ['bergerak spontan dan bertujuan', 6], ['menarik bila disentuh', 5], ['menarik karena nyeri', 4], ['fleksi abnormal (dekortikasi)', 3], ['ekstensi (deserebrasi)', 2], ['tidak ada', 1]),
        s('Suara (V)', ['mengoceh seperti biasa', 5], ['rewel, menangis', 4], ['menangis karena nyeri', 3], ['merintih karena nyeri', 2], ['tidak ada', 1])],
      nilai: n => bila(n, [[13, 'ringan (cedera kepala)', 0], [9, 'sedang (cedera kepala)', 1], [0, 'berat, pertimbangkan amankan jalan napas', 2]]),
      tulis: (n, v) => 'GCS bayi E' + (4 - v[0]) + 'M' + (6 - v[1]) + 'V' + (5 - v[2]) + ' (' + n + ')'
    },
    arti: ['13–15: ringan', '9–12: sedang', '≤8: berat, pertimbangkan intubasi'], ket: ['Anak yang sudah bisa bicara dinilai dengan GCS biasa.', 'MSD Manual menulis skor ≤12 sudah mengarah ke cedera kepala berat.'], lihat: [['#kartu-gcs', 'GCS'], ['#kartu-pecarn', 'PECARN kepala']],
    sumber: ['MSD Manual Professional. Modified Glasgow Coma Scale for Infants and Children (tabel).', 'Holmes JF, dkk. Performance of the pediatric glasgow coma scale in children with blunt head trauma. Acad Emerg Med. 2005;12(9):814-9. doi:10.1197/j.aem.2005.04.019']
  },
  {
    kode: 'pas', judul: 'PAS (apendisitis anak)', kat: 'Nyeri perut anak, curiga apendisitis', kel: ['Anak dan bayi', 'Perut, hati, dan tiroid'], kata: 'pediatric appendicitis score usus buntu appendix', singkatan: 'PAS = Pediatric Appendicitis Score', untuk: 'Anak dengan nyeri perut yang dicurigai apendisitis', ref: 'Samuel M. J Pediatr Surg 2002;37:877-81',
    isian: {
      nama: 'PAS', maks: 10,
      butir: [c('Nyeri berpindah ke kanan bawah', 1), c('Tidak nafsu makan', 1), c('Mual atau muntah', 1), c('Nyeri tekan kanan bawah', 2), c('Nyeri kanan bawah saat batuk, diketuk, atau melompat', 2), c('Demam', 1), c('Leukosit >10.000/µL', 1), c('Neutrofil meningkat', 1)],
      nilai: n => bila(n, [[6, 'kemungkinan apendisitis tinggi', 2], [0, 'apendisitis kurang mungkin, nilai ulang bila ragu', 0]])
    },
    arti: ['≥6: kemungkinan apendisitis tinggi', '≤5: apendisitis kurang mungkin'], ket: ['Skor tidak menggantikan pemeriksaan ulang dan USG.'], lihat: [['#kartu-alvarado', 'Dewasa: Alvarado']], sumber: ['Samuel M. Pediatric appendicitis score. J Pediatr Surg. 2002;37(6):877-81. doi:10.1053/jpsu.2002.32893', 'Khanafer I, dkk. Test characteristics of common appendicitis scores with and without laboratory investigations: a prospective observational study. BMC Pediatr. 2016;16(1):147. doi:10.1186/s12887-016-0687-6 (tabel poin dan batas)']
  },
  {
    kode: 'pram', judul: 'PRAM (asma anak)', kat: 'Berat serangan asma anak', kel: ['Anak dan bayi', 'Paru'], kata: 'pediatric respiratory assessment measure serangan asma mengi', singkatan: 'PRAM = Pediatric Respiratory Assessment Measure', untuk: 'Serangan asma, usia 2–17 tahun', ref: 'Ducharme FM. J Pediatr 2008;152:476-80',
    isian: {
      nama: 'PRAM', maks: 12, wajib: true,
      butir: [
        s('Tarikan suprasternal', ['tidak ada', 0], ['ada', 2]), s('Otot skalenus ikut berkontraksi', ['tidak', 0], ['ya', 2]), s('Suara napas', ['normal', 0], ['berkurang di basal', 1], ['berkurang luas', 2], ['minimal atau hilang', 3]),
        s('Mengi', ['tidak ada', 0], ['hanya ekspirasi', 1], ['inspirasi dan ekspirasi', 2], ['terdengar tanpa stetoskop, atau silent chest', 3]), s('SpO2 udara ruang', ['≥95%', 0], ['92–94%', 1], ['<92%', 2])],
      nilai: n => bila(n, [[8, 'serangan berat', 2], [4, 'serangan sedang', 1], [0, 'serangan ringan', 0]])
    },
    arti: ['0–3: ringan', '4–7: sedang', '8–12: berat'], ket: ['Ulangi sesudah terapi untuk melihat responsnya.', 'Ada penelitian yang memakai batas lain: <5 ringan, 5–8 sedang, ≥9 berat.'], sumber: ['Ducharme FM, dkk. The Pediatric Respiratory Assessment Measure: a valid clinical score for assessing acute asthma severity from toddlers to teenagers. J Pediatr. 2008;152(4):476-80, 480.e1. doi:10.1016/j.jpeds.2007.08.034', 'Pełka K, dkk. Exacerbation of Asthma Among Pediatric Patients Presenting to the Emergency Department. J Clin Med. 2025;14(22). doi:10.3390/jcm14228187 (tabel poin)', 'Attanasi M, dkk. Use of lung ultrasound in school-aged children with wheezing. Front Pediatr. 2022;10:926252. doi:10.3389/fped.2022.926252 (batas ringan, sedang, berat)']
  },
  {
    kode: 'downes', judul: 'Downes (sesak bayi baru lahir)', kat: 'Gangguan napas neonatus', kel: ['Anak dan bayi'], kata: 'down score respiratory distress neonatus cpap merintih retraksi', singkatan: '', untuk: 'Bayi baru lahir yang sesak', ref: 'Downes JJ. Clin Pediatr (Phila) 1970;9:325-31',
    isian: {
      nama: 'Downes', maks: 10, wajib: true, butir: DOWNES.map(d => s(d.lab, ...d.opts.map((t, i) => [t, i]))),
      nilai: n => bila(n, [[8, 'gangguan napas berat, ancaman gagal napas', 2], [4, 'gangguan napas sedang', 2], [1, 'gangguan napas ringan', 1], [0, 'tidak ada gangguan napas', 0]])
    },
    arti: ['<4: ringan', '4–7: sedang', '>7: berat, ancaman gagal napas'], ket: ['Poin dan batasnya sama dengan yang dipakai di menu Bayi.', 'Skor ≥4 sering dipakai untuk mulai CPAP.', 'IAP (India) 2022 memakai batas 1–4 ringan, 5–7 sedang, >7 berat.'], lihat: [['#bayi', 'Menu Bayi'], ['#kartu-apgar', 'APGAR']],
    sumber: ['Downes JJ, dkk. Respiratory distress syndrome of newborn infants. I. New clinical scoring system (RDS score) with acid-base and blood-gas correlations. Clin Pediatr (Phila). 1970;9(6):325-31. doi:10.1177/000992287000900607', 'Chotas W, dkk. Using a simplified Downes score to predict the receipt of surfactant in a highly resourced setting. J Perinatol. 2025;45(1):30-35. doi:10.1038/s41372-024-02086-z (batas untuk CPAP)', 'Indian Academy of Pediatrics. Standard Treatment Guidelines 2022: Respiratory Distress in the Term Newborn.']
  },
  {
    kode: 'nips', judul: 'NIPS (nyeri bayi)', kat: 'Nyeri neonatus dan bayi', kel: ['Anak dan bayi', 'ICU dan bangsal'], kata: 'neonatal infant pain scale nyeri neonatus', singkatan: 'NIPS = Neonatal Infant Pain Scale', untuk: 'Bayi baru lahir, cukup bulan maupun kurang bulan', ref: 'Lawrence J. Neonatal Netw 1993;12:59-66',
    isian: {
      nama: 'NIPS', maks: 7, wajib: true,
      butir: [s('Wajah', ['rileks', 0], ['meringis', 1]), s('Tangis', ['tidak menangis', 0], ['merengek', 1], ['menangis keras', 2]), s('Napas', ['tenang', 0], ['berubah dari biasanya', 1]), s('Lengan', ['rileks', 0], ['menekuk atau kaku', 1]), s('Tungkai', ['rileks', 0], ['menekuk atau kaku', 1]), s('Keadaan', ['tidur atau bangun tenang', 0], ['rewel', 1])],
      nilai: n => bila(n, [[4, 'nyeri', 2], [0, 'nyeri tidak tampak bermakna', 0]])
    },
    arti: ['≥4: nyeri'], lihat: [['#kartu-flacc', 'FLACC, 2 bulan–7 tahun']], sumber: ['Lawrence J, dkk. The development of a tool to assess neonatal pain. Neonatal Netw. 1993;12(6):59-66. PMID 8413140', 'de Oliveira Tobinaga WC, dkk. Short-Term Effects of Hydrokinesiotherapy in Hospitalized Preterm Newborns. Rehabil Res Pract. 2016;2016:9285056. doi:10.1155/2016/9285056 (butir dan batas)']
  },
  {
    kode: 'flacc', judul: 'FLACC (nyeri anak)', kat: 'Nyeri anak 2 bulan–7 tahun', kel: ['Anak dan bayi', 'ICU dan bangsal'], kata: 'skala nyeri anak balita', singkatan: 'FLACC = Face, Legs, Activity, Cry, Consolability (wajah, kaki, aktivitas, tangis, ketenangan)', untuk: 'Anak 2 bulan–7 tahun yang belum bisa menyebut skala nyeri', ref: 'Merkel SI. Pediatr Nurs 1997;23:293-7',
    isian: {
      nama: 'FLACC', maks: 10, wajib: true,
      butir: [
        s('Wajah', ['santai/tersenyum', 0], ['kadang meringis, menarik diri', 1], ['dagu gemetar, rahang mengatup', 2]), s('Kaki', ['normal, rileks', 0], ['gelisah, tegang', 1], ['menendang/ditekuk', 2]),
        s('Aktivitas', ['tenang, bergerak mudah', 0], ['menggeliat, tegang', 1], ['melengkung, kaku, menyentak', 2]), s('Menangis', ['tidak menangis', 0], ['merintih, sesekali mengeluh', 1], ['menangis terus, menjerit', 2]),
        s('Ketenangan', ['tenang, rileks', 0], ['tenang bila disentuh/diajak bicara', 1], ['sulit ditenangkan', 2])],
      nilai: n => bila(n, [[7, 'nyeri berat', 2], [4, 'nyeri sedang', 1], [1, 'nyeri ringan', 0], [0, 'tidak nyeri', 0]]), tulis: (n, v, t) => 'Skala nyeri FLACC: ' + n + '/10 (' + t + ')'
    },
    arti: ['0: tidak nyeri', '1–3: nyeri ringan', '4–6: nyeri sedang', '7–10: nyeri berat'], lihat: [['#kartu-nips', 'NIPS, bayi baru lahir']], sumber: ['Merkel SI, dkk. The FLACC: a behavioral scale for scoring postoperative pain in young children. Pediatr Nurs. 1997;23(3):293-7. PMID 9220806']
  },
  {
    kode: 'bms', judul: 'Bacterial Meningitis Score', kat: 'Meningitis anak, bakteri atau bukan', kel: ['Anak dan bayi', 'Saraf dan kesadaran', 'Infeksi dan sepsis'], kata: 'lumbal pungsi lcs aseptik viral', singkatan: 'LCS = cairan serebrospinal', untuk: 'Usia 29 hari–19 tahun, LCS ≥10 sel/µL, belum dapat antibiotik', ref: 'Nigrovic LE. JAMA 2007;297:52-60',
    isian: {
      nama: 'Bacterial Meningitis Score', satuan: 'kriteria', aturan: true, syarat: ['Hanya untuk usia 29 hari–19 tahun dengan LCS ≥10 sel/µL yang belum dapat antibiotik sebelum pungsi lumbal.'],
      butir: [ya('Pewarnaan Gram LCS positif'), ya('Neutrofil LCS ≥1.000/µL'), ya('Protein LCS ≥80 mg/dL'), ya('Neutrofil darah ≥10.000/µL'), ya('Kejang saat atau sebelum datang')],
      nilai: n => (n ? { t: 'bukan risiko sangat rendah, obati sebagai meningitis bakteri sampai terbukti bukan', w: 2 } : { t: 'risiko meningitis bakteri sangat rendah (0,1%)', w: 0 }), tulis: (n, v, t) => 'Bacterial Meningitis Score: ' + (n ? n + ' kriteria positif' : 'semua negatif') + ', ' + t
    },
    arti: ['Tidak ada satu pun: risiko meningitis bakteri sangat rendah (0,1%)', 'Ada satu saja: tidak bisa disebut risiko sangat rendah'],
    ket: ['Dua anak yang lolos di penelitiannya berusia <2 bulan, jadi hati-hati di usia itu.', 'Anak yang tampak sakit berat, purpura, atau imunokompromais tetap diobati.'], sumber: ['Nigrovic LE, dkk. Clinical prediction rule for identifying children with cerebrospinal fluid pleocytosis at very low risk of bacterial meningitis. JAMA. 2007;297(1):52-60. doi:10.1001/jama.297.1.52']
  },
  {
    kode: 'tb-anak', judul: 'Skoring TB anak', kat: 'Diagnosis TB paru anak (Kemenkes)', kel: ['Anak dan bayi', 'Infeksi dan sepsis', 'Paru'], kata: 'tuberkulosis mantoux tuberkulin oat kemenkes', singkatan: 'BTA = basil tahan asam; TCM = tes cepat molekuler; KGB = kelenjar getah bening; TPT = terapi pencegahan TB; BB/TB, BB/U = berat badan menurut tinggi, menurut umur', untuk: 'TCM negatif atau tidak bisa diperiksa, dan ada foto toraks serta uji tuberkulin', ref: 'Kemenkes RI 2016; Juknis TB SO 2025',
    isian: {
      nama: 'TB anak', maks: 13,
      syarat: ['Poinnya dari tabel Kemenkes 2016. Juknis TB 2025 masih memakai parameter yang sama, tapi kolom poinnya belum bisa dicocokkan. Cocokkan dulu dengan juknis di RS.'],
      butir: [
        Object.assign(s('Kontak TB', ['tidak jelas', 0], ['laporan keluarga, BTA negatif atau tidak tahu', 2], ['BTA positif', 3]), { awal: 0 }), Object.assign(s('Uji tuberkulin', ['negatif', 0], ['positif: ≥10 mm, atau ≥5 mm bila imunokompromais', 3]), { awal: 0 }),
        Object.assign(s('Gizi', ['baik', 0], ['BB/TB <90% atau BB/U <80%', 1], ['gizi buruk klinis, BB/TB <70%, atau BB/U <60%', 2]), { awal: 0 }),
        c('Demam ≥2 minggu tanpa sebab jelas', 1), c('Batuk ≥2 minggu', 1), c('KGB ≥1 cm, lebih dari satu, tidak nyeri', 1, { k: 'Di leher, ketiak, atau lipat paha' }), c('Tulang atau sendi bengkak', 1, { k: 'Panggul, lutut, atau falang' }), c('Foto toraks sugestif TB', 1)],
      nilai(n, v) {
        if (n === 6 && v[0] === 2 && v[1] === 1) return { t: 'hanya dari kontak dan tuberkulin, tanpa gejala: bukan sakit TB, pertimbangkan TPT', w: 1 };
        return n >= 6 ? { t: 'sesuai TB anak', w: 2 } : { t: 'belum memenuhi TB anak' + (n === 5 ? ', rujuk atau nilai ulang bila usia <5 tahun dan meragukan' : ''), w: n === 5 ? 1 : 0 };
      }
    },
    arti: ['≥6: sesuai TB anak', '6 hanya dari kontak BTA positif dan tuberkulin positif tanpa gejala: bukan sakit TB, pertimbangkan TPT', '<6: belum memenuhi, nilai ulang'],
    ket: ['Konfirmasi bakteriologis dengan TCM tetap didahulukan.'], sumber: ['Kemenkes RI. Petunjuk Teknis Manajemen dan Tata Laksana TB Anak, 2016 (tabel poin, dibaca lewat Alomedika).', 'Kemenkes RI. Petunjuk Teknis TB Sensitif Obat. Kepdirjen HK.02.02/C/5401/2025, tabel 14, hal 113–114 (parameter).']
  },
  {
    kode: 'phoenix', judul: 'Phoenix (sepsis anak 2024)', kat: 'Sepsis dan syok septik anak', kel: ['Anak dan bayi', 'Infeksi dan sepsis', 'ICU dan bangsal'], kata: 'sepsis anak syok septik kriteria internasional 2024', singkatan: 'P/F = PaO2/FiO2; S/F = SpO2/FiO2 (FiO2 ditulis desimal, 40% = 0,4); MAP = tekanan arteri rata-rata; INR = ukuran pembekuan darah', untuk: 'Usia <18 tahun dengan dugaan infeksi', ref: 'Schlapbach LJ. JAMA 2024;331:665-74',
    isian: {
      nama: 'Phoenix', maks: 13,
      syarat: ['Tidak untuk bayi yang masih dirawat sejak lahir atau yang usia pascakonsepsinya <37 minggu. Yang tidak diperiksa dihitung normal.'],
      butir: [
        s('Usia', ...USIA_ANAK.map(u => [u, 0])),
        tegak(Object.assign(s('Oksigenasi', ['tanpa bantuan napas, atau di atas batas', 0], ['P/F <400 atau S/F <292, dengan bantuan napas apa pun', 1], ['P/F 100–200 atau S/F 148–220, dengan ventilator', 2], ['P/F <100 atau S/F <148, dengan ventilator', 3]), { g: 'Napas', awal: 0, k: 'S/F hanya dipakai bila SpO2 ≤97%' })),
        Object.assign(s('Obat vasoaktif', ['tidak', 0], ['1 obat', 1], ['≥2 obat', 2]), { g: 'Kardiovaskular', awal: 0 }), Object.assign(s('Laktat (mmol/L)', ['<5', 0], ['5–10,9', 1], ['≥11', 2]), { awal: 0 }),
        a('MAP', 'mmHg', 10, 200, { boleh: true, poin: (n, v) => { const b = MAP_PHOENIX[v[0]]; return n >= b[0] ? 0 : n >= b[1] ? 1 : 2; } }),
        ya('Trombosit <100.000/µL', null, { g: 'Koagulasi, paling banyak 2 poin' }), ya('INR >1,3'), ya('D-dimer >2 mg/L FEU'), ya('Fibrinogen <100 mg/dL'),
        Object.assign(s('Kesadaran', ['GCS >10 dan pupil bereaksi', 0], ['GCS ≤10', 1], ['kedua pupil tidak bereaksi', 2]), { g: 'Saraf', awal: 0 })],
      total: (v, p) => p[1] + p[2] + p[3] + p[4] + Math.min(2, p[5] + p[6] + p[7] + p[8]) + p[9],
      nilai: (n, v, p) => (n < 2 ? { t: 'belum memenuhi sepsis', w: 0 } : p[2] + p[3] + p[4] ? { t: 'syok septik bila ada dugaan infeksi', w: 2 } : { t: 'sepsis bila ada dugaan infeksi', w: 2 })
    },
    tabel: perUsia('MAP menurut usia: 0 | 1 | 2 poin', MAP_PHOENIX.map(jenjang)),
    arti: ['≥2 dengan dugaan infeksi: sepsis', '≥2 dengan kardiovaskular ≥1: syok septik'],
    ket: ['Mortalitas di RS pada skor ≥2: 7,1% di negara dengan sumber daya tinggi, 28,5% di yang terbatas.', 'Ini kriteria diagnosis, bukan alat skrining. Jangan menunggu lab untuk memulai terapi.', 'PNPK sepsis anak 2021 masih memakai PELOD-2.'], lihat: [['#kartu-pelod2', 'PELOD-2']],
    sumber: ['Schlapbach LJ, dkk. International Consensus Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024;331(8):665-674. doi:10.1001/jama.2024.0179', 'Paket R phoenix (CRAN), tabel rubrik skor Phoenix.']
  },
  {
    kode: 'pelod2', judul: 'PELOD-2', kat: 'Gangguan organ pada anak', kel: ['Anak dan bayi', 'Infeksi dan sepsis', 'ICU dan bangsal'], kata: 'pediatric logistic organ dysfunction sepsis anak picu', singkatan: 'PELOD-2 = Pediatric Logistic Organ Dysfunction 2; P/F = PaO2/FiO2; MAP = tekanan arteri rata-rata', untuk: 'Anak dengan dugaan sepsis atau dirawat di ICU', ref: 'Leteurtre S. Crit Care Med 2013;41:1761-73',
    isian: {
      nama: 'PELOD-2', maks: 33, syarat: ['Yang tidak diperiksa dihitung normal. Pakai nilai terburuk dalam 24 jam.'],
      butir: [
        s('Usia', ...USIA_ANAK.map(u => [u, 0])),
        Object.assign(s('GCS', ['11–15', 0], ['5–10', 1], ['3–4', 4]), { g: 'Saraf', awal: 0 }), c('Kedua pupil tidak bereaksi', 5),
        Object.assign(s('Laktat (mmol/L)', ['<5', 0], ['5–10,9', 1], ['≥11', 4]), { g: 'Kardiovaskular', awal: 0 }), a('MAP', 'mmHg', 10, 200, { boleh: true, poin: (n, v) => { const b = MAP_PELOD[v[0]]; return n >= b[0] ? 0 : n >= b[1] ? 2 : n >= b[2] ? 3 : 6; } }),
        a('Kreatinin', 'mg/dL', 0.05, 20, { g: 'Ginjal', boleh: true, poin: (n, v) => (Math.round(n * 88.4) >= KREA_PELOD[v[0]] ? 2 : 0) }),
        c('P/F ≤60 mmHg', 2, { g: 'Napas' }), Object.assign(s('PaCO2 (mmHg)', ['<59', 0], ['59–94', 1], ['≥95', 3]), { awal: 0 }), c('Ventilator lewat selang napas', 3),
        c('Leukosit ≤2.000/µL', 2, { g: 'Darah' }), Object.assign(s('Trombosit (x10³/µL)', ['≥142', 0], ['77–141', 1], ['≤76', 2]), { awal: 0 })],
      nilai: n => bila(n, [[10, 'gangguan organ berat, menurut PNPK 2021 sepsis bila ada infeksi', 2], [1, 'ada gangguan organ, belum mencapai 10', 1], [0, 'tidak ada gangguan organ', 0]])
    },
    tabel: [...perUsia('MAP menurut usia: 0 | 2 | 3 | 6 poin', MAP_PELOD.map(jenjang)), '', ...perUsia('Kreatinin menurut usia: 2 poin bila', KREA_PELOD.map(n => '≥' + n + ' µmol/L (' + des((n / 88.4).toFixed(2)) + ' mg/dL)'))],
    arti: ['≥10: sepsis bila ada infeksi (PNPK sepsis anak 2021)'], ket: ['Ada kepustakaan yang memakai batas ≥11.'], lihat: [['#kartu-phoenix', 'Phoenix 2024']], sumber: ['Leteurtre S, dkk. PELOD-2: an update of the PEdiatric logistic organ dysfunction score. Crit Care Med. 2013;41(7):1761-73. doi:10.1097/CCM.0b013e31828a2bbd', 'Yanni GN, dkk. Serum Ferritin and PELOD-2 Scores in Critically Ill Septic Children - a Cross-sectional Single-center Study. Acta Med Philipp. 2024;58(6):64-68. doi:10.47895/amp.vi0.6496 (lampiran tabel poin)']
  },

  /* ---------- Jantung dan pembuluh ---------- */
  {
    kode: 'timi-stemi', judul: 'TIMI untuk STEMI', kat: 'Risiko kematian 30 hari', kel: ['Jantung dan pembuluh'], kata: 'infark miokard elevasi st', singkatan: 'TIMI = Thrombolysis In Myocardial Infarction; LBBB = blok berkas cabang kiri; TDS = tekanan darah sistolik', untuk: 'STEMI, dinilai saat datang', ref: 'Morrow DA. Circulation 2000;102:2031-7',
    isian: {
      nama: 'TIMI STEMI', maks: 14, wajib: true,
      butir: [s('Usia (tahun)', ['<65', 0], ['65–74', 2], ['≥75', 3]), c('Riwayat diabetes, hipertensi, atau angina', 1), c('TDS <100 mmHg', 3), c('Nadi >100 x/menit', 2), c('Killip II–IV', 2), c('BB <67 kg', 1), c('Elevasi ST anterior atau LBBB', 1), c('Terapi dimulai >4 jam sejak nyeri', 1)],
      nilai: n => ({ t: 'mortalitas 30 hari ' + (n > 8 ? '35,9%' : ['0,8%', '1,6%', '2,2%', '4,4%', '7,3%', '12,4%', '16,1%', '23,4%', '26,8%'][n]), w: n >= 5 ? 2 : n >= 3 ? 1 : 0 })
    },
    artiUntuk: 'mortalitas 30 hari', arti: ['0: 0,8% | 1: 1,6% | 2: 2,2%', '3: 4,4% | 4: 7,3% | 5: 12,4%', '6: 16,1% | 7: 23,4% | 8: 26,8%', '>8: 35,9%'], ket: ['Dibuat dari pasien yang dapat trombolitik.'], lihat: [['#kartu-killip', 'Killip'], ['#kartu-timi', 'TIMI UA/NSTEMI']], sumber: ['Morrow DA, dkk. TIMI risk score for ST-elevation myocardial infarction: A convenient, bedside, clinical score for risk assessment at presentation: An intravenous nPA for treatment of infarcting myocardium early II trial substudy. Circulation. 2000;102(17):2031-7. doi:10.1161/01.cir.102.17.2031', 'Amin ST, dkk. Dynamic TIMI risk score for STEMI. J Am Heart Assoc. 2013;2(1):e003269. doi:10.1161/JAHA.112.003269 (tabel poin)', 'MSD Manual Professional. Mortality Risk at 30 Days in STEMI (tabel).']
  },
  {
    kode: 'killip', tanpaPoin: true, judul: 'Killip', kat: 'Gagal jantung pada infark akut', kel: ['Jantung dan pembuluh'], kata: 'kimball infark miokard syok kardiogenik edema paru', singkatan: 'JVP = tekanan vena jugularis; TDS = tekanan darah sistolik', untuk: 'Infark miokard akut', ref: 'Killip T. Am J Cardiol 1967;20:457-64',
    isian: {
      nama: 'Killip', wajib: true, satuan: 'kelas',
      butir: [tegak(s('Pemeriksaan', ['I: tidak ada tanda gagal jantung', 1], ['II: ronki, S3, atau JVP meningkat', 2], ['III: edema paru akut', 3], ['IV: syok kardiogenik, atau TDS <90 dengan akral dingin', 4]))],
      nilai: n => ({ v: 'Kelas ' + ['I', 'II', 'III', 'IV'][n - 1], t: 'mortalitas ' + [6, 17, 38, 81][n - 1] + '% di laporan aslinya', w: n === 1 ? 0 : n === 2 ? 1 : 2 }), tulis: n => 'Killip ' + ['I', 'II', 'III', 'IV'][n - 1]
    },
    artiUntuk: 'mortalitas di laporan asli tahun 1967', arti: ['I: 6% | II: 17% | III: 38% | IV: 81%'], ket: ['Angkanya dari masa sebelum trombolitik dan IKP, jadi sekarang lebih rendah. Urutan risikonya tetap berlaku.'], lihat: [['#kartu-grace', 'GRACE'], ['#kartu-timi-stemi', 'TIMI STEMI']], sumber: ['Killip T, dkk. Treatment of myocardial infarction in a coronary care unit. A two year experience with 250 patients. Am J Cardiol. 1967;20(4):457-64. doi:10.1016/0002-9149(67)90023-9', 'Mello BH, dkk. Validation of the Killip-Kimball classification and late mortality after acute myocardial infarction. Arq Bras Cardiol. 2014;103(2):107-17. doi:10.5935/abc.20140091 (isi kelas dan angka aslinya)']
  },
  {
    kode: 'grace', judul: 'GRACE', kat: 'Risiko kematian SKA selama dirawat', kel: ['Jantung dan pembuluh'], kata: 'sindrom koroner akut nstemi stemi invasif dini 140', singkatan: 'GRACE = Global Registry of Acute Coronary Events; SKA = sindrom koroner akut; TDS = tekanan darah sistolik', untuk: 'SKA, dinilai saat datang', ref: 'Granger CB. Arch Intern Med 2003;163:2345-53',
    isian: {
      nama: 'GRACE', satuan: 'poin', wajib: true,
      butir: [
        a('Usia', 'tahun', 18, 120, { poin: n => (n < 30 ? 0 : n < 40 ? 8 : n < 50 ? 25 : n < 60 ? 41 : n < 70 ? 58 : n < 80 ? 75 : n < 90 ? 91 : 100) }), a('Nadi', 'x/menit', 20, 300, { poin: n => (n < 50 ? 0 : n < 70 ? 3 : n < 90 ? 9 : n < 110 ? 15 : n < 150 ? 24 : n < 200 ? 38 : 46) }),
        a('TDS', 'mmHg', 30, 300, { poin: n => (n < 80 ? 58 : n < 100 ? 53 : n < 120 ? 43 : n < 140 ? 34 : n < 160 ? 24 : n < 200 ? 10 : 0) }), a('Kreatinin', 'mg/dL', 0.1, 25, { poin: n => (n < 0.4 ? 1 : n < 0.8 ? 4 : n < 1.2 ? 7 : n < 1.6 ? 10 : n < 2 ? 13 : n < 4 ? 21 : 28) }),
        s('Killip', ['I', 0], ['II', 20], ['III', 39], ['IV', 59]), c('Henti jantung saat datang', 39), c('Deviasi segmen ST', 28), c('Enzim jantung meningkat', 14)],
      nilai: n => ({ t: (n > 140 ? 'risiko tinggi' : n > 108 ? 'risiko sedang' : 'risiko rendah') + ', peluang meninggal selama dirawat ' + peluangGrace(n), w: n > 140 ? 2 : n > 108 ? 1 : 0 })
    },
    tabel: ['*Poin untuk angka*', '- Usia: <30 = 0 | 30–39 = 8 | 40–49 = 25 | 50–59 = 41 | 60–69 = 58 | 70–79 = 75 | 80–89 = 91 | ≥90 = 100', '- Nadi: <50 = 0 | 50–69 = 3 | 70–89 = 9 | 90–109 = 15 | 110–149 = 24 | 150–199 = 38 | ≥200 = 46',
      '- TDS: <80 = 58 | 80–99 = 53 | 100–119 = 43 | 120–139 = 34 | 140–159 = 24 | 160–199 = 10 | ≥200 = 0', '- Kreatinin: <0,4 = 1 | 0,4–0,79 = 4 | 0,8–1,19 = 7 | 1,2–1,59 = 10 | 1,6–1,99 = 13 | 2–3,99 = 21 | ≥4 = 28'],
    arti: ['≤108: risiko rendah', '109–140: risiko sedang', '>140: risiko tinggi'], ket: ['Ini GRACE untuk kematian selama dirawat. GRACE 2.0 untuk 1 dan 3 tahun memakai kalkulator yang berbeda.'], lihat: [['#kartu-heart', 'HEART'], ['#kartu-timi', 'TIMI UA/NSTEMI'], ['#kartu-killip', 'Killip']],
    sumber: ['Granger CB, dkk. Predictors of hospital mortality in the global registry of acute coronary events. Arch Intern Med. 2003;163(19):2345-53. doi:10.1001/archinte.163.19.2345', 'AHA/ACC NSTE-ACS, kartu saku pedoman (nomogram poin dan peluang).', 'Schellings DA, dkk. Predictive value of NT-proBNP for 30-day mortality in patients with non-ST-elevation acute coronary syndromes: a comparison with the GRACE and TIMI risk scores. Vasc Health Risk Manag. 2016;12:471-476. doi:10.2147/VHRM.S117204 (batas rendah, sedang, tinggi)']
  },
  {
    kode: 'add-rs', judul: 'ADD-RS (diseksi aorta)', kat: 'Nyeri dada atau punggung mendadak', kel: ['Jantung dan pembuluh'], kata: 'aortic dissection detection d-dimer robek', singkatan: 'ADD-RS = Aortic Dissection Detection Risk Score; TDS = tekanan darah sistolik', untuk: 'Dugaan diseksi aorta atau sindrom aorta akut', ref: 'Rogers AM. Circulation 2011;123:2213-8',
    isian: {
      nama: 'ADD-RS', maks: 3,
      butir: [c('Kondisi yang berisiko tinggi', 1, { k: 'Sindrom Marfan, riwayat keluarga penyakit aorta, penyakit katup aorta, tindakan di aorta belum lama ini, atau aneurisma aorta torakal' }), c('Nyeri yang khas', 1, { k: 'Mendadak, sangat berat, atau seperti robek; di dada, punggung, atau perut' }), c('Pemeriksaan yang mencurigakan', 1, { k: 'Nadi hilang atau TDS kedua lengan berbeda, defisit neurologis fokal disertai nyeri, murmur regurgitasi aorta yang baru disertai nyeri, atau hipotensi/syok' })],
      nilai: n => (n > 1 ? { t: 'risiko tinggi, CT angiografi aorta', w: 2 } : n ? { t: 'risiko sedang, periksa D-dimer; CT angiografi bila >500 ng/mL', w: 1 } : { t: 'risiko rendah, cari penyebab lain dulu', w: 0 })
    },
    arti: ['0: risiko rendah', '1: risiko sedang, D-dimer. CT angiografi bila >500 ng/mL', '2–3: risiko tinggi, CT angiografi aorta'], ket: ['4,3% pasien diseksi aorta skornya 0, jadi skor 0 tidak menyingkirkan.', 'D-dimer tidak dipakai bila skornya 2–3.'], sumber: ['Rogers AM, dkk. Sensitivity of the aortic dissection detection risk score, a novel guideline-based tool for identification of acute aortic dissection at initial presentation: results from the international registry of acute aortic dissection. Circulation. 2011;123(20):2213-8. doi:10.1161/CIRCULATIONAHA.110.988568', 'Thokala P, dkk. Decision analytical modelling of strategies for investigating suspected acute aortic syndrome. Emerg Med J. 2024;41(12):728-735. doi:10.1136/emermed-2024-214222 (alur D-dimer)']
  },
  {
    kode: 'csrs', judul: 'Canadian Syncope Risk Score', kat: 'Pingsan, risiko kejadian serius 30 hari', kel: ['Jantung dan pembuluh', 'Saraf dan kesadaran'], kata: 'sinkop pingsan vasovagal aritmia', singkatan: 'TDS = tekanan darah sistolik; QTc = interval QT terkoreksi', untuk: 'Usia ≥16 tahun, sinkop ≤24 jam, penyebab serius belum ditemukan di IGD', ref: 'Thiruganasambandamoorthy V. CMAJ 2016;188:E289-98',
    isian: {
      nama: 'Canadian Syncope', maks: 11, wajib: true,
      butir: [
        c('Ada pencetus vasovagal', -1, { k: 'Mis. nyeri, takut, emosi, atau berdiri lama di tempat panas' }), c('Riwayat penyakit jantung', 1), c('TDS <90 atau >180 mmHg', 2), c('Troponin di atas persentil 99', 2), c('Aksis QRS kurang dari −30° atau >100°', 1), c('QRS >130 ms', 1), c('QTc >480 ms', 2),
        s('Diagnosis di IGD', ['sinkop vasovagal', -2], ['lainnya atau belum jelas', 0], ['sinkop kardiak', 2])],
      nilai: n => bila(n, [[4, 'risiko tinggi, kejadian serius 30 hari >12%', 2], [-1, 'risiko rendah sampai sedang, kejadian serius 30 hari 1–8%', 1], [-9, 'risiko sangat rendah, kejadian serius 30 hari <1%', 0]])
    },
    arti: ['−3 sampai −2: sangat rendah, <1%', '−1 sampai 3: rendah sampai sedang, 1–8%', '≥4: tinggi, >12%'], ket: ['Kejadian serius = meninggal, aritmia, infark, emboli paru, perdarahan, dan sejenisnya.', 'Tidak dipakai bila pingsannya lama, ada perubahan kesadaran menetap, kejang, atau trauma berat.'], sumber: ['Thiruganasambandamoorthy V, dkk. Development of the Canadian Syncope Risk Score to predict serious adverse events after emergency department assessment of syncope. CMAJ. 2016;188(12):E289-E298. doi:10.1503/cmaj.151469', 'Thiruganasambandamoorthy V, dkk. Multicenter Emergency Department Validation of the Canadian Syncope Risk Score. JAMA Intern Med. 2020;180(5):737-744. doi:10.1001/jamainternmed.2020.0288', 'Moussa BS, dkk. Assessment of Canadian Syncope Risk Score in the prediction of outcomes of patients with syncope at the Emergency Department of Suez Canal University: STROBE compliant. Medicine (Baltimore). 2022;101(25):e29287. doi:10.1097/MD.0000000000029287 (batas risiko)', 'Voigt RD, dkk. Prognostic accuracy of syncope clinical prediction rules in older adults in the emergency department. J Am Coll Emerg Physicians Open. 2022;3(5):e12820. doi:10.1002/emp2.12820 (poin)']
  },
  {
    kode: 'spesi', judul: 'sPESI (emboli paru)', kat: 'Risiko kematian emboli paru', kel: ['Jantung dan pembuluh', 'Paru'], kata: 'simplified pulmonary embolism severity index pe', singkatan: 'sPESI = simplified Pulmonary Embolism Severity Index; TDS = tekanan darah sistolik', untuk: 'Emboli paru yang sudah terbukti', ref: 'Jiménez D. Arch Intern Med 2010;170:1383-9',
    isian: {
      nama: 'sPESI', maks: 6, butir: [c('Usia >80 tahun', 1), c('Kanker', 1), c('Penyakit jantung atau paru kronik', 1), c('Nadi ≥110 x/menit', 1), c('TDS <100 mmHg', 1), c('SaO2 <90%', 1)],
      nilai: n => (n ? { t: 'bukan risiko rendah, mortalitas 30 hari 10,9%', w: 2 } : { t: 'risiko rendah, mortalitas 30 hari 1,0%', w: 0 })
    },
    arti: ['0: risiko rendah, mortalitas 30 hari 1,0%', '≥1: bukan risiko rendah, 10,9%'], ket: ['Dipakai sesudah diagnosis tegak. Untuk mencari emboli paru pakai Wells dan PERC.'], lihat: [['#kartu-wellspe', 'Wells PE'], ['#kartu-perc', 'PERC']], sumber: ['Jiménez D, dkk. Simplification of the pulmonary embolism severity index for prognostication in patients with acute symptomatic pulmonary embolism. Arch Intern Med. 2010;170(15):1383-9. doi:10.1001/archinternmed.2010.199', 'Roy PM, dkk. Triaging acute pulmonary embolism for home treatment by Hestia or simplified PESI criteria: the HOME-PE randomized trial. Eur Heart J. 2021;42(33):3146-3157. doi:10.1093/eurheartj/ehab373 (butir)']
  },
  {
    kode: 'padua', judul: 'Padua (pencegahan trombosis)', kat: 'Pasien rawat inap nonbedah, perlu profilaksis VTE atau tidak', kel: ['Jantung dan pembuluh', 'ICU dan bangsal'], kata: 'vte dvt tromboprofilaksis heparin profilaksis bangsal', singkatan: 'VTE = tromboemboli vena (DVT dan emboli paru); IMT = indeks massa tubuh', untuk: 'Pasien rawat inap penyakit dalam', ref: 'Barbar S. J Thromb Haemost 2010;8:2450-7',
    isian: {
      nama: 'Padua', maks: 20,
      butir: [c('Kanker aktif', 3), c('Pernah VTE', 3, { k: 'Tidak termasuk trombosis vena superfisial' }), c('Imobilitas', 3, { k: 'Tirah baring, hanya ke kamar mandi, ≥3 hari' }), c('Trombofilia yang sudah diketahui', 3), c('Trauma atau operasi ≤1 bulan', 2), c('Usia ≥70 tahun', 1), c('Gagal jantung atau gagal napas', 1), c('Infark miokard atau stroke iskemik akut', 1), c('Infeksi akut atau penyakit reumatologis', 1), c('IMT ≥30', 1), c('Sedang terapi hormon', 1)],
      nilai: n => (n >= 4 ? { t: 'risiko VTE tinggi, beri tromboprofilaksis bila risiko perdarahannya rendah', w: 2 } : { t: 'risiko VTE rendah', w: 0 })
    },
    arti: ['≥4: risiko tinggi, VTE 11,0% dalam 90 hari bila tanpa profilaksis', '<4: risiko rendah, 0,3%'], ket: ['Nilai juga risiko perdarahannya sebelum memberi antikoagulan.'], sumber: ['Barbar S, dkk. A risk assessment model for the identification of hospitalized medical patients at risk for venous thromboembolism: the Padua Prediction Score. J Thromb Haemost. 2010;8(11):2450-7. doi:10.1111/j.1538-7836.2010.04044.x', 'Zhou H, dkk. Assessment of the Risk of Venous Thromboembolism in Medical Inpatients using the Padua Prediction Score and Caprini Risk Assessment Model. J Atheroscler Thromb. 2018;25(11):1091-1104. doi:10.5551/jat.43653 (poin dan batas)']
  },

  /* ---------- Saraf dan kesadaran ---------- */
  {
    kode: 'ich', judul: 'ICH score', kat: 'Prognosis perdarahan intraserebral', kel: ['Saraf dan kesadaran'], kata: 'stroke perdarahan hemoragik mortalitas volume', singkatan: 'ICH = intracerebral hemorrhage, perdarahan intraserebral', untuk: 'Stroke perdarahan yang sudah di-CT', ref: 'Hemphill JC. Stroke 2001;32:891-7',
    isian: {
      nama: 'ICH', maks: 6, wajib: true, butir: [s('GCS', ['13–15', 0], ['5–12', 1], ['3–4', 2]), c('Volume ≥30 mL', 1, { k: 'Panjang x lebar x tinggi / 2, dalam cm' }), c('Ada perdarahan intraventrikel', 1), c('Letaknya infratentorial', 1, { k: 'Batang otak atau serebelum' }), c('Usia ≥80 tahun', 1)],
      nilai: n => ({ t: 'perkiraan mortalitas 30 hari ' + [0, 13, 26, 72, 97, 100, 100][n] + '%', w: n >= 3 ? 2 : n ? 1 : 0 })
    },
    artiUntuk: 'perkiraan mortalitas 30 hari', arti: ['0: 0% | 1: 13% | 2: 26%', '3: 72% | 4: 97% | 5–6: 100%'], ket: ['Jangan dipakai sendirian untuk membatasi terapi.', 'Mortalitas sebenarnya di ICU Spanyol (336 pasien): 10% (skor 0), 22% (1), 43% (2), 66% (3), 85% (4), 86% (5).'], lihat: [['#alat-stroke', 'Lokasi stroke']], sumber: ['Hemphill JC, dkk. The ICH score: a simple, reliable grading scale for intracerebral hemorrhage. Stroke. 2001;32(4):891-7. doi:10.1161/01.str.32.4.891', 'Rodríguez-Fernández S, dkk. Validation of the ICH score in patients with spontaneous intracerebral haemorrhage admitted to the intensive care unit in Southern Spain. BMJ Open. 2018;8(8):e021719. doi:10.1136/bmjopen-2018-021719 (angka perkiraan dan yang diamati)']
  },
  {
    kode: 'hunt-hess', tanpaPoin: true, judul: 'Hunt-Hess dan WFNS', kat: 'Derajat perdarahan subaraknoid', kel: ['Saraf dan kesadaran'], kata: 'subarachnoid psa sah aneurisma', singkatan: 'WFNS = World Federation of Neurological Surgeons; PSA = perdarahan subaraknoid', untuk: 'PSA karena aneurisma', ref: 'Hunt WE. J Neurosurg 1968;28:14-20; WFNS 1988',
    isian: {
      nama: 'Hunt-Hess dan WFNS', satuan: 'derajat', kosong: 'Pilih salah satu atau keduanya.',
      butir: [
        tegak(Object.assign(s('Hunt-Hess', ['I: tanpa gejala, atau nyeri kepala dan kaku kuduk ringan', 1], ['II: nyeri kepala sedang sampai berat, kaku kuduk, tanpa defisit selain saraf kranial', 2], ['III: mengantuk, bingung, atau defisit fokal ringan', 3], ['IV: stupor, atau hemiparesis sedang sampai berat', 4], ['V: koma, deserebrasi', 5]), { boleh: true })),
        tegak(Object.assign(s('WFNS', ['I: GCS 15', 1], ['II: GCS 13–14, tanpa defisit motorik', 2], ['III: GCS 13–14, dengan defisit motorik', 3], ['IV: GCS 7–12', 4], ['V: GCS 3–6', 5]), { boleh: true }))],
      nilai(n, v, p) { const R = ['', 'I', 'II', 'III', 'IV', 'V'], t = [p[0] ? 'Hunt-Hess ' + R[p[0]] : '', p[1] ? 'WFNS ' + R[p[1]] : ''].filter(Boolean).join(', '), m = Math.max(p[0], p[1]); return { v: t, t: m >= 4 ? 'derajat buruk' : 'derajat baik', w: m >= 4 ? 2 : m === 3 ? 1 : 0 }; },
      tulis: (n, v, t, r) => r.v
    },
    arti: ['I–III: derajat baik', 'IV–V: derajat buruk'], ket: ['Nilai sesudah kejang dan hidrosefalus ditangani, karena keduanya bisa membuat kesadaran tampak lebih buruk.'], lihat: [['#kartu-ottawa-sah', 'Ottawa SAH']], sumber: ['Hunt WE, dkk. Surgical risk as related to time of intervention in the repair of intracranial aneurysms. J Neurosurg. 1968;28(1):14-20. doi:10.3171/jns.1968.28.1.0014', 'Diringer MN. Management of aneurysmal subarachnoid hemorrhage. Crit Care Med. 2009;37(2):432-40. doi:10.1097/CCM.0b013e318195865a', 'Claassen J, dkk. Spontaneous subarachnoid haemorrhage. Lancet. 2022;400(10355):846-862. doi:10.1016/S0140-6736(22)00938-2']
  },
  {
    kode: 'ottawa-sah', judul: 'Ottawa SAH (nyeri kepala)', kat: 'Nyeri kepala mendadak, perlu mencari PSA atau tidak', kel: ['Saraf dan kesadaran'], kata: 'subarachnoid thunderclap nyeri kepala hebat ct', singkatan: 'SAH atau PSA = perdarahan subaraknoid', untuk: 'Usia ≥16 tahun, sadar penuh, nyeri kepala baru yang memuncak dalam 1 jam', ref: 'Perry JJ. JAMA 2013;310:1248-55',
    isian: {
      nama: 'Ottawa SAH', satuan: 'kriteria', aturan: true, syarat: ['Bukan untuk nyeri kepala karena trauma, atau bila ada defisit neurologis baru, riwayat aneurisma, PSA, tumor otak, atau nyeri kepala yang sering berulang.'],
      butir: [ya('Usia ≥40 tahun'), ya('Nyeri atau kaku leher'), ya('Pingsan yang disaksikan'), ya('Mulai saat aktivitas berat'), ya('Langsung memuncak', 'Thunderclap, terasa paling hebat seketika itu juga'), ya('Leher terbatas ditekuk saat diperiksa')],
      nilai: n => (n ? { t: 'PSA belum bisa disingkirkan, CT kepala', w: 2 } : { t: 'PSA tersingkir menurut aturan ini', w: 0 }), tulis: (n, v, t) => 'Ottawa SAH: ' + (n ? n + ' kriteria positif' : 'semua negatif') + ', ' + t
    },
    arti: ['Ada satu saja: CT kepala untuk mencari PSA', 'Tidak ada satu pun: PSA tersingkir'], ket: ['Sensitivitas 100%, spesifisitas 15,3%. Gunanya menyingkirkan, bukan menegakkan.'], lihat: [['#kartu-hunt-hess', 'Hunt-Hess dan WFNS']], sumber: ['Perry JJ, dkk. Clinical decision rules to rule out subarachnoid hemorrhage for acute headache. JAMA. 2013;310(12):1248-55. doi:10.1001/jama.2013.278018', 'Claassen J, dkk. Spontaneous subarachnoid haemorrhage. Lancet. 2022;400(10355):846-862. doi:10.1016/S0140-6736(22)00938-2 (pasien yang tidak boleh dinilai dengan aturan ini)']
  },
  {
    kode: 'abcd2', judul: 'ABCD2 (TIA)', kat: 'Risiko stroke sesudah TIA', kel: ['Saraf dan kesadaran'], kata: 'transient ischemic attack stroke ringan', singkatan: 'ABCD2 = Age, Blood pressure, Clinical, Duration, Diabetes; TIA = serangan iskemik sepintas', untuk: 'TIA', ref: 'Johnston SC. Lancet 2007;369:283-92',
    isian: {
      nama: 'ABCD2', maks: 7, wajib: true, butir: [c('Usia ≥60 tahun', 1), c('TD ≥140/90 mmHg saat pertama diperiksa', 1), s('Gejala', ['lainnya', 0], ['bicara terganggu, tanpa lemah', 1], ['lemah satu sisi', 2]), s('Lamanya', ['<10 menit', 0], ['10–59 menit', 1], ['≥60 menit', 2]), c('Diabetes', 1)],
      nilai: n => bila(n, [[6, 'risiko stroke dalam 2 hari 8,1%', 2], [4, 'risiko stroke dalam 2 hari 4,1%', 1], [0, 'risiko stroke dalam 2 hari 1,0%', 0]])
    },
    artiUntuk: 'risiko stroke dalam 2 hari', arti: ['0–3: 1,0% | 4–5: 4,1% | 6–7: 8,1%'], ket: ['Skor ini tidak menilai penyebabnya, jadi EKG dan pemeriksaan pembuluh leher tetap perlu walau skornya rendah.'], lihat: [['#kartu-nihss', 'NIHSS']], sumber: ['Johnston SC, dkk. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet. 2007;369(9558):283-92. doi:10.1016/S0140-6736(07)60150-0']
  },
  {
    kode: 'siriraj', judul: 'Siriraj', kat: 'Perkiraan jenis stroke selama CT belum bisa', kel: ['Saraf dan kesadaran'], kata: 'stroke perdarahan infark hemoragik iskemik', singkatan: 'TDD = tekanan darah diastolik', untuk: 'Stroke supratentorial, hanya bila CT belum bisa dilakukan', ref: 'Poungvarin N. BMJ 1991;302:1565-7',
    isian: {
      nama: 'Siriraj', satuan: '', wajib: true, syarat: ['Bukan pengganti CT. Jangan dipakai untuk memulai trombolitik, antiplatelet, atau antikoagulan.'],
      butir: [s('Kesadaran', ['sadar penuh', 0], ['mengantuk atau stupor', 2.5], ['koma', 5]), c('Nyeri kepala dalam 2 jam pertama', 2), c('Muntah', 2), c('Diabetes, angina, atau klaudikasio', -3, { k: 'Penanda ateroma, cukup salah satu' }), a('TDD', 'mmHg', 20, 200, { poin: n => n * 0.1 })],
      total: (v, p) => p.reduce((x, y) => x + y, 0) - 12,
      nilai: n => (n > 1 ? { t: 'mengarah ke perdarahan', w: 2 } : n < -1 ? { t: 'mengarah ke infark', w: 1 } : { t: 'belum bisa dibedakan', w: 1 })
    },
    kriteria: ['*Rumus*', '(2,5 x kesadaran) + (2 x muntah) + (2 x nyeri kepala) + (0,1 x TDD) − (3 x ateroma) − 12', '- Kesadaran: sadar 0 | mengantuk atau stupor 1 | koma 2', '- Muntah, nyeri kepala dalam 2 jam, ateroma (diabetes, angina, klaudikasio): tidak 0 | ya 1'],
    arti: ['>1: mengarah ke perdarahan', '−1 sampai 1: belum bisa dibedakan', '<−1: mengarah ke infark'],
    ket: ['Gabungan banyak penelitian: untuk perdarahan, sensitivitas hanya 65% dan spesifisitas 88%. Penulisnya menyimpulkan skor ini belum cukup akurat, dan menganjurkan CT.'], lihat: [['#kartu-nihss', 'NIHSS'], ['#alat-stroke', 'Lokasi stroke']], sumber: ['Poungvarin N, dkk. Siriraj stroke score and validation study to distinguish supratentorial intracerebral haemorrhage from infarction. BMJ. 1991;302(6792):1565-7. doi:10.1136/bmj.302.6792.1565', 'Amin HH, dkk. Validation of Siriraj Stroke Scoring System in the Clinical Differentiation of Stroke Sub-types in a resource-limited Setting. Niger Med J. 2024;65(6):995-1007. doi:10.60787/nmj.v65i6.595 (nilai tiap butir)', 'Mwita CC, dkk. Accuracy of clinical stroke scores for distinguishing stroke subtypes in resource poor settings: A systematic review of diagnostic test accuracy. J Neurosci Rural Pract. 2014;5(4):330-9. doi:10.4103/0976-3147.139966 (akurasi gabungan)']
  },
  {
    kode: 'four', judul: 'FOUR (pasien terintubasi)', kat: 'Kesadaran bila GCS sulit dinilai', kel: ['Saraf dan kesadaran', 'ICU dan bangsal'], kata: 'full outline of unresponsiveness koma intubasi batang otak', singkatan: 'FOUR = Full Outline of UnResponsiveness; E = mata, M = motorik, B = batang otak, R = napas', untuk: 'Pasien tidak sadar, terutama yang diintubasi', ref: 'Wijdicks EF. Ann Neurol 2005;58:585-93',
    isian: {
      nama: 'FOUR', maks: 16, wajib: true,
      butir: [
        tegak(s('Mata (E)', ['terbuka, mengikuti gerak atau berkedip bila diminta', 4], ['terbuka, tidak mengikuti', 3], ['tertutup, membuka dengan suara keras', 2], ['tertutup, membuka dengan nyeri', 1], ['tetap tertutup', 0])), tegak(s('Motorik (M)', ['bisa acungkan jempol, kepal, atau tanda damai', 4], ['melokalisasi nyeri', 3], ['fleksi terhadap nyeri', 2], ['ekstensi terhadap nyeri', 1], ['tidak ada, atau mioklonus seluruh badan', 0])),
        tegak(s('Batang otak (B)', ['refleks pupil dan kornea ada', 4], ['satu pupil lebar dan tidak bereaksi', 3], ['refleks pupil atau kornea hilang', 2], ['refleks pupil dan kornea hilang', 1], ['pupil, kornea, dan batuk hilang', 0])),
        tegak(s('Napas (R)', ['tidak diintubasi, teratur', 4], ['tidak diintubasi, Cheyne-Stokes', 3], ['tidak diintubasi, tidak teratur', 2], ['diintubasi, napas melebihi ventilator', 1], ['diintubasi, napas hanya dari ventilator, atau apnea', 0]))],
      nilai: n => ({ t: 'makin rendah makin berat', w: n === 16 ? 0 : n ? 1 : 2 }), tulis: (n, v) => 'FOUR E' + (4 - v[0]) + ' M' + (4 - v[1]) + ' B' + (4 - v[2]) + ' R' + (4 - v[3]) + ' (' + n + '/16)'
    },
    arti: ['0–16, makin rendah makin berat'], ket: ['Skor 0 perlu dilanjutkan dengan pemeriksaan kematian batang otak, bukan langsung disimpulkan.'], lihat: [['#kartu-gcs', 'GCS']], sumber: ['Wijdicks EF, dkk. Validation of a new coma scale: The FOUR score. Ann Neurol. 2005;58(4):585-93. doi:10.1002/ana.20611', 'Foo CC, dkk. The Relationship of the FOUR Score to Patient Outcome: A Systematic Review. J Neurotrauma. 2019;36(17):2469-2483. doi:10.1089/neu.2018.6243 (tabel poin)']
  },

  /* ---------- Paru ---------- */
  {
    kode: 'psi', judul: 'PSI/PORT (pneumonia)', kat: 'Berat pneumonia komunitas, rawat atau pulang', kel: ['Paru', 'Infeksi dan sepsis'], kata: 'pneumonia severity index cap rawat inap', singkatan: 'PSI = Pneumonia Severity Index; BUN = blood urea nitrogen (ureum dibagi 2,14); TDS = tekanan darah sistolik', untuk: 'Pneumonia komunitas pada dewasa', ref: 'Fine MJ. N Engl J Med 1997;336:243-50',
    isian: {
      nama: 'PSI', satuan: 'poin', wajib: true,
      butir: [
        a('Usia', 'tahun', 18, 120, { p: '1 per tahun', poin: n => n }), s('Kelamin', ['laki-laki', 0], ['perempuan', -10]), c('Tinggal di panti wreda', 10),
        c('Keganasan', 30, { g: 'Penyakit lain' }), c('Penyakit hati', 20), c('Gagal jantung', 10), c('Penyakit serebrovaskular', 10), c('Penyakit ginjal', 10),
        c('Kesadaran berubah', 20, { g: 'Pemeriksaan' }), c('RR ≥30 x/menit', 20), c('TDS <90 mmHg', 20), c('Suhu <35 atau ≥40°C', 15), c('Nadi ≥125 x/menit', 10),
        c('pH arteri <7,35', 30, { g: 'Lab dan foto' }), c('BUN ≥30 mg/dL (ureum ≥64 mg/dL)', 20), c('Natrium <130 mmol/L', 20), c('Glukosa ≥250 mg/dL', 10), c('Hematokrit <30%', 10), c('PaO2 <60 mmHg atau SpO2 <90%', 10), c('Efusi pleura', 10)],
      nilai(n, v) {
        const k = v[0] <= 50 && !v.slice(3, 13).some(Boolean) ? 0 : n <= 70 ? 1 : n <= 90 ? 2 : n <= 130 ? 3 : 4;
        return { v: 'Kelas ' + ['I', 'II', 'III', 'IV', 'V'][k], t: 'mortalitas 30 hari ' + ['0,1–0,4%', '0,6–0,7%', '0,9–2,8%', '8–9%', '27–31%'][k] + ', ' + (k < 2 ? 'rawat jalan bisa dipertimbangkan' : k === 2 ? 'rawat singkat atau rawat jalan dengan pengawasan' : 'rawat inap'), r: n + ' poin.', w: k < 2 ? 0 : k === 2 ? 1 : 2 };
      },
      tulis: (n, v, t, r) => 'PSI ' + r.v.toLowerCase().replace(/ (\w+)$/, x => x.toUpperCase()) + ', ' + n + ' poin (' + t + ')'
    },
    arti: ['Kelas I (≤50 tahun, tanpa penyakit lain, pemeriksaan normal): mortalitas 0,1–0,4%', 'II (≤70 poin): 0,6–0,7%', 'III (71–90): 0,9–2,8%', 'IV (91–130): 8–9%', 'V (>130): 27–31%'], ket: ['Usia sangat menentukan, jadi berat pada pasien muda bisa tampak ringan.', 'Keadaan sosial, bisa minum obat atau tidak, dan kebutuhan oksigen tetap dipertimbangkan.'], lihat: [['#kartu-curb65', 'CURB-65']],
    sumber: ['Fine MJ, dkk. A prediction rule to identify low-risk patients with community-acquired pneumonia. N Engl J Med. 1997;336(4):243-50. doi:10.1056/NEJM199701233360402', 'Liang SY. Sepsis and Other Infectious Disease Emergencies in the Elderly. Emerg Med Clin North Am. 2016;34(3):501-22. doi:10.1016/j.emc.2016.04.005 (tabel poin)', 'MSD Manual Professional. Risk Stratification for Community-Acquired Pneumonia (tabel).']
  },
  {
    kode: 'rox', judul: 'Indeks ROX (HFNC)', kat: 'HFNC berhasil atau perlu intubasi', kel: ['Paru', 'ICU dan bangsal'], kata: 'high flow nasal cannula gagal napas intubasi', singkatan: 'HFNC = high-flow nasal cannula; FiO2 = fraksi oksigen', untuk: 'Gagal napas hipoksemia dengan HFNC', ref: 'Roca O. Am J Respir Crit Care Med 2019;199:1368-76',
    isian: {
      nama: 'ROX', satuan: '', wajib: true, butir: [a('SpO2', '%', 50, 100), a('FiO2', '%', 21, 100), a('RR', 'x/menit', 5, 80), s('Lama HFNC', ['2 jam', 0], ['6 jam', 0], ['12 jam', 0])],
      total: v => Math.round(v[0] / (v[1] / 100) / v[2] * 100) / 100,
      nilai(n, v) { const b = [2.85, 3.47, 3.85][v[3]]; return n >= 4.88 ? { t: 'risiko intubasi lebih rendah, lanjutkan dan nilai ulang', w: 0 } : n < b ? { t: 'berisiko gagal HFNC, siapkan intubasi', r: 'Batas gagal jam ke-' + [2, 6, 12][v[3]] + ': <' + des(b) + '.', w: 2 } : { t: 'belum pasti, nilai ulang lebih sering', r: 'Batas gagal jam ke-' + [2, 6, 12][v[3]] + ': <' + des(b) + '.', w: 1 }; },
      tulis: (n, v, t) => 'Indeks ROX ' + des(n) + ', HFNC ' + [2, 6, 12][v[3]] + ' jam (' + t + ')'
    },
    kriteria: ['*Rumus*', '(SpO2 / FiO2) / RR', 'Contoh: SpO2 92%, FiO2 0,6, RR 30 = 5,11'],
    arti: ['≥4,88 pada jam ke-2, 6, atau 12: risiko intubasi lebih rendah', 'Berisiko gagal: <2,85 (jam ke-2), <3,47 (jam ke-6), <3,85 (jam ke-12)'], ket: ['Diteliti pada gagal napas karena pneumonia. Jangan menunda intubasi hanya karena angkanya masih baik.'], sumber: ['Roca O, dkk. An Index Combining Respiratory Rate and Oxygenation to Predict Outcome of Nasal High-Flow Therapy. Am J Respir Crit Care Med. 2019;199(11):1368-1376. doi:10.1164/rccm.201803-0589OC', 'Lemiale V, dkk. Performance of the ROX index to predict intubation in immunocompromised patients receiving high-flow nasal cannula for acute respiratory failure. Ann Intensive Care. 2021;11(1):17. doi:10.1186/s13613-021-00801-z (rumus)']
  },

  /* ---------- ICU dan bangsal ---------- */
  {
    kode: 'rass', judul: 'RASS (sedasi)', kat: 'Gelisah dan sedasi di ICU', kel: ['ICU dan bangsal'], kata: 'richmond agitation sedation ventilator agitasi', singkatan: 'RASS = Richmond Agitation-Sedation Scale', untuk: 'Pasien ICU, dengan atau tanpa ventilator', ref: 'Sessler CN. Am J Respir Crit Care Med 2002;166:1338-44',
    isian: {
      nama: 'RASS', satuan: '', wajib: true,
      butir: [tegak(s('Keadaan', ['menyerang, membahayakan petugas', 4], ['sangat gelisah: menarik selang atau agresif', 3], ['gelisah: sering bergerak tanpa tujuan, atau melawan ventilator', 2], ['cemas, tapi tidak agresif', 1], ['sadar dan tenang', 0], ['mengantuk: bangun dengan suara, kontak mata >10 detik', -1], ['sedasi ringan: bangun sebentar dengan suara, kontak mata <10 detik', -2], ['sedasi sedang: bergerak bila dipanggil, tanpa kontak mata', -3], ['sedasi dalam: hanya bergerak bila dirangsang fisik', -4], ['tidak bangun dengan suara maupun rangsang fisik', -5]))],
      nilai: n => ({ v: (n > 0 ? '+' : '') + n, t: ['menyerang', 'sangat gelisah', 'gelisah', 'cemas', 'sadar dan tenang', 'mengantuk', 'sedasi ringan', 'sedasi sedang', 'sedasi dalam', 'tidak bisa dibangunkan'][4 - n], w: n ? 1 : 0 }), tulis: (n, v, t) => 'RASS ' + (n > 0 ? '+' : '') + n + ' (' + t + ')'
    },
    arti: [], ket: ['Amati dulu, lalu panggil, baru beri rangsang fisik.'], lihat: [['#kartu-cpot', 'CPOT (nyeri)']], sumber: ['Sessler CN, dkk. The Richmond Agitation-Sedation Scale: validity and reliability in adult intensive care unit patients. Am J Respir Crit Care Med. 2002;166(10):1338-44. doi:10.1164/rccm.2107138', 'Hoshino H, dkk. Development of the Japanese version of the State Behavioral Scale for critically ill children. Acute Med Surg. 2019;6(2):101-108. doi:10.1002/ams2.379 (isi tabel)']
  },
  {
    kode: 'cpot', judul: 'CPOT (nyeri ICU)', kat: 'Nyeri pada pasien yang tidak bisa bicara', kel: ['ICU dan bangsal'], kata: 'critical care pain observation tool nyeri ventilator intubasi', singkatan: 'CPOT = Critical-Care Pain Observation Tool', untuk: 'Dewasa di ICU yang tidak bisa menyebutkan nyerinya', ref: 'Gélinas C. Am J Crit Care 2006;15:420-7',
    isian: {
      nama: 'CPOT', maks: 8, wajib: true,
      butir: [s('Wajah', ['rileks', 0], ['tegang', 1], ['meringis', 2]), s('Gerakan badan', ['tidak ada atau posisi biasa', 0], ['melindungi bagian yang nyeri', 1], ['gelisah', 2]), s('Ketegangan otot', ['rileks', 0], ['tegang, kaku', 1], ['sangat tegang atau kaku', 2]), s('Ventilator, atau suara bila tidak diintubasi', ['mengikuti ventilator, atau bicara biasa', 0], ['batuk tapi masih toleran, atau mengerang', 1], ['melawan ventilator, atau menangis', 2])],
      nilai: n => (n > 2 ? { t: 'ada nyeri, tangani lalu nilai ulang', w: 2 } : { t: 'nyeri tidak tampak bermakna', w: 0 })
    },
    arti: ['>2: ada nyeri'], ket: ['Kurang bisa dipakai bila pasien lumpuh karena obat pelumpuh otot atau sedasi sangat dalam.'], lihat: [['#kartu-rass', 'RASS (sedasi)']], sumber: ['Gélinas C, dkk. Validation of the critical-care pain observation tool in adult patients. Am J Crit Care. 2006;15(4):420-7. PMID 16823021', 'Afenigus AD. Evaluating pain in non-verbal critical care patients: a narrative review of the critical care pain observation tool and Its clinical applications. Front Pain Res (Lausanne). 2024;5:1481085. doi:10.3389/fpain.2024.1481085 (tabel poin)', 'Marques R, dkk. Validation Testing of the European Portuguese Critical-Care Pain Observation Tool. Healthcare (Basel). 2022;10(6). doi:10.3390/healthcare10061075 (batas >2)']
  },

  /* ---------- Infeksi dan sepsis ---------- */
  {
    kode: 'sirs', judul: 'SIRS', kat: 'Tanda peradangan sistemik', kel: ['Infeksi dan sepsis', 'ICU dan bangsal'], kata: 'systemic inflammatory response syndrome sepsis', singkatan: 'SIRS = systemic inflammatory response syndrome', untuk: 'Skrining sepsis dewasa', ref: 'Bone RC. Chest 1992;101:1644-55',
    isian: {
      nama: 'SIRS', maks: 4, butir: [c('Suhu >38 atau <36°C', 1), c('Nadi >90 x/menit', 1), c('RR >20 x/menit, atau PaCO2 <32 mmHg', 1), c('Leukosit >12.000 atau <4.000/µL, atau batang >10%', 1)],
      nilai: n => (n >= 2 ? { t: 'SIRS terpenuhi, cari sumber infeksi dan tanda gangguan organ', w: 2 } : { t: 'SIRS belum terpenuhi', w: 0 })
    },
    arti: ['≥2: SIRS terpenuhi'], ket: ['Tidak spesifik: trauma, pankreatitis, dan pascaoperasi juga bisa positif.', 'Bukan lagi definisi sepsis, tapi masih boleh dipakai untuk skrining.'], lihat: [['#kartu-sofa', 'SOFA'], ['#alat-ttv', 'NEWS2 dan qSOFA']], sumber: ['Bone RC, dkk. Definitions for sepsis and organ failure and guidelines for the use of innovative therapies in sepsis. The ACCP/SCCM Consensus Conference Committee. American College of Chest Physicians/Society of Critical Care Medicine. Chest. 1992;101(6):1644-55. doi:10.1378/chest.101.6.1644', 'Heydari F, dkk. Predictive performance of qSOFA in confirmed COVID-19 patients presenting to the emergency department. Tzu Chi Med J. 2023;35(2):182-187. doi:10.4103/tcmj.tcmj_132_22 (batas tiap kriteria)']
  },
  {
    kode: 'dic', judul: 'DIC (ISTH)', kat: 'Koagulasi intravaskular diseminata', kel: ['Infeksi dan sepsis', 'ICU dan bangsal', 'Kandungan'], kata: 'disseminated intravascular coagulation koagulopati sepsis d-dimer fibrinogen', singkatan: 'DIC = koagulasi intravaskular diseminata; ISTH = International Society on Thrombosis and Haemostasis; PT = waktu protrombin; FDP = produk degradasi fibrin', untuk: 'Hanya bila ada penyakit yang bisa menyebabkan DIC, mis. sepsis, trauma, keganasan, atau komplikasi kehamilan', ref: 'Taylor FB. Thromb Haemost 2001;86:1327-30',
    isian: {
      nama: 'DIC ISTH', maks: 8, wajib: true, butir: [s('Trombosit (x10³/µL)', ['≥100', 0], ['50–99', 1], ['<50', 2]), s('D-dimer atau FDP', ['tidak naik', 0], ['naik sedang', 2], ['naik tinggi', 3]), s('PT memanjang', ['<3 detik', 0], ['3 sampai <6 detik', 1], ['≥6 detik', 2]), s('Fibrinogen', ['≥100 mg/dL', 0], ['<100 mg/dL', 1])],
      nilai: n => (n >= 5 ? { t: 'sesuai DIC overt', w: 2 } : { t: 'belum memenuhi DIC overt, ulangi berkala', w: n ? 1 : 0 })
    },
    arti: ['≥5: sesuai DIC overt (nyata)', '<5: belum memenuhi, ulangi berkala'], ket: ['Batas D-dimer "sedang" dan "tinggi" mengikuti lab masing-masing.'], sumber: ['Taylor FB, dkk. Towards definition, clinical and laboratory criteria, and a scoring system for disseminated intravascular coagulation. Thromb Haemost. 2001;86(5):1327-30. PMID 11816725', 'Iba T, dkk. The pathophysiology, diagnosis, and management of sepsis-associated disseminated intravascular coagulation. J Intensive Care. 2023;11(1):24. doi:10.1186/s40560-023-00672-5 (tabel poin)']
  },
  {
    kode: 'nelwan', judul: 'Skor Nelwan (demam tifoid)', kat: 'Demam tifoid dewasa', kel: ['Infeksi dan sepsis'], kata: 'tifus typhoid', singkatan: '', untuk: 'Dewasa dengan dugaan demam tifoid', ref: 'PNPK Demam Tifoid Dewasa (KMK 875/2026)',
    isian: {
      nama: 'Nelwan', maks: 20,
      butir: [s('Demam', ['tidak', 0], ['≤1 minggu', 1], ['>1 minggu', 2]), c('Sakit kepala', 1), c('Kelemahan', 1), c('Mual', 1), c('Sakit perut', 1), c('Anoreksia', 1), c('Muntah', 1), c('Gangguan pola BAB', 1), c('Insomnia', 1), c('Hepatomegali', 1), c('Splenomegali', 1), c('Bradikardia relatif', 2), c('Lidah tifoid', 2), c('Melena', 2), c('Kesadaran terganggu', 2)],
      nilai: n => bila(n, [[10, 'nilai diagnostik tinggi untuk demam tifoid', 2], [0, 'belum mendukung, nilai ulang bersama pemeriksaan lain', 0]])
    },
    arti: ['≥10: nilai diagnostik tinggi untuk demam tifoid'], ket: ['Dari penelitian pada pasien dewasa di Indonesia. Skor tinggi mendukung diagnosis klinis, tidak menggantikan kultur darah.'], sumber: ['Kemenkes RI. PNPK Tata Laksana Demam Tifoid pada Dewasa. KMK HK.01.07/MENKES/875/2026, tabel 4, hal 27–28.']
  },
  {
    kode: 'faine', judul: 'Faine modifikasi (leptospirosis)', kat: 'Diagnosis leptospirosis', kel: ['Infeksi dan sepsis'], kata: 'leptospira banjir weil ikterus', singkatan: 'PCR = pemeriksaan DNA kuman; SAT, MAT = uji aglutinasi slide dan mikroskopik', untuk: 'Demam akut yang dicurigai leptospirosis', ref: 'Bandara K. BMC Infect Dis 2016;16:446 (Faine modifikasi 2012)',
    isian: {
      nama: 'Faine modifikasi', satuan: 'poin',
      butir: [
        c('Nyeri kepala', 2, { g: 'A. Gejala' }), Object.assign(s('Demam', ['tidak', 0], ['≤39°C', 2], ['>39°C', 4]), { awal: 0 }), c('Mata merah tanpa kotoran', 4, { k: 'Injeksi konjungtiva' }), c('Kaku kuduk', 4), c('Nyeri otot', 4), c('Ikterus', 1), c('Albuminuria, atau ureum dan kreatinin naik', 2), c('Batuk darah atau sesak', 2),
        c('Hujan atau banjir', 5, { g: 'B. Riwayat pajanan' }), c('Kontak dengan lingkungan tercemar', 4, { k: 'Mis. air banjir, sawah, selokan' }), c('Kontak dengan hewan', 1),
        c('PCR positif', 25, { g: 'C. Laboratorium' }), tegak(Object.assign(s('Serologi', ['tidak ada, atau negatif', 0], ['IgM ELISA, SAT, tes cepat, atau MAT sekali dengan titer tinggi', 15], ['MAT naik pada dua sampel', 25]), { awal: 0 }))],
      total: (v, p) => p.reduce((x, y) => x + y, 0) - (v[2] && v[3] && v[4] ? 2 : 0),
      nilai(n, v, p) { const ab = n - p[11] - p[12]; return ab >= 26 || (n > ab && n >= 25) ? { t: 'diagnosis presumtif leptospirosis', w: 2 } : n >= 20 ? { t: 'mungkin leptospirosis', w: 1 } : { t: 'belum mendukung leptospirosis', w: 0 }; }
    },
    arti: ['A + B ≥26, atau A + B + C ≥25: diagnosis presumtif', '20–25: mungkin', 'Kultur positif: pasti'], ket: ['Mata merah, kaku kuduk, dan nyeri otot sekaligus dihitung 10, bukan 12.', 'Serologi sering masih negatif di minggu pertama.'], sumber: ['Bandara K, dkk. Utility of modified Faine’s criteria in diagnosis of leptospirosis. BMC Infect Dis. 2016;16(1):446. doi:10.1186/s12879-016-1791-9']
  },
  {
    kode: 'ablett', tanpaPoin: true, judul: 'Ablett (tetanus)', kat: 'Derajat berat tetanus', kel: ['Infeksi dan sepsis', 'ICU dan bangsal'], kata: 'tetanus trismus spasme opistotonus otonom', singkatan: 'RR = laju napas', untuk: 'Tetanus', ref: 'Srigley JA. CMAJ 2011;183:1045-8 (klasifikasi Ablett)',
    isian: {
      nama: 'Ablett', satuan: 'derajat', wajib: true,
      butir: [tegak(s('Keadaan', ['I: trismus ringan sampai sedang, badan kaku, tanpa spasme, tanpa gangguan napas', 1], ['II: trismus sedang, kaku jelas, spasme singkat, RR >30, disfagia ringan', 2], ['III: trismus berat, spasme lama, RR >40 atau apnea, disfagia berat, nadi >120', 3], ['IV: derajat III dengan gangguan otonom berat (TD dan nadi naik turun)', 4]))],
      nilai: n => ({ v: 'Derajat ' + ['I', 'II', 'III', 'IV'][n - 1], t: ['ringan', 'sedang', 'berat', 'sangat berat'][n - 1], w: n === 1 ? 1 : 2 }), tulis: (n, v, t) => 'Tetanus Ablett derajat ' + ['I', 'II', 'III', 'IV'][n - 1] + ' (' + t + ')'
    },
    arti: ['I ringan, II sedang, III berat, IV sangat berat'], ket: ['Bisa memburuk dalam hitungan jam, jadi nilai ulang.'], sumber: ['Srigley JA, dkk. A lethal case of generalized tetanus. CMAJ. 2011;183(9):1045-8. doi:10.1503/cmaj.101121', 'Chalya PL, dkk. Ten-year experiences with Tetanus at a Tertiary hospital in Northwestern Tanzania: A retrospective review of 102 cases. World J Emerg Surg. 2011;6:20. doi:10.1186/1749-7922-6-20']
  },

  /* ---------- Perut, hati, dan tiroid ---------- */
  {
    kode: 'aims65', judul: 'AIMS65', kat: 'Mortalitas perdarahan saluran cerna atas', kel: ['Perut, hati, dan tiroid'], kata: 'hematemesis melena psca', singkatan: 'AIMS65 = Albumin, INR, Mental status, Systolic, usia 65; TDS = tekanan darah sistolik', untuk: 'Perdarahan saluran cerna atas', ref: 'Saltzman JR. Gastrointest Endosc 2011;74:1215-24',
    isian: {
      nama: 'AIMS65', maks: 5, butir: [c('Albumin <3,0 g/dL', 1), c('INR >1,5', 1), c('Kesadaran berubah', 1), c('TDS ≤90 mmHg', 1), c('Usia >65 tahun', 1)],
      nilai: n => ({ t: 'risiko ' + (n > 1 ? 'tinggi' : 'rendah') + (n === 0 ? ', mortalitas selama dirawat 0,3%' : n === 5 ? ', mortalitas selama dirawat 31,8%' : ''), w: n > 1 ? 2 : n })
    },
    arti: ['0–1: risiko rendah', '≥2: risiko tinggi', 'Mortalitas selama dirawat naik dari 0,3% (skor 0) sampai 31,8% (skor 5)'], ket: ['Untuk memilih siapa yang aman dipulangkan, pakai Glasgow-Blatchford.'], lihat: [['#kartu-gbs', 'Glasgow-Blatchford']], sumber: ['Saltzman JR, dkk. A simple risk score accurately predicts in-hospital mortality, length of stay, and cost in acute upper GI bleeding. Gastrointest Endosc. 2011;74(6):1215-24. doi:10.1016/j.gie.2011.06.024', 'Park SW, dkk. The AIMS65 Score Is a Useful Predictor of Mortality in Patients with Nonvariceal Upper Gastrointestinal Bleeding. Clin Endosc. 2015;48(6):522-7. doi:10.5946/ce.2015.48.6.522 (batas ≥2)']
  },
  {
    kode: 'meld', judul: 'MELD 3.0', kat: 'Prognosis penyakit hati lanjut', kel: ['Perut, hati, dan tiroid'], kata: 'sirosis transplantasi hati gagal hati meld-na', singkatan: 'MELD = Model for End-stage Liver Disease; INR = ukuran pembekuan darah', untuk: 'Penyakit hati lanjut pada dewasa', ref: 'Kim WR. Gastroenterology 2021;161:1887-95',
    isian: {
      nama: 'MELD 3.0', satuan: '', wajib: true,
      butir: [s('Kelamin', ['laki-laki', 0], ['perempuan', 0]), a('Bilirubin total', 'mg/dL', 0.1, 80), a('INR', '', 0.5, 20), a('Kreatinin', 'mg/dL', 0.1, 30), a('Natrium', 'mmol/L', 100, 180), a('Albumin', 'g/dL', 0.5, 7), ya('Cuci darah ≥2 kali dalam seminggu terakhir', 'Kreatinin dianggap 3,0', { p: 0 })],
      total(v) {
        const b = Math.log(Math.max(1, v[1])), i = Math.log(Math.max(1, v[2])), k = Math.log(v[6] ? 3 : antara(3, v, 1, 3)), na = 137 - antara(4, v, 125, 137), al = 3.5 - antara(5, v, 1.5, 3.5);
        return Math.round((v[0] ? 1.33 : 0) + 4.56 * b + 0.82 * na - 0.24 * na * b + 9.09 * i + 11.14 * k + 1.85 * al - 1.83 * al * k + 6);
      },
      nilai(n) { const p = Math.round(100 * (1 - Math.pow(0.946, Math.exp(0.17698 * n - 3.56)))); return { t: 'perkiraan mortalitas 90 hari ' + (n > 40 ? 'di atas 85' : p < 1 ? '<1' : p) + '%', w: p < 5 ? 0 : p < 20 ? 1 : 2 }; }
    },
    kriteria: ['*Rumus*', '1,33 (perempuan) + 4,56 ln(bilirubin) + 0,82 (137 − Na) − 0,24 (137 − Na) ln(bilirubin) + 9,09 ln(INR) + 11,14 ln(kreatinin) + 1,85 (3,5 − albumin) − 1,83 (3,5 − albumin) ln(kreatinin) + 6', '- Bilirubin, INR, kreatinin paling kecil 1,0; kreatinin paling besar 3,0', '- Natrium 125–137; albumin 1,5–3,5', '- Mortalitas 90 hari: 1 − 0,946^exp(0,17698 x skor − 3,56)'],
    artiUntuk: 'perkiraan mortalitas 90 hari', arti: ['10: 1%', '15: 2%', '20: 5%', '25: 12%', '30: 27%', '35: 54%', '40: 85%'], ket: ['Dibuat dari daftar tunggu transplantasi hati di Amerika, jadi angkanya belum tentu sama di sini.'], lihat: [['#kartu-childpugh', 'Child-Pugh']], sumber: ['Kim WR, dkk. MELD 3.0: The Model for End-Stage Liver Disease Updated for the Modern Era. Gastroenterology. 2021;161(6):1887-1895.e4. doi:10.1053/j.gastro.2021.08.050', 'MSD Manual Professional. Kalkulator MELD 3.0 (rumus ketahanan hidup 90 hari).']
  },
  {
    kode: 'kolangitis', judul: 'Kolangitis akut (Tokyo 2018)', kat: 'Diagnosis dan derajat', kel: ['Perut, hati, dan tiroid', 'Infeksi dan sepsis'], kata: 'cholangitis tg18 tg13 tokyo ikterus demam charcot empedu', singkatan: 'ALP, GGT, AST, ALT = enzim hati; CRP = C-reactive protein; P/F atau PaO2/FiO2 = ukuran oksigenasi', untuk: 'Dugaan kolangitis akut', ref: 'Kiriyama S. J Hepatobiliary Pancreat Sci 2018;25:17-30',
    isian: {
      nama: 'Kolangitis Tokyo', aturan: true, kosong: 'Centang yang ada pada pasien.',
      butir: [
        ya('Demam >38°C atau menggigil', null, { g: 'A. Peradangan' }), ya('Leukosit <4.000 atau >10.000/µL, atau CRP ≥1 mg/dL', 'CRP 1 mg/dL = 10 mg/L'), ya('Ikterus, bilirubin total ≥2 mg/dL', null, { g: 'B. Kolestasis' }), ya('ALP, GGT, AST, atau ALT >1,5x batas atas'), ya('Saluran empedu melebar', null, { g: 'C. Pencitraan' }), ya('Penyebabnya terlihat', 'Batu, penyempitan, atau stent'),
        ...DISFUNGSI,
        ya('Leukosit >12.000 atau <4.000/µL', null, { g: 'Derajat II: ada dua' }), ya('Suhu ≥39°C'), ya('Usia ≥75 tahun'), ya('Bilirubin total ≥5 mg/dL'), ya('Albumin <0,7x batas bawah normal')],
      nilai(n, v) { const A = ada(v, 0, 1), B = ada(v, 2, 3), C = ada(v, 4, 5); return tokyo(v, A && (B || C), A && B && C, v.slice(6, 12).some(Boolean), v.slice(12, 17).filter(Boolean).length > 1, ['antibiotik, drainase bila tidak membaik', 'antibiotik dan drainase empedu lebih awal', 'topang organnya, drainase empedu segera']); }
    },
    arti: ['Dugaan: A dan (B atau C)', 'Pasti: A, B, dan C', 'Derajat III: ada gangguan organ', 'Derajat II: ada dua tanda derajat II', 'Derajat I: selain itu'], ket: ['Batas di pedoman 2018 sama dengan pedoman 2013.'], lihat: [['#kartu-kolesistitis', 'Kolesistitis akut']], sumber: ['Kiriyama S, dkk. Tokyo Guidelines 2018: diagnostic criteria and severity grading of acute cholangitis (with videos). J Hepatobiliary Pancreat Sci. 2018;25(1):17-30. doi:10.1002/jhbp.512', 'Kiriyama S, dkk. New diagnostic criteria and severity assessment of acute cholangitis in revised Tokyo Guidelines. J Hepatobiliary Pancreat Sci. 2012;19(5):548-56. doi:10.1007/s00534-012-0537-3 (tabel kriteria)']
  },
  {
    kode: 'kolesistitis', judul: 'Kolesistitis akut (Tokyo 2018)', kat: 'Diagnosis dan derajat', kel: ['Perut, hati, dan tiroid', 'Infeksi dan sepsis'], kata: 'cholecystitis tg18 tg13 tokyo murphy kandung empedu', singkatan: 'CRP = C-reactive protein; PaO2/FiO2 = ukuran oksigenasi', untuk: 'Dugaan kolesistitis akut', ref: 'Yokoe M. J Hepatobiliary Pancreat Sci 2018;25:41-54',
    isian: {
      nama: 'Kolesistitis Tokyo', aturan: true, kosong: 'Centang yang ada pada pasien.',
      butir: [
        ya('Tanda Murphy', null, { g: 'A. Tanda lokal' }), ya('Massa, nyeri, atau nyeri tekan di kanan atas'), ya('Demam', null, { g: 'B. Tanda sistemik' }), ya('CRP meningkat'), ya('Leukosit tidak normal'), ya('Gambaran khas kolesistitis di USG atau CT', null, { g: 'C. Pencitraan' }),
        ...DISFUNGSI,
        ya('Leukosit >18.000/µL', null, { g: 'Derajat II: ada satu' }), ya('Teraba massa nyeri di kanan atas'), ya('Keluhan sudah >72 jam'), ya('Peradangan lokal berat', 'Gangren, abses di sekitar kandung empedu atau hati, peritonitis, atau emfisematosa')],
      nilai(n, v) { const A = ada(v, 0, 1), B = ada(v, 2, 3, 4), C = !!v[5]; return tokyo(v, A && B, A && B && C, v.slice(6, 12).some(Boolean), v.slice(12, 16).some(Boolean), ['antibiotik, konsul bedah', 'antibiotik, konsul bedah untuk operasi atau drainase', 'topang organnya, konsul bedah segera']); }
    },
    arti: ['Dugaan: A dan B', 'Pasti: A, B, dan C', 'Derajat III: ada gangguan organ', 'Derajat II: ada satu tanda derajat II', 'Derajat I: selain itu'], lihat: [['#kartu-kolangitis', 'Kolangitis akut']], sumber: ['Yokoe M, dkk. Tokyo Guidelines 2018: diagnostic criteria and severity grading of acute cholecystitis (with videos). J Hepatobiliary Pancreat Sci. 2018;25(1):41-54. doi:10.1002/jhbp.515', 'Yokoe M, dkk. New diagnostic criteria and severity assessment of acute cholecystitis in revised Tokyo Guidelines. J Hepatobiliary Pancreat Sci. 2012;19(5):578-85. doi:10.1007/s00534-012-0548-0', 'Nve E, dkk. Early Management of Severe Biliary Infection in the Era of the Tokyo Guidelines. J Clin Med. 2023;12(14). doi:10.3390/jcm12144711 (tabel derajat)']
  },
  {
    kode: 'bwps', judul: 'Burch-Wartofsky (krisis tiroid)', kat: 'Tirotoksikosis berat, krisis atau bukan', kel: ['Perut, hati, dan tiroid', 'ICU dan bangsal'], kata: 'thyroid storm badai tiroid hipertiroid graves', singkatan: '', untuk: 'Tirotoksikosis dengan demam, takikardia, atau gelisah', ref: 'Burch HB. Endocrinol Metab Clin North Am 1993;22:263-77',
    isian: {
      nama: 'Burch-Wartofsky', maks: 140, wajib: true,
      butir: [
        s('Suhu (°C)', ['<37,2', 0], ['37,2–37,7', 5], ['37,8–38,2', 10], ['38,3–38,8', 15], ['38,9–39,2', 20], ['39,3–39,9', 25], ['≥40', 30]), s('Nadi (x/menit)', ['<90', 0], ['90–109', 5], ['110–119', 10], ['120–129', 15], ['130–139', 20], ['≥140', 25]),
        s('Kesadaran', ['normal', 0], ['gelisah', 10], ['delirium atau psikosis', 20], ['kejang atau koma', 30]), s('Saluran cerna dan hati', ['tidak ada', 0], ['diare, mual, muntah, atau nyeri perut', 10], ['ikterus tanpa sebab lain', 20]),
        s('Gagal jantung', ['tidak ada', 0], ['edema tungkai', 5], ['ronki basal dua paru', 10], ['edema paru', 15]), c('Fibrilasi atrium', 10), c('Ada pencetus', 10, { k: 'Mis. infeksi, operasi, atau obat antitiroid dihentikan' })],
      nilai: n => bila(n, [[45, 'sangat mendukung krisis tiroid', 2], [25, 'mengancam krisis tiroid', 1], [0, 'krisis tiroid kecil kemungkinannya', 0]])
    },
    arti: ['≥45: sangat mendukung krisis tiroid', '25–44: mengancam krisis tiroid', '<25: kecil kemungkinannya'], ket: ['Jangan menunggu hasil hormon tiroid bila klinisnya kuat.'], sumber: ['Burch HB, dkk. Life-threatening thyrotoxicosis. Thyroid storm. Endocrinol Metab Clin North Am. 1993;22(2):263-77. PMID 8325286', 'Chen YH, dkk. Thyroid Storm Superimposed on Gestational Hypertension: A Case Report and Review of Literature. Medicina (Kaunas). 2022;58(3). doi:10.3390/medicina58030450 (tabel poin)', 'Elmenyar E, dkk. Data Analysis and Systematic Scoping Review on the Pathogenesis and Modalities of Treatment of Thyroid Storm Complicated with Myocardial Involvement and Shock. Diagnostics (Basel). 2023;13(19). doi:10.3390/diagnostics13193028 (batas 45)']
  },

  /* ---------- Kulit dan jaringan lunak ---------- */
  {
    kode: 'lrinec', judul: 'LRINEC (fasiitis nekrotikans)', kat: 'Infeksi jaringan lunak berat', kel: ['Kulit dan jaringan lunak', 'Infeksi dan sepsis'], kata: 'necrotizing fasciitis selulitis gangren fournier', singkatan: 'LRINEC = Laboratory Risk Indicator for Necrotizing Fasciitis; CRP = C-reactive protein', untuk: 'Selulitis berat atau abses yang dicurigai fasiitis nekrotikans', ref: 'Wong CH. Crit Care Med 2004;32:1535-41',
    isian: {
      nama: 'LRINEC', maks: 13, wajib: true,
      butir: [s('CRP (mg/L)', ['<150', 0], ['≥150', 4]), s('Leukosit (/µL)', ['<15.000', 0], ['15.000–25.000', 1], ['>25.000', 2]), s('Hb (g/dL)', ['>13,5', 0], ['11–13,5', 1], ['<11', 2]), s('Natrium (mmol/L)', ['≥135', 0], ['<135', 2]), s('Kreatinin (mg/dL)', ['≤1,6', 0], ['>1,6', 2]), s('Glukosa (mg/dL)', ['≤180', 0], ['>180', 1])],
      nilai: n => (n >= 6 ? { t: 'curiga fasiitis nekrotikans, konsul bedah segera', w: 2 } : { t: 'tidak menyingkirkan, tetap ikuti klinisnya', w: n ? 1 : 0 })
    },
    arti: ['≥6: curiga fasiitis nekrotikans, konsul bedah segera', '<6: tidak menyingkirkan'], ket: ['Nyeri yang tidak sebanding, krepitasi, bula, atau merah yang cepat meluas tetap perlu konsul bedah walau skornya rendah.'], sumber: ['Wong CH, dkk. The LRINEC (Laboratory Risk Indicator for Necrotizing Fasciitis) score: a tool for distinguishing necrotizing fasciitis from other soft tissue infections. Crit Care Med. 2004;32(7):1535-41. doi:10.1097/01.ccm.0000129486.35458.7d', 'Fiorella ML, dkk. New laboratory predictive tools in deep neck space infections. Acta Otorhinolaryngol Ital. 2020;40(5):332-337. doi:10.14639/0392-100X-N0790 (tabel poin)']
  },
  {
    kode: 'scorten', judul: 'SCORTEN (SJS/TEN)', kat: 'Mortalitas alergi obat berat', kel: ['Kulit dan jaringan lunak', 'ICU dan bangsal'], kata: 'stevens johnson toxic epidermal necrolysis alergi obat', singkatan: 'SJS = sindrom Stevens-Johnson; TEN = nekrolisis epidermal toksik', untuk: 'SJS/TEN, dinilai dalam 24 jam pertama', ref: 'Bastuji-Garin S. J Invest Dermatol 2000;115:149-53',
    isian: {
      nama: 'SCORTEN', maks: 7, butir: [c('Usia >40 tahun', 1), c('Keganasan', 1), c('Nadi >120 x/menit', 1), c('Kulit lepas >10% di hari pertama', 1), c('Ureum >60 mg/dL (BUN >28 mg/dL)', 1), c('Glukosa >252 mg/dL', 1), c('Bikarbonat <20 mmol/L', 1)],
      nilai: n => ({ t: 'mortalitas sekitar ' + ['3%', '3%', '12%', '35%', '58%', '90%', '90%', '90%'][n], w: n >= 3 ? 2 : n === 2 ? 1 : 0 })
    },
    artiUntuk: 'mortalitas', arti: ['0–1: 3% | 2: 12% | 3: 35%', '4: 58% | ≥5: 90%'], ket: ['Hentikan obat yang dicurigai lebih dulu, jangan menunggu skor.'], sumber: ['Bastuji-Garin S, dkk. SCORTEN: a severity-of-illness score for toxic epidermal necrolysis. J Invest Dermatol. 2000;115(2):149-53. doi:10.1046/j.1523-1747.2000.00061.x', 'Wambier CG, dkk. Epidermal necrolysis: SCORTEN performance in AIDS and non-AIDS patients. An Bras Dermatol. 2019;94(1):17-23. doi:10.1590/abd1806-4841.20196864 (mortalitas tiap skor)', 'Dobry AS, dkk. Scoring Assessments in Stevens-Johnson Syndrome and Toxic Epidermal Necrolysis. Front Med (Lausanne). 2022;9:883121. doi:10.3389/fmed.2022.883121']
  },

  /* ---------- Kandungan ---------- */
  {
    kode: 'bishop', judul: 'Bishop (kematangan serviks)', kat: 'Sebelum induksi persalinan', kel: ['Kandungan'], kata: 'induksi persalinan pelvic score pembukaan', singkatan: '', untuk: 'Kehamilan cukup bulan yang akan diinduksi', ref: 'Bishop EH. Obstet Gynecol 1964;24:266-8',
    isian: {
      nama: 'Bishop', maks: 13, wajib: true,
      butir: [s('Pembukaan', ['tertutup', 0], ['1–2 cm', 1], ['3–4 cm', 2], ['5–6 cm', 3]), s('Pendataran', ['0–30%', 0], ['40–50%', 1], ['60–70%', 2], ['≥80%', 3]), s('Penurunan kepala (station)', ['−3', 0], ['−2', 1], ['−1 atau 0', 2], ['+1 atau +2', 3]), s('Konsistensi serviks', ['keras', 0], ['sedang', 1], ['lunak', 2]), s('Posisi serviks', ['posterior', 0], ['tengah', 1], ['anterior', 2])],
      nilai: n => bila(n, [[8, 'serviks matang', 0], [6, 'matang untuk yang pernah melahirkan, belum untuk nulipara', 1], [0, 'belum matang, perlu pematangan serviks bila diinduksi', 1]])
    },
    arti: ['≥8 pada nulipara, ≥6 bila pernah melahirkan: serviks matang', 'Di bawah itu: perlu pematangan serviks'], sumber: ['Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266-8. PMID 14199536', 'Carlson N, dkk. Review of Evidence-Based Methods for Successful Labor Induction. J Midwifery Womens Health. 2021;66(4):459-469. doi:10.1111/jmwh.13238 (tabel poin dan batas)']
  }
];
