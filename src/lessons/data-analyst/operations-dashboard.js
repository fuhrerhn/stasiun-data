// Sesi 14: Dashboard Operasional.
import { arrangeSteps } from '../arrange-steps.js';
import { operations } from '../theory/dashboard.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Kinerja Pengiriman per Bulan', tables: ['orders'], ordered: true,
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan bulan pembelian, jumlah pesanan, rata-rata lama kirim dalam hari, dan persentase terlambat. Bulatkan dua desimal dan urutkan menurut waktu.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Lama kirim adalah <code>delivered_date - purchase_date</code>.', 'Persentase terlambat: rata-rata dari 100.0 dan 0 dengan <code>CASE WHEN</code>.'],
    solution: "SELECT TO_CHAR(purchase_date, 'YYYY-MM') AS bulan,\n       COUNT(*) AS jumlah,\n       ROUND(AVG(delivered_date - purchase_date), 2) AS rata_hari,\n       ROUND(AVG(CASE WHEN delivered_date > estimated_date THEN 100.0 ELSE 0 END), 2) AS persen_terlambat\nFROM orders\nWHERE status = 'delivered'\nGROUP BY bulan\nORDER BY bulan;",
  },
  {
    id: 's2', type: 'sql', title: 'Pesanan yang Belum Tiba', tables: ['orders', 'customers'], ordered: true,
    body: '<p>Tampilkan <code>order_id</code>, <code>city</code>, <code>status</code>, dan <code>estimated_date</code> untuk pesanan yang belum tiba dan tidak dibatalkan. Urutkan dari perkiraan tiba paling awal.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Belum tiba berarti <code>delivered_date IS NULL</code>.', 'Pesanan batal juga tidak punya tanggal terima, jadi keluarkan dengan <code>status &lt;&gt; \'canceled\'</code>.'],
    solution: "SELECT o.order_id, c.city, o.status, o.estimated_date\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.delivered_date IS NULL\n  AND o.status <> 'canceled'\nORDER BY o.estimated_date;",
  },
  {
    id: 's3', type: 'sql', title: 'Keterlambatan per Negara Bagian', tables: ['orders', 'customers'], ordered: true,
    body: '<p>Untuk pesanan <code>delivered</code>, tampilkan <code>state</code>, jumlah pesanan, jumlah yang terlambat, dan persentase terlambat (dua desimal). Urutkan dari persentase tertinggi, lalu menurut <code>state</code>.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Jumlah terlambat: <code>COUNT(*) FILTER (WHERE o.delivered_date &gt; o.estimated_date)</code>.', 'Persentase: <code>100.0 * jumlah terlambat / COUNT(*)</code>.'],
    solution: "SELECT c.state,\n       COUNT(*) AS jumlah,\n       COUNT(*) FILTER (WHERE o.delivered_date > o.estimated_date) AS terlambat,\n       ROUND(100.0 * COUNT(*) FILTER (WHERE o.delivered_date > o.estimated_date) / COUNT(*), 2) AS persen_terlambat\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'delivered'\nGROUP BY c.state\nORDER BY persen_terlambat DESC, c.state;",
  },
  {
    id: 'q1', type: 'quiz', title: 'Persentase dari Kelompok Kecil',
    question: 'Satu negara bagian punya 2 pesanan dan 1 terlambat, jadi 50%. Apa yang paling tepat ditampilkan di dashboard?',
    options: ['Hanya angka 50% dengan warna merah', 'Persentase bersama jumlah pesanannya', 'Wilayah itu dihapus dari grafik tanpa keterangan', 'Dibulatkan menjadi 100%'], answer: 1,
    why: 'Persentase dari dua pesanan mudah berubah drastis. Dengan jumlah pesanan di sampingnya, pembaca bisa menilai seberapa kuat angkanya.',
  },
  {
    id: 'x1', type: 'external', minutes: 60, title: 'Bangun Dua Halaman di Tableau',
    body: '<p>Bangun halaman eksekutif dan operasional memakai data Olist asli. Ikuti sketsa dari sesi Rancangan Dashboard.</p>',
    tasks: ['Halaman eksekutif selesai', 'Halaman operasional selesai', 'Filter bulan mengubah semua grafik', 'Judul setiap halaman berupa pertanyaan atau temuan', 'Tiga angka utama sama dengan hasil SQL'],
    proof: 'Tempel tautan Tableau Public, lalu tulis tiga angka yang sudah dicocokkan.',
    links: [['Membuat dashboard, tutorial Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-build.htm']],
  },
  {
    id: 'e1', type: 'essay', title: 'Uji Lima Detik', question: 'Tunjukkan halamanmu kepada orang lain selama lima detik, lalu tutup. Apa yang mereka ingat, dan apa yang akan kamu ubah?',
    key: 'Orang itu seharusnya bisa menyebut pertanyaan halaman dan satu angka utama. Jika yang diingat hanya warna atau bentuk grafik, angka utamanya belum cukup menonjol.',
  },
];

export default arrangeSteps([operations, exercises], `
  r1 s1 s2 s3 q1
  b1 x1 e1
`);
