// Karakter pengguna, digambar dari beberapa lapis bentuk sederhana.
import { html, raw } from '../core/html.js';

export const SKINS = ['#f1c9a5', '#dba878', '#c98f63', '#9a6340', '#6b4128'];
export const HAIR_COLORS = ['#231a15', '#5a3a22', '#8a8f8c', '#2360b5'];
export const JACKETS = ['#0b6b50', '#2360b5', '#a62b6f', '#b87a00', '#3a423e'];
export const HAIR_STYLES = { short: 'Pendek', curly: 'Ikal', long: 'Panjang', hijab: 'Hijab' };
export const HATS = { none: 'Tanpa penutup kepala', conductor: 'Topi masinis', peci: 'Peci' };
export const DEFAULT_CHARACTER = { skin: SKINS[2], hair: 'short', hairColor: HAIR_COLORS[0], hat: 'conductor', glasses: true, jacket: JACKETS[0] };

// Setiap gaya rambut punya lapisan belakang (di balik wajah) dan depan.
const HAIR = {
  short: (c) => ['', `<path d="M29 45C25 22 36 13 49 13c15 0 23 11 18 32-2-7-5-11-9-13-9 4-19 3-25 0-2 4-3 8-4 13Z" fill="${c}"/>`],
  curly: (c) => ['', `<g fill="${c}"><circle cx="33" cy="31" r="8"/><circle cx="38" cy="21" r="9"/><circle cx="49" cy="17" r="9"/><circle cx="60" cy="22" r="9"/><circle cx="64" cy="32" r="7"/></g>`],
  long: (c) => [`<path d="M27 42C23 18 36 11 48 11s26 7 21 31c-1 12 1 22 4 28H23c3-6 5-16 4-28Z" fill="${c}"/>`,
    `<path d="M30 43c0-14 6-19 17-20-3 7-10 12-17 20Zm36 0c0-12-6-19-19-20 4 9 11 13 19 20Z" fill="${c}"/>`],
  hijab: (c) => [`<path d="M23 44C21 20 34 10 48 10s27 10 25 34c0 14 4 22 6 30-8 10-54 10-62 0 2-8 6-16 6-30Z" fill="${c}"/>`,
    `<path fill-rule="evenodd" d="M27 42C26 22 36 13 48 13s22 9 21 29c0 16-8 27-21 29-13-2-21-13-21-29Zm6 2c0 11 6 19 15 19s15-8 15-19c0-10-5-16-15-16s-15 6-15 16Z" fill="${c}"/>`],
};
const HAT = {
  none: '',
  conductor: '<path d="M27 27C27 13 37 9 48 9s21 4 21 18Z" fill="#22302a"/><path d="M26 25h44v7H26Z" fill="#cf3b27"/><path d="M27 32h42c2 0 1 5-3 5-10-3-26-3-36 0-4 0-5-5-3-5Z" fill="#141b17"/><circle cx="48" cy="18" r="3.5" fill="#e3a700"/>',
  peci: '<path d="M29 29 33 11c9-3 21-3 30 0l4 18c-12-4-26-4-38 0Z" fill="#1b211e"/>',
};
const SIDE_HAIR = (c) => `<path d="M30 44c0-8 1-12 4-14h28c3 2 4 6 4 14-2-6-3-8-5-10H35c-2 2-4 4-5 10Z" fill="${c}"/>`;

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

// Hanya nilai dari daftar di atas yang dipakai, apa pun isi database.
export function readCharacter(saved = {}) {
  const d = DEFAULT_CHARACTER;
  return {
    skin: pick(saved.skin, SKINS, d.skin),
    hair: pick(saved.hair, Object.keys(HAIR_STYLES), d.hair),
    hairColor: pick(saved.hairColor, HAIR_COLORS, d.hairColor),
    hat: pick(saved.hat, Object.keys(HATS), d.hat),
    glasses: typeof saved.glasses === 'boolean' ? saved.glasses : d.glasses,
    jacket: pick(saved.jacket, JACKETS, d.jacket),
  };
}

export function avatarSvg(saved, background = '#d7e6df') {
  const c = readCharacter(saved);
  const hijab = c.hair === 'hijab';
  const hat = hijab ? 'none' : c.hat;
  const [back, front] = HAIR[c.hair](c.hairColor);
  const neck = `<path d="M41 60h14v13c-3 5-11 5-14 0Z" fill="${c.skin}"/><path d="M41 62c4 4 10 4 14 0v5c-4 3-10 3-14 0Z" fill="#000" opacity=".12"/><path d="m37 73 11 11 11-11 5 2-16 16-16-16Z" fill="#fff" opacity=".9"/>`;
  const ears = `<circle cx="30" cy="45" r="4" fill="${c.skin}"/><circle cx="66" cy="45" r="4" fill="${c.skin}"/>`;
  const glasses = '<g fill="none" stroke="#17201b" stroke-width="2"><circle cx="41" cy="44" r="6.5"/><circle cx="55" cy="44" r="6.5"/></g>';
  return raw(`<svg viewBox="0 0 96 96" width="100%" height="100%" style="display:block" aria-hidden="true">
    <rect width="96" height="96" fill="${background}"/>
    ${hijab ? '' : back}
    <path d="M12 98C12 78 28 72 48 72s36 6 36 26Z" fill="${c.jacket}"/>
    ${hijab ? back : neck}
    <rect x="31" y="22" width="34" height="42" rx="16" fill="${c.skin}"/>
    ${hijab ? '' : ears}
    <circle cx="41" cy="44" r="2.2" fill="#17201b"/><circle cx="55" cy="44" r="2.2" fill="#17201b"/>
    <path d="M42 53c3 4 9 4 12 0" stroke="#17201b" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${hat !== 'none' && c.hair === 'short' ? SIDE_HAIR(c.hairColor) : front}
    ${HAT[hat]}${c.glasses ? glasses : ''}</svg>`);
}

export const avatar = (character, size, ring = false) =>
  html`<div class="avatar ${ring ? 'has-ring' : ''}" style="width:${size}px;height:${size}px">${avatarSvg(character)}</div>`;
