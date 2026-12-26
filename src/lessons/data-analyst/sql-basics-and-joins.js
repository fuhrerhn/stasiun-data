// Sesi 2: Dasar Query dan Join SQL.
import { arrangeSteps } from '../arrange-steps.js';
import { basics } from '../theory/sql.js';
const exercises = [
  {
    id: 's1', type: 'sql', title: 'Pesanan yang Sudah Terkirim', tables: ['orders'], ordered: true,
    body: '<p>Tampilkan <code>order_id</code> dan <code>purchase_date</code> untuk pesanan berstatus <code>delivered</code>. Urutkan dari tanggal pembelian paling lama.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Saring dengan <code>WHERE status = \'delivered\'</code>. Teks ditulis di antara tanda kutip tunggal.', 'Tambahkan <code>ORDER BY purchase_date</code> di akhir.'],
    solution: "SELECT order_id, purchase_date\nFROM orders\nWHERE status = 'delivered'\nORDER BY purchase_date;",
  },
  {
    id: 's2', type: 'sql', title: 'Jumlah Pesanan per Status', tables: ['orders'],
    body: '<p>Berapa jumlah pesanan untuk setiap <code>status</code>? Tampilkan status dan jumlahnya.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Hitung baris dengan <code>COUNT(*)</code>.', 'Kolom di <code>SELECT</code> yang tidak dihitung harus muncul di <code>GROUP BY</code>.'],
    solution: 'SELECT status, COUNT(*) AS jumlah\nFROM orders\nGROUP BY status;',
  },
  {
    id: 's3', type: 'sql', title: 'Jumlah Terjual dan Rata-Rata Harga', tables: ['order_items'],
    body: '<p>Untuk setiap <code>product_id</code>, tampilkan berapa kali produk itu terjual dan rata-rata <code>price</code>-nya, dibulatkan dua desimal.</p>',
    starter: 'SELECT \nFROM order_items\n', hints: ['Satu baris di <code>order_items</code> adalah satu barang terjual, jadi cukup hitung barisnya.', 'Pakai <code>COUNT(*)</code> dan <code>ROUND(AVG(price), 2)</code>.'],
    solution: 'SELECT product_id, COUNT(*) AS terjual, ROUND(AVG(price), 2) AS rata_harga\nFROM order_items\nGROUP BY product_id;',
  },
  {
    id: 'q1', type: 'quiz', title: 'WHERE atau HAVING',
    question: 'Kamu ingin menampilkan kategori dengan total penjualan di atas 200. Di mana syarat itu ditulis?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'SELECT'], answer: 1,
    why: 'Total baru ada setelah baris dikelompokkan, jadi syaratnya ditulis di <code>HAVING</code>.',
  },
  {
    id: 's4', type: 'sql', title: 'Pelanggan dengan Beberapa Pesanan', tables: ['orders'],
    body: '<p>Tampilkan <code>customer_id</code> dan jumlah pesanannya, hanya untuk pelanggan yang punya minimal dua pesanan.</p>',
    starter: 'SELECT \nFROM orders\n', hints: ['Hitung dulu jumlah pesanan per pelanggan.', 'Saring kelompoknya dengan <code>HAVING COUNT(*) &gt;= 2</code>.'],
    solution: 'SELECT customer_id, COUNT(*) AS jumlah\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;',
  },
  {
    id: 's5', type: 'sql', title: 'Kota Asal Setiap Pesanan', tables: ['orders', 'customers'],
    body: '<p>Tampilkan <code>order_id</code> dan <code>city</code> pelanggannya untuk semua pesanan.</p>',
    starter: 'SELECT \nFROM orders o\n', hints: ['Kedua tabel punya kolom <code>customer_id</code>.', '<code>JOIN customers c ON c.customer_id = o.customer_id</code>.'],
    solution: 'SELECT o.order_id, c.city\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;',
  },
  {
    id: 's6', type: 'sql', title: 'Pelanggan yang Belum Memesan', tables: ['customers', 'orders'],
    body: '<p>Pelanggan mana yang belum pernah memesan? Tampilkan <code>customer_id</code> dan <code>city</code>.</p>',
    starter: 'SELECT \nFROM customers c\n', hints: ['Mulai dari <code>customers</code>, lalu <code>LEFT JOIN orders</code>.', 'Pelanggan tanpa pesanan punya <code>order_id</code> yang <code>IS NULL</code>.'],
    solution: 'SELECT c.customer_id, c.city\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;',
  },
  {
    id: 'q2', type: 'quiz', title: 'Membandingkan dengan NULL',
    question: 'Mengapa <code>WHERE delivered_date = NULL</code> tidak mengembalikan baris apa pun?',
    options: ['Kolomnya berisi tanggal', 'NULL tidak bisa dibandingkan dengan tanda sama dengan, harus memakai IS NULL', 'NULL harus ditulis di antara tanda kutip', 'Tidak ada data yang kosong'], answer: 1,
    why: 'NULL berarti "tidak diketahui". Membandingkannya dengan apa pun menghasilkan "tidak diketahui", bukan benar, sehingga barisnya tidak lolos.',
  },
  {
    id: 's7', type: 'sql', title: 'Penjualan per Kategori', tables: ['order_items', 'products'], ordered: true,
    body: '<p>Tampilkan total <code>price</code> untuk setiap <code>category</code>, dibulatkan dua desimal, dari yang terbesar.</p>',
    starter: 'SELECT \nFROM order_items i\n', hints: ['Nama kategori ada di <code>products</code>. Hubungkan lewat <code>product_id</code>.', 'Kelompokkan per <code>category</code>, lalu <code>ORDER BY total DESC</code>.'],
    solution: 'SELECT p.category, ROUND(SUM(i.price), 2) AS total\nFROM order_items i\nJOIN products p ON p.product_id = i.product_id\nGROUP BY p.category\nORDER BY total DESC;',
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Dasar SQL', bank: 'sql-basics', count: 4 },
  {
    id: 'e1', type: 'essay', title: 'Beda Ketiga Join', question: 'Jelaskan beda INNER, LEFT, dan FULL JOIN dengan contoh pelanggan dan pesanan.',
    key: 'INNER hanya berisi pelanggan yang punya pesanan. LEFT berisi semua pelanggan, dan kolom pesanannya NULL bagi yang belum memesan. FULL berisi semua pelanggan dan semua pesanan, termasuk pesanan tanpa data pelanggan.',
  },
  {
    id: 's0', type: 'sql', title: 'Melihat Isi Tabel Produk', tables: ['products'],
    body: '<p>Tampilkan kolom <code>product_id</code> dan <code>category</code> dari tabel <code>products</code>. Tampilkan semua barisnya.</p>',
    starter: 'SELECT \nFROM \n', hints: ['Tulis dua nama kolom setelah <code>SELECT</code>, dipisahkan koma.'],
    solution: 'SELECT product_id, category\nFROM products;',
  },
  {
    id: 's8', type: 'sql', title: 'Pesanan di Bulan Februari', tables: ['orders'],
    body: "<p>Tampilkan <code>order_id</code> dan <code>status</code> untuk pesanan yang dibeli dari 1 sampai 28 Februari 2018.</p>",
    starter: 'SELECT \nFROM orders\n', hints: ['Tanggal ditulis di antara tanda kutip: <code>\'2018-02-01\'</code>.', "Pakai <code>purchase_date BETWEEN '2018-02-01' AND '2018-02-28'</code>. Kedua tanggal ikut dihitung."],
    solution: "SELECT order_id, status\nFROM orders\nWHERE purchase_date BETWEEN '2018-02-01' AND '2018-02-28';",
  },
  {
    id: 'x1', type: 'external', minutes: 45, title: 'SQLBolt Pelajaran 1 sampai 12',
    body: '<p>SQLBolt berisi pelajaran singkat dengan latihan langsung di browser. Sebagian besar isinya sudah kamu pelajari hari ini, jadi pakai untuk menguji ingatan. Kerjakan latihannya tanpa membaca penjelasannya dulu.</p>',
    tasks: ['Pelajaran 1 sampai 5: memilih dan menyaring', 'Pelajaran 6 sampai 8: join dan NULL', 'Pelajaran 9 sampai 12: agregasi dan urutan kerja query'],
    proof: 'Catat nomor pelajaran yang masih sulit.',
    links: [['SQLBolt', 'https://sqlbolt.com/lesson/select_queries_introduction']],
  },
];

export default arrangeSteps([basics, exercises], `
  b1 s0 b2 s8 b3 s1
  b4 s2 s3
  r1 q1 s4
  b5 s5
  r2 s6
  b6 q2 s7
  a1 e1 x1
`);
