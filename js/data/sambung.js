/* Sambungan materi edukasi dan ringkasan guideline, dipakai dua arah: di halaman Edukasi dan di kartu guideline.
   kode topik edukasi: [kode kartu guideline], yang paling dekat ditulis duluan. Topik tanpa guideline tidak ditulis. */
export const SAMBUNG = {
  'diare-dehidrasi': ['gl-diare-anak'], 'kejang-demam': ['gl-kejang'],
  dm: ['gl-hipoglikemia', 'gl-kad', 'gl-shh'], hiperglikemia: ['gl-kad', 'gl-shh', 'gl-kad-anak'],
  ht: ['gl-krisis-ht'], pjk: ['gl-ska'], chf: ['gl-gagal-jantung'],
  aki: ['gl-elektrolit'], ckd: ['gl-elektrolit'], 'hd-supportif': ['gl-elektrolit'],
  dbd: ['gl-dengue', 'gl-dengue-anak'], tifus: ['gl-tifoid'], syok: ['gl-sepsis', 'gl-sepsis-anak', 'gl-anafilaksis'],
  'stroke-perdarahan': ['gl-ich'], 'stroke-sumbatan': ['gl-stroke'],
  rjp: ['gl-resusitasi'], 'rjp-awam': ['gl-resusitasi']
};
export const guidelineTopik = topik => SAMBUNG[topik] || [];
export const topikGuideline = kode => Object.keys(SAMBUNG).filter(t => SAMBUNG[t].indexOf(kode) >= 0);
