// Tema dan skala layar.

const THEME_KEY = 'stasiun-tema';
const systemDark = matchMedia('(prefers-color-scheme: dark)');
export const THEMES = { system: 'Mengikuti perangkat', light: 'Terang', dark: 'Gelap' };
export const currentTheme = () => localStorage.getItem(THEME_KEY) ?? 'system';

function applyTheme() {
  const theme = currentTheme();
  document.documentElement.dataset.theme = theme === 'system' ? (systemDark.matches ? 'dark' : 'light') : theme;
  dispatchEvent(new Event('temaberubah'));
}
export function nextTheme() {
  const names = Object.keys(THEMES);
  const next = names[(names.indexOf(currentTheme()) + 1) % names.length];
  localStorage.setItem(THEME_KEY, next);
  applyTheme();
  return THEMES[next];
}

// Dua paduan warna. Yang tenang adalah bawaan.
const PALETTE_KEY = 'stasiun-warna';
export const PALETTES = { a: 'Tenang', b: 'Lebih berwarna' };
export const currentPalette = () => (localStorage.getItem(PALETTE_KEY) === 'b' ? 'b' : 'a');
export function nextPalette() {
  localStorage.setItem(PALETTE_KEY, currentPalette() === 'a' ? 'b' : 'a');
  document.documentElement.dataset.warna = currentPalette();
  return PALETTES[currentPalette()];
}

// Tombol di kop hanya punya dua pilihan: terang atau gelap.
export const isDark = () => document.documentElement.dataset.theme === 'dark';
export function toggleTheme() {
  localStorage.setItem(THEME_KEY, isDark() ? 'light' : 'dark');
  applyTheme();
}

// Rancangan dibuat untuk layar 1380 x 800. Di laptop yang lebih luas semuanya
// membesar merata, supaya ruang kosong tidak bertambah.
function applyScale() {
  const wide = innerWidth >= 1024;
  const scale = wide ? Math.min(1.8, Math.max(1, Math.min(innerWidth / 1380, innerHeight / 800))) : 1;
  const height = wide ? innerHeight / scale : (visualViewport?.height ?? innerHeight);
  document.body.style.zoom = scale;
  // Tinggi setelah dibesarkan. Dipakai CSS untuk merapatkan atau melonggarkan halaman belajar.
  document.documentElement.dataset.height = !wide ? '' : height < 860 ? 'short' : 'tall';
  document.documentElement.style.setProperty('--page-height', `${height}px`);
}

export function startDisplay() {
  document.documentElement.dataset.warna = currentPalette();
  applyTheme();
  applyScale();
  systemDark.addEventListener('change', applyTheme);
  addEventListener('resize', applyScale);
  visualViewport?.addEventListener('resize', applyScale);
}
