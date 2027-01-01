/* DOM tiruan secukupnya untuk menjalankan animasi tanpa peramban. Semua nilai yang ditulis ke gambar diperiksa: NaN atau undefined berarti gambarnya rusak. */
export const rusak = [];
const cek = (k, v) => { if (/NaN|undefined|Infinity|null/.test(String(v))) rusak.push(k + '=' + String(v).slice(0, 80)); return v; };
const gaya = () => new Proxy({ setProperty(k, v) { cek(k, v); }, removeProperty() {} }, { set(o, k, v) { cek(String(k), v); o[k] = v; return true; } });
export class El {
  constructor(tag) { this.tagName = tag; this.nodeType = 1; this.anak = []; this.attr = {}; this.style = gaya(); this.dataset = {}; this.teks = ''; this.kelas = new Set(); this.classList = { toggle: (k, v) => { const n = v === undefined ? !this.kelas.has(k) : !!v; if (n) this.kelas.add(k); else this.kelas.delete(k); return n; }, add: k => this.kelas.add(k), remove: k => this.kelas.delete(k), contains: k => this.kelas.has(k) }; }
  setAttribute(k, v) { this.attr[k] = cek(this.tagName + '.' + k, v); }
  getAttribute(k) { return k in this.attr ? this.attr[k] : null; }
  removeAttribute(k) { delete this.attr[k]; }
  append(...x) { x.forEach(a => this.anak.push(a && a.nodeType ? a : { nodeType: 3, textContent: cek('teks', a) })); }
  after() {}
  addEventListener() {}
  cloneNode() { const e = new El(this.tagName); Object.assign(e.attr, this.attr); return e; }
  get firstChild() { return this.anak[0] || null; }
  get lastChild() { return this.anak[this.anak.length - 1] || null; }
  get children() { return this.anak.filter(a => a.nodeType === 1); }
  get textContent() { return this.teks || this.anak.map(a => a.textContent).join(''); }
  set textContent(v) { this.teks = cek('teks', v); this.anak = []; }
}
export function pasangDom() { globalThis.document = { createElementNS: (_, t) => new El(t), createElement: t => new El(t), querySelector: () => null, addEventListener() {} }; }
