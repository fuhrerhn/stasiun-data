// Masuk, daftar dengan undangan, dan lupa kata sandi.
import { html, raw, render } from '../core/html.js';
import { checkNewAccount, register, resetPassword, signIn } from '../core/auth.js';
import { loadUser } from '../core/store.js';
import { go } from '../core/router.js';
import { avatarSvg, DEFAULT_CHARACTER } from '../components/avatar.js';
import { logo } from '../components/header.js';
import { icon } from '../components/icons.js';
import { toast } from '../components/overlays.js';
import { themeButton } from '../components/theme-button.js';

const field = ({ name, label, type = 'text', autocomplete, iconName, value = '', note }) => html`<label class="field"><span>${label}</span>
  <span class="input">${icon(iconName)}<input name="${name}" type="${type}" value="${value}" autocomplete="${autocomplete}" autocapitalize="none" spellcheck="false" required>
    ${type === 'password' && html`<button type="button" class="button is-icon" data-reveal aria-label="Tampilkan kata sandi">${icon('eye')}</button>`}</span>
  ${note && html`<span class="muted">${note}</span>`}</label>`;

// Kerangka yang sama untuk ketiga halaman.
function shell(title, content) {
  return html`<div class="sign-in"><div class="sign-in-form"><div class="sign-in-top"><span class="brand">${logo}Stasiun Data</span>${themeButton(true)}</div>
      <form novalidate><h1 tabindex="-1">${title}</h1><p class="form-error is-bold" role="alert" hidden></p>${content}</form></div>
    <div class="sign-in-art">${ART}</div></div>`;
}

function mountForm(root, onSubmit) {
  const form = root.querySelector('form');
  const error = root.querySelector('.form-error');
  root.querySelectorAll('[data-reveal]').forEach((button) => button.addEventListener('click', () => {
    const input = button.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    render(button, icon(show ? 'eye-off' : 'eye'));
    button.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
  }));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button:not([type])');
    const label = button.textContent;
    error.hidden = true;
    button.disabled = true;
    render(button, html`${icon('loader', 'spin')}${label}`);
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
    } catch (e) {
      error.hidden = false;
      render(error, html`${icon('circle-x')}${e.message}`);
      form.querySelectorAll('.input').forEach((box) => box.classList.add('is-wrong'));
    }
    if (button.isConnected) { button.disabled = false; button.textContent = label; }
  });
  form.addEventListener('input', () => form.querySelectorAll('.is-wrong').forEach((box) => box.classList.remove('is-wrong')));
  form.querySelector('input')?.focus();
}

async function enter(username, password) {
  const user = await signIn(username, password);
  await loadUser(user);
  go(new URLSearchParams(location.hash.split('?')[1]).get('lanjut') || 'beranda');
}

export function signInPage() {
  return {
    title: 'Masuk',
    view: shell('Masuk', html`
      ${field({ name: 'username', label: 'Nama pengguna', autocomplete: 'username', iconName: 'user' })}
      ${field({ name: 'password', label: 'Kata sandi', type: 'password', autocomplete: 'current-password', iconName: 'key' })}
      <button class="button is-wide">Masuk</button>
      <p class="secondary" style="margin-top:16px"><a class="link-button" href="#/lupa">Lupa kata sandi?</a><br>Akun baru hanya bisa dibuat dengan tautan undangan.</p>`),
    mount(root) {
      mountForm(root, async ({ username, password }) => {
        if (!username.trim() || !password) throw new Error('Isi nama pengguna dan kata sandi.');
        await enter(username, password);
      });
    },
  };
}

export function registerPage(params, query) {
  const invite = query.get('undangan') ?? '';
  return {
    title: 'Buat akun',
    view: shell('Buat akun', html`
      ${!invite && field({ name: 'invite', label: 'Kode undangan', autocomplete: 'off', iconName: 'user-plus' })}
      ${field({ name: 'username', label: 'Nama pengguna', autocomplete: 'username', iconName: 'user', note: 'Huruf kecil, angka, atau garis bawah.' })}
      ${field({ name: 'password', label: 'Kata sandi', type: 'password', autocomplete: 'new-password', iconName: 'key', note: 'Minimal 8 karakter.' })}
      ${field({ name: 'repeat', label: 'Ulangi kata sandi', type: 'password', autocomplete: 'new-password', iconName: 'key' })}
      <button class="button is-wide">Buat akun</button>
      <p class="secondary" style="margin-top:16px">Sudah punya akun? <a class="link-button" href="#/masuk">Masuk</a></p>`),
    mount(root) {
      mountForm(root, async (data) => {
        const problem = checkNewAccount(data.username, data.password, data.repeat);
        if (problem) throw new Error(problem);
        const { recoveryCode, username } = await register(invite || data.invite, data.username, data.password);
        showRecoveryCode(root, recoveryCode, 'Akunmu sudah jadi', () => enter(username, data.password));
      });
    },
  };
}

