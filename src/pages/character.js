// Atur karakter. Pratinjau berubah langsung, disimpan dengan tombol.
import { html, raw, render } from '../core/html.js';
import { state, updateProfile } from '../core/store.js';
import { go } from '../core/router.js';
import { avatarSvg, HAIR_COLORS, HAIR_STYLES, HATS, JACKETS, readCharacter, SKINS } from '../components/avatar.js';
import { header, tabBar } from '../components/header.js';
import { icon } from '../components/icons.js';
import { toast } from '../components/overlays.js';

const SKIN_NAMES = ['Sangat terang', 'Terang', 'Sawo matang', 'Cokelat', 'Gelap'];
const HAIR_NAMES = ['Hitam', 'Cokelat', 'Abu-abu', 'Biru'];
const JACKET_NAMES = ['Hijau', 'Biru', 'Magenta', 'Kuning tua', 'Abu-abu tua'];

export function characterPage() {
  let look = readCharacter(state.profile.character);
  const swatches = (name, colors, names) => colors.map((color, i) => html`<label class="swatch" style="background:${color}" title="${names[i]}">
    <input type="radio" name="${name}" value="${color}" aria-label="${names[i]}" ${raw(look[name] === color ? 'checked' : '')}></label>`);
  const looks = (name, options, preview) => Object.entries(options).map(([value, label]) => html`<label class="look" title="${label}">
    <input type="radio" name="${name}" value="${value}" aria-label="${label}" ${raw(String(look[name]) === value ? 'checked' : '')}><span data-look="${name}:${value}" style="width:100%;height:100%;display:grid;place-items:center">${preview(value)}</span></label>`);
  const small = (patch) => avatarSvg({ ...look, ...patch }, 'transparent');
  const row = (label, content, name = '') => html`<div class="character-row" role="radiogroup" aria-label="${label}" data-row="${name}"><b>${label}</b><div>${content}</div></div>`;

  return {
    title: 'Atur karakter',
    view: html`${header('')}${tabBar('')}<main class="page"><form class="character-page">
      <div class="character-side"><div class="character-preview">${avatarSvg(look)}</div>
        <div class="line" style="display:flex;align-items:center;margin-top:24px;--c:var(--sql)"><span class="track"></span><span class="station is-current"></span><span class="track is-ahead"></span></div>
        <p class="secondary" style="text-align:center;margin-top:16px">Karakter ini muncul di sesi yang sedang kamu kerjakan.</p></div>
      <div class="character-options"><h1 class="is-small" tabindex="-1" style="padding-bottom:16px">Atur karakter</h1>
        ${row('Warna kulit', swatches('skin', SKINS, SKIN_NAMES))}
        ${row('Rambut', looks('hair', HAIR_STYLES, (hair) => small({ hair, hat: 'none' })))}
        ${row('Warna rambut', swatches('hairColor', HAIR_COLORS, HAIR_NAMES), 'hairColor')}
        ${row('Penutup kepala', looks('hat', HATS, (hat) => (hat === 'none' ? icon('ban') : small({ hat }))), 'hat')}
        ${row('Kacamata', looks('glasses', { false: 'Tanpa kacamata', true: 'Dengan kacamata' }, (g) => small({ glasses: g === 'true' })))}
        ${row('Warna jaket', swatches('jacket', JACKETS, JACKET_NAMES))}
        <div class="inline" style="border-top:1px solid var(--line);padding:20px 0"><button class="button">${icon('check')}Simpan karakter</button>
          <button type="button" class="button is-quiet" data-random>${icon('shuffle')}Pilih acak</button></div></div></form></main>`,
    mount(root) {
      const form = root.querySelector('form');
      const update = () => {
        render(root.querySelector('.character-preview'), avatarSvg(look));
        root.querySelectorAll('[data-look]').forEach((box) => {
          const [name, value] = box.dataset.look.split(':');
          if (name === 'hat' && value === 'none') return;
          render(box, small(name === 'glasses' ? { glasses: value === 'true' } : name === 'hair' ? { hair: value, hat: 'none' } : { [name]: value }));
        });
        // Dengan hijab, pilihan topi tidak berlaku dan warna rambut menjadi warna hijab.
        const hijab = look.hair === 'hijab';
        root.querySelector('[data-row="hat"]').hidden = hijab;
        root.querySelector('[data-row="hairColor"] b').textContent = hijab ? 'Warna hijab' : 'Warna rambut';
      };
      update();
      form.addEventListener('change', () => {
        const data = Object.fromEntries(new FormData(form));
        look = readCharacter({ ...data, glasses: data.glasses === 'true' });
        update();
      });
      root.querySelector('[data-random]').addEventListener('click', () => {
        const pick = (list) => list[Math.floor(Math.random() * list.length)];
        look = { skin: pick(SKINS), hair: pick(Object.keys(HAIR_STYLES)), hairColor: pick(HAIR_COLORS), hat: pick(Object.keys(HATS)), glasses: Math.random() < .5, jacket: pick(JACKETS) };
        Object.entries(look).forEach(([name, value]) => { form.elements[name].value = String(value); });
        update();
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        updateProfile({ character: look });
        toast('Karakter tersimpan.');
        go('beranda');
      });
    },
  };
}
