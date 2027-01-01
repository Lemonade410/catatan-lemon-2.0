/* Kode QR sebagai SVG. Pembuatnya (lib/qrcode.js) dimuat hanya saat dibutuhkan. */
let janji = null;
const muat = () => janji || (janji = new Promise((ok, no) => {
  if (globalThis.qrcode) { ok(); return; }
  const s = document.createElement('script');
  s.src = new URL('../lib/qrcode.js', import.meta.url).href;
  s.onload = () => ok();
  s.onerror = () => { janji = null; no(new Error('QR')); };
  document.head.append(s);
}));
export async function gambarQR(teks) {
  await muat();
  const q = globalThis.qrcode(0, 'M'), TEPI = 3, NS = 'http://www.w3.org/2000/svg';
  q.addData(teks); q.make();
  const n = q.getModuleCount(), s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'), jl = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) jl.push('M' + (c + TEPI) + ' ' + (r + TEPI) + 'h1v1h-1z');
  s.setAttribute('viewBox', '0 0 ' + (n + 2 * TEPI) + ' ' + (n + 2 * TEPI)); s.setAttribute('shape-rendering', 'crispEdges');
  p.setAttribute('d', jl.join('')); s.append(p);
  return s;
}
