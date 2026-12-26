// Pembuat HTML yang aman.
// html`<p>${nilai}</p>` mengubah tanda seperti < menjadi teks biasa, supaya isi
// jawaban tidak pernah dijalankan sebagai kode. Hasil html`` lain boleh disisipkan.

class SafeHtml {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeText = (text) => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c]);

function toText(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof SafeHtml) return value.text;
  if (Array.isArray(value)) return value.map(toText).join('');
  return escapeText(value);
}

export function html(strings, ...values) {
  let text = strings[0];
  values.forEach((value, i) => { text += toText(value) + strings[i + 1]; });
  return new SafeHtml(text);
}

// Hanya untuk teks yang ditulis di kode ini sendiri (materi), bukan masukan pengguna.
export const raw = (text) => new SafeHtml(text ?? '');

export function render(element, content) {
  element.innerHTML = toText(content);
}
