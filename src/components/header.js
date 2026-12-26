// Kop halaman, menu bawah di ponsel, dan menu karakter.
import { html, raw, render } from '../core/html.js';
import { NAME_LENGTH, nickname, state, updateProfile, hasUnsaved, flush, clearUser, forgetDevice } from '../core/store.js';
import { duration } from '../core/dates.js';
import { currentPalette, currentTheme, nextPalette, nextTheme, PALETTES, THEMES } from '../core/display.js';
import { changePassword, checkNewPassword, createInvite, signOut } from '../core/auth.js';
import { getTrack } from '../lessons/index.js';
import { go, showPage } from '../core/router.js';
import { avatar } from './avatar.js';
import { icon } from './icons.js';
import { confirmDialog, openDialog, toast } from './overlays.js';
import { themeButton } from './theme-button.js';

// Logo: kereta dari depan. Jendelanya berisi grafik batang.
export const logo = raw(`<svg width="32" height="32" viewBox="0 0 32 32" style="flex:none" aria-hidden="true"><rect x="5" y="1" width="22" height="24" rx="7" fill="var(--ink)"/><rect x="9" y="5" width="14" height="10" rx="2" fill="var(--bg)"/><rect x="10.5" y="10" width="3" height="3.5" fill="var(--py)"/><rect x="14.5" y="8.25" width="3" height="5.25" fill="var(--sql)"/><rect x="18.5" y="6.5" width="3" height="7" fill="var(--proyek)"/><circle cx="11" cy="20" r="1.75" fill="var(--bg)"/><circle cx="21" cy="20" r="1.75" fill="var(--bg)"/><path d="M9.5 26 6 31M22.500 26 26 31M8.500 28.500h15" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/></svg>`);

const NAV = [['beranda', 'Beranda', 'house'], ['belajar', 'Belajar', 'route'], ['editor', 'Editor', 'code'], ['nilai', 'Nilai', 'chart']];
export const totalSeconds = () => Object.values(state.progress).reduce((sum, row) => sum + (row.seconds ?? 0), 0);

// inSession: kop yang lebih tenang saat belajar. old: halaman materi lama, dengan pengalih jalur dan penanda.
export function header(active, { inSession = false, old = false } = {}) {
  const track = getTrack(state.profile.track);
  const current = (path) => raw(path === active ? 'aria-current="page"' : '');
  return html`<header class="app-header">
    <div class="brand"><a href="#/beranda" aria-label="Stasiun Data, ke beranda">${logo}<span class="brand-name">Stasiun Data</span></a>
      ${old && track && html`<a class="track-switch" href="#/jalur" aria-label="Jalur ${track.name}. Ganti jalur">${track.name}${icon('chevrons-up-down')}</a>`}</div>
    ${NAV.map(([path, label]) => html`<a class="nav-link" href="#/${path}" ${current(path)}>${label}</a>`)}
    ${!inSession && html`<span class="inline study-time" title="Total waktu belajar">${icon('clock')}${duration(totalSeconds())}</span>`}
    ${themeButton()}
    <button type="button" class="avatar-button" data-menu aria-haspopup="menu" aria-expanded="false" aria-label="Menu akun ${state.profile.username}">${avatar(state.profile.character, 40)}</button>
  </header>${old && !inSession && oldNote(active)}`;
}

const oldNote = (active) => html`<nav class="old-note" aria-label="Materi lama"><span class="grow"><b>Materi lama.</b> Susunannya per tanggal. Progres di sini tetap tersimpan.</span>
  ${state.profile.track && [['materi-lama', 'Sesi'], ['jadwal', 'Jadwal']].map(([path, label]) => html`<a href="#/${path}" ${raw(path === active ? 'aria-current="page"' : '')}>${label}</a>`)}<a href="#/beranda">Belajar per topik</a></nav>`;

export const tabBar = (active) => html`<nav class="tab-bar" aria-label="Menu utama">${NAV.map(([path, label, name]) =>
  html`<a href="#/${path}" ${raw(path === active ? 'aria-current="page"' : '')}>${icon(name)}${label}</a>`)}</nav>`;

// ---------- Menu karakter. Dipasang sekali untuk seluruh aplikasi.
export function startMenu() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-menu]');
    const open = document.querySelector('.menu');
    if (open && !event.target.closest('.menu')) closeMenu();
    if (button && !open) openMenu(button);
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(true); });
  addEventListener('hashchange', () => closeMenu());
}

function closeMenu(returnFocus = false) {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  menu.remove();
  const button = document.querySelector('[data-menu]');
  button?.setAttribute('aria-expanded', 'false');
  if (returnFocus) button?.focus();
}