export function forgotPage() {
  return {
    title: 'Lupa kata sandi',
    view: shell('Lupa kata sandi', html`
      ${field({ name: 'username', label: 'Nama pengguna', autocomplete: 'username', iconName: 'user' })}
      ${field({ name: 'code', label: 'Kode pemulihan', autocomplete: 'off', iconName: 'key', note: 'Kode 20 huruf yang kamu simpan saat membuat akun.' })}
      ${field({ name: 'password', label: 'Kata sandi baru', type: 'password', autocomplete: 'new-password', iconName: 'key', note: 'Minimal 8 karakter.' })}
      ${field({ name: 'repeat', label: 'Ulangi kata sandi baru', type: 'password', autocomplete: 'new-password', iconName: 'key' })}
      <button class="button is-wide">Simpan kata sandi baru</button>
      <p class="secondary" style="margin-top:16px"><a class="link-button" href="#/masuk">Kembali ke halaman masuk</a></p>`),
    mount(root) {
      mountForm(root, async (data) => {
        const problem = checkNewAccount(data.username, data.password, data.repeat);
        if (problem) throw new Error(problem);
        const { recoveryCode, username } = await resetPassword(data.username, data.code, data.password);
        showRecoveryCode(root, recoveryCode, 'Kata sandi sudah diganti', () => enter(username, data.password));
      });
    },
  };
}

// Kode hanya tampil sekali, jadi tombol lanjut baru aktif setelah dikonfirmasi.
function showRecoveryCode(root, code, title, onContinue) {
  const box = root.querySelector('.sign-in-form > form');
  const panel = document.createElement('div');
  render(panel, html`<h1 tabindex="-1" style="margin-bottom:8px">${title}</h1>
    <p>Simpan kode pemulihan ini. Kode ini satu-satunya cara mengganti kata sandi jika kamu lupa, dan hanya tampil sekali.</p>
    <code class="recovery-code">${code}</code>
    <button type="button" class="button is-outline is-wide" data-copy>${icon('copy')}Salin kode</button>
    <label class="task" style="border:0;padding:20px 0"><input type="checkbox"><span>Kode sudah kusimpan di tempat aman.</span></label>
    <p class="form-error is-bold" role="alert" hidden></p>
    <button type="button" class="button is-wide" data-continue disabled>Masuk ke Stasiun Data</button>`);
  box.replaceWith(panel);
  const next = panel.querySelector('[data-continue]');
  panel.querySelector('input').addEventListener('change', (event) => { next.disabled = !event.target.checked; });
  panel.querySelector('[data-copy]').addEventListener('click', async () => { await navigator.clipboard.writeText(code); toast('Kode pemulihan sudah disalin.'); });
  next.addEventListener('click', async () => {
    next.disabled = true;
    try { await onContinue(); } catch (error) {
      const box2 = panel.querySelector('.form-error');
      box2.hidden = false;
      render(box2, html`${icon('circle-x')}${error.message}`);
      next.disabled = false;
    }
  });
  panel.querySelector('h1').focus();
}

const ART = raw(`<svg viewBox="40 60 560 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none"><path d="M0 520H150Q170 520 184 506L300 390Q314 376 334 376" stroke="var(--sql)" stroke-width="22"/><path d="M320 376H640" stroke="var(--rail)" stroke-width="36" stroke-dasharray="5 17"/><path d="M320 368H640M320 384H640" stroke="var(--rail)" stroke-width="4"/></g><circle cx="118" cy="520" r="24" fill="var(--sql)"/><path d="m107.500 520 7 8 14-16" stroke="var(--up)" stroke-width="5" fill="none"/><circle cx="520" cy="376" r="19" fill="var(--up)" stroke="var(--py)" stroke-width="8"/><circle cx="320" cy="376" r="28" fill="var(--up)" stroke="var(--ink)" stroke-width="6"/><circle cx="320" cy="376" r="13" fill="var(--sql)"/><path d="M300 304 320 338 340 304Z" fill="var(--ink)"/><circle cx="320" cy="226" r="92" fill="var(--ink)"/><svg x="236" y="142" width="168" height="168" viewBox="0 0 168 168"><clipPath id="art-face"><circle cx="84" cy="84" r="84"/></clipPath><g clip-path="url(#art-face)">${avatarSvg(DEFAULT_CHARACTER)}</g></svg></svg>`);
