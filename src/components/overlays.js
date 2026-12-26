// Dialog dan pesan singkat.
import { html, render } from '../core/html.js';
import { icon } from './icons.js';

// Membuka dialog dan menunggu jawaban. Hasilnya value tombol yang ditekan, atau null
// jika ditutup dengan Escape. Elemen <dialog> bawaan browser menjaga fokus keyboard.
export function openDialog({ title, body = '', actions = [], onOpen }) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', title);
    render(dialog, html`<h2>${title}</h2>${body}<div class="dialog-actions">${actions.map((a, i) =>
      html`<button type="button" class="button ${i ? 'is-quiet' : ''}" data-value="${a.value}">${a.icon && icon(a.icon)}${a.label}</button>`)}</div>`);
    const close = (value) => { dialog.close(); dialog.remove(); resolve(value); };
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(null); });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) { close(null); return; }
      const button = event.target.closest('[data-value]');
      if (button) close(button.dataset.value);
    });
    document.body.append(dialog);
    dialog.showModal();
    onOpen?.(dialog, close);
  });
}

export async function confirmDialog({ title, text, yes, no = 'Batal' }) {
  const answer = await openDialog({
    title, body: html`<p class="secondary">${text}</p>`,
    actions: [{ label: yes, value: 'yes' }, { label: no, value: 'no' }],
  });
  return answer === 'yes';
}

// Pesan singkat di bawah layar, dengan tombol Urungkan bila perlu.
// Hanya satu pesan yang tampil, supaya "Urungkan" selalu berarti perubahan terakhir.
// action: tombol lain selain Urungkan, misalnya { label: 'Mulai lagi', run() {} }
export function toast(message, { undo, action = undo && { label: 'Urungkan', run: undo }, seconds = action ? 10 : 4 } = {}) {
  document.getElementById('toasts').replaceChildren();
  const box = document.createElement('div');
  box.dataset.undo = Boolean(undo);
  box.className = 'toast';
  render(box, html`<span class="grow">${message}</span>${action && html`<button type="button">${action.label}</button>`}`);
  const timer = setTimeout(() => box.remove(), seconds * 1000);
  box.querySelector('button')?.addEventListener('click', () => { clearTimeout(timer); box.remove(); action.run(); });
  document.getElementById('toasts').append(box);
}

// Kesempatan mengurungkan berakhir saat pindah halaman.
addEventListener('hashchange', () => document.querySelector('.toast[data-undo="true"]')?.remove());
