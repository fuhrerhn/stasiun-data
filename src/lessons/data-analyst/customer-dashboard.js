// Sesi 15: Dashboard Pelanggan.
import { arrangeSteps } from '../arrange-steps.js';
import { customers } from '../theory/dashboard.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Segmen Pelanggan', tables: ['customers', 'orders'],
    body: "<p>Kelompokkan semua pelanggan menjadi <code>tetap</code> (lebih dari satu pesanan), <code>baru</code> (tepat satu), dan <code>belum</code> (tanpa pesanan). Tampilkan nama segmen dan jumlah pelanggannya. Hitung semua status pesanan.</p>",
    starter: 'WITH hitung AS (\n  SELECT \n  FROM customers c\n)\nSELECT \nFROM hitung\n', hints: ['CTE: satu baris per pelanggan dengan jumlah pesanannya, termasuk yang nol. Mulai dari <code>customers</code> dengan <code>LEFT JOIN</code>.', 'Beri nama segmen dengan <code>CASE WHEN</code>, lalu kelompokkan.'],
    solution: "WITH hitung AS (\n  SELECT c.customer_id, COUNT(o.order_id) AS jumlah\n  FROM customers c\n  LEFT JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.customer_id\n)\nSELECT CASE WHEN jumlah > 1 THEN 'tetap' WHEN jumlah = 1 THEN 'baru' ELSE 'belum' END AS segmen,\n       COUNT(*) AS pelanggan\nFROM hitung\nGROUP BY segmen;",
  },
  {
    id: 's2', type: 'sql', title: 'Sebaran Skor Ulasan', tables: ['reviews'], ordered: true,
    body: '<p>Tampilkan <code>score</code>, jumlah ulasan, dan persentasenya dari semua ulasan (dua desimal). Urutkan dari skor 5 ke 1.</p>',
    starter: 'SELECT \nFROM reviews\n', hints: ['Total semua ulasan bisa diambil dengan <code>SUM(COUNT(*)) OVER ()</code>.'],
    solution: 'SELECT score, COUNT(*) AS jumlah, ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS persen\nFROM reviews\nGROUP BY score\nORDER BY score DESC;',
  },
  {
    id: 's3', type: 'sql', title: 'Nilai Belanja per Pelanggan', tables: ['customers', 'orders', 'order_items', 'reviews'], ordered: true,
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan <code>customer_id</code>, jumlah pesanan, total <code>price</code>, dan rata-rata skor ulasan (dua desimal). Urutkan dari total terbesar.</p><p>Satu pesanan punya paling banyak satu ulasan di data ini, tetapi bisa punya beberapa barang.</p>',
    starter: 'WITH nilai AS (\n  SELECT \n  FROM order_items\n)\nSELECT \nFROM orders o\n', hints: ['Ringkas <code>order_items</code> menjadi satu baris per pesanan sebelum digabungkan. Jika tidak, skor pesanan dengan banyak barang terhitung berulang.', 'Setelah itu gabungkan pesanan, nilai, dan ulasan, lalu kelompokkan per pelanggan.'],
    solution: "WITH nilai AS (\n  SELECT order_id, SUM(price) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT o.customer_id, COUNT(*) AS pesanan, SUM(n.total) AS total, ROUND(AVG(r.score), 2) AS rata_skor\nFROM orders o\nJOIN nilai n ON n.order_id = o.order_id\nLEFT JOIN reviews r ON r.order_id = o.order_id\nWHERE o.status = 'delivered'\nGROUP BY o.customer_id\nORDER BY total DESC;",
  },
  {
    id: 'q1', type: 'quiz', title: 'Rata-Rata Skor yang Menutupi',
    question: 'Rata-rata skor ulasan 4,1. Mengapa sebaran skornya tetap perlu ditampilkan?',
    options: ['Supaya halamannya lebih penuh', 'Karena rata-rata 4,1 bisa berasal dari banyak skor 5 dan sejumlah skor 1', 'Karena rata-rata tidak boleh dipakai untuk skor', 'Karena Tableau mewajibkannya'], answer: 1,
    why: 'Pelanggan yang sangat kecewa tertutup oleh rata-rata. Sebaran skor memperlihatkan berapa banyak yang memberi 1.',
  },
  {
    id: 'x1', type: 'external', minutes: 60, title: 'Halaman Pelanggan dan Pencocokan Angka',
    body: '<p>Bangun halaman pelanggan di Tableau, lalu cocokkan angkanya dengan SQL pada data Olist asli.</p>',
    tasks: ['Halaman pelanggan selesai', 'Pelanggan dikenali dengan <code>customer_unique_id</code>', 'Lima angka di dashboard sama dengan hasil SQL', 'Perbedaan yang ditemukan sudah dijelaskan'],
    proof: 'Tulis lima angka: nilai di dashboard dan nilai di SQL.',
    links: [['Tutorial Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-home.htm']],
  },
  {
    id: 'e1', type: 'essay', title: 'Mencari Penyebab Selisih', question: 'Dashboard menunjukkan 98 pesanan, SQL menunjukkan 100. Sebutkan tiga penyebab yang akan kamu periksa, mulai dari yang paling mungkin.',
    key: 'Contoh: filter aktif di dashboard yang tidak ada di SQL, join yang membuang pesanan tanpa pasangan, dan perbedaan tanggal acuan (tanggal beli atau tanggal terima). Zona waktu dan data yang belum diperbarui juga masuk akal.',
  },
];

export default arrangeSteps([customers, exercises], `
  r1 s1 s2 s3 q1
  b1 x1 e1
`);
