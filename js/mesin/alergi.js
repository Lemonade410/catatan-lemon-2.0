/* Cek alergi obat: obat di P dicocokkan dengan catatan alergi. Pencocokan teks bisa terlewat bila nama ditulis berbeda. */
import { clean, normTeks } from './teks.js';

// Kelas obat untuk cek alergi (pengelompokan ATC WHO). Tiap obat: [nama utama, alias...]; kombinasinya (ko-amoksiklav, ampisilin-sulbaktam) ikut obat utamanya
export const DRUGS = [
  { id: 'pen', name: 'penisilin', bl: true, keys: ['penisilin', 'penicillin'], list: [['amoksisilin', 'amoxicillin', 'amoxycillin', 'amoksisillin', 'amoxiclav', 'coamoxiclav', 'amoxyclav', 'amox clav', 'klavulanat', 'clavulanate', 'clavulanic', 'augmentin', 'claneksi'], ['ampisilin', 'ampicillin', 'unasyn', 'bactesyn'], ['benzatin penisilin', 'benzathine penicillin', 'penisilin prokain', 'procaine penicillin', 'fenoksimetilpenisilin', 'phenoxymethylpenicillin'], ['kloksasilin', 'cloxacillin'], ['dikloksasilin', 'dicloxacillin'], ['flukloksasilin', 'flucloxacillin'], ['oksasilin', 'oxacillin'], ['piperasilin', 'piperacillin', 'pip tazo', 'piptazo', 'tazocin'], ['sultamisilin', 'sultamicillin'], ['tikarsilin', 'ticarcillin']] },
  { id: 'sef', name: 'sefalosporin', bl: true, keys: ['sefalosporin', 'cephalosporin'], list: [['sefadroksil', 'cefadroxil'], ['sefaleksin', 'cefalexin', 'cephalexin'], ['sefazolin', 'cefazolin'], ['sefuroksim', 'cefuroxime'], ['sefaklor', 'cefaclor'], ['sefiksim', 'cefixime'], ['seftriakson', 'ceftriaxone'], ['sefotaksim', 'cefotaxime'], ['seftazidim', 'ceftazidime'], ['sefoperazon', 'cefoperazone'], ['sefepim', 'cefepime'], ['sefpodoksim', 'cefpodoxime'], ['sefdinir', 'cefdinir'], ['seftarolin', 'ceftaroline']] },
  { id: 'karb', name: 'karbapenem', bl: true, keys: ['karbapenem', 'carbapenem'], list: [['meropenem'], ['imipenem'], ['ertapenem'], ['doripenem']] },
  { id: 'sulfa', name: 'sulfonamid (antibiotik)', keys: ['sulfa', 'sulfonamid', 'sulfonamide'], list: [['kotrimoksazol', 'cotrimoxazole', 'co trimoxazole', 'kotrimoxazol'], ['sulfametoksazol', 'sulfamethoxazole'], ['sulfadiazin', 'sulfadiazine'], ['sulfadoksin', 'sulfadoxine']] },
  { id: 'makro', name: 'makrolid', keys: ['makrolid', 'macrolide'], list: [['eritromisin', 'erythromycin'], ['azitromisin', 'azithromycin'], ['klaritromisin', 'clarithromycin'], ['roksitromisin', 'roxithromycin'], ['spiramisin', 'spiramycin']] },
  { id: 'kuin', name: 'kuinolon', keys: ['kuinolon', 'quinolone', 'fluorokuinolon', 'fluoroquinolone'], list: [['siprofloksasin', 'ciprofloxacin'], ['levofloksasin', 'levofloxacin'], ['moksifloksasin', 'moxifloxacin'], ['ofloksasin', 'ofloxacin'], ['norfloksasin', 'norfloxacin']] },
  { id: 'tetra', name: 'tetrasiklin', keys: ['golongan tetrasiklin', 'tetracyclines'], list: [['tetrasiklin', 'tetracycline'], ['doksisiklin', 'doxycycline'], ['minosiklin', 'minocycline'], ['oksitetrasiklin', 'oxytetracycline']] },
  { id: 'amino', name: 'aminoglikosida', keys: ['aminoglikosida', 'aminoglikosid', 'aminoglycoside'], list: [['gentamisin', 'gentamicin'], ['amikasin', 'amikacin'], ['streptomisin', 'streptomycin'], ['kanamisin', 'kanamycin'], ['tobramisin', 'tobramycin'], ['neomisin', 'neomycin']] },
  { id: 'oains', name: 'OAINS', keys: ['oains', 'nsaid', 'nsaids', 'ains'], list: [['ibuprofen'], ['asam mefenamat', 'mefenamat', 'mefenamic acid'], ['diklofenak', 'diclofenac'], ['ketorolak', 'ketorolac'], ['ketoprofen'], ['deksketoprofen', 'dexketoprofen'], ['meloksikam', 'meloxicam'], ['piroksikam', 'piroxicam'], ['naproksen', 'naproxen'], ['aspirin', 'asetosal', 'asam asetilsalisilat', 'acetylsalicylic acid'], ['indometasin', 'indomethacin'], ['selekoksib', 'celecoxib'], ['etorikoksib', 'etoricoxib']] },
  { id: 'pira', name: 'pirazolon', keys: ['pirazolon', 'pyrazolone'], list: [['metamizol', 'metamizole', 'antalgin', 'dipiron', 'dipyrone'], ['propifenazon', 'propyphenazone']] },
  { id: 'aed', name: 'antikonvulsan aromatik', keys: ['antikonvulsan aromatik'], list: [['fenitoin', 'phenytoin'], ['karbamazepin', 'carbamazepine'], ['okskarbazepin', 'oxcarbazepine'], ['fenobarbital', 'phenobarbital', 'luminal'], ['lamotrigin', 'lamotrigine']] }
];
const ALIAS_WORDS = {};
DRUGS.forEach(c => c.list.forEach(al => al.forEach(a => normTeks(a).trim().split(' ').forEach(w => { ALIAS_WORDS[w] = 1; }))));
const ALG_STOP = ['alergi', 'obat', 'reaksi', 'ruam', 'gatal', 'bentol', 'biduran', 'kemerahan', 'merah', 'bengkak', 'sesak', 'syok', 'anafilaksis', 'golongan', 'antibiotik', 'antibiotic', 'namanya', 'tidak', 'setelah', 'minum', 'suntik', 'injeksi', 'tablet', 'sirup', 'kulit', 'bibir', 'wajah', 'seluruh', 'tubuh', 'badan', 'melepuh', 'mengelupas', 'demam', 'muntah', 'diare', 'pusing', 'dengan', 'sampai', 'tahun', 'bulan'];

