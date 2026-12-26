// Waktu fokus (Pomodoro) yang bisa diatur: lama fokus, istirahat, dan istirahat panjang.
// Yang disimpan adalah jam selesainya, jadi hitungan tetap tepat walau halaman dimuat ulang.
import { state, updateProfile } from './store.js';

// Batas setiap pengaturan. Satuan menit, kecuali "rounds" yang berupa jumlah.
export const LIMITS = {
  focus: { label: 'Fokus', unit: 'menit', min: 1, max: 180, usual: 25 },
  break: { label: 'Istirahat', unit: 'menit', min: 1, max: 60, usual: 5 },
  longBreak: { label: 'Istirahat panjang', unit: 'menit', min: 1, max: 120, usual: 15 },
  rounds: { label: 'Istirahat panjang setelah', unit: 'kali fokus', min: 2, max: 12, usual: 4 },
};
export const PRESETS = [
  { name: 'Ringan', focus: 15, break: 5, longBreak: 15, rounds: 4 },
  { name: 'Klasik', focus: 25, break: 5, longBreak: 15, rounds: 4 },
  { name: 'Panjang', focus: 50, break: 10, longBreak: 30, rounds: 3 },
];

// Nilai di luar batas atau yang bukan angka diganti, apa pun isi database.
export function readTimerSettings(saved = {}) {
  const settings = { sound: saved.sound !== false };
  for (const [name, { min, max, usual }] of Object.entries(LIMITS)) {
    const value = Math.round(Number(saved[name]));
    settings[name] = saved[name] === undefined || saved[name] === '' || !Number.isFinite(value) ? usual : Math.min(max, Math.max(min, value));
  }
  return settings;
}
export const timerSettings = () => readTimerSettings(state.profile?.settings?.timer);
export const saveTimerSettings = (values) => updateProfile({ settings: { ...state.profile.settings, timer: readTimerSettings(values) } });

// Setelah beberapa kali fokus, istirahatnya lebih panjang.
export const breakAfter = (finishedRounds, settings) => (finishedRounds % settings.rounds === 0 ? 'longBreak' : 'break');

const KEY = 'stasiun-fokus';
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
const write = (value) => (value ? sessionStorage.setItem(KEY, JSON.stringify(value)) : sessionStorage.removeItem(KEY));

export const focus = {
  get current() { return read(); },
  isBreak: () => Boolean(read()) && read().kind !== 'focus',
  secondsLeft() {
    const f = read();
    if (!f) return 0;
    return Math.max(0, f.pausedLeft ?? Math.ceil((f.endsAt - Date.now()) / 1000));
  },
  // kind: focus, break, atau longBreak
  start(kind = 'focus', finishedRounds = 0) {
    write({ kind, finishedRounds, endsAt: Date.now() + timerSettings()[kind] * 60000 });
  },
  togglePause() {
    const f = read();
    if (!f) return;
    const { pausedLeft, ...rest } = f;
    if (pausedLeft !== undefined) write({ ...rest, endsAt: Date.now() + pausedLeft * 1000 });
    else write({ ...f, pausedLeft: focus.secondsLeft() });
  },
  isPaused: () => read()?.pausedLeft !== undefined,
  stop() { write(null); },
};

// Dua nada pendek tanpa file suara.
export function playBell() {
  try {
    const audio = new AudioContext();
    [[660, 0], [880, .22]].forEach(([frequency, delay]) => {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(.18, audio.currentTime + delay);
      volume.gain.exponentialRampToValueAtTime(.001, audio.currentTime + delay + .5);
      tone.connect(volume).connect(audio.destination);
      tone.start(audio.currentTime + delay);
      tone.stop(audio.currentTime + delay + .5);
    });
    setTimeout(() => audio.close(), 1200);
  } catch { /* Browser tidak mengizinkan suara. Pesan di layar tetap muncul. */ }
}
