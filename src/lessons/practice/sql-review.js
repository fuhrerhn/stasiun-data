// Soal SQL berbatas waktu untuk review mingguan, sesuai topik di roadmap.
//   borrow : soal lama yang diulang, ditulis 'sesi/langkah'
//   tasks  : soal baru
import { quiz, sqlTask } from './task.js';

const T = 'SELECT *\nFROM transfers;';
const E = 'SELECT *\nFROM app_events;';
const X = 'SELECT *\nFROM experiment;';
// Data kotor ditulis langsung di dalam query supaya setiap barisnya terlihat.
const DIRTY = `WITH pelanggan (id, email, kota, diubah) AS (
  VALUES (1, 'ani@toko.id', 'Surabaya', DATE '2018-01-02'),
         (2, 'ANI@toko.id ', 'Surabaya', DATE '2018-03-05'),
         (3, 'budi@toko.id', 'N/A', DATE '2018-02-01'),
         (4, 'citra@toko.id', 'Malang', DATE '2018-02-07'),
         (5, 'citra@toko.id', 'Batu', DATE '2018-02-20')
)`;

export default {
  'm8-s7': { borrow: ['m2-s1/s7', 'm2-s2/s3', 'm2-s2/s7', 'm2-s5/s2'] },
  'm9-s7': {
    borrow: ['m2-s4/s1', 'm4-s2/s3'],
    tasks: [
      sqlTask('q1', 'Kelompokkan Nilai Transaksi', 'Beri label <code>kecil</code> untuk nilai di bawah 100.000, <code>sedang</code> di bawah 500.000, dan <code>besar</code> selebihnya. Tampilkan label dan jumlah transaksinya, urut dari jumlah terbanyak.', ['transfers'], T,
        ['Tulis <code>CASE WHEN amount &lt; 100000 THEN \'kecil\' WHEN ... ELSE \'besar\' END</code>.', 'Kelompokkan dengan <code>GROUP BY 1</code>, yaitu kolom pertama.'], `
SELECT CASE WHEN amount < 100000 THEN 'kecil'
            WHEN amount < 500000 THEN 'sedang'
            ELSE 'besar' END AS ukuran,
       COUNT(*) AS jumlah
FROM transfers
GROUP BY 1
ORDER BY jumlah DESC, ukuran;`),
      sqlTask('q2', 'Total per Jenis dalam Satu Baris', 'Untuk setiap pengirim, tampilkan total PAYMENT dan total TRANSFER dalam dua kolom. Pengirim tanpa transaksi jenis itu bernilai 0. Urutkan menurut pengirim.', ['transfers'], T,
        ['Agregasi bersyarat: <code>SUM(CASE WHEN type = \'PAYMENT\' THEN amount ELSE 0 END)</code>.'], `
SELECT sender,
       SUM(CASE WHEN type = 'PAYMENT' THEN amount ELSE 0 END) AS payment,
       SUM(CASE WHEN type = 'TRANSFER' THEN amount ELSE 0 END) AS transfer
FROM transfers
GROUP BY sender
ORDER BY sender;`),
    ],
  },
  'm10-s7': {
    borrow: ['m2-s3/s1', 'm2-s2/s5', 'm2-s4/s5'],
    tasks: [
      sqlTask('q1', 'Di Atas Rata-Rata Jenisnya', 'Tampilkan <code>tx_id</code>, <code>type</code>, dan <code>amount</code> untuk transaksi yang nilainya di atas rata-rata jenisnya sendiri. Urutkan menurut <code>tx_id</code>.', ['transfers'], T,
        ['Hitung rata-rata per jenis di sebuah CTE.', 'Gabungkan kembali dengan <code>JOIN rata USING (type)</code>.'], `
WITH rata AS (
  SELECT type, AVG(amount) AS rata_rata
  FROM transfers
  GROUP BY type
)
SELECT t.tx_id, t.type, t.amount
FROM transfers t
JOIN rata r ON r.type = t.type
WHERE t.amount > r.rata_rata
ORDER BY t.tx_id;`),
    ],
  },
  'm11-s7': { borrow: ['m2-s3/s3', 'm2-s4/s2', 'm2-s5/s5', 'm2-s3/s2'] },
  'm12-s7': {
    borrow: ['m2-s3/s4', 'm2-s4/s3'],
    tasks: [
      sqlTask('q1', 'Transaksi Berikutnya', 'Untuk setiap transaksi, tampilkan <code>tx_id</code>, <code>sender</code>, dan <code>tx_id</code> transaksi berikutnya dari pengirim yang sama. Urutkan menurut pengirim, lalu waktu.', ['transfers'], T,
        ['Kebalikan dari LAG adalah <code>LEAD</code>.'], `
SELECT tx_id, sender,
       LEAD(tx_id) OVER (PARTITION BY sender ORDER BY tx_time) AS berikutnya
FROM transfers
ORDER BY sender, tx_time;`),
      sqlTask('q2', 'Naik atau Turun?', 'Untuk pengirim A2, tampilkan <code>tx_id</code>, <code>amount</code>, dan selisihnya dari transaksi sebelumnya. Urutkan menurut waktu.', ['transfers'], T,
        ['Selisih: <code>amount - LAG(amount) OVER (ORDER BY tx_time)</code>.'], `
SELECT tx_id, amount,
       amount - LAG(amount) OVER (ORDER BY tx_time) AS selisih
FROM transfers
WHERE sender = 'A2'
ORDER BY tx_time;`),
    ],
  },
  'm13-s1': { borrow: ['m2-s2/s1', 'm2-s2/s6', 'm2-s3/s6', 'm2-s4/s9', 'm2-s5/s4', 'm3-s2/s8'] },
  'm13-s7': { borrow: ['m2-s1/s6', 'm2-s3/s7', 'm2-s4/s6', 'm3-s3/s2'] },
  'm14-s7': {
    borrow: ['m2-s3/s5', 'm2-s4/s4', 'm2-s5/s6'],
    tasks: [
      sqlTask('q1', 'Uang Keluar Kumulatif', 'Tampilkan <code>tx_id</code>, <code>amount</code>, dan total kumulatif untuk pengirim A5 menurut waktu.', ['transfers'], T,
        ['<code>SUM(amount) OVER (ORDER BY tx_time)</code> menjumlahkan dari awal sampai baris itu.'], `
SELECT tx_id, amount,
       SUM(amount) OVER (ORDER BY tx_time) AS kumulatif
FROM transfers
WHERE sender = 'A5'
ORDER BY tx_time;`),
    ],
  },
  'm15-s7': {
    borrow: ['m3-s2/s10', 'm4-s2/s1'],
    tasks: [
      sqlTask('q1', 'Bulan Pertama Pelanggan', 'Tampilkan <code>customer_id</code> dan bulan pembelian pertamanya dalam format <code>2018-01</code>. Urutkan menurut <code>customer_id</code>.', ['orders'], 'SELECT *\nFROM orders;',
        ['Tanggal pertama: <code>MIN(purchase_date)</code>.', 'Format bulan: <code>TO_CHAR(tanggal, \'YYYY-MM\')</code>.'], `
SELECT customer_id, TO_CHAR(MIN(purchase_date), 'YYYY-MM') AS cohort
FROM orders
GROUP BY customer_id
ORDER BY customer_id;`),
      sqlTask('q2', 'Ukuran dan Keaktifan Cohort', 'Untuk setiap bulan cohort, tampilkan jumlah pelanggan dan jumlah yang memesan lagi di bulan setelahnya atau lebih lambat. Urutkan menurut cohort.', ['orders'], 'SELECT *\nFROM orders;',
        ['Tentukan bulan pertama dengan <code>DATE_TRUNC(\'month\', MIN(purchase_date))</code> di CTE.', 'Gabungkan lagi dengan orders, lalu hitung pelanggan unik yang bulan pesanannya lebih besar dari bulan pertamanya.'], `
WITH awal AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(purchase_date)) AS cohort
  FROM orders
  GROUP BY customer_id
)
SELECT TO_CHAR(a.cohort, 'YYYY-MM') AS cohort,
       COUNT(DISTINCT a.customer_id) AS pelanggan,
       COUNT(DISTINCT o.customer_id) FILTER (WHERE DATE_TRUNC('month', o.purchase_date) > a.cohort) AS kembali
FROM awal a
JOIN orders o ON o.customer_id = a.customer_id
GROUP BY a.cohort
ORDER BY cohort;`),
    ],
  },
  'm16-s7': { borrow: ['m2-s1/s4', 'm2-s2/s4', 'm2-s3/s3', 'm2-s4/s3', 'm2-s5/s3', 'm3-s2/s6', 'm3-s3/s4'] },
  'm17-s7': {
    borrow: ['m3-s3/s2', 'm2-s2/s2'],
    tasks: [
      quiz('g1', 'Kenali Grain', 'Satu baris di tabel <code>order_items</code> mewakili apa?', ['Satu pesanan', 'Satu barang di dalam satu pesanan', 'Satu pelanggan', 'Satu pembayaran'], 1, 'Satu pesanan bisa punya beberapa baris. Menjumlahkan nilai per pesanan dari tabel ini membutuhkan GROUP BY lebih dulu.'),
      sqlTask('q1', 'Buktikan Grain-nya', 'Tampilkan jumlah baris <code>payments</code> dan jumlah <code>order_id</code> uniknya dalam satu baris. Jika berbeda, satu pesanan punya beberapa pembayaran.', ['payments'], 'SELECT *\nFROM payments;',
        ['Pakai <code>COUNT(*)</code> dan <code>COUNT(DISTINCT order_id)</code>.'], `
SELECT COUNT(*) AS baris, COUNT(DISTINCT order_id) AS pesanan
FROM payments;`, false),
      sqlTask('q2', 'Fact dan Dimension', 'Gabungkan tabel fakta <code>order_items</code> dengan dimensi <code>products</code>. Tampilkan kategori dan total harga, urut dari yang terbesar.', ['order_items', 'products'], 'SELECT *\nFROM order_items;',
        ['Fakta menyimpan angka, dimensi menyimpan keterangan. Hubungkan lewat <code>product_id</code>.'], `
SELECT p.category, SUM(i.price) AS total
FROM order_items i
JOIN products p ON p.product_id = i.product_id
GROUP BY p.category
ORDER BY total DESC, p.category;`),
    ],
  },
  'm18-s7': {
    tasks: [
      sqlTask('q1', 'Rapikan Email', 'Tampilkan <code>id</code> dan email yang sudah dirapikan: huruf kecil semua dan tanpa spasi di ujungnya. Urutkan menurut <code>id</code>.', [], `${DIRTY}\nSELECT id, email\nFROM pelanggan;`,
        ['Huruf kecil: <code>LOWER()</code>. Hapus spasi di ujung: <code>TRIM()</code>.'], `${DIRTY}
SELECT id, LOWER(TRIM(email)) AS email
FROM pelanggan
ORDER BY id;`),
      sqlTask('q2', 'Simpan yang Terbaru', 'Satu email yang sudah dirapikan hanya boleh punya satu baris, yaitu yang <code>diubah</code> paling akhir. Tampilkan <code>id</code> dan email rapi, urut menurut <code>id</code>.', [], `${DIRTY}\nSELECT *\nFROM pelanggan;`,
        ['Beri nomor dengan <code>ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY diubah DESC)</code>.', 'Ambil hanya nomor 1 di query luar.'], `${DIRTY},
urut AS (
  SELECT id, LOWER(TRIM(email)) AS email,
         ROW_NUMBER() OVER (PARTITION BY LOWER(TRIM(email)) ORDER BY diubah DESC) AS nomor
  FROM pelanggan
)
SELECT id, email
FROM urut
WHERE nomor = 1
ORDER BY id;`),
      sqlTask('q3', 'Ubah N/A Menjadi NULL', 'Tampilkan <code>id</code> dan <code>kota</code>, dengan <code>N/A</code> diganti NULL. Urutkan menurut <code>id</code>.', [], `${DIRTY}\nSELECT id, kota\nFROM pelanggan;`,
        ['<code>NULLIF(kota, \'N/A\')</code> mengembalikan NULL jika nilainya sama.'], `${DIRTY}
SELECT id, NULLIF(kota, 'N/A') AS kota
FROM pelanggan
ORDER BY id;`),
      sqlTask('q4', 'Hitung Email Ganda', 'Tampilkan email rapi yang muncul lebih dari sekali dan jumlahnya. Urutkan menurut email.', [], `${DIRTY}\nSELECT *\nFROM pelanggan;`,
        ['Kelompokkan menurut email yang sudah dirapikan, lalu saring dengan <code>HAVING</code>.'], `${DIRTY}
SELECT LOWER(TRIM(email)) AS email, COUNT(*) AS jumlah
FROM pelanggan
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1
ORDER BY email;`),
    ],
  },
  'm19-s7': {
    tasks: [
      sqlTask('q1', 'Kiriman ke Penerima Ini Sebelumnya', 'Untuk TRANSFER dan CASH_OUT, tampilkan <code>tx_id</code>, <code>receiver</code>, dan berapa kiriman yang sudah diterima rekening itu sebelumnya. Urutkan menurut waktu.', ['transfers'], T,
        ['Nomor urut dikurangi 1: <code>ROW_NUMBER() OVER (PARTITION BY receiver ORDER BY tx_time) - 1</code>.'], `
SELECT tx_id, receiver,
       ROW_NUMBER() OVER (PARTITION BY receiver ORDER BY tx_time) - 1 AS sebelumnya
FROM transfers
WHERE type IN ('TRANSFER', 'CASH_OUT')
ORDER BY tx_time;`),
      sqlTask('q2', 'Transaksi Satu Jam Terakhir', 'Untuk pengirim A5, tampilkan <code>tx_id</code> dan jumlah transaksi dalam satu jam terakhir, termasuk transaksi itu sendiri. Urutkan menurut waktu.', ['transfers'], T,
        ['Jendela berdasarkan waktu: <code>RANGE BETWEEN INTERVAL \'1 hour\' PRECEDING AND CURRENT ROW</code>.'], `
SELECT tx_id,
       COUNT(*) OVER (ORDER BY tx_time
                      RANGE BETWEEN INTERVAL '1 hour' PRECEDING AND CURRENT ROW) AS satu_jam
FROM transfers
WHERE sender = 'A5'
ORDER BY tx_time;`),
      sqlTask('q3', 'Rata-Rata Sebelumnya', 'Tampilkan <code>tx_id</code>, <code>sender</code>, <code>amount</code>, dan rata-rata nilai transaksi pengirim itu <em>sebelum</em> transaksi ini, dibulatkan tanpa desimal. Urutkan menurut pengirim, lalu waktu.', ['transfers'], T,
        ['Hentikan jendela satu baris sebelumnya: <code>ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING</code>.'], `
SELECT tx_id, sender, amount,
       ROUND(AVG(amount) OVER (PARTITION BY sender ORDER BY tx_time
                               ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)) AS rata_sebelumnya
FROM transfers
ORDER BY sender, tx_time;`),
      sqlTask('q4', 'Jarak dari Transaksi Terakhir', 'Tampilkan <code>tx_id</code>, <code>sender</code>, dan jarak dalam menit dari transaksi sebelumnya milik pengirim yang sama. Tampilkan hanya yang jaraknya di bawah 60 menit, urut menurut <code>tx_id</code>.', ['transfers'], T,
        ['Selisih waktu dalam detik: <code>EXTRACT(EPOCH FROM (tx_time - sebelumnya))</code>. Bagi 60 untuk menit.', 'Window function tidak bisa dipakai di <code>WHERE</code>, jadi hitung dulu di CTE.'], `
WITH jarak AS (
  SELECT tx_id, sender,
         EXTRACT(EPOCH FROM (tx_time - LAG(tx_time) OVER (PARTITION BY sender ORDER BY tx_time))) / 60 AS menit
  FROM transfers
)
SELECT tx_id, sender, menit
FROM jarak
WHERE menit < 60
ORDER BY tx_id;`),
    ],
  },
  'm20-s7': {
    borrow: ['m2-s5/s1', 'm3-s2/s8'],
    tasks: [
      quiz('g1', 'Fungsi Indeks', 'Apa yang dilakukan indeks pada kolom <code>order_id</code>?', ['Mengurutkan ulang seluruh tabel', 'Membuat daftar terurut supaya baris bisa ditemukan tanpa membaca semuanya', 'Menghapus duplikat', 'Mengecilkan tabel'], 1, 'Mirip indeks di belakang buku. Penulisan data menjadi sedikit lebih lambat, karena daftar itu ikut diperbarui.'),
      quiz('g2', 'Membaca EXPLAIN', 'EXPLAIN menampilkan <code>Seq Scan on orders</code> untuk pencarian satu <code>order_id</code> di tabel berisi 10 juta baris. Apa artinya?', ['Indeks dipakai', 'Seluruh tabel dibaca dari awal, jadi indeks mungkin belum ada', 'Query salah', 'Tabelnya kosong'], 1, 'Untuk mencari satu baris di tabel besar, yang diharapkan adalah Index Scan.'),
      quiz('g3', 'Indeks yang Tidak Terpakai', 'Ada indeks di <code>purchase_date</code>. Query mana yang tetap bisa memakainya?', ['WHERE TO_CHAR(purchase_date, \'YYYY-MM\') = \'2018-01\'', 'WHERE purchase_date >= \'2018-01-01\' AND purchase_date < \'2018-02-01\'', 'WHERE EXTRACT(MONTH FROM purchase_date) = 1', 'WHERE purchase_date::text LIKE \'2018-01%\''], 1, 'Begitu kolomnya dibungkus fungsi, daftar terurut di indeks tidak lagi cocok. Tulis syaratnya sebagai rentang.'),
      quiz('g4', 'Kapan Seq Scan Wajar', 'Kapan membaca seluruh tabel justru pilihan yang baik?', ['Tidak pernah', 'Saat query memang membutuhkan sebagian besar baris', 'Saat tabelnya sangat besar', 'Saat mencari satu baris'], 1, 'Melompat bolak-balik lewat indeks untuk hampir semua baris lebih lambat daripada membacanya sekaligus.'),
    ],
  },
  'm21-s7': {
    tasks: [
      sqlTask('q1', 'Langkah Terjauh Setiap Pengguna', 'Tampilkan <code>user_id</code> dan langkah terjauhnya: <code>pay</code>, <code>cart</code>, atau <code>open</code>. Urutkan menurut <code>user_id</code>.', ['app_events'], E,
        ['Beri angka pada setiap langkah dengan <code>CASE</code>, lalu ambil yang terbesar.', 'Alternatifnya: <code>CASE WHEN COUNT(*) FILTER (WHERE event = \'pay\') &gt; 0 THEN \'pay\' ...</code>.'], `
SELECT user_id,
       CASE WHEN COUNT(*) FILTER (WHERE event = 'pay') > 0 THEN 'pay'
            WHEN COUNT(*) FILTER (WHERE event = 'cart') > 0 THEN 'cart'
            ELSE 'open' END AS terjauh
FROM app_events
GROUP BY user_id
ORDER BY user_id;`),
      sqlTask('q2', 'Berhenti di Keranjang', 'Tampilkan <code>user_id</code> yang pernah memasukkan ke keranjang tetapi tidak pernah membayar. Urutkan menurut <code>user_id</code>.', ['app_events'], E,
        ['Ambil pengguna dengan event cart, lalu kurangi yang punya event pay dengan <code>EXCEPT</code>.'], `
SELECT user_id FROM app_events WHERE event = 'cart'
EXCEPT
SELECT user_id FROM app_events WHERE event = 'pay'
ORDER BY user_id;`),
      sqlTask('q3', 'Retention per Tanggal Mulai', 'Kelompokkan pengguna menurut tanggal pertama mereka membuka aplikasi. Tampilkan tanggal itu, jumlah pengguna, dan jumlah yang muncul lagi di tanggal lain. Urutkan menurut tanggal.', ['app_events'], E,
        ['Cari tanggal pertama di CTE, lalu gabungkan lagi dengan tabel aslinya.', 'Hitung pengguna unik yang <code>event_time::date &gt; pertama</code>.'], `
WITH awal AS (
  SELECT user_id, MIN(event_time)::date AS pertama
  FROM app_events
  GROUP BY user_id
)
SELECT a.pertama,
       COUNT(DISTINCT a.user_id) AS pengguna,
       COUNT(DISTINCT e.user_id) FILTER (WHERE e.event_time::date > a.pertama) AS kembali
FROM awal a
JOIN app_events e ON e.user_id = a.user_id
GROUP BY a.pertama
ORDER BY a.pertama;`),
      sqlTask('q4', 'Berapa Lama Sampai Membayar', 'Untuk pengguna yang membayar, tampilkan <code>user_id</code> dan jarak dalam menit dari pertama membuka sampai pertama membayar. Urutkan menurut <code>user_id</code>.', ['app_events'], E,
        ['Ambil waktu pertama setiap langkah dengan <code>MIN(event_time) FILTER (WHERE event = ...)</code>.', 'Ubah selisihnya menjadi menit dengan <code>EXTRACT(EPOCH FROM ...) / 60</code>.'], `
SELECT user_id,
       EXTRACT(EPOCH FROM (MIN(event_time) FILTER (WHERE event = 'pay')
                         - MIN(event_time) FILTER (WHERE event = 'open'))) / 60 AS menit
FROM app_events
GROUP BY user_id
HAVING COUNT(*) FILTER (WHERE event = 'pay') > 0
ORDER BY user_id;`),
    ],
  },
  'm22-s7': {
    borrow: ['m2-s3/s4'],
    tasks: [
      sqlTask('q1', 'Tandai Awal Sesi', 'Sesi baru dimulai jika ini kejadian pertama pengguna, atau jaraknya lebih dari 30 menit dari kejadian sebelumnya. Tampilkan <code>user_id</code>, <code>event_time</code>, dan <code>sesi_baru</code> (1 atau 0). Urutkan menurut pengguna, lalu waktu.', ['app_events'], E,
        ['Ambil waktu sebelumnya dengan <code>LAG</code>. Kejadian pertama menghasilkan NULL.', '<code>CASE WHEN sebelumnya IS NULL OR event_time - sebelumnya &gt; INTERVAL \'30 minutes\' THEN 1 ELSE 0 END</code>.'], `
WITH urut AS (
  SELECT user_id, event_time,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) AS sebelumnya
  FROM app_events
)
SELECT user_id, event_time,
       CASE WHEN sebelumnya IS NULL OR event_time - sebelumnya > INTERVAL '30 minutes'
            THEN 1 ELSE 0 END AS sesi_baru
FROM urut
ORDER BY user_id, event_time;`),
      sqlTask('q2', 'Jumlah Sesi per Pengguna', 'Dengan aturan 30 menit yang sama, tampilkan <code>user_id</code> dan jumlah sesinya. Urutkan menurut <code>user_id</code>.', ['app_events'], E,
        ['Jumlah sesi adalah banyaknya awal sesi. Jumlahkan penanda dari soal sebelumnya.'], `
WITH urut AS (
  SELECT user_id, event_time,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) AS sebelumnya
  FROM app_events
)
SELECT user_id,
       COUNT(*) FILTER (WHERE sebelumnya IS NULL
                           OR event_time - sebelumnya > INTERVAL '30 minutes') AS sesi
FROM urut
GROUP BY user_id
ORDER BY user_id;`),
      sqlTask('q3', 'Beri Nomor Sesi', 'Tampilkan <code>user_id</code>, <code>event</code>, dan nomor sesinya untuk pengguna U4. Urutkan menurut waktu.', ['app_events'], E,
        ['Nomor sesi adalah jumlah kumulatif dari penanda awal sesi.', '<code>SUM(sesi_baru) OVER (PARTITION BY user_id ORDER BY event_time)</code>.'], `
WITH urut AS (
  SELECT user_id, event, event_time,
         LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time) AS sebelumnya
  FROM app_events
), tanda AS (
  SELECT *, CASE WHEN sebelumnya IS NULL OR event_time - sebelumnya > INTERVAL '30 minutes'
                 THEN 1 ELSE 0 END AS sesi_baru
  FROM urut
)
SELECT user_id, event,
       SUM(sesi_baru) OVER (PARTITION BY user_id ORDER BY event_time) AS nomor_sesi
FROM tanda
WHERE user_id = 'U4'
ORDER BY event_time;`),
    ],
  },
  'm23-s5': { borrow: ['m2-s2/s7', 'm2-s5/s5', 'm3-s2/s2', 'm3-s2/s5', 'm2-s4/s7'] },
  'm23-s7': { borrow: ['m2-s1/s7', 'm2-s2/s6', 'm2-s3/s2', 'm2-s4/s3', 'm3-s3/s5'] },
  'm24-s7': {
    tasks: [
      sqlTask('q1', 'Selisih Konversi', 'Dalam satu baris, tampilkan konversi A, konversi B, dan selisihnya (B dikurangi A) dalam poin persen, masing-masing 1 angka desimal.', ['experiment'], X,
        ['Hitung setiap varian dengan <code>AVG(paid) FILTER (WHERE variant = \'A\') * 100</code>.'], `
WITH hasil AS (
  SELECT 100 * AVG(paid) FILTER (WHERE variant = 'A') AS a,
         100 * AVG(paid) FILTER (WHERE variant = 'B') AS b
  FROM experiment
)
SELECT ROUND(a, 1) AS konversi_a, ROUND(b, 1) AS konversi_b, ROUND(b - a, 1) AS selisih
FROM hasil;`, false),
      sqlTask('q2', 'Pendapatan per Pengguna', 'Untuk setiap varian, tampilkan pendapatan per pengguna dan rata-rata nilai per pembayar, dibulatkan 1 angka. Urutkan menurut varian.', ['experiment'], X,
        ['Per pengguna: dibagi semua orang. Per pembayar: hanya yang <code>paid = 1</code>.', '<code>AVG(amount) FILTER (WHERE paid = 1)</code>.'], `
SELECT variant,
       ROUND(AVG(amount), 1) AS per_pengguna,
       ROUND(AVG(amount) FILTER (WHERE paid = 1), 1) AS per_pembayar
FROM experiment
GROUP BY variant
ORDER BY variant;`),
      sqlTask('q3', 'Periksa Pembagiannya', 'Tampilkan setiap varian dengan jumlah pengguna dan persentasenya dari semua pengguna (1 angka desimal). Urutkan menurut varian.', ['experiment'], X,
        ['Total semua baris: <code>SUM(COUNT(*)) OVER ()</code>.'], `
SELECT variant,
       COUNT(*) AS pengguna,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS persen
FROM experiment
GROUP BY variant
ORDER BY variant;`),
      quiz('g1', 'Membaca Hasilnya', 'B punya konversi lebih tinggi, tetapi nilai per pembayarnya lebih rendah. Angka mana yang paling adil untuk dibandingkan?', ['Nilai per pembayar', 'Pendapatan per pengguna', 'Jumlah klik', 'Nilai pembayar terbesar'], 1, 'Pendapatan per pengguna menggabungkan konversi dan nilai belanjanya, serta dibagi semua orang yang ikut tes.'),
    ],
  },
  'm25-s7': { borrow: ['m2-s2/s1', 'm2-s4/s8', 'm2-s5/s6', 'm3-s2/s8'] },
  'm26-s7': {
    tasks: [
      sqlTask('q1', 'Buat Deret Tanggal', 'Tampilkan semua tanggal dari 1 sampai 5 Maret 2018, satu baris untuk satu tanggal.', [], 'SELECT 1 AS tanggal;',
        ['<code>GENERATE_SERIES(DATE \'2018-03-01\', DATE \'2018-03-05\', INTERVAL \'1 day\')::date</code>.'], `
SELECT GENERATE_SERIES(DATE '2018-03-01', DATE '2018-03-05', INTERVAL '1 day')::date AS tanggal;`),
      sqlTask('q2', 'Pesanan Harian Lengkap', 'Tampilkan setiap tanggal dari 1 sampai 12 Maret 2018 dan jumlah pesanannya. Tanggal tanpa pesanan bernilai 0.', ['orders'], 'SELECT *\nFROM orders;',
        ['Mulai dari deret tanggal, lalu <code>LEFT JOIN orders</code> lewat <code>purchase_date</code>.', 'Hitung <code>COUNT(o.order_id)</code>, bukan <code>COUNT(*)</code>.'], `
WITH hari AS (
  SELECT GENERATE_SERIES(DATE '2018-03-01', DATE '2018-03-12', INTERVAL '1 day')::date AS tanggal
)
SELECT h.tanggal, COUNT(o.order_id) AS pesanan
FROM hari h
LEFT JOIN orders o ON o.purchase_date = h.tanggal
GROUP BY h.tanggal
ORDER BY h.tanggal;`),
      sqlTask('q3', 'Bandingkan dengan Hari Sebelumnya', 'Tampilkan tanggal, jumlah transaksi di tabel <code>transfers</code>, dan jumlah di hari sebelumnya. Urutkan menurut tanggal.', ['transfers'], T,
        ['Hitung per hari di CTE dulu.', 'Hari sebelumnya: <code>LAG(jumlah) OVER (ORDER BY tanggal)</code>.'], `
WITH harian AS (
  SELECT tx_time::date AS tanggal, COUNT(*) AS jumlah
  FROM transfers
  GROUP BY tx_time::date
)
SELECT tanggal, jumlah, LAG(jumlah) OVER (ORDER BY tanggal) AS kemarin
FROM harian
ORDER BY tanggal;`),
    ],
  },
  'm27-s7': { borrow: ['m2-s1/s4', 'm2-s2/s3', 'm2-s4/s2', 'm2-s5/s4', 'm3-s2/s7'] },
  'm28-s7': { borrow: ['m2-s2/s5', 'm2-s4/s5', 'm3-s3/s3'] },
  'm29-s7': { borrow: ['m2-s3/s6', 'm2-s5/s2', 'm20-s3/q1'] },
  'm30-s7': { borrow: ['m2-s4/s4', 'm20-s3/q2', 'm19-s7/q1'] },
  'm31-s7': { borrow: ['m2-s2/s6', 'm19-s7/q3', 'm18-s7/q2'] },
  'm32-s7': { borrow: ['m20-s3/q5', 'm19-s7/q4'] },
  'm33-s7': { borrow: ['m18-s7/q1', 'm21-s7/q1', 'm2-s5/s3'] },
  'm34-s7': { borrow: ['m24-s7/q1', 'm20-s3/q3', 'm3-s2/s6'] },
  'm35-s7': { borrow: ['m22-s7/q2', 'm26-s7/q2', 'm2-s3/s2'] },
  'm36-s7': { borrow: ['m3-s3/s3', 'm24-s7/q2'] },
  'm37-s7': { borrow: ['m18-s7/q4', 'm19-s7/q2', 'm15-s7/q2'] },
  'm38-s7': { borrow: ['m22-s5/q1', 'm26-s7/q3', 'm20-s5/q2'] },
  'm39-s7': { borrow: ['m20-s3/q4', 'm20-s3/q5', 'm21-s7/q3'] },
  'm40-s7': { borrow: ['m2-s5/s6', 'm22-s7/q1'] },
};