// Ejaan disamakan dulu ("amoxicilin", "cefixim", "ceftriaxon" = amoksisilin, sefiksim, seftriakson)
const lipat = t => t.replace(/ph/g, 'f').replace(/th/g, 't').replace(/y/g, 'i').replace(/x/g, 'ks').replace(/c(?=[ei])/g, 's').replace(/c/g, 'k').replace(/([a-z])\1/g, '$1').replace(/e(?= )/g, '');
const OBAT_L = [];
DRUGS.forEach(c => c.list.forEach(al => OBAT_L.push({ drug: al[0], cls: c, pola: al.map(a => lipat(normTeks(a))).filter((x, i, a) => a.indexOf(x) === i) })));
export function cariObat(text) {
  const t = lipat(normTeks(text));
  return OBAT_L.filter(o => o.pola.some(p => t.indexOf(p) >= 0)).map(o => ({ drug: o.drug, cls: o.cls }));
}
const cariKelas = text => { const t = normTeks(text); return DRUGS.filter(c => c.keys.some(k => t.indexOf(normTeks(k)) >= 0)); };

// same = obat yang sama, cls = sekelas, bl = beta-laktam lain (catatan saja), word = kata yang sama untuk nama dagang di luar daftar
export function cekAlergi(alg, plan) {
  alg = clean(alg); plan = clean(plan);
  const res = { text: alg, same: [], cls: [], bl: [], word: [] };
  if (!alg || !plan) return res;
  const aDrugs = cariObat(alg), aClass = {};
  aDrugs.forEach(x => { aClass[x.cls.id] = x.drug; });
  cariKelas(alg).forEach(c => { if (!aClass[c.id]) aClass[c.id] = c.name; });
  const aBL = DRUGS.filter(c => c.bl && aClass[c.id]).map(c => c.id), seen = {};
  cariObat(plan).forEach(x => {
    if (seen[x.drug]) return;
    seen[x.drug] = 1;
    if (aDrugs.some(y => y.drug === x.drug)) res.same.push(x.drug);
    else if (aClass[x.cls.id]) res.cls.push({ drug: x.drug, cls: x.cls.name, ref: aClass[x.cls.id] });
    else if (x.cls.bl && aBL.some(id => id !== x.cls.id)) res.bl.push({ drug: x.drug, cls: x.cls.name });
  });
  const pt = normTeks(plan);
  normTeks(alg).trim().split(' ').forEach(w => {
    if (w.length < 5 || /^\d/.test(w) || ALIAS_WORDS[w] || ALG_STOP.indexOf(w) >= 0) return;
    if (DRUGS.some(c => c.keys.some(k => normTeks(k).trim() === w))) return;
    if (pt.indexOf(' ' + w + ' ') >= 0 && res.word.indexOf(w) < 0) res.word.push(w);
  });
  return res;
}

