// Sesi 6: Latihan Window Function.
import { arrangeSteps } from '../arrange-steps.js';
import { windowPractice } from '../theory/sql.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Status Pesanan per Bulan', tables: ['orders'], ordered: true,
    body: "<p>Untuk setiap bulan pembelian, tampilkan tiga kolom: bulan, jumlah semua pesanan, dan jumlah pesanan <code>delivered</code>. Urutkan menurut waktu.</p>",
    starter: 'SELECT \nFROM orders\n', hints: ["Bulan ditulis dengan <code>TO_CHAR(purchase_date, 'YYYY-MM')</code>.", "Kolom ketiga: <code>COUNT(*) FILTER (WHERE status = 'delivered')</code>."],
    solution: "SELECT TO_CHAR(purchase_date, 'YYYY-MM') AS bulan,\n       COUNT(*) AS semua,\n       COUNT(*) FILTER (WHERE status = 'delivered') AS terkirim\nFROM orders\nGROUP BY bulan\nORDER BY bulan;",
  },
  {
    id: 's2', type: 'sql', title: 'Produk Teratas di Setiap Kategori', tables: ['order_items', 'products'],
    body: '<p>Tampilkan <code>category</code>, <code>product_id</code>, dan total <code>price</code> untuk satu produk dengan penjualan terbesar di setiap kategori. Bulatkan dua desimal.</p>',
    starter: 'WITH total AS (\n  SELECT \n  FROM order_items i\n), urut AS (\n  SELECT \n  FROM total\n)\nSELECT \nFROM urut\n', hints: ['CTE pertama menghitung total per produk. CTE kedua memberi nomor urut per kategori.', '<code>ROW_NUMBER() OVER (PARTITION BY category ORDER BY total DESC)</code>, lalu ambil nomor 1.'],
    solution: 'WITH total AS (\n  SELECT p.category, p.product_id, SUM(i.price) AS total\n  FROM order_items i\n  JOIN products p ON p.product_id = i.product_id\n  GROUP BY p.category, p.product_id\n), urut AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY total DESC) AS nomor\n  FROM total\n)\nSELECT category, product_id, ROUND(total, 2) AS total\nFROM urut\nWHERE nomor = 1;',
  },
  {
    id: 's3', type: 'sql', title: 'Perubahan Pendapatan Antarbulan', tables: ['orders', 'order_items'], ordered: true,
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan bulan, pendapatan, dan selisihnya dari bulan sebelumnya. Bulan pertama berisi <code>NULL</code>. Urutkan menurut waktu.</p>',
    starter: 'WITH bulanan AS (\n  SELECT \n  FROM orders o\n)\nSELECT \nFROM bulanan\n', hints: ['Hitung pendapatan per bulan di CTE.', '<code>pendapatan - LAG(pendapatan) OVER (ORDER BY bulan)</code>.'],
    solution: "WITH bulanan AS (\n  SELECT TO_CHAR(o.purchase_date, 'YYYY-MM') AS bulan, SUM(i.price) AS pendapatan\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  WHERE o.status = 'delivered'\n  GROUP BY bulan\n)\nSELECT bulan, pendapatan, pendapatan - LAG(pendapatan) OVER (ORDER BY bulan) AS selisih\nFROM bulanan\nORDER BY bulan;",
  },
  {
    id: 's4', type: 'sql', title: 'Rata-Rata Berjalan Tiga Pesanan', tables: ['orders', 'order_items'], ordered: true,
    body: '<p>Tampilkan <code>order_id</code>, total <code>price</code>, dan rata-rata dari pesanan itu bersama dua pesanan sebelumnya menurut <code>purchase_date</code>. Bulatkan rata-ratanya dua desimal, lalu urutkan menurut tanggal.</p><p>Hitung hanya pesanan yang punya barang.</p>',
    starter: 'WITH nilai AS (\n  SELECT \n  FROM orders o\n)\nSELECT \nFROM nilai\n', hints: ['CTE berisi <code>order_id</code>, <code>purchase_date</code>, dan total per pesanan.', 'Pakai <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> di dalam <code>OVER</code>.'],
    solution: 'WITH nilai AS (\n  SELECT o.order_id, o.purchase_date, SUM(i.price) AS total\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  GROUP BY o.order_id, o.purchase_date\n)\nSELECT order_id, total,\n       ROUND(AVG(total) OVER (ORDER BY purchase_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS rata_berjalan\nFROM nilai\nORDER BY purchase_date;',
  },
  {
    id: 's5', type: 'sql', title: 'Pelanggan Baru per Bulan', tables: ['orders'], ordered: true,
    body: '<p>Pelanggan disebut baru di bulan pesanan pertamanya. Tampilkan bulan dan jumlah pelanggan baru, urut menurut waktu. Hitung semua status.</p>',
    starter: 'WITH pertama AS (\n  SELECT \n  FROM orders\n)\nSELECT \nFROM pertama\n', hints: ['Cari tanggal pesanan pertama setiap pelanggan dengan <code>MIN(purchase_date)</code>.', 'Setelah itu, kelompokkan tanggal pertama tersebut per bulan.'],
    solution: "WITH pertama AS (\n  SELECT customer_id, MIN(purchase_date) AS tanggal_pertama\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT TO_CHAR(tanggal_pertama, 'YYYY-MM') AS bulan, COUNT(*) AS pelanggan_baru\nFROM pertama\nGROUP BY bulan\nORDER BY bulan;",
  },
  {
    id: 's6', type: 'sql', title: 'Porsi Status di Setiap Bulan', tables: ['orders'],
    body: '<p>Tampilkan bulan, <code>status</code>, dan persentase status itu dari semua pesanan di bulan yang sama. Bulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Kelompokkan per bulan dan status, lalu bandingkan dengan jumlah pesanan satu bulan.', 'Agregasi boleh masuk ke window: <code>SUM(COUNT(*)) OVER (PARTITION BY TO_CHAR(purchase_date, \'YYYY-MM\'))</code>.'],
    solution: "WITH hitung AS (\n  SELECT TO_CHAR(purchase_date, 'YYYY-MM') AS bulan, status, COUNT(*) AS jumlah\n  FROM orders\n  GROUP BY bulan, status\n)\nSELECT bulan, status, ROUND(100.0 * jumlah / SUM(jumlah) OVER (PARTITION BY bulan), 2) AS persen\nFROM hitung;",
  },
  {
    id: 's7', type: 'sql', title: 'Nilai Tengah Pesanan', tables: ['order_items'],
    body: '<p>Hitung nilai tengah (median) dari total <code>price</code> per pesanan. Tampilkan satu angka, dibulatkan dua desimal.</p><p>Median tidak mudah tertarik oleh beberapa pesanan yang sangat mahal.</p>',
    starter: 'WITH nilai AS (\n  SELECT \n  FROM order_items\n)\nSELECT \nFROM nilai\n', hints: ['<code>PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total)</code> menghitung median.', 'Hasilnya bertipe pecahan biasa. Ubah dulu dengan <code>::numeric</code> supaya bisa dibulatkan dua desimal.'],
    solution: 'WITH nilai AS (\n  SELECT order_id, SUM(price) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total)::numeric, 2) AS median\nFROM nilai;',
  },
  {
    id: 's8', type: 'sql', title: 'Empat Kelompok Nilai Pesanan', tables: ['order_items'],
    body: '<p>Bagi pesanan menjadi empat kelompok menurut total <code>price</code>, dari yang terbesar. Tampilkan <code>order_id</code> dan nomor kelompoknya. Jika totalnya sama, urutkan menurut <code>order_id</code>.</p>',
    starter: 'WITH nilai AS (\n  SELECT \n  FROM order_items\n)\nSELECT \nFROM nilai\n', hints: ['<code>NTILE(4)</code> membagi baris menjadi empat kelompok yang ukurannya mirip.', 'Urutannya: <code>OVER (ORDER BY total DESC, order_id)</code>.'],
    solution: 'WITH nilai AS (\n  SELECT order_id, SUM(price) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT order_id, NTILE(4) OVER (ORDER BY total DESC, order_id) AS kelompok\nFROM nilai;',
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Bertingkat Window Function', bank: 'sql-windows', count: 5 },
  {
    id: 's9', type: 'sql', title: 'Pesanan Pertama dan Terakhir', tables: ['orders'],
    body: '<p>Untuk setiap pelanggan yang punya lebih dari satu pesanan, tampilkan <code>customer_id</code>, tanggal pesanan pertama, tanggal pesanan terakhir, dan jarak harinya.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Soal ini cukup dengan <code>GROUP BY</code>. Tidak semua soal butuh window function.', 'Pakai <code>MIN</code> dan <code>MAX</code>, lalu saring dengan <code>HAVING COUNT(*) &gt; 1</code>.'],
    solution: 'SELECT customer_id, MIN(purchase_date) AS pertama, MAX(purchase_date) AS terakhir,\n       MAX(purchase_date) - MIN(purchase_date) AS jarak_hari\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) > 1;',
  },
];

export default arrangeSteps([windowPractice, exercises], `
  b1 s1
  r1 s4 s3
  s2 s5 s6 s9
  b2 s7 s8
  a1
`);
