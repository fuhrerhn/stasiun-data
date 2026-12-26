// Menyusun sesi dari bekal dan soal kodenya. Alurnya selalu sama: tujuan, dasar,
// cek pemahaman, soal kode, praktik mandiri, lalu menjelaskan dengan kata sendiri.
import { html, raw } from '../core/html.js';
import { lessonPlan } from '../core/lesson-plan.js';

const REVIEW_KEY = 'Buka catatanmu untuk topik ini. Nilai "Tepat" jika jawabanmu memuat gagasan utamanya tanpa kesalahan.';

// Tugas review ditulis dalam satu kalimat panjang di roadmap. Fungsi ini memecahnya:
// "(1) Apa itu power? (2) Sebutkan satu contoh. Lalu ulangi 3 pertanyaan review minggu 4 dan 7.
//  (B) SQL berbatas waktu: JOIN. (C) Kirim lamaran."
export function parseReview(goal) {
  const start = goal.indexOf('(1)');
  if (start < 0) return null;
  const [questionPart] = goal.slice(start).split(/Lalu ulangi|Setelah itu|\(B\)/);
  const weeks = goal.match(/Lalu ulangi 3 pertanyaan review minggu (\d+) dan (\d+)/);
  return {
    questions: questionPart.split(/\(\d\)/).map((q) => q.trim()).filter(Boolean),
    repeatWeeks: weeks ? [weeks[1], weeks[2]] : [],
    sqlTopic: goal.match(/\(B\) SQL berbatas waktu: (.*?)\.? \(C\)/)?.[1] ?? '',
    career: goal.match(/\(C\) (.*)$/)?.[1] ?? '',
    after: goal.match(/Setelah itu,\s*(.*)$/)?.[1] ?? '',
  };
}

const sourceLinks = (source) => (source?.url ? [[source.part ? `${source.name}, ${source.part}` : source.name, source.url]] : []);

const introStep = (session, text) => ({
  id: 'intro', type: 'read', title: 'Tujuan Sesi',
  body: String(html`<p>${text}</p><h3>Sesi ini selesai jika</h3><p>${session.done}</p>
    ${session.source && !session.source.url && html`<h3>Bahan</h3><p>${session.source.name}</p>`}
    ${session.udemy && html`<h3>Video pendamping di Udemy</h3><p>${session.udemy}</p>`}`),
  links: sourceLinks(session.source),
});
const taskStep = (id, title, text, tasks, proof = 'Tulis hasilnya, atau tempel tautan ke file, repositori, atau catatanmu.') =>
  ({ id, type: 'external', title, body: String(html`<p>${text}</p>`), tasks, proof });

// reviews: pertanyaan review tiap minggu, dipakai saat sebuah review mengulang minggu lama.
// guide: { primer, practice, deeper } dari practice/index.js.
export function buildGuidedSession(session, reviews = {}, guide = {}) {
  if (session.rest) {
    return [{ id: 'rest', type: 'read', title: 'Hari Libur', body: '<p>Tidak ada materi dan tidak ada target hari ini. Tandai selesai supaya karaktermu lanjut ke stasiun berikutnya.</p>' }];
  }
  const review = parseReview(session.goal);
  return review ? reviewSteps(session, review, reviews, guide) : regularSteps(session, guide);
}

const basicsStep = ({ basics, terms }, demo) => ({
  id: 'basics', type: 'read', title: 'Dasar yang Perlu Diketahui',
  body: String(html`${basics.map((text) => html`<p>${raw(text)}</p>`)}${demo && html`<h3>Contoh yang bisa dijalankan</h3>${raw(demo)}`}`),
  aside: String(html`<h3>Istilah penting</h3><dl class="terms">${terms.map(([term, meaning]) => html`<dt>${term}</dt><dd>${meaning}</dd>`)}</dl>`),
});

// Kotak "Kesalahan yang sering terjadi" pindah ke kolom samping supaya halamannya seimbang.
const MISTAKE_BOX = /<div class="mistake">([\s\S]*?)<\/div>/;
const deeperStep = ([title, body], i, session) => ({
  id: `deeper-${i + 1}`, type: 'read', title, body: body.replace(MISTAKE_BOX, ''),
  aside: body.match(MISTAKE_BOX)?.[1], links: sourceLinks(session.source),
});

// Praktik mandiri memakai sisa waktu sesi setelah materi dan soal selesai.
const MIN_PRACTICE = 20;