/* ---------- Catatan alergi obat dari teks bebas ----------
   "riw. alergi obat amoxicillin", "alergi obat: (+) cefixime, gatal", "riw. alergi: penisilin".
   Yang disangkal, kosong, atau alergi makanan tidak dihitung. null = tidak ada catatan alergi obat */
const TOLAK_DEPAN = /(?:tidak\s+(?:ada|memiliki|punya|didapatkan)|tdk\s+ada|disangkal|menyangkal|tanpa|negatif)\s+(?:riw(?:ayat)?\.?\s*)?$/i;
const TOLAK_ISI = /^(?:\(?\s*[-–]\s*\)?(?:\s|$|[.,;])|tidak\b|tdk\b|tak\b|disangkal|menyangkal|negatif|nihil|belum\b|\.{2,}|\?+$)/i;
export function alergiObat(baris) {
  const ada = [];
  baris.forEach(l => {
    const re = /alergi(?:\s+terhadap)?((?:\s*[\/&,]?\s*(?:dan\s+)?(?:obat(?:-obatan)?|antibioti[kc]|makanan|debu|dingin))*)/gi;
    let m;
    while ((m = re.exec(l))) {
      const jenis = m[1].toLowerCase(), obat = /obat|antibioti/.test(jenis);
      if (jenis.trim() && !obat) continue;
      if (TOLAK_DEPAN.test(l.slice(0, m.index))) continue;
      let isi = l.slice(re.lastIndex);
      const lanjut = /(?:\briw(?:ayat)?\b|\balergi\b|;)/i.exec(isi);
      if (lanjut) isi = isi.slice(0, lanjut.index);
      isi = isi.replace(/^\s*[:=]?\s*/, '');
      if (TOLAK_ISI.test(isi) || /\(\s*-\s*\)\s*$/.test(isi)) continue;
      const plus = /^\(?\s*\+\s*\)?/.test(isi);
      isi = clean(isi.replace(/^\(?\s*\+\s*\)?\s*[:,]?\s*/, '').replace(/[\s,;.]+$/, ''));
      if (!isi && !plus) continue;
      if (!obat && !cariObat(isi).length && !cariKelas(isi).length) continue;   // "riw. alergi: debu"
      ada.push(isi);
    }
  });
  if (!ada.length) return null;
  return ada.filter((x, i) => x && ada.indexOf(x) === i).join(', ');
}
