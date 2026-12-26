// Sesi 16: Publikasi Proyek Olist.
import { arrangeSteps } from '../arrange-steps.js';
import { publishing } from '../theory/dashboard.js';
const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Kalimat Pembuka README',
    question: 'Kalimat pembuka mana yang paling membantu pembaca?',
    options: ['Proyek ini dibuat menggunakan SQL, Python, dan Tableau.', 'Analisis 99 ribu pesanan Olist untuk mencari wilayah dengan keterlambatan tertinggi dan hubungannya dengan skor ulasan.', 'Selamat datang di repositori saya.', 'Dashboard interaktif yang modern dan lengkap.'], answer: 1,
    why: 'Kalimat itu menyebut data, ukurannya, dan pertanyaan yang dijawab. Daftar alat bisa ditulis di bagian bawah.',
  },
  {
    id: 'e1', type: 'essay', title: 'Tiga Temuan Utama', question: 'Tulis tiga temuan utama dari proyek Olist. Masing-masing satu kalimat dengan satu angka.',
    key: 'Setiap kalimat menyebut apa yang ditemukan, angkanya, dan pembandingnya. Hindari kata seperti "signifikan" jika belum ada uji statistiknya.',
  },
  {
    id: 'e2', type: 'essay', title: 'Keterbatasan Proyek', question: 'Tulis minimal tiga keterbatasan analisismu dengan jujur.',
    key: 'Contoh: data berasal dari 2016 sampai 2018 dan hanya dari satu platform di Brasil, hubungan keterlambatan dan skor belum membuktikan sebab, serta sebagian pesanan tidak punya data barang atau ulasan.',
  },
  {
    id: 'q2', type: 'quiz', title: 'File yang Tidak Boleh Ikut',
    question: 'File mana yang tidak boleh masuk ke repositori publik?',
    options: ['<code>window.sql</code>', '<code>README.md</code>', '<code>.env</code> berisi kata sandi database', '<code>screenshot.png</code>'], answer: 2,
    why: 'Riwayat Git menyimpan file itu selamanya, walau nanti dihapus. Masukkan <code>.env</code> ke <code>.gitignore</code> sejak awal, dan ganti kata sandinya jika sudah terlanjur terunggah.',
  },
  {
    id: 'x1', type: 'external', minutes: 70, title: 'Terbitkan Proyek',
    body: '<p>Selesaikan README, unggah proyek ke GitHub, lalu rekam penjelasan singkat.</p>',
    tasks: ['README memuat temuan, metode, dan keterbatasan', 'Tidak ada kata sandi atau data pribadi di repositori', 'Dashboard bisa dibuka dari tautan di README', 'Video penjelasan maksimal 5 menit', 'Unggahan LinkedIn sudah terbit', 'Proyek sudah dikirim ke satu orang untuk dinilai'],
    proof: 'Tempel tautan repositori, dashboard, video, dan unggahan LinkedIn, lalu tulis masukan yang kamu terima.',
    links: [['Memulai dengan GitHub', 'https://docs.github.com/en/get-started']],
  },
  {
    id: 'e3', type: 'essay', title: 'Penjelasan Satu Menit', question: 'Tulis penjelasan proyek ini seolah kamu berbicara satu menit kepada perekrut: masalah, yang kamu lakukan, hasil, dan yang akan kamu perbaiki.',
    key: 'Urutannya jelas, menyebut satu angka hasil, membedakan pekerjaanmu sendiri dari yang dibantu alat atau orang lain, dan ditutup dengan satu perbaikan yang konkret.',
  },
];

export default arrangeSteps([publishing, exercises], `
  r1 q1 e1 e2
  b1 q2 x1
  e3
`);
