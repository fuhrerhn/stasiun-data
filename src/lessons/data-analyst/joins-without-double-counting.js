// Sesi 3: Join tanpa Hitung Ganda.
import { arrangeSteps } from '../arrange-steps.js';
import { joins } from '../theory/sql.js';

const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Jumlah Baris setelah Join',
    question: 'Satu pesanan memiliki 3 barang dan 2 pembayaran. Berapa baris yang dihasilkan setelah ketiga tabel digabungkan?',
    options: ['2 baris', '3 baris', '5 baris', '6 baris'], answer: 3,
    why: 'Setiap barang dipasangkan dengan setiap pembayaran, sehingga hasilnya 3 × 2 = 6 baris. Jawaban 5 berasal dari penjumlahan 3 dan 2.',
  },
  {
    id: 's1', type: 'sql', title: 'Pesanan tanpa Ulasan', tables: ['orders', 'reviews'],
    body: '<p>Tampilkan <code>order_id</code> dan <code>status</code> untuk pesanan yang tidak punya ulasan.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Pakai <code>LEFT JOIN reviews</code> supaya pesanan tanpa ulasan tetap muncul.', 'Saring dengan <code>WHERE r.order_id IS NULL</code>.'],
    solution: 'SELECT o.order_id, o.status\nFROM orders o\nLEFT JOIN reviews r ON r.order_id = o.order_id\nWHERE r.order_id IS NULL;',
  },
  {
    id: 's2', type: 'sql', title: 'Nilai Setiap Pesanan', tables: ['order_items'],
    body: '<p>Untuk setiap <code>order_id</code> di <code>order_items</code>, hitung total <code>price + freight</code>, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM order_items\n', hints: ['Penjumlahan boleh ditulis di dalam <code>SUM</code>.', '<code>SUM(price + freight)</code>, lalu <code>GROUP BY order_id</code>.'],
    solution: 'SELECT order_id, ROUND(SUM(price + freight), 2) AS total\nFROM order_items\nGROUP BY order_id;',
  },
  {
    id: 's3', type: 'sql', title: 'Jumlah Pesanan, Termasuk Nol', tables: ['customers', 'orders'],
    body: '<p>Tampilkan semua <code>customer_id</code> beserta jumlah pesanannya. Pelanggan tanpa pesanan harus muncul dengan angka 0.</p>',
    starter: 'SELECT \nFROM customers c\n', hints: ['Mulai dari <code>customers</code> dan pakai <code>LEFT JOIN</code>.', '<code>COUNT(*)</code> menghitung baris kosong sebagai 1. Hitung kolom dari tabel kanan: <code>COUNT(o.order_id)</code>.'],
    solution: 'SELECT c.customer_id, COUNT(o.order_id) AS jumlah\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id;',
  },
  {
    id: 's4', type: 'sql', title: 'Kategori yang Tidak Laku', tables: ['products', 'order_items'],
    body: '<p>Kategori mana yang tidak pernah terjual sama sekali? Tampilkan nama kategorinya.</p>',
    starter: 'SELECT \nFROM products p\n', hints: ['Satu kategori bisa berisi beberapa produk, jadi periksa per kategori, bukan per produk.', 'Kelompokkan per kategori, lalu <code>HAVING COUNT(i.order_id) = 0</code>.'],
    solution: 'SELECT p.category\nFROM products p\nLEFT JOIN order_items i ON i.product_id = p.product_id\nGROUP BY p.category\nHAVING COUNT(i.order_id) = 0;',
  },
  {
    id: 's5', type: 'sql', title: 'Menghindari Hitung Ganda', tables: ['order_items', 'payments'],
    body: '<p>Untuk setiap pesanan yang punya barang, tampilkan <code>order_id</code>, total barang (<code>price + freight</code>), dan total pembayaran. Bulatkan dua desimal.</p><p>Periksa pesanan O08. Total barangnya 182, tidak lebih.</p>',
    starter: 'SELECT \nFROM order_items i\n', hints: ['Buat dua subquery. Masing-masing sudah satu baris per pesanan.', '<code>FROM (SELECT order_id, SUM(...) ... GROUP BY order_id) i JOIN (SELECT order_id, SUM(value) ... GROUP BY order_id) p ON ...</code>'],
    solution: `SELECT i.order_id, i.total_barang, p.total_bayar
FROM (
  SELECT order_id, ROUND(SUM(price + freight), 2) AS total_barang
  FROM order_items
  GROUP BY order_id
) i
JOIN (
  SELECT order_id, ROUND(SUM(value), 2) AS total_bayar
  FROM payments
  GROUP BY order_id
) p ON p.order_id = i.order_id;`,
  },
  {
    id: 's6', type: 'sql', title: 'Selisih Pembayaran', tables: ['order_items', 'payments'],
    body: '<p>Pesanan mana yang total barangnya tidak sama dengan total pembayarannya? Tampilkan <code>order_id</code> dan selisihnya, yaitu pembayaran dikurangi barang, dibulatkan dua desimal.</p><p>Hitung hanya pesanan yang punya barang.</p>',
    starter: 'SELECT \nFROM order_items i\n', hints: ['Mulai dari query di soal Menghindari Hitung Ganda.', 'Tambahkan syarat <code>WHERE p.total_bayar &lt;&gt; i.total_barang</code>.'],
    solution: `SELECT i.order_id, ROUND(p.total_bayar - i.total_barang, 2) AS selisih
FROM (
  SELECT order_id, SUM(price + freight) AS total_barang
  FROM order_items
  GROUP BY order_id
) i
JOIN (
  SELECT order_id, SUM(value) AS total_bayar
  FROM payments
  GROUP BY order_id
) p ON p.order_id = i.order_id
WHERE p.total_bayar <> i.total_barang;`,
  },
  {
    id: 's7', type: 'sql', title: 'Skor Ulasan per Negara Bagian', tables: ['customers', 'orders', 'reviews'],
    body: '<p>Tampilkan <code>state</code> dan rata-rata <code>score</code>, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM reviews r\n', hints: ['Butuh tiga tabel: ulasan ke pesanan, lalu pesanan ke pelanggan.', 'Kelompokkan per <code>c.state</code> dan hitung <code>ROUND(AVG(r.score), 2)</code>.'],
    solution: 'SELECT c.state, ROUND(AVG(r.score), 2) AS rata_skor\nFROM reviews r\nJOIN orders o ON o.order_id = r.order_id\nJOIN customers c ON c.customer_id = o.customer_id\nGROUP BY c.state;',
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Join', bank: 'sql-joins', count: 4 },
  {
    id: 'e1', type: 'essay', title: 'Memeriksa Hitung Ganda', question: 'Apa yang menyebabkan total terhitung ganda setelah join, dan bagaimana kamu memeriksanya sebelum memercayai sebuah angka?',
    key: 'Penyebabnya relasi satu ke banyak: satu baris di tabel kiri berpasangan dengan beberapa baris di tabel kanan. Periksa dengan membandingkan jumlah baris dan total sebelum dan sesudah join, dan pastikan kunci di tabel kanan unik atau sudah diringkas.',
  },
  {
    id: 'x1', type: 'external', minutes: 60, title: 'Ulangi di Data Olist Asli',
    body: '<p>Muat file CSV Olist ke PostgreSQL di laptopmu, lalu jalankan soal Menghindari Hitung Ganda di sana.</p>',
    tasks: ['Tabel <code>orders</code>, <code>order_items</code>, dan <code>order_payments</code> sudah dimuat', 'Jumlah baris sebelum dan sesudah join sudah dibandingkan', 'Query disimpan di <code>join_agg.sql</code>'],
    proof: 'Contoh: orders 99.441 baris, setelah join menjadi ... baris.',
    links: [['Dataset Olist di Kaggle', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce']],
  },
];

export default arrangeSteps([joins, exercises], `
  r1 q1 s2
  s1
  b1 s3 s4
  b2 s5
  b3 s6 s7
  a1 e1 x1
`);
