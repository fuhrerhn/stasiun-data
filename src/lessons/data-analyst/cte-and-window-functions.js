// Sesi 5: CTE dan Window Function.
import { arrangeSteps } from '../arrange-steps.js';
import { windows } from '../theory/sql.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Pesanan di Atas Rata-Rata', tables: ['order_items'],
    body: '<p>Tampilkan <code>order_id</code> dan total <code>price</code> untuk pesanan yang totalnya di atas rata-rata total semua pesanan. Bulatkan dua desimal.</p>',
    starter: 'WITH nilai AS (\n  SELECT \n  FROM order_items\n)\nSELECT \nFROM nilai\n', hints: ['CTE berisi satu baris per pesanan dengan totalnya.', 'Bandingkan dengan subquery: <code>WHERE total &gt; (SELECT AVG(total) FROM nilai)</code>.'],
    solution: 'WITH nilai AS (\n  SELECT order_id, SUM(price) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT order_id, ROUND(total, 2) AS total\nFROM nilai\nWHERE total > (SELECT AVG(total) FROM nilai);',
  },
  {
    id: 'q1', type: 'quiz', title: 'Peringkat setelah Nilai Sama',
    question: 'Nilai 50, 40, 40, dan 30 diberi <code>RANK</code> dari yang terbesar. Peringkat berapa untuk nilai 30?',
    options: ['2', '3', '4', 'Tergantung database'], answer: 2,
    why: 'Dua baris berbagi peringkat 2, jadi peringkat 3 dilewati dan berikutnya 4. <code>DENSE_RANK</code> yang memberi peringkat 3.',
  },
  {
    id: 's2', type: 'sql', title: 'Pesanan Terakhir Setiap Pelanggan', tables: ['orders'],
    body: '<p>Tampilkan <code>customer_id</code> dan <code>order_id</code> pesanan terakhir setiap pelanggan. Gunakan <code>ROW_NUMBER</code>.</p>',
    starter: 'WITH urut AS (\n  SELECT \n  FROM orders\n)\nSELECT \nFROM urut\n', hints: ['Beri nomor dengan <code>ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY purchase_date DESC)</code>.', 'Dari luar CTE, ambil baris bernomor 1.'],
    solution: 'WITH urut AS (\n  SELECT customer_id, order_id,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY purchase_date DESC) AS nomor\n  FROM orders\n)\nSELECT customer_id, order_id\nFROM urut\nWHERE nomor = 1;',
  },
  {
    id: 's3', type: 'sql', title: 'Peringkat Produk per Kategori', tables: ['order_items', 'products'],
    body: '<p>Untuk setiap produk yang terjual, tampilkan <code>category</code>, <code>product_id</code>, dan peringkat total <code>price</code> di dalam kategorinya. Produk dengan total terbesar mendapat peringkat 1.</p>',
    starter: 'WITH total AS (\n  SELECT \n  FROM order_items i\n)\nSELECT \nFROM total\n', hints: ['CTE berisi total per produk, lengkap dengan kategorinya.', '<code>RANK() OVER (PARTITION BY category ORDER BY total DESC)</code>.'],
    solution: 'WITH total AS (\n  SELECT p.category, p.product_id, SUM(i.price) AS total\n  FROM order_items i\n  JOIN products p ON p.product_id = i.product_id\n  GROUP BY p.category, p.product_id\n)\nSELECT category, product_id, RANK() OVER (PARTITION BY category ORDER BY total DESC) AS peringkat\nFROM total;',
  },
  {
    id: 's4', type: 'sql', title: 'Jarak Antarpesanan', tables: ['orders'],
    body: '<p>Tampilkan <code>customer_id</code>, <code>order_id</code>, dan jumlah hari sejak pesanan pelanggan itu sebelumnya. Pesanan pertama berisi <code>NULL</code>.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['<code>LAG(purchase_date)</code> mengambil nilai dari baris sebelumnya.', 'Kurangkan: <code>purchase_date - LAG(purchase_date) OVER (PARTITION BY customer_id ORDER BY purchase_date)</code>.'],
    solution: 'SELECT customer_id, order_id,\n       purchase_date - LAG(purchase_date) OVER (PARTITION BY customer_id ORDER BY purchase_date) AS jarak_hari\nFROM orders;',
  },
  {
    id: 's5', type: 'sql', title: 'Jumlah Pesanan Kumulatif', tables: ['orders'], ordered: true,
    body: '<p>Untuk setiap bulan, misalnya <code>2018-01</code>, tampilkan jumlah pesanan dan jumlah kumulatifnya. Hitung semua status dan urutkan menurut waktu.</p>',
    starter: 'WITH bulanan AS (\n  SELECT \n  FROM orders\n)\nSELECT \nFROM bulanan\n', hints: ['CTE berisi jumlah pesanan per bulan.', '<code>SUM(jumlah) OVER (ORDER BY bulan)</code> menjumlahkan dari awal sampai baris itu.'],
    solution: "WITH bulanan AS (\n  SELECT TO_CHAR(purchase_date, 'YYYY-MM') AS bulan, COUNT(*) AS jumlah\n  FROM orders\n  GROUP BY bulan\n)\nSELECT bulan, jumlah, SUM(jumlah) OVER (ORDER BY bulan) AS kumulatif\nFROM bulanan\nORDER BY bulan;",
  },
  {
    id: 's6', type: 'sql', title: 'Porsi Setiap Kategori', tables: ['order_items', 'products'], ordered: true,
    body: '<p>Tampilkan <code>category</code> dan persentasenya dari seluruh <code>price</code> yang terjual. Bulatkan dua desimal dan urutkan dari yang terbesar.</p>',
    starter: 'WITH total AS (\n  SELECT \n  FROM order_items i\n)\nSELECT \nFROM total\n', hints: ['<code>SUM(total) OVER ()</code> dengan kurung kosong berarti jumlah dari semua baris.', '<code>ROUND(100.0 * total / SUM(total) OVER (), 2)</code>.'],
    solution: 'WITH total AS (\n  SELECT p.category, SUM(i.price) AS total\n  FROM order_items i\n  JOIN products p ON p.product_id = i.product_id\n  GROUP BY p.category\n)\nSELECT category, ROUND(100.0 * total / SUM(total) OVER (), 2) AS persen\nFROM total\nORDER BY persen DESC;',
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan CTE dan Window Function', bank: 'sql-windows', count: 4 },
  {
    id: 'e1', type: 'essay', title: 'Memilih GROUP BY atau Window', question: 'Kapan kamu memakai window function, dan kapan cukup dengan GROUP BY?',
    key: 'GROUP BY jika hanya butuh satu baris ringkasan per kelompok. Window function jika butuh nilai di setiap baris sekaligus konteks kelompoknya, misalnya peringkat, baris sebelumnya, total berjalan, atau porsi.',
  },
  {
    id: 's7', type: 'sql', title: 'Porsi Barang di Dalam Pesanan', tables: ['order_items'],
    body: '<p>Untuk setiap barang di pesanan O01, O06, dan O08, tampilkan <code>order_id</code>, <code>item_no</code>, dan persentase <code>price</code>-nya dari total pesanan itu. Bulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM order_items\n', hints: ['Total pesanan: <code>SUM(price) OVER (PARTITION BY order_id)</code>.', 'Persentase: <code>ROUND(100.0 * price / SUM(price) OVER (PARTITION BY order_id), 2)</code>.'],
    solution: "SELECT order_id, item_no,\n       ROUND(100.0 * price / SUM(price) OVER (PARTITION BY order_id), 2) AS persen\nFROM order_items\nWHERE order_id IN ('O01', 'O06', 'O08');",
  },
];

export default arrangeSteps([windows, exercises], `
  r1 s1
  r2 s7
  b2 q1 s2 s3
  b3 s4
  b4 s5 s6
  a1 e1
`);