function regularSteps(session, { primer, practice, deeper = [] }) {
  const terms = primer?.terms.slice(0, 2).map(([term]) => term) ?? [];
  const learn = [
    introStep(session, session.goal),
    ...(primer ? [basicsStep(primer, practice?.demo),
      ...deeper.map((page, i) => deeperStep(page, i, session)),
      { id: 'check', type: 'quiz', title: 'Cek Pemahaman', ...primer.quiz }] : []),
    ...(practice?.tasks ?? []),
  ];
  const explain = {
    id: 'explain', type: 'essay', title: 'Jelaskan dengan Kata Sendiri',
    question: 'Tanpa melihat bahan, jelaskan inti sesi ini dalam tiga sampai lima kalimat, lalu beri satu contoh pemakaiannya.',
    ...(terms.length && { detail: String(html`<p>Pakai istilah ini di jawabanmu: <b>${terms[0]}</b> dan <b>${terms[1]}</b>.</p>`) }),
    key: String(html`Bandingkan dengan target sesi ini: ${session.done} Nilai "Tepat" jika penjelasanmu benar dan contohnya masuk akal.`),
  };
  const used = lessonPlan([...learn, explain]).minutes;
  const work = {
    ...taskStep('work', 'Praktik Mandiri', session.goal, primer ? [...primer.steps, session.done] : ['Bahan utama sudah dibaca atau ditonton', session.done]),
    links: sourceLinks(session.source), minutes: Math.max(MIN_PRACTICE, session.minutes - used),
  };
  return [...learn, work, explain];
}

// Review: tiga pertanyaan tanpa catatan, ulangan minggu lama, soal berbatas waktu, lalu tindak lanjut.
const PART_MINUTES = 60;

function reviewSteps(session, review, reviews, { practice }) {
  const hasThreeParts = Boolean(review.sqlTopic);
  const week = Number(session.title.match(/Minggu (\d+)/)?.[1]);
  const repeatWeeks = review.repeatWeeks.length ? review.repeatWeeks : [week - 4, week - 8].filter((w) => reviews[w]);
  const tasks = practice?.tasks ?? [];
  const steps = [
    introStep(session, hasThreeParts
      ? 'Review ini punya tiga bagian, masing-masing 60 menit: menjawab pertanyaan tanpa catatan, SQL berbatas waktu, dan karier.'
      : 'Jawab dulu tanpa membuka catatan. Setelah itu, kerjakan soal berbatas waktu dan perbaiki yang tertinggal pekan ini.'),
    ...review.questions.map((question, i) => ({
      id: `review-${i + 1}`, type: 'essay', title: `Pertanyaan ${i + 1}`, question: String(html`${question}`), key: REVIEW_KEY,
    })),
  ];
  if (repeatWeeks.length) {
    steps.push({
      id: 'repeat', type: 'essay', title: `Ulangan Review Minggu ${repeatWeeks.join(' dan ')}`,
      question: 'Pilih tiga pertanyaan lama, lalu jawab tanpa catatan.',
      detail: String(html`${repeatWeeks.map((w) => html`<h3>Minggu ${w}</h3><ul>${(reviews[w] ?? []).map((q) => html`<li>${q}</li>`)}</ul>`)}`),
      key: 'Bandingkan dengan catatan minggu itu. Nilai "Tepat" jika ketiga jawabanmu benar, dan "Sebagian" jika satu atau dua yang benar.',
    });
  }
  steps.push(...tasks);
  const taskMinutes = lessonPlan(tasks).minutes;
  if (hasThreeParts) {
    steps.push(
      { ...taskStep('sql', 'Catatan SQL Berbatas Waktu', `Topik: ${review.sqlTopic}. Kerjakan soal di atas tanpa AI dalam 60 menit. Pakai waktu yang tersisa untuk membahas soal yang salah.`,
        ['Semua soal dicoba tanpa petunjuk', 'Skor dicatat', 'Soal yang salah sudah dipahami'], 'Contoh: 4 dari 5 benar, salah di bagian NULL.'), minutes: Math.max(10, PART_MINUTES - taskMinutes) },
      { ...taskStep('career', 'Karier', review.career, ['Sudah dikerjakan selama 60 menit', 'Hasil atau tindak lanjutnya dicatat'], 'Contoh: perusahaan, posisi, dan tanggal kirim.'), minutes: PART_MINUTES },
    );
    return steps;
  }
  if (review.after.includes('lisan')) {
    steps.push({ ...taskStep('case', 'Studi Kasus Lisan', 'Pakai pengatur waktu dan bicara keras-keras, seolah ada pewawancara di depanmu. Kasusnya: transaksi berhasil turun 10% dalam dua pekan, dan pimpinan bertanya mengapa.',
      ['Tujuan dan definisi angkanya ditanyakan lebih dulu', 'Masalahnya dipecah menjadi beberapa bagian', 'Setiap dugaan punya data untuk memeriksanya', 'Ditutup dengan langkah pertama yang jelas'], 'Tulis struktur jawabanmu dan satu hal yang ingin diperbaiki.'), minutes: 45 });
  }
  steps.push({ id: 'refresh', type: 'adaptive', title: 'Ulangan Statistik dan Model', bank: 'statistics', count: 6 });
  const used = lessonPlan(steps).minutes;
  steps.push({ ...taskStep('work', 'Perbaiki yang Tertinggal', 'Buka halaman Nilai, lalu ulangi soal dengan nilai terendah dari pekan ini. Setelah itu, selesaikan sesi yang belum tuntas.',
    ['Minimal dua soal lama diperbaiki', 'Sesi pekan ini sudah tuntas atau digeser di Jadwal', session.done], 'Contoh: SQL naik dari 40 menjadi 80, satu sesi digeser.'), minutes: Math.max(MIN_PRACTICE, Math.round(session.minutes * 0.85) - used) });
  return steps;
}
