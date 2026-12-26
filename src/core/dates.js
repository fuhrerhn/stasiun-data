// Tanggal disimpan sebagai teks "2026-12-24" dan jam sebagai "19:30".
// Bentuk ini mudah dibandingkan dan tidak bergeser karena zona waktu.

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
  'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const pad = (n) => String(n).padStart(2, '0');

export const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => toKey(new Date());

// Jam 12 siang dipakai supaya penambahan hari tidak meleset di zona mana pun.
export function toDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key, days) {
  const date = toDate(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / 86400000);
export const dayName = (key) => DAYS[toDate(key).getDay()];
export const monthName = (key) => MONTHS[Number(key.slice(5, 7)) - 1];
export const isWeekend = (key) => [0, 6].includes(toDate(key).getDay());

// "Kam, 24 Des"
export const shortDate = (key) => `${dayName(key).slice(0, 3)}, ${Number(key.slice(8))} ${monthName(key).slice(0, 3)}`;
// "Kamis, 24 Desember"
export const longDate = (key) => `${dayName(key)}, ${Number(key.slice(8))} ${monthName(key)}`;
// "19.30"
export const clock = (time) => time.replace(':', '.');
export const clockOf = (date) => `${pad(date.getHours())}.${pad(date.getMinutes())}`;

// Senin dianggap awal pekan.
export function startOfWeek(key) {
  const day = toDate(key).getDay();
  return addDays(key, day === 0 ? -6 : 1 - day);
}

// 6600 detik menjadi "1 jam 50 menit"
export function duration(seconds) {
  const minutes = seconds > 0 ? Math.max(1, Math.floor(seconds / 60)) : 0;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} menit`;
  return m ? `${h} jam ${m} menit` : `${h} jam`;
}

// 125 detik menjadi "02.05"
export const countdown = (seconds) => `${pad(Math.floor(seconds / 60))}.${pad(seconds % 60)}`;

const NUMBERS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
export const numberWord = (n) => NUMBERS[n] ?? String(n);
export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
