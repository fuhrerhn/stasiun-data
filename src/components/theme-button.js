// Tombol mode terang dan gelap. Ikonnya menunjukkan mode yang akan dipilih.
import { html, raw, render } from '../core/html.js';
import { isDark, toggleTheme } from '../core/display.js';
import { icon } from './icons.js';

const label = () => (isDark() ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
export const themeButton = (withText = false) => html`<button type="button" class="button is-subtle theme-button ${withText ? '' : 'is-icon'}" data-theme-button ${raw(withText ? 'data-text' : '')}
  aria-label="${label()}" title="${label()}">${icon(isDark() ? 'sun' : 'moon')}${withText && (isDark() ? 'Mode terang' : 'Mode gelap')}</button>`;

// Dipasang sekali. Semua tombol di layar ikut berubah saat tema berganti.
export function startThemeButtons() {
  document.addEventListener('click', (event) => { if (event.target.closest('[data-theme-button]')) toggleTheme(); });
  addEventListener('temaberubah', () => document.querySelectorAll('[data-theme-button]').forEach((button) => {
    render(button, html`${icon(isDark() ? 'sun' : 'moon')}${'text' in button.dataset && (isDark() ? 'Mode terang' : 'Mode gelap')}`);
    button.setAttribute('aria-label', label());
    button.title = label();
  }));
}
