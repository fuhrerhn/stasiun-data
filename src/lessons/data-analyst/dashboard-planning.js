// Sesi 12: Perancangan Dashboard.
import { arrangeSteps } from '../arrange-steps.js';
import { planning } from '../theory/dashboard.js';
const exercises = [
  { id: 'a1', type: 'adaptive', title: 'Latihan Memilih Grafik', bank: 'visualization', count: 5 },
  {
    id: 's1', type: 'sql', title: 'Data untuk Halaman Eksekutif', tables: ['orders', 'order_items'], ordered: true,
    body: '<p>Siapkan data untuk grafik tren. Untuk pesanan <code>delivered</code>, tampilkan bulan pembelian, pendapatan, jumlah pesanan, dan rata-rata nilai pesanan. Bulatkan dua desimal dan urutkan menurut waktu.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Jumlah pesanan harus dihitung unik, karena satu pesanan bisa punya beberapa barang.', 'Rata-rata nilai pesanan adalah pendapatan dibagi <code>COUNT(DISTINCT o.order_id)</code>.'],
    solution: "SELECT TO_CHAR(o.purchase_date, 'YYYY-MM') AS bulan,\n       ROUND(SUM(i.price), 2) AS pendapatan,\n       COUNT(DISTINCT o.order_id) AS jumlah_pesanan,\n       ROUND(SUM(i.price) / COUNT(DISTINCT o.order_id), 2) AS rata_nilai\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.status = 'delivered'\nGROUP BY bulan\nORDER BY bulan;",
  },
  {
    id: 'q1', type: 'quiz', title: 'Angka tanpa Pembanding',
    question: 'Halaman eksekutif menampilkan "Pendapatan 1,7 juta" dengan huruf besar. Apa yang paling perlu ditambahkan?',
    options: ['Warna yang lebih mencolok', 'Pembanding, misalnya bulan lalu atau target', 'Ikon uang', 'Angka sampai dua desimal'], answer: 1,
    why: 'Tanpa pembanding, pembaca tidak tahu apakah 1,7 juta itu baik atau buruk, sehingga tidak bisa memutuskan apa pun.',
  },
  {
    id: 'e1', type: 'essay', title: 'Pertanyaan untuk Tiga Halaman', question: 'Untuk setiap halaman (eksekutif, operasional, pelanggan), tulis satu pertanyaan utama dan tiga angka yang menjawabnya.',
    key: 'Jawaban yang baik punya pertanyaan yang bisa memicu tindakan, dan angkanya langsung menjawab pertanyaan itu. Contoh operasional: "Di wilayah mana pengiriman paling sering terlambat?" dengan persentase terlambat, rata-rata hari terlambat, dan jumlah pesanan per wilayah.',
  },
  {
    id: 'x1', type: 'external', minutes: 50, title: 'Sketsa Tiga Halaman',
    body: '<p>Gambar sketsa ketiga halaman di kertas atau Figma sebelum membuka Tableau. Mengubah sketsa jauh lebih cepat daripada mengubah dashboard yang sudah jadi.</p>',
    tasks: ['Halaman eksekutif', 'Halaman operasional', 'Halaman pelanggan', 'Setiap halaman punya satu pertanyaan sebagai judul'],
    proof: 'Tempel tautan ke foto atau file Figma.',
    links: [['Tutorial Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-home.htm']],
  },
  {
    id: 's2', type: 'sql', title: 'Angka Utama dengan Pembandingnya', tables: ['orders', 'order_items'],
    body: '<p>Siapkan angka utama untuk halaman eksekutif. Untuk pesanan <code>delivered</code>, tampilkan satu baris berisi pendapatan Maret 2018, pendapatan Februari 2018, dan selisih keduanya. Bulan mengikuti tanggal pembelian.</p>',
    starter: 'WITH bulanan AS (\n  SELECT \n  FROM orders o\n)\nSELECT \nFROM bulanan\n',
    hints: ['CTE berisi pendapatan setiap bulan.', "Ambil satu bulan dengan <code>SUM(pendapatan) FILTER (WHERE bulan = '2018-03')</code>, lalu kurangkan."],
    solution: "WITH bulanan AS (\n  SELECT TO_CHAR(o.purchase_date, 'YYYY-MM') AS bulan, SUM(i.price) AS pendapatan\n  FROM orders o\n  JOIN order_items i ON i.order_id = o.order_id\n  WHERE o.status = 'delivered'\n  GROUP BY bulan\n)\nSELECT SUM(pendapatan) FILTER (WHERE bulan = '2018-03') AS maret,\n       SUM(pendapatan) FILTER (WHERE bulan = '2018-02') AS februari,\n       SUM(pendapatan) FILTER (WHERE bulan = '2018-03') - SUM(pendapatan) FILTER (WHERE bulan = '2018-02') AS selisih\nFROM bulanan;",
  },
];

export default arrangeSteps([planning, exercises], `
  r1 b1 a1
  b2 q1 s1 s2
  e1 x1
`);
