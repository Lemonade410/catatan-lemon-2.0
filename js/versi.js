/* Simpanan aplikasi di perangkat (sw.js) supaya tetap terbuka tanpa sinyal, dan pergantian ke versi baru.
   Hanya di alamat GitHub: index.html di sana punya <link rel="manifest">. Catatan pasien tidak pernah lewat sini. */
import { toast } from './ui.js';

const adaSW = () => !!document.querySelector('link[rel="manifest"]') && 'serviceWorker' in navigator;
// diam(): boleh langsung dimuat ulang (terkunci di beranda, tidak ada dialog). simpan(): janji menyimpan catatan yang sedang diketik
export function jagaVersi({ diam, simpan }) {
  if (!adaSW()) return;
  const sw = navigator.serviceWorker;
  let baru = null, pernah = !!sw.controller, pergi = false, cek = Date.now();
  const beres = () => Promise.race([Promise.resolve(simpan()).catch(() => {}), new Promise(ok => setTimeout(ok, 1500))]);
  const pasang = () => { if (baru) baru.postMessage('pasang'); };
  function kabari() {
    if (!baru) return;
    if (diam()) pasang();
    else if (document.querySelector('dialog[open]')) setTimeout(kabari, 5000);
    else toast('Versi baru sudah siap', { ms: 15000, aksi: { label: 'Muat ulang', fn: () => { beres().then(pasang); } } });
  }
  sw.addEventListener('controllerchange', () => { if (!pernah) { pernah = true; return; } if (pergi) return; pergi = true; beres().then(() => location.reload()); });
  addEventListener('lemon:kunci', () => setTimeout(() => { if (diam()) pasang(); }, 400));   // toastnya terlewat: dipasang saat aplikasi dikunci
  sw.register('sw.js').then(r => {
    if (!r) return;
    const lihat = w => { if (!w) return; const siap = () => { if (w.state === 'installed' && sw.controller) { baru = w; kabari(); } }; w.addEventListener('statechange', siap); siap(); };
    lihat(r.waiting); lihat(r.installing);
    r.addEventListener('updatefound', () => lihat(r.installing));
    // yang terpasang di HP bisa terbuka berhari-hari, jadi diperiksa lagi saat dilihat kembali
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - cek > 36e5) { cek = Date.now(); r.update().catch(() => {}); } });
  }, () => { /* tanpa simpanan pun aplikasi jalan selama ada internet */ });
}
// Nomor versi yang sedang dipakai, '' bila tidak diketahui
export function nomorVersi() {
  const c = adaSW() && navigator.serviceWorker.controller;
  if (!c) return Promise.resolve('');
  return new Promise(ok => { const k = new MessageChannel(); k.port1.onmessage = e => ok(String(e.data || '')); setTimeout(() => ok(''), 1500); c.postMessage('versi', [k.port2]); });
}