function openMenu(button) {
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  const item = (action, name, label, note = '') => html`<button type="button" role="menuitem" class="menu-item" data-action="${action}">
    ${icon(name)}<span class="grow">${label}</span><span class="muted">${note}</span></button>`;
  render(menu, html`<div class="menu-title"><b>${state.profile.username}</b></div>
    ${item('name', 'pencil', 'Nama panggilan', nickname() || 'Belum diisi')}
    ${item('character', 'user-pen', 'Atur karakter')}
    ${item('schedule', 'calendar-days', 'Jadwal')}
    ${item('theme', 'theme', 'Tema', THEMES[currentTheme()])}
    ${item('palette', 'settings', 'Warna', PALETTES[currentPalette()])}
    ${item('password', 'key', 'Ganti kata sandi')}
    ${state.profile.is_owner && item('invite', 'user-plus', 'Undang orang lain')}
    ${item('sign-out', 'log-out', 'Keluar')}`);
  menu.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'theme') { menu.querySelector('[data-action="theme"] .muted').textContent = nextTheme(); return; }
    if (action === 'palette') { menu.querySelector('[data-action="palette"] .muted').textContent = nextPalette(); return; }
    if (!action) return;
    closeMenu();
    MENU_ACTIONS[action]();
  });
  document.body.append(menu);
  button.setAttribute('aria-expanded', 'true');
  menu.querySelector('button').focus();
}

const MENU_ACTIONS = {
  character: () => go('karakter'),
  schedule: () => go('jadwal'),

  async name() {
    let value = nickname();
    const answer = await openDialog({
      title: 'Nama panggilan',
      body: html`<label class="field" style="margin-top:16px"><span>Nama ini muncul di beranda dan halaman hasil.</span><span class="input"><input name="nickname" type="text" autocomplete="nickname" maxlength="${NAME_LENGTH}" value="${value}"></span></label>`,
      actions: [{ label: 'Simpan nama', value: 'save' }, { label: 'Batal', value: 'cancel' }],
      onOpen(dialog, close) {
        const input = dialog.querySelector('input');
        input.addEventListener('input', () => { value = input.value; });
        input.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); close('save'); } });
        input.focus();
      },
    });
    if (answer !== 'save') return;
    updateProfile({ settings: { ...state.profile.settings, name: value.trim() } });
    toast(value.trim() ? 'Nama panggilan tersimpan.' : 'Nama panggilan dikosongkan.');
    showPage();
  },

  async password() {
    await openDialog({
      title: 'Ganti kata sandi',
      body: html`<form style="margin-top:16px"><input type="text" autocomplete="username" value="${state.profile.username}" hidden>
        ${[['old', 'Kata sandi lama', 'current-password'], ['new', 'Kata sandi baru', 'new-password'], ['repeat', 'Ulangi kata sandi baru', 'new-password']].map(([name, label, auto]) =>
          html`<label class="field"><span>${label}</span><span class="input"><input name="${name}" type="password" autocomplete="${auto}" required></span></label>`)}
        <p class="form-error is-bold" role="alert" hidden></p>
        <button class="button is-wide">Simpan kata sandi</button></form>`,
      actions: [],
      onOpen(dialog, close) {
        dialog.querySelector('form').addEventListener('submit', async (event) => {
          event.preventDefault();
          const f = event.target.elements;
          const error = dialog.querySelector('.form-error');
          const show = (text) => { error.hidden = !text; render(error, text ? html`${icon('circle-x')}${text}` : ''); };
          const problem = checkNewPassword(f.new.value, f.repeat.value);
          if (problem) { show(problem); return; }
          const button = dialog.querySelector('button');
          button.disabled = true;
          try {
            await changePassword(state.profile.username, f.old.value, f.new.value);
            close('saved');
            toast('Kata sandi sudah diganti.');
          } catch (e) { show(e.message); button.disabled = false; }
        });
      },
    });
  },

  async invite() {
    const sure = await confirmDialog({
      title: 'Buat undangan?',
      text: 'Satu tautan hanya dapat digunakan oleh satu orang dan berlaku 7 hari. Mereka punya progres sendiri dan tidak bisa melihat progresmu.',
      yes: 'Buat tautan',
    });
    if (!sure) return;
    try {
      const { inviteCode } = await createInvite();
      const link = `${location.origin}/#/daftar?undangan=${inviteCode}`;
      const answer = await openDialog({
        title: 'Tautan undangan',
        body: html`<p class="secondary">Kirim tautan ini kepada orang yang kamu undang.</p><code class="recovery-code" style="font-size:16px;line-height:24px">${link}</code>`,
        actions: [{ label: 'Salin tautan', value: 'copy', icon: 'copy' }, { label: 'Tutup', value: 'close' }],
      });
      if (answer === 'copy') { await navigator.clipboard.writeText(link); toast('Tautan undangan sudah disalin.'); }
    } catch (error) { toast(error.message); }
  },

  async 'sign-out'() {
    if (hasUnsaved()) await flush();
    const userId = state.user.id;
    if (hasUnsaved()) {
      const sure = await confirmDialog({
        title: 'Keluar sebelum tersimpan?',
        text: 'Jawaban terakhirmu belum terkirim karena koneksi terputus. Jawaban itu tetap ada di perangkat ini dan dikirim saat kamu masuk lagi.',
        yes: 'Keluar', no: 'Tetap di sini',
      });
      if (!sure) return;
    } else forgetDevice(userId);
    await signOut();
    clearUser();
    go('masuk');
  },
};
