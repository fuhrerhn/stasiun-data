// Sesi 4: Analisis Bisnis Olist.
import { arrangeSteps } from '../arrange-steps.js';
import { analysis } from '../theory/olist.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Total Pendapatan', tables: ['orders', 'order_items'],
    body: '<p>Berapa total pendapatan? Tampilkan satu angka, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Harga ada di <code>order_items</code>, sedangkan status ada di <code>orders</code>.', 'Saring <code>o.status = \'delivered\'</code>, lalu <code>ROUND(SUM(i.price), 2)</code>.'],
    solution: "SELECT ROUND(SUM(i.price), 2) AS pendapatan\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered';",
  },
  {
    id: 's2', type: 'sql', title: 'Pendapatan per Bulan', tables: ['orders', 'order_items'], ordered: true,
    body: '<p>Tampilkan bulan pembelian, misalnya <code>2018-01</code>, dan pendapatannya. Urutkan menurut waktu.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Bulan ditulis dengan <code>TO_CHAR(o.purchase_date, \'YYYY-MM\')</code>.', 'Kelompokkan dan urutkan memakai kolom bulan itu.'],
    solution: "SELECT TO_CHAR(o.purchase_date, 'YYYY-MM') AS bulan, ROUND(SUM(i.price), 2) AS pendapatan\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered'\nGROUP BY bulan\nORDER BY bulan;",
  },
  {
    id: 's3', type: 'sql', title: 'Tiga Kategori Teratas', tables: ['orders', 'order_items', 'products'], ordered: true,
    body: '<p>Tampilkan nama kategori dan total pendapatannya. Urutkan dari yang terbesar, lalu ambil tiga teratas.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Apakah semua pesanan perlu dihitung? Periksa kolom <code>status</code>.', 'Gabungkan dengan <code>products</code>, urutkan menurun, lalu <code>LIMIT 3</code>.'],
    solution: "SELECT p.category, ROUND(SUM(i.price), 2) AS total\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nJOIN products p ON p.product_id = i.product_id\nWHERE o.status = 'delivered'\nGROUP BY p.category\nORDER BY total DESC\nLIMIT 3;",
  },
  {
    id: 's4', type: 'sql', title: 'Rata-Rata Nilai Pesanan', tables: ['orders', 'order_items'],
    body: '<p>Bagi total pendapatan dengan jumlah pesanan terkirim. Tampilkan satu angka, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['<code>AVG(price)</code> menghitung rata-rata per barang, bukan per pesanan.', 'Pakai <code>SUM(i.price) / COUNT(DISTINCT o.order_id)</code>.'],
    solution: "SELECT ROUND(SUM(i.price) / COUNT(DISTINCT o.order_id), 2) AS rata_nilai\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered';",
  },
  {
    id: 's5', type: 'sql', title: 'Persentase Pesanan Terlambat', tables: ['orders'],
    body: '<p>Dari pesanan <code>delivered</code>, berapa persen yang tiba setelah <code>estimated_date</code>? Tampilkan satu angka dari 0 sampai 100, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Beri nilai 100 untuk yang terlambat dan 0 untuk yang tepat waktu, lalu hitung rata-ratanya.', '<code>AVG(CASE WHEN delivered_date &gt; estimated_date THEN 100.0 ELSE 0 END)</code>.'],
    solution: "SELECT ROUND(AVG(CASE WHEN delivered_date > estimated_date THEN 100.0 ELSE 0 END), 2) AS persen_terlambat\nFROM orders\nWHERE status = 'delivered';",
  },
  {
    id: 's6', type: 'sql', title: 'Rata-Rata Lama Pengiriman', tables: ['orders'],
    body: '<p>Berapa hari rata-rata dari pembelian sampai barang diterima, untuk pesanan <code>delivered</code>? Bulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Dua tanggal di PostgreSQL bisa langsung dikurangkan, hasilnya jumlah hari.', '<code>ROUND(AVG(delivered_date - purchase_date), 2)</code>.'],
    solution: "SELECT ROUND(AVG(delivered_date - purchase_date), 2) AS rata_hari\nFROM orders\nWHERE status = 'delivered';",
  },
  {
    id: 's7', type: 'sql', title: 'Wilayah dengan Pendapatan Tertinggi', tables: ['orders', 'order_items', 'customers'],
    body: '<p>Tampilkan satu <code>state</code> dengan pendapatan tertinggi beserta angkanya, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Wilayah ada di tabel <code>customers</code>.', 'Urutkan menurun, lalu ambil satu baris dengan <code>LIMIT 1</code>.'],
    solution: "SELECT c.state, ROUND(SUM(i.price), 2) AS total\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'delivered'\nGROUP BY c.state\nORDER BY total DESC\nLIMIT 1;",
  },
  {
    id: 's8', type: 'sql', title: 'Keterlambatan dan Skor Ulasan', tables: ['orders', 'reviews'],
    body: "<p>Untuk pesanan <code>delivered</code>, tampilkan kelompok <code>terlambat</code> dan <code>tepat</code> beserta rata-rata <code>score</code>, dibulatkan dua desimal.</p>",
    starter: 'SELECT \nFROM orders o\n', hints: ['Buat kolom kelompok dengan <code>CASE WHEN ... THEN \'terlambat\' ELSE \'tepat\' END</code>.', 'Kelompokkan memakai kolom itu.'],
    solution: "SELECT CASE WHEN o.delivered_date > o.estimated_date THEN 'terlambat' ELSE 'tepat' END AS kelompok,\n       ROUND(AVG(r.score), 2) AS rata_skor\nFROM orders o\nJOIN reviews r ON r.order_id = o.order_id\nWHERE o.status = 'delivered'\nGROUP BY kelompok;",
  },
  {
    id: 'e1', type: 'essay', title: 'Kesimpulan Analisis', question: 'Dari hasil terakhir, bolehkah kamu menyimpulkan bahwa keterlambatan menyebabkan ulasan buruk? Jelaskan.',
    key: 'Belum boleh. Hasilnya menunjukkan hubungan, belum membuktikan sebab. Datanya kecil, dan ada faktor lain yang mungkin berpengaruh, seperti jenis produk, jarak, atau penjual. Kalimat yang aman: di data ini, pesanan terlambat punya rata-rata skor ulasan lebih rendah.',
  },
  {
    id: 's9', type: 'sql', title: 'Cara Bayar dengan Nilai Terbesar', tables: ['payments'], ordered: true,
    body: '<p>Untuk setiap <code>type</code> pembayaran, tampilkan jumlah pembayaran dan rata-rata <code>value</code>, dibulatkan dua desimal. Urutkan dari rata-rata terbesar.</p>',
    starter: 'SELECT \nFROM payments\n', hints: ['Rata-ratanya per pembayaran, jadi <code>AVG(value)</code> sudah tepat.', 'Urutkan memakai nama kolom rata-ratanya dengan <code>DESC</code>.'],
    solution: 'SELECT type, COUNT(*) AS jumlah, ROUND(AVG(value), 2) AS rata_nilai\nFROM payments\nGROUP BY type\nORDER BY rata_nilai DESC;',
  },
  {
    id: 's10', type: 'sql', title: 'Pesanan Menurut Hari', tables: ['orders'], ordered: true,
    body: '<p>Tampilkan nomor hari dalam pekan (Senin bernilai 1, Minggu bernilai 7) dan jumlah pesanan di hari itu. Hitung semua status dan urutkan dari Senin.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['<code>EXTRACT(ISODOW FROM purchase_date)</code> memberi nomor hari.', 'Kelompokkan dan urutkan memakai nomor hari itu.'],
    solution: 'SELECT EXTRACT(ISODOW FROM purchase_date) AS hari, COUNT(*) AS jumlah\nFROM orders\nGROUP BY hari\nORDER BY hari;',
  },
  {
    id: 'x1', type: 'external', minutes: 50, title: 'Laporan Singkat',
    body: '<p>Jalankan ulang query dari sesi ini pada data Olist asli di laptopmu, lalu tulis laporan satu halaman.</p>',
    tasks: ['Delapan pertanyaan bisnis terjawab dengan data asli', 'Jumlah baris setiap join sudah diperiksa', 'Laporan berisi keadaan, sumber, masalah, dan saran', 'Disimpan di <code>laporan_query.md</code>'],
    proof: 'Tempel tautan laporan atau tulis tiga angka utamanya.',
    links: [['Dataset Olist di Kaggle', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce']],
  },
];

export default arrangeSteps([analysis, exercises], `
  r1 s1
  b1 s2 s10
  s3
  b2 s4 s9
  b3 s5 s6
  s7 s8
  b4 e1 x1
`);
