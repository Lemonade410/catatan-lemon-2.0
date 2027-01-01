/* Lokasi stroke: ketuk daerah otaknya, lalu lihat defisit yang khas dan sisi tubuhnya. Untuk dokter. */
import { h } from '../elemen.js';
import { s, g, geser, pudar, lengkung, teks, orang } from './lukis.js';

const SUMBER = [['MSD Manual Professional, Selected Stroke Syndromes', 'https://www.msdmanuals.com/professional/multimedia/table/selected-stroke-syndromes'], ['Roeder dkk. Handb Clin Neurol. 2020;172:3–31, tabel 1.5', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7528571/'], ['Sheth KN. Spontaneous intracerebral hemorrhage. N Engl J Med. 2022;387:1589–96', 'https://doi.org/10.1056/NEJMra2201449'], ['StatPearls, Middle Cerebral Artery Stroke (2026)', 'https://www.ncbi.nlm.nih.gov/books/NBK556132/'], ['PNPK Stroke 2026', 'https://kemkes.go.id/id/pnpk-tata-laksana-stroke-2026']];
/* L: sisi lawan, S: sisi lesi; {ki} dan {ka}: hanya untuk lesi kiri atau kanan. badan: bagian yang [lemah, baal] di sisi lawan; sama: di sisi lesi */
const D = {
  aca: ['Arteri serebri anterior', ['Tungkai sisi L lemah, jauh lebih berat daripada lengan dan wajah', 'Apatis, sedikit bicara, atau bingung', 'Inkontinensia urin, refleks genggam, langkah apraksia'], { lemah: ['t'] }],
  mcas: ['Serebri media, cabang atas', ['Wajah dan lengan sisi L lemah, lebih berat daripada tungkai', 'Mata melirik ke sisi S', { ki: 'Afasia Broca: bicara tidak lancar, tetapi mengerti (belahan dominan)', ka: 'Neglect sisi kiri, tidak sadar akan kelemahannya' }], { lemah: ['w', 'l'] }],
  mcai: ['Serebri media, cabang bawah', [{ ki: 'Afasia Wernicke: bicara lancar tetapi tidak nyambung, dan tidak mengerti (belahan dominan)', ka: 'Neglect sisi kiri, gelisah' }, 'Lapang pandang sisi L hilang (hemianopia homonim)', 'Kelemahan bisa ringan atau tidak ada, jadi mudah dikira delirium'], {}],
  pca: ['Arteri serebri posterior', ['Lapang pandang sisi L hilang (hemianopia homonim)', 'Gangguan memori', 'Baal sisi L bila talamus ikut kena'], {}],
  kapsula: ['Kapsula interna dan putamen', ['Wajah, lengan, dan tungkai sisi L lemah sama beratnya', 'Infark lakunar: tanpa afasia, neglect, atau gangguan lapang pandang', 'Letak tersering perdarahan karena hipertensi. Bila besar, mata melirik ke sisi S'], { lemah: ['w', 'l', 't'] }],
  talamus: ['Talamus', ['Separuh badan sisi L baal', 'Bila perdarahan: hemiplegia sisi L, mata melihat ke bawah dan ke dalam, pupil kecil', 'Kadang mata justru melirik menjauhi sisi lesi'], { baal: ['w', 'l', 't', 'b'] }],
  mesen: ['Mesensefalon', ['Saraf III sisi S lumpuh: ptosis, mata ke bawah dan ke luar, pupil bisa lebar', 'Hemiparesis sisi L (sindrom Weber)', 'Tremor atau ataksia sisi L bila nukleus ruber ikut kena'], { lemah: ['w', 'l', 't'] }],
  pons: ['Pons', ['Defisit bersilang: wajah atau lirikan sisi S lumpuh, badan sisi L lemah', 'Dua sisi (basilaris): locked-in. Sadar, tetapi hanya bisa menggerakkan mata ke atas-bawah dan berkedip', 'Perdarahan: kesadaran turun, pupil sangat kecil tetapi masih bereaksi'], { lemah: ['l', 't'], samaLemah: ['w'] }],
  medula: ['Medula lateral (Wallenberg)', ['Baal bersilang: wajah sisi S, badan dan anggota gerak sisi L', 'Sindrom Horner, ataksia, dan palatum lemah di sisi S', 'Vertigo, muntah, cegukan, sulit menelan, suara serak. Umumnya tanpa kelemahan anggota gerak'], { baal: ['l', 't', 'b'], samaBaal: ['w'] }],
  serebelum: ['Serebelum', ['Ataksia anggota gerak sisi S, jalan sempoyongan', 'Vertigo, muntah, nistagmus, disartria', 'Bisa hanya tampak saat berjalan, jadi minta pasien berjalan', 'Perdarahan ≥15 mL atau batang otak tertekan: konsul bedah saraf'], {}]
};
const PILIHAN = [['aca', 'ACA'], ['mcas', 'MCA atas'], ['mcai', 'MCA bawah'], ['pca', 'PCA'], ['kapsula', 'Kapsula interna'], ['talamus', 'Talamus'], ['mesen', 'Mesensefalon'], ['pons', 'Pons'], ['medula', 'Medula'], ['serebelum', 'Serebelum']];
const B = {
  aca: [[70, 104], [74, 74], [98, 48], [136, 30], [182, 22], [230, 30], [268, 50], [286, 70], [262, 72], [226, 58], [184, 50], [140, 58], [110, 74], [92, 98]],
  mcas: [[70, 106], [92, 99], [111, 76], [141, 60], [184, 52], [214, 56], [226, 84], [222, 108], [190, 112], [156, 120], [128, 134], [104, 146], [84, 146], [72, 130]],
  mcai: [[216, 57], [240, 64], [262, 74], [268, 98], [262, 124], [240, 146], [204, 160], [168, 172], [138, 174], [116, 164], [108, 150], [130, 138], [158, 124], [192, 115], [224, 111], [229, 84]],
  pca: [[264, 74], [287, 72], [304, 96], [310, 124], [300, 148], [272, 160], [244, 162], [216, 170], [190, 177], [172, 174], [206, 163], [242, 149], [265, 126], [271, 98]],
  kapsula: [[146, 96], [166, 86], [184, 92], [186, 112], [168, 124], [148, 116]], talamus: [[190, 108], [208, 102], [220, 112], [214, 126], [196, 126]],
  mesen: [[184, 180], [206, 176], [216, 184], [214, 197], [192, 201], [184, 194]], pons: [[190, 203], [215, 199], [222, 214], [216, 231], [196, 234], [181, 222]], medula: [[199, 236], [216, 233], [217, 252], [214, 278], [200, 278], [199, 254]],
  serebelum: [[226, 186], [254, 172], [288, 168], [304, 184], [298, 208], [270, 224], [240, 222], [226, 208]]
};
const NAMA = { aca: [180, 41, 'ACA'], mcas: [112, 116, 'MCA atas'], mcai: [222, 142, 'MCA bawah'], pca: [288, 120, 'PCA'], serebelum: [266, 202, 'Serebelum'], pons: [203, 221, 'Pons'] };
const KE = { w: 'M-1-101H22V-78H-1Z', l: 'M12.500-78H30V-34H14.600L13.500-54Z', t: 'M-1-40H14.200V2H-1Z', b: 'M-1-78H13.500V-40H-1Z' };
const isiSisi = (x, o) => { const t = typeof x === 'string' ? x : x[o.sisi]; return t.replace(/sisi L/g, 'sisi ' + (o.sisi === 'ka' ? 'kiri' : 'kanan')).replace(/sisi S/g, 'sisi ' + (o.sisi === 'ka' ? 'kanan' : 'kiri')); };

export default {
  id: 'lokasi-stroke', judul: 'Lokasi stroke', dokter: true, diam: true, kotak: [0, 0, 360, 300],
  opsi: [{ k: 'di', l: 'Lokasi', diam: true, geser: true, p: PILIHAN }, { k: 'sisi', l: 'Sisi lesi', p: [['ka', 'Kanan'], ['ki', 'Kiri']] }], awal: { di: 'kapsula', sisi: 'ki' },
  langkah: [{ id: 'lokasi', j: o => D[o.di][0], t: () => 'Ketuk daerah lain di gambar untuk membandingkan.' }],
  rinci: o => [h('ul', { class: 'polos' }, D[o.di][1].map(x => h('li', null, isiSisi(x, o)))), h('p', { class: 'ket' }, 'Abu-abu: lemah. Biru: baal. Belahan dominan dianggap kiri. Gambaran khas saja, satu pasien jarang persis begini; letaknya dipastikan dengan CT atau MRI.'), h('p', { class: 'ket' }, 'Sumber: ', SUMBER.map((x, i) => [i ? '; ' : '', h('a', { href: x[1], target: '_blank', rel: 'noopener' }, x[0])]), '.')],
  lukis({ pilih }) {
    const J = {}, otak = g(null), nama = g(null), T = {};
    ['serebelum', 'medula', 'pons', 'mesen', 'mcai', 'pca', 'mcas', 'aca', 'kapsula', 'talamus'].forEach(k => { J[k] = s('path', { class: 'ls ls--' + k, d: lengkung(B[k], true), 'data-k': k }, s('title', null, D[k][0])); J[k].addEventListener('click', () => pilih('di', k)); otak.append(J[k]); });
    for (const k in NAMA) nama.append(T[k] = s('text', { class: 'ls-t', y: NAMA[k][1], 'text-anchor': 'middle' }, NAMA[k][2]));
    const O = orang(), id = {}, tanda = [], orangnya = g({ class: 'or-polos' }, O.el);
    for (const sisi of ['ka', 'ki']) for (const b in KE) { const n = 'ls-' + sisi + b, k = sisi === 'ka' ? 'scale(-1 1)' : null, bentuk = (sisi === 'ka' ? O.ka : O.ki).firstChild.cloneNode(); bentuk.removeAttribute('class'); const p = g({ 'clip-path': 'url(#' + n + ')', transform: k }, bentuk); id[sisi + b] = bentuk; tanda.push(s('clipPath', { id: n }, s('path', { d: KE[b] })), p); }
    orangnya.append(...tanda);
    const tS = teks(74, 296, '', 'an-t--kecil'), badan = g(null, orangnya), el = g(null, otak, nama, badan, tS);
    return {
      el, nilai: (i, o) => ({ x: o.sisi === 'ka' ? -1 : 1 }),
      gambar(v, o) {
        // lesi kiri dilihat dari kiri (wajah ke kiri), lesi kanan dari kanan
        const k = Math.abs(v.x) < 0.06 ? 0.06 * (v.x < 0 ? -1 : 1) : v.x; otak.setAttribute('transform', 'translate(' + (k > 0 ? 0 : 360) * Math.abs(k) + ' 0) translate(' + 180 * (1 - Math.abs(k)) + ' 0) scale(' + k + ' 1)');
        geser(badan, 180 - 106 * v.x, 282, 1.08); tS.setAttribute('transform', 'translate(' + (-212 * (1 + -v.x) / -2).toFixed(1) + ' 0)');
        for (const n in J) J[n].classList.toggle('ls-on', n === o.di);
        for (const n in T) { T[n].setAttribute('x', v.x < 0 ? 360 - NAMA[n][0] : NAMA[n][0]); T[n].classList.toggle('ls-t--on', n === o.di); } pudar(nama, Math.abs(v.x) > 0.95 ? 1 : 0);
        const P = D[o.di][2];
        for (const n in id) { const sisi = n.slice(0, 2), b = n[2], sm = sisi === o.sisi, lemah = ((sm ? P.samaLemah : P.lemah) || []).indexOf(b) >= 0, baal = ((sm ? P.samaBaal : P.baal) || []).indexOf(b) >= 0; id[n].setAttribute('class', lemah ? 'or-lemah' : baal ? 'or-baal' : ''); id[n].style.visibility = lemah || baal ? '' : 'hidden'; }
        tS.firstChild.textContent = 'Dari depan';
      }
    };
  }
};
