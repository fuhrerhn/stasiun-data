// Sesi 17: CV, Repositori, dan Lamaran Kerja.
import { arrangeSteps } from '../arrange-steps.js';
import { applications } from '../theory/career.js';
const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Memilih Poin CV',
    question: 'Poin mana yang paling kuat untuk posisi data analyst?',
    options: ['Menguasai SQL, Python, dan Tableau dengan sangat baik', 'Pekerja keras dan mampu bekerja dalam tim', 'Menulis 8 query untuk menganalisis 99 ribu pesanan dan menemukan wilayah dengan keterlambatan tertinggi', 'Pernah belajar statistik di kampus'], answer: 2,
    why: 'Poin itu menyebut tindakan, ukuran data, dan hasilnya. Pewawancara punya bahan untuk bertanya lebih jauh.',
  },
  {
    id: 'e1', type: 'essay', title: 'Menulis Ulang Dua Poin', question: 'Pilih dua pengalaman dari CV-mu, lalu tulis ulang menjadi poin yang berisi tindakan, cara, dan hasil.',
    key: 'Setiap poin dimulai dengan kata kerja, menyebut alat atau cara, dan punya ukuran yang bisa kamu buktikan. Panjangnya paling banyak dua baris.',
  },
  {
    id: 'x1', type: 'external', minutes: 30, title: 'Rapikan CV',
    body: '<p>Terapkan pola tadi ke seluruh CV.</p>',
    tasks: ['CV menjadi satu halaman', 'Setiap pengalaman punya dua atau tiga poin', 'Proyek Olist dicantumkan dengan tautannya', 'Sudah dibaca ulang oleh satu orang lain'],
    proof: 'Tulis nama file atau tautan CV.',
  },
  {
    id: 'x2', type: 'external', minutes: 25, title: 'Siapkan Repositori Belajar',
    body: '<p>Kumpulkan hasil latihanmu dalam satu repositori yang rapi.</p>',
    tasks: ['Folder <code>sql/</code>, <code>notebooks/</code>, dan <code>projects/</code> sudah ada', 'README menjelaskan isi setiap folder', 'Profil GitHub menampilkan proyek terbaik'],
    proof: 'Tempel tautan repositori.',
    links: [['Menampilkan proyek di profil GitHub', 'https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/pinning-items-to-your-profile']],
  },
  {
    id: 'x3', type: 'external', minutes: 25, title: 'Kirim Lamaran',
    body: '<p>Pilih lowongan yang syaratnya sudah kamu penuhi sebagian besar. Sesuaikan ringkasan CV untuk setiap posisi.</p>',
    tasks: ['Minimal tiga lowongan sudah dipilih', 'Lamaran sudah dikirim', 'Perusahaan, posisi, dan tanggal kirim sudah dicatat'],
    proof: 'Catat perusahaan, posisi, dan tanggalnya.',
  },
  {
    id: 'e2', type: 'essay', title: 'Menjawab "Ceritakan tentang Dirimu"', question: 'Tulis jawaban 60 detik untuk pertanyaan "Ceritakan tentang dirimu" yang mengarah ke posisi data analyst.',
    key: 'Isinya: siapa kamu sekarang, satu proyek yang relevan dengan hasilnya, dan alasan tertarik pada posisi itu. Tidak mengulang seluruh isi CV.',
  },
];

export default arrangeSteps([applications, exercises], `
  b1 r1 q1 e1
  x1 x2 x3
  e2
`);
