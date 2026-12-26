// Sesi 18: Tes Diagnostik dan Evaluasi.
import { arrangeSteps } from '../arrange-steps.js';
const essay = (id, title, question, key) => ({ id, type: 'essay', title, question, key });

const exercises = [
  {
    id: 'r1', type: 'read', title: 'Tes untuk Mencari Celah',
    body: `<p>Kerjakan selama 90 menit, tanpa AI dan tanpa mencari di internet. Jika tidak tahu, tulis "tidak tahu". Jawaban itu justru menunjukkan apa yang perlu dipelajari lebih dulu di jalur berikutnya.</p>
<p>Python dan SQL tidak ditanyakan lagi, karena nilainya sudah ada dari sesi-sesi sebelumnya. Tes ini memeriksa statistik dan machine learning dasar.</p>
<h3>Sesi ini selesai jika</h3><p>Skor setiap topik sudah tercatat, dan topik dengan nilai di bawah 80 masuk daftar ulang di awal jalur Data Scientist.</p>`,
    aside: `<h3>Cara memakai hasilnya</h3><table><tr><th>Nilai sesi</th><th>Langkah berikutnya</th></tr><tr><td>Di bawah 50</td><td>Mulai dari Statistik Inti, ikuti berurutan</td></tr><tr><td>50 sampai 80</td><td>Ikuti berurutan, percepat topik yang sudah tepat</td></tr><tr><td>Di atas 80</td><td>Langsung ke Machine Learning Klasik, ulangi topik yang lemah</td></tr></table>`,
  },
  { id: 'a1', type: 'adaptive', title: 'Statistik dan Model', bank: 'statistics', count: 6 },
  essay('e1', 'Median dan Rata-Rata', 'Kapan median lebih tepat daripada rata-rata?', 'Saat datanya miring atau punya nilai ekstrem, misalnya pendapatan. Median tidak mudah tertarik oleh beberapa nilai yang sangat besar.'),
  essay('e2', 'Fraud yang Jarang Terjadi', 'Fraud terjadi pada 0,1% transaksi. Detektor menangkap 99% fraud dan salah menuduh 1% transaksi normal. Dari semua yang ditandai, kira-kira berapa persen yang benar fraud?', 'Sekitar 9%. Dari 100.000 transaksi ada 100 fraud, dan 99 tertangkap. Dari 99.900 transaksi normal, sekitar 999 salah ditandai. Jadi 99 / (99 + 999) ≈ 9%.'),
  essay('e3', 'Arti P-Value', 'Apa arti p-value 0,03, dan apa yang tidak dikatakannya?', 'Jika H0 benar, peluang melihat hasil sejauh ini atau lebih ekstrem adalah 3%. Angka itu bukan peluang bahwa H0 benar, dan tidak menunjukkan besarnya efek.'),
  essay('e4', 'Dua Hal yang Naik Bersamaan', 'Penjualan es krim dan kasus tenggelam naik bersamaan. Apa penjelasannya?', 'Ada faktor ketiga (confounder), yaitu cuaca panas, yang menaikkan keduanya. Hubungan dua hal belum berarti salah satunya menyebabkan yang lain.'),
  essay('e5', 'Pembagian Data', 'Apa beda data train, validation, dan test?', 'Train untuk melatih model. Validation untuk memilih model dan parameternya. Test dipakai sekali di akhir untuk memperkirakan performa pada data baru.'),
  essay('e6', 'Akurasi yang Menipu', 'Model fraud punya akurasi 99,9%. Mengapa angka itu bisa tidak berarti apa-apa?', 'Jika fraud hanya 0,1%, model yang selalu menebak "normal" juga 99,9% akurat, padahal tidak menangkap satu pun fraud. Lihat precision, recall, atau PR-AUC.'),
  essay('e7', 'Data Leakage', 'Beri satu contoh data leakage.', 'Memakai informasi yang belum ada saat prediksi dibuat, misalnya kolom status investigasi, atau menghitung rata-rata dari seluruh data sebelum dibagi menjadi train dan test.'),
  essay('e8', 'Skor Train dan Test Berbeda Jauh', 'Skor train 99%, sedangkan test 70%. Apa yang terjadi, dan apa yang kamu coba?', 'Model terlalu menghafal data latihan (overfitting). Coba model yang lebih sederhana, regularisasi, data yang lebih banyak, atau validasi silang, dan periksa kemungkinan leakage.'),
  essay('e9', 'Topik Terlemah', 'Buka halaman Nilai dan tinjau semua sesi. Topik mana yang nilainya di bawah 80, dan apa penyebabnya?', 'Jawaban menyebut semua topik di bawah 80 dari halaman Nilai, penyebab yang spesifik, dan kapan setiap topik diulang. Jika tidak ada, sebutkan topik dengan nilai terendah.'),
  {
    id: 'x1', type: 'external', minutes: 50, title: 'Tinjau Nilai Semua Sesi',
    body: '<p>Buka halaman Nilai. Lihat setiap kategori dan daftar "Perlu dipelajari kembali", lalu tentukan apa yang perlu dilatih lagi.</p>',
    tasks: ['Skor setiap topik sudah dicatat', 'Topik di bawah 80 masuk daftar ulang', 'Setiap topik di daftar ulang punya tanggal'],
    proof: 'Contoh: Join, nilai 72, diulang pada pekan pertama Februari.',
  },
];

export default arrangeSteps([exercises], `
  r1 a1
  e1 e2 e3 e4 e5 e6 e7 e8
  x1 e9
`);
