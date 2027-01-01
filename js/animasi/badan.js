/* Badan dari depan dengan pembuluh balik besar. Skala k, kaki di (x, y). Sisi kanan pasien di kiri gambar. */
import { g, orang } from './lukis.js';
export const badanDepan = (x, y, k) => { const o = orang(); return { el: g({ class: 'or-polos', transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')' }, o.el), di: (a, b) => [x + a * k, y + b * k] }; };
