// Sesi 7: Tes SQL 60 Menit.
import { arrangeSteps } from '../arrange-steps.js';
import { timedTest } from '../theory/sql.js';
const exercises = [
  {
    id: 'r1', type: 'read', title: 'Aturan Tes',
    body: `<p>Kerjakan enam soal dalam 60 menit, tanpa AI dan tanpa membuka sesi sebelumnya. Suasananya dibuat mirip tes SQL saat melamar kerja.</p>
<ul><li>Baca semua soal dulu, lalu mulai dari yang paling kamu kuasai.</li><li>Tulis arti satu baris hasil sebelum menulis query.</li><li>Jika buntu lebih dari 12 menit, lewati dan kembali lagi nanti.</li></ul>
<p>Tekan tombol waktu di kanan atas untuk memulai 25 menit pertama. Petunjuk tetap tersedia, tetapi nilai maksimalnya turun seperti biasa.</p>`,
    aside: `<h3>Pembagian waktu</h3><table><tr><th>Menit</th><th>Kegiatan</th></tr><tr><td>0–5</td><td>Membaca semua soal</td></tr><tr><td>5–50</td><td>Mengerjakan, sekitar 7 menit per soal</td></tr><tr><td>50–60</td><td>Memeriksa ulang jumlah baris dan nilai NULL</td></tr></table>`,
  },
  {
    id: 's1', type: 'sql', title: 'Pesanan dengan Beberapa Pembayaran', tables: ['payments'],
    body: '<p>Tampilkan <code>order_id</code>, jumlah pembayaran, dan total <code>value</code> untuk pesanan yang dibayar lebih dari satu kali.</p>',
    starter: '', hints: ['Kelompokkan per pesanan, lalu saring kelompoknya dengan <code>HAVING</code>.'],
    solution: 'SELECT order_id, COUNT(*) AS jumlah, SUM(value) AS total\nFROM payments\nGROUP BY order_id\nHAVING COUNT(*) > 1;',
  },
  {
    id: 's2', type: 'sql', title: 'Ketepatan Waktu per Negara Bagian', tables: ['orders', 'customers'],
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan <code>state</code>, jumlah pesanan, dan persentase yang tiba paling lambat pada <code>estimated_date</code>. Bulatkan dua desimal.</p>',
    starter: '', hints: ['Tepat waktu berarti <code>delivered_date &lt;= estimated_date</code>. Hitung rata-rata dari 100 dan 0.'],
    solution: "SELECT c.state, COUNT(*) AS jumlah,\n       ROUND(AVG(CASE WHEN o.delivered_date <= o.estimated_date THEN 100.0 ELSE 0 END), 2) AS persen_tepat\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'delivered'\nGROUP BY c.state;",
  },
  {
    id: 's3', type: 'sql', title: 'Pelanggan yang Belanja Lagi', tables: ['orders'],
    body: '<p>Dari semua pelanggan yang pernah memesan, berapa persen yang punya lebih dari satu pesanan? Tampilkan satu angka, dibulatkan dua desimal. Hitung semua status.</p>',
    starter: '', hints: ['Ringkas dulu menjadi satu baris per pelanggan, baru hitung persentasenya.'],
    solution: 'WITH per_pelanggan AS (\n  SELECT customer_id, COUNT(*) AS jumlah\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT ROUND(100.0 * COUNT(*) FILTER (WHERE jumlah > 1) / COUNT(*), 2) AS persen\nFROM per_pelanggan;',
  },
  {
    id: 's4', type: 'sql', title: 'Skor Ulasan per Kategori', tables: ['order_items', 'products', 'reviews'], ordered: true,
    body: '<p>Tampilkan <code>category</code> dan rata-rata skor ulasan pesanan yang memuat kategori itu, dibulatkan dua desimal. Satu pesanan hanya dihitung sekali per kategori. Urutkan dari skor terendah, lalu menurut nama kategori.</p>',
    starter: '', hints: ['Satu pesanan bisa berisi dua barang dari kategori yang sama. Buang gandanya dengan <code>SELECT DISTINCT order_id, category</code> sebelum bergabung dengan ulasan.'],
    solution: 'WITH isi AS (\n  SELECT DISTINCT i.order_id, p.category\n  FROM order_items i\n  JOIN products p ON p.product_id = i.product_id\n)\nSELECT isi.category, ROUND(AVG(r.score), 2) AS rata_skor\nFROM isi\nJOIN reviews r ON r.order_id = isi.order_id\nGROUP BY isi.category\nORDER BY rata_skor, isi.category;',
  },
  {
    id: 's5', type: 'sql', title: 'Pesanan Termahal Setiap Pelanggan', tables: ['orders', 'order_items'],
    body: '<p>Untuk setiap pelanggan yang pesanannya punya barang, tampilkan <code>customer_id</code>, <code>order_id</code>, dan total <code>price</code> dari pesanan termahalnya. Jika ada yang sama, ambil <code>order_id</code> terkecil.</p>',
    starter: '', hints: ['Total per pesanan dulu, lalu <code>ROW_NUMBER</code> per pelanggan dengan urutan <code>total DESC, order_id</code>.'],
    solution: 'WITH nilai AS (\n  SELECT o.customer_id, o.order_id, SUM(i.price) AS total\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  GROUP BY o.customer_id, o.order_id\n), urut AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY total DESC, order_id) AS nomor\n  FROM nilai\n)\nSELECT customer_id, order_id, total\nFROM urut\nWHERE nomor = 1;',
  },
  {
    id: 's6', type: 'sql', title: 'Pendapatan Kumulatif per Kategori', tables: ['orders', 'order_items', 'products'], ordered: true,
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan <code>category</code>, bulan pembelian, pendapatan bulan itu, dan pendapatan kumulatif kategori tersebut. Urutkan menurut kategori, lalu bulan.</p>',
    starter: '', hints: ['Ringkas per kategori dan bulan di CTE. Kumulatifnya <code>SUM(pendapatan) OVER (PARTITION BY category ORDER BY bulan)</code>.'],
    solution: "WITH bulanan AS (\n  SELECT p.category, TO_CHAR(o.purchase_date, 'YYYY-MM') AS bulan, SUM(i.price) AS pendapatan\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  JOIN products p ON p.product_id = i.product_id\n  WHERE o.status = 'delivered'\n  GROUP BY p.category, bulan\n)\nSELECT category, bulan, pendapatan, SUM(pendapatan) OVER (PARTITION BY category ORDER BY bulan) AS kumulatif\nFROM bulanan\nORDER BY category, bulan;",
  },
  {
    id: 'e1', type: 'essay', title: 'Refleksi Tes', question: 'Soal mana yang paling lama kamu kerjakan, dan apa yang membuatnya lama?',
    key: 'Jawaban yang baik menyebut satu soal, penyebab yang spesifik (misalnya salah menentukan arti satu baris, atau lupa menyaring hasil window dari luar CTE), dan satu hal yang akan dilatih lagi.',
  },
  {
    id: 'x1', type: 'external', minutes: 40, title: 'Tes SQL di HackerRank',
    body: '<p>Jika masih punya waktu, ambil tes keterampilan SQL di HackerRank. Hasilnya bisa dicantumkan di CV.</p>',
    tasks: ['Tes SQL tingkat Intermediate sudah dicoba', 'Skor atau statusnya sudah dicatat'],
    proof: 'Contoh: SQL Intermediate, lulus pada percobaan pertama.',
    links: [['HackerRank Skills Verification', 'https://www.hackerrank.com/skills-verification']],
  },
];

export default arrangeSteps([timedTest, exercises], `
  b1 r1
  s1 s2 s3 s4 s5 s6
  e1 x1
`);
