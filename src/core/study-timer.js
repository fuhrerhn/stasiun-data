// Penghitung waktu belajar.
import { getRow, updateRow } from './store.js';
import { today } from './dates.js';

// Hanya dihitung saat tab terlihat dan ada gerakan dalam dua menit terakhir,
// jadi laptop yang ditinggal terbuka tidak menambah jam belajar.
const IDLE_LIMIT = 120000;
const SAVE_EVERY = 15;
let lastActivity = Date.now();
['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((name) =>
  globalThis.addEventListener?.(name, () => { lastActivity = Date.now(); }, { passive: true, capture: true }));

export function trackStudyTime(sessionId, onTick = () => {}) {
  let unsaved = 0;
  const save = () => {
    if (!unsaved) return;
    const row = getRow(sessionId);
    const day = today();
    const daily = { ...row.daily_seconds, [day]: (row.daily_seconds?.[day] ?? 0) + unsaved };
    updateRow(sessionId, { daily_seconds: daily, seconds: (row.seconds ?? 0) + unsaved });
    unsaved = 0;
  };
  const tick = setInterval(() => {
    const active = document.visibilityState === 'visible' && Date.now() - lastActivity < IDLE_LIMIT;
    if (!active) { save(); return; }
    unsaved += 1;
    onTick((getRow(sessionId).seconds ?? 0) + unsaved);
    if (unsaved >= SAVE_EVERY) save();
  }, 1000);
  return () => { clearInterval(tick); save(); };
}
