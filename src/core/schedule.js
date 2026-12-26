// Jadwal tiap sesi: { sessions: { "m1-s1": ["2026-12-24", "19:30", "21:30"] }, events: [...] }
import { addDays, daysBetween, isWeekend } from './dates.js';

const isBlocked = (day, events) => events.some((e) => !e.start && day >= e.from && day <= e.to);
const nextFreeDay = (day, events) => {
  while (isBlocked(day, events)) day = addDays(day, 1);
  return day;
};

// Jadwal awal untuk jalur yang belum punya tanggal: satu sesi per hari,
// malam di hari kerja dan pagi di akhir pekan.
export function planTrack(sessionIds, sessions, startDay, events = []) {
  const plan = {};
  let day = startDay;
  for (const id of sessionIds) {
    day = nextFreeDay(day, events);
    const start = isWeekend(day) ? 9 * 60 : 19 * 60 + 30;
    const end = start + (sessions[id].minutes ?? 120);
    plan[id] = [day, toTime(start), toTime(end)];
    day = addDays(day, 1);
  }
  return plan;
}

const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// Sesi yang tanggalnya sudah lewat dan belum selesai.
export function overdueSessions(ids, schedule, isFinished, todayKey) {
  return ids.filter((id) => !isFinished(id) && schedule.sessions?.[id] && schedule.sessions[id][0] < todayKey);
}

// Geser semua sesi yang belum selesai sehingga yang pertama jatuh hari ini.
// Urutan tidak berubah, dan hari yang ditutup (misalnya libur panjang) dilompati.
export function shiftSchedule(ids, schedule, isFinished, todayKey) {
  const pending = ids.filter((id) => !isFinished(id) && schedule.sessions?.[id]);
  if (!pending.length) return { schedule, days: 0, moved: 0 };
  const days = daysBetween(schedule.sessions[pending[0]][0], todayKey);
  if (days <= 0) return { schedule, days: 0, moved: 0 };

  const events = schedule.events ?? [];
  const sessions = { ...schedule.sessions };
  let extra = 0;
  for (const id of pending) {
    const [oldDay, start, end] = sessions[id];
    const wanted = addDays(oldDay, days + extra);
    const free = nextFreeDay(wanted, events);
    extra += daysBetween(wanted, free);
    sessions[id] = [free, start, end];
  }
  return { schedule: { ...schedule, sessions }, days, moved: pending.length };
}
