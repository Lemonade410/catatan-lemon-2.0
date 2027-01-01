/* Animasi untuk dokter di menu Alat: EKG berjalan, empat tipe syok, lokasi stroke. Pilihan terakhirnya diingat. */
import { h, isian } from './alat-dasar.js';
import { pemutar } from '../animasi/pemutar.js';
import { animasiById } from '../animasi/daftar.js';

export const alatGerak = id => animasiById(id).muat().then(({ default: A }) => ({
  buat(ctx) {
    const st = isian(ctx, A.id, A.awal);
    return h('div', { class: 'alat alat--gerak' }, pemutar(A, { dokter: true, pilih: st, saatPilih: o => { Object.assign(st, o); ctx.simpan(); } }).el);
  }
}));
