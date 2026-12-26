// Sesi 10: Validasi KPI Olist.
import { arrangeSteps } from '../arrange-steps.js';
import { kpi } from '../theory/olist.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Pendapatan dengan Dua Definisi', tables: ['orders', 'order_items'],
    body: '<p>Dalam satu baris, tampilkan dua angka untuk pesanan <code>delivered</code>: total <code>price</code>, dan total <code>price</code> ditambah <code>freight</code>. Bulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Dua agregasi bisa ditulis berdampingan dalam satu <code>SELECT</code>.'],
    solution: "SELECT ROUND(SUM(i.price), 2) AS pendapatan,\n       ROUND(SUM(i.price + i.freight), 2) AS pendapatan_dan_ongkir\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered';",
  },
  {
    id: 's2', type: 'sql', title: 'Memperbaiki Query yang Salah', tables: ['orders', 'order_items', 'payments'],
    body: `<p>Rekanmu menulis query ini untuk menghitung pendapatan. Hasilnya terlalu besar, padahal query-nya berjalan tanpa error.</p>
<p>Perbaiki supaya hasilnya sama dengan total <code>price</code> pada pesanan <code>delivered</code>. Pesanan yang tidak punya pembayaran memang tidak ada, jadi tabel <code>payments</code> tidak wajib dipakai.</p>`,
    starter: "SELECT ROUND(SUM(i.price), 2) AS pendapatan\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nJOIN payments p ON p.order_id = o.order_id\nWHERE o.status = 'delivered';\n",
    hints: ['Pesanan O02 dan O07 dibayar dua kali. Apa yang terjadi pada baris barangnya?', 'Kolom dari <code>payments</code> tidak dipakai sama sekali, jadi join itu bisa dihapus.'],
    solution: "SELECT ROUND(SUM(i.price), 2) AS pendapatan\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered';",
  },
  {
    id: 's3', type: 'sql', title: 'Lima KPI dalam Satu Baris', tables: ['orders', 'order_items', 'reviews'],
    body: `<p>Untuk pesanan <code>delivered</code>, tampilkan satu baris berisi lima kolom berikut. Bulatkan dua desimal.</p>
<ol><li>Jumlah pesanan</li><li>Pendapatan (total <code>price</code>)</li><li>Rata-rata nilai pesanan</li><li>Persentase terlambat</li><li>Rata-rata skor ulasan</li></ol>`,
    starter: "WITH pesanan AS (\n  -- satu baris per pesanan delivered\n  SELECT \n  FROM orders o\n)\nSELECT \nFROM pesanan\n",
    hints: ['Ringkas barang menjadi satu baris per pesanan sebelum menggabungkannya dengan ulasan.', 'Isi CTE: <code>order_id</code>, total, penanda terlambat (100 atau 0), dan skor dari <code>LEFT JOIN reviews</code>.'],
    solution: "WITH nilai AS (\n  SELECT order_id, SUM(price) AS total\n  FROM order_items\n  GROUP BY order_id\n), pesanan AS (\n  SELECT o.order_id, n.total, r.score,\n         CASE WHEN o.delivered_date > o.estimated_date THEN 100.0 ELSE 0 END AS terlambat\n  FROM orders o\n  LEFT JOIN nilai n ON n.order_id = o.order_id\n  LEFT JOIN reviews r ON r.order_id = o.order_id\n  WHERE o.status = 'delivered'\n)\nSELECT COUNT(*) AS jumlah_pesanan,\n       ROUND(SUM(total), 2) AS pendapatan,\n       ROUND(SUM(total) / COUNT(*), 2) AS rata_nilai,\n       ROUND(AVG(terlambat), 2) AS persen_terlambat,\n       ROUND(AVG(score), 2) AS rata_skor\nFROM pesanan;",
  },
  {
    id: 'q1', type: 'quiz', title: 'Mengenali Tabel Fact',
    question: 'Tabel mana yang paling tepat menjadi fact untuk analisis penjualan per produk?',
    options: ['<code>products</code>', '<code>customers</code>', '<code>order_items</code>', '<code>reviews</code>'], answer: 2,
    why: 'Satu baris <code>order_items</code> mencatat satu barang terjual lengkap dengan harganya. <code>products</code> dan <code>customers</code> berisi keterangan untuk mengelompokkan.',
  },
  {
    id: 's4', type: 'sql', title: 'Mencocokkan Total dan Rincian', tables: ['orders', 'order_items', 'customers'],
    body: '<p>Pendapatan per negara bagian, jika dijumlahkan, harus sama dengan pendapatan total. Tampilkan satu baris berisi tiga angka untuk pesanan <code>delivered</code>: pendapatan total, jumlah dari rincian per <code>state</code>, dan selisihnya.</p>',
    starter: 'WITH per_wilayah AS (\n  SELECT \n)\nSELECT \n',
    hints: ['Hitung rincian per <code>state</code> di CTE pertama, dan total langsung dari pesanan di CTE kedua.', 'Gabungkan dua CTE satu baris dengan <code>CROSS JOIN</code>.'],
    solution: "WITH per_wilayah AS (\n  SELECT c.state, SUM(i.price) AS pendapatan\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  JOIN customers c ON c.customer_id = o.customer_id\n  WHERE o.status = 'delivered'\n  GROUP BY c.state\n), rincian AS (\n  SELECT SUM(pendapatan) AS jumlah FROM per_wilayah\n), total AS (\n  SELECT SUM(i.price) AS jumlah\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  WHERE o.status = 'delivered'\n)\nSELECT total.jumlah AS total, rincian.jumlah AS rincian, total.jumlah - rincian.jumlah AS selisih\nFROM total CROSS JOIN rincian;",
  },
  {
    id: 'q2', type: 'quiz', title: 'Selisih yang Tidak Nol',
    question: 'Jika selisih antara total dan rincian per wilayah ternyata lebih dari 0, apa penyebab yang paling mungkin?',
    options: ['Ada pesanan yang pelanggannya tidak ada di tabel <code>customers</code>, sehingga hilang saat INNER JOIN', 'PostgreSQL salah menjumlahkan', 'Terlalu banyak wilayah', 'Kolom <code>state</code> berisi huruf besar'], answer: 0,
    why: 'INNER JOIN membuang pesanan tanpa pasangan. Rinciannya menjadi lebih kecil daripada total. Pakai LEFT JOIN untuk menemukannya.',
  },
  {
    id: 'e1', type: 'essay', title: 'Menulis Definisi KPI', question: 'Tulis definisi lengkap untuk KPI "persentase pesanan terlambat": rumus, pesanan yang dihitung, tanggal acuan, dan yang tidak termasuk.',
    key: 'Contoh: jumlah pesanan yang <code>delivered_date</code>-nya setelah <code>estimated_date</code>, dibagi jumlah pesanan <code>delivered</code>, dikali 100. Dikelompokkan menurut <code>purchase_date</code>. Pesanan batal dan yang belum tiba tidak termasuk, karena keterlambatannya belum bisa dinilai.',
  },
  {
    id: 'x1', type: 'external', minutes: 75, title: 'Cocokkan dengan KPI Dictionary',
    body: '<p>Buka KPI Dictionary Olist yang sudah kamu buat, lalu hitung ulang lima KPI di PostgreSQL.</p>',
    tasks: ['Lima KPI menghasilkan angka yang sama', 'Perbedaan definisi sudah diperbaiki di dokumen', 'Diagram fact dan dimension sudah digambar'],
    proof: 'Tulis angka dari dokumen dan dari query untuk setiap KPI.',
  },
  {
    id: 's5', type: 'sql', title: 'Penjualan Menurut Kategori dan Wilayah', tables: ['orders', 'order_items', 'products', 'customers'],
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan <code>category</code>, <code>state</code>, dan total <code>price</code>. Tampilkan hanya kombinasi yang totalnya di atas 100.</p>',
    starter: 'SELECT \nFROM order_items i\n', hints: ['Fact-nya <code>order_items</code>. Dua dimension-nya <code>products</code> dan <code>customers</code>, yang tersambung lewat <code>orders</code>.', 'Kelompokkan menurut dua kolom, lalu saring dengan <code>HAVING SUM(i.price) &gt; 100</code>.'],
    solution: "SELECT p.category, c.state, SUM(i.price) AS total\nFROM order_items i\nJOIN products p ON p.product_id = i.product_id\nJOIN orders o ON o.order_id = i.order_id\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'delivered'\nGROUP BY p.category, c.state\nHAVING SUM(i.price) > 100;",
  },
];

export default arrangeSteps([kpi, exercises], `
  r1 s1 s2
  b1 q1 s5
  s3
  b2 s4 q2
  e1 x1
`);
