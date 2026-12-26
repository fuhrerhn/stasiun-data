// Teori SQL dari dasar sampai window function.
import { reading } from '../arrange-steps.js';
import { example, mistake } from '../code-example.js';
import { joinDiagram } from '../diagrams.js';

const TABLES_ASIDE = `<h3>Data yang dipakai</h3><p>Semua soal SQL memakai toko buatan dengan bentuk tabel seperti Olist, toko online di Brasil. Datanya kecil supaya hasilnya bisa kamu periksa sendiri.</p>
<table><tr><th>Tabel</th><th>Satu baris berisi</th></tr><tr><td><code>customers</code></td><td>Satu pelanggan</td></tr><tr><td><code>orders</code></td><td>Satu pesanan</td></tr><tr><td><code>order_items</code></td><td>Satu barang di dalam pesanan</td></tr><tr><td><code>products</code></td><td>Satu produk dan kategorinya</td></tr><tr><td><code>payments</code></td><td>Satu pembayaran</td></tr><tr><td><code>reviews</code></td><td>Satu ulasan untuk satu pesanan</td></tr></table>`;

export const basics = [
  reading('b1', 'Tabel, Baris, dan Kolom', `
<p>Database menyimpan data dalam tabel. Setiap baris adalah satu catatan, dan setiap kolom adalah satu keterangan tentang catatan itu. SQL adalah bahasa untuk meminta data dari tabel.</p>
<p>Permintaan paling sederhana terdiri dari dua bagian: kolom apa yang ingin dilihat (<code>SELECT</code>), dan dari tabel mana (<code>FROM</code>).</p>
${example('select-dasar', 'sql', `
-- Tampilkan tiga pelanggan pertama
SELECT customer_id, city
FROM customers
LIMIT 3;
`)}
<ul><li>Baris yang diawali <code>--</code> adalah komentar. Database mengabaikannya.</li><li><code>LIMIT 3</code> membatasi hasilnya menjadi tiga baris.</li><li>Titik koma menandai akhir perintah.</li><li><code>SELECT *</code> menampilkan semua kolom. Cocok untuk melihat-lihat, bukan untuk laporan.</li></ul>
${mistake('Lupa koma di antara nama kolom. <code>SELECT customer_id city</code> tetap berjalan, tetapi hasilnya satu kolom bernama city yang berisi kode pelanggan.')}`,
  { aside: TABLES_ASIDE, links: [['Pelajaran 1 sampai 12, SQLBolt', 'https://sqlbolt.com/lesson/select_queries_introduction']] }),

  reading('b2', 'Menyaring Baris dengan WHERE', `
<p><code>WHERE</code> menentukan baris mana yang boleh ikut. Database memeriksa setiap baris, lalu menyimpan yang syaratnya benar.</p>
${example('where-dasar', 'sql', `
-- Barang yang harganya di atas 100 dan ongkirnya paling banyak 15
SELECT order_id, product_id, price, freight
FROM order_items
WHERE price > 100
  AND freight <= 15;
`)}
<h3>Menulis nilai di dalam syarat</h3><ul><li>Teks memakai tanda kutip tunggal: <code>state = 'SP'</code>.</li><li>Angka ditulis langsung: <code>price &gt; 100</code>.</li><li>Tanggal ditulis seperti teks: <code>purchase_date &gt;= '2018-02-01'</code>.</li></ul>
${mistake('Tanda kutip ganda di PostgreSQL berarti nama kolom, bukan teks. <code>state = "SP"</code> memunculkan error bahwa kolom SP tidak ada.')}`,
  { aside: `<h3>Syarat yang sering dipakai</h3><table><tr><th>Penulisan</th><th>Arti</th></tr><tr><td><code>=</code> dan <code>&lt;&gt;</code></td><td>Sama dan tidak sama</td></tr><tr><td><code>BETWEEN 50 AND 100</code></td><td>Dari 50 sampai 100, keduanya ikut</td></tr><tr><td><code>IN ('SP', 'RJ')</code></td><td>Salah satu dari daftar</td></tr><tr><td><code>LIKE 'S%'</code></td><td>Diawali huruf S</td></tr><tr><td><code>AND</code>, <code>OR</code></td><td>Menggabungkan syarat</td></tr></table>` }),

  reading('b3', 'Mengurutkan Hasil', `
<p>Tanpa <code>ORDER BY</code>, database boleh mengembalikan baris dalam urutan apa pun. Kalau urutannya penting, tulis dengan jelas.</p>
${example('order-by-dasar', 'sql', `
-- Tiga barang termahal. Jika harganya sama, urut kode pesanan.
SELECT order_id, product_id, price
FROM order_items
ORDER BY price DESC, order_id
LIMIT 3;
`)}
<p><code>DESC</code> berarti dari yang terbesar. Tanpa keterangan, urutannya dari yang terkecil. Tanggal yang lebih lama dianggap lebih kecil.</p>
<p>Kolom kedua di <code>ORDER BY</code> dipakai saat kolom pertama bernilai sama. Dengan begitu, hasilnya selalu sama setiap kali dijalankan.</p>`),

  reading('b4', 'Menghitung dan Mengelompokkan', `
<p>Fungsi agregasi meringkas banyak baris menjadi satu angka. <code>GROUP BY</code> membuat ringkasan itu untuk setiap kelompok, seperti <code>groupby</code> di pandas.</p>
${example('group-by-dasar', 'sql', `
-- Berapa pelanggan di setiap negara bagian?
SELECT state, COUNT(*) AS jumlah_pelanggan
FROM customers
GROUP BY state
ORDER BY jumlah_pelanggan DESC, state;
`)}
<p>Bayangkan kartu pelanggan ditumpuk menurut negara bagian, lalu setiap tumpukan dihitung. Satu tumpukan menjadi satu baris hasil. <code>AS</code> memberi nama pada kolom hitungan.</p>
<h3>Aturan yang wajib diingat</h3><p>Setiap kolom di <code>SELECT</code> harus ada di <code>GROUP BY</code>, atau dibungkus fungsi agregasi. Satu tumpukan bisa berisi banyak kota, jadi database tidak tahu kota mana yang harus ditampilkan.</p>`,
  { aside: `<h3>Fungsi agregasi</h3><table><tr><th>Fungsi</th><th>Hasil</th></tr><tr><td><code>COUNT(*)</code></td><td>Banyaknya baris</td></tr><tr><td><code>SUM(price)</code></td><td>Jumlah</td></tr><tr><td><code>AVG(price)</code></td><td>Rata-rata</td></tr><tr><td><code>MIN</code>, <code>MAX</code></td><td>Terkecil dan terbesar</td></tr><tr><td><code>ROUND(x, 2)</code></td><td>Dibulatkan dua desimal</td></tr></table>`,
    links: [['Agregasi, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/tutorial-agg.html']] }),

  reading('r1', 'Urutan Kerja Sebuah Query', `
<p>Kamu menulis <code>SELECT</code> di baris pertama, tetapi database mengerjakannya hampir terakhir. Memahami urutannya menjelaskan banyak error.</p>
<ol><li><code>FROM</code> dan <code>JOIN</code> mengambil dan menggabungkan tabel.</li><li><code>WHERE</code> menyaring baris.</li><li><code>GROUP BY</code> mengelompokkan baris.</li><li><code>HAVING</code> menyaring kelompok.</li><li><code>SELECT</code> memilih kolom.</li><li><code>ORDER BY</code> mengurutkan, lalu <code>LIMIT</code> membatasi.</li></ol>
${example('where-dan-having', 'sql', `
-- Produk dengan total penjualan di atas 200,
-- hanya dari barang yang harganya di atas 50
SELECT product_id, SUM(price) AS total_penjualan
FROM order_items
-- menyaring barang satu per satu
WHERE price > 50
GROUP BY product_id
-- menyaring produk yang sudah dijumlahkan
HAVING SUM(price) > 200
ORDER BY total_penjualan DESC;
`)}
<p><code>WHERE</code> bekerja sebelum baris dikelompokkan, jadi belum mengenal <code>SUM</code>. Syarat tentang hasil hitungan ditulis di <code>HAVING</code>.</p>`),

  reading('b5', 'Menghubungkan Dua Tabel', `
<p>Tabel <code>orders</code> hanya menyimpan kode pelanggan. Nama kotanya ada di <code>customers</code>. <code>JOIN</code> mempertemukan keduanya lewat kolom yang sama.</p>
${example('join-dasar', 'sql', `
-- Kota pelanggan untuk pesanan yang dibatalkan atau belum tiba
SELECT orders.order_id, orders.status, customers.city
FROM orders
JOIN customers
  ON customers.customer_id = orders.customer_id
WHERE orders.status <> 'delivered'
ORDER BY orders.order_id;
`)}
<p>Bagian <code>ON</code> menjelaskan cara mencocokkan baris: ambil pelanggan yang kodenya sama dengan kode di pesanan.</p>
<h3>Nama singkat untuk tabel</h3><p>Nama tabel boleh disingkat supaya query lebih pendek. <code>FROM orders o</code> berarti <code>orders</code> sekarang dipanggil <code>o</code>, jadi kolomnya ditulis <code>o.order_id</code>. Semua soal berikutnya memakai cara ini.</p>
${mistake('Menghubungkan kolom yang salah, misalnya <code>customers.customer_id = orders.order_id</code>. Query tetap berjalan, tetapi hasilnya kosong.')}`,
  { links: [['Join antartabel, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/tutorial-join.html']] }),

  reading('r2', 'INNER, LEFT, dan FULL JOIN', `
<p>Jenis join menentukan nasib baris yang tidak punya pasangan. <code>JOIN</code> tanpa keterangan sama dengan <code>INNER JOIN</code>.</p>
<table><tr><th>Jenis</th><th>Baris yang disimpan</th></tr><tr><td><code>INNER JOIN</code></td><td>Hanya yang cocok di kedua tabel</td></tr><tr><td><code>LEFT JOIN</code></td><td>Semua baris tabel kiri. Kolom kanan kosong jika tidak ada pasangan</td></tr><tr><td><code>FULL JOIN</code></td><td>Semua baris dari kedua tabel</td></tr></table>
<h3>Mencari yang tidak punya pasangan</h3>
${example('left-join-kosong', 'sql', `
-- Produk yang belum pernah terjual
SELECT products.product_id, products.category
FROM products
LEFT JOIN order_items
  ON order_items.product_id = products.product_id
-- tidak ada pasangannya
WHERE order_items.product_id IS NULL;
`)}
<p>Langkahnya: simpan semua produk dengan <code>LEFT JOIN</code>, lalu ambil yang kolom kanannya kosong. Pola ini sering muncul di tes kerja.</p>`,
  { aside: `<h3>Pelanggan dan pesanan</h3><table><tr><th>Pelanggan</th><th>Pesanan</th><th>INNER</th><th>LEFT</th></tr><tr><td>Ani</td><td>O01</td><td>Ada</td><td>Ada</td></tr><tr><td>Budi</td><td>O02</td><td>Ada</td><td>Ada</td></tr><tr><td>Citra</td><td>Belum ada</td><td>Hilang</td><td>Ada, pesanannya kosong</td></tr></table>` }),

  reading('b6', 'Memahami NULL', `
<p><code>NULL</code> berarti "tidak diketahui". Artinya berbeda dengan nol dan berbeda dengan teks kosong.</p>
${example('null-dasar', 'sql', `
-- COUNT(*) menghitung baris, COUNT(kolom) melewati yang kosong
SELECT COUNT(*) AS semua_pesanan,
       COUNT(delivered_date) AS sudah_diterima,
       COUNT(*) - COUNT(delivered_date) AS belum_diterima
FROM orders;
`)}
<h3>Mengapa = NULL tidak bekerja</h3><p>"Apakah sesuatu yang tidak diketahui sama dengan sesuatu yang tidak diketahui?" Jawabannya juga tidak diketahui, sehingga barisnya tidak lolos. Karena itu ada penulisan khusus: <code>IS NULL</code> dan <code>IS NOT NULL</code>.</p>
<p>Untuk mengganti NULL dengan nilai lain, pakai <code>COALESCE(kolom, 0)</code>.</p>
${mistake("<code>WHERE status &lt;&gt; 'canceled'</code> juga membuang baris yang statusnya NULL. Tambahkan <code>OR status IS NULL</code> jika baris itu dibutuhkan.")}`),
];

export const joins = [
  reading('r1', 'Arti Satu Baris Data', `
<p>Setiap tabel punya arti satu baris. Di <code>orders</code>, satu baris adalah satu pesanan. Di <code>order_items</code>, satu baris adalah satu barang di dalam pesanan. Istilah resminya <em>grain</em>.</p>
<p>Jika satu pesanan punya beberapa barang dan beberapa pembayaran, setiap barang dipasangkan dengan setiap pembayaran. Totalnya terhitung ganda, padahal query tetap berjalan tanpa pesan error. Masalah ini disebut <em>fanout</em>.</p>
<h3>Cara mencegahnya</h3><p>Ringkas dulu setiap tabel menjadi satu baris per pesanan. Setelah itu, baru gabungkan.</p>
${example('satu-baris-per-pesanan', 'sql', `
-- Dari satu baris per barang menjadi satu baris per pesanan
SELECT order_id,
       COUNT(*) AS jumlah_barang,
       SUM(price) AS total_barang
FROM order_items
GROUP BY order_id
ORDER BY order_id
LIMIT 3;
`)}`,
  { aside: `<h3>Satu pesanan setelah digabungkan</h3>${joinDiagram()}<table><tr><td>Total barang sebenarnya</td><td class="right"><b>225</b></td></tr><tr><td>Total setelah digabungkan</td><td class="right"><b style="color:var(--no)">450</b></td></tr></table><p class="secondary">Hasil gabungan berisi 3 × 2 = 6 baris, sehingga setiap barang terhitung dua kali.</p>`,
    links: [['Latihan join, PostgreSQL Exercises', 'https://pgexercises.com/questions/joins/']] }),

  reading('b1', 'Menghitung dengan LEFT JOIN', `
<p>Setelah <code>LEFT JOIN</code>, baris tanpa pasangan tetap ada. Isinya kosong di sisi kanan, tetapi tetap dihitung sebagai satu baris oleh <code>COUNT(*)</code>.</p>
${example('count-left-join', 'sql', `
-- Produk P6 terjual, produk P7 belum pernah
SELECT products.product_id,
       COUNT(*) AS hitung_baris,
       COUNT(order_items.order_id) AS hitung_penjualan
FROM products
LEFT JOIN order_items
  ON order_items.product_id = products.product_id
WHERE products.product_id IN ('P6', 'P7')
GROUP BY products.product_id
ORDER BY products.product_id;
`)}
<p>Untuk P7, <code>COUNT(*)</code> memberi 1 padahal tidak ada penjualan. <code>COUNT(order_items.order_id)</code> melewati nilai kosong dan memberi 0, jadi inilah yang benar.</p>
<h3>Letak syarat</h3><p>Syarat untuk tabel kanan ditulis di <code>ON</code>. Kalau ditulis di <code>WHERE</code>, baris yang kosong ikut terbuang dan <code>LEFT JOIN</code>-nya menjadi sia-sia.</p>`),

  reading('b2', 'Query di Dalam Query', `
<p>Hasil sebuah query juga berbentuk tabel, jadi bisa dipakai di <code>FROM</code>. Query di dalam kurung ini disebut <em>subquery</em>, dan wajib diberi nama.</p>
${example('subquery-dasar', 'sql', `
-- Bagian dalam: satu baris per pesanan. Bagian luar: rata-ratanya.
SELECT ROUND(AVG(total_pesanan.total), 2) AS rata_rata_pesanan
FROM (
  SELECT order_id, SUM(price) AS total
  FROM order_items
  GROUP BY order_id
) AS total_pesanan;
`)}
<p>Baca dari kurung paling dalam ke luar. Untuk mengerjakan soal seperti ini, tulis dan jalankan bagian dalamnya dulu. Setelah hasilnya benar, baru bungkus dengan query luar.</p>
<h3>Menggabungkan dua ringkasan</h3><p>Dua subquery yang masing-masing sudah satu baris per pesanan bisa digabungkan tanpa hitung ganda, karena setiap baris hanya punya satu pasangan.</p>
${mistake('Memilih kolom di query luar yang tidak ditampilkan oleh subquery. Query luar hanya mengenal kolom yang ada di <code>SELECT</code> bagian dalam.')}`),

  reading('b3', 'Memeriksa Hasil Join', `
<p>Join yang salah jarang memunculkan error, jadi kamu yang harus memeriksanya. Cara tercepat: bandingkan jumlah baris sebelum dan sesudah digabungkan.</p>
${example('periksa-join', 'sql', `
-- Jumlah baris barang sebelum dan sesudah digabungkan
SELECT
  (SELECT COUNT(*) FROM order_items) AS barang_saja,
  (SELECT COUNT(*)
   FROM order_items
   JOIN payments
     ON payments.order_id = order_items.order_id) AS setelah_join;
`)}
<p>Jumlahnya bertambah dari 18 menjadi 20. Artinya ada pesanan yang dibayar lebih dari sekali, dan barangnya ikut terhitung dua kali.</p>
<h3>Tiga pemeriksaan singkat</h3><ol><li>Tebak jumlah barisnya dulu, baru jalankan.</li><li>Bandingkan total uang sebelum dan sesudah join.</li><li>Ambil satu pesanan, lalu hitung dengan tangan.</li></ol>`),
];

export const windows = [
  reading('r1', 'CTE Memberi Nama pada Langkah', `
<p>Subquery yang bertumpuk sulit dibaca. <em>Common table expression</em> atau CTE memindahkannya ke atas dan memberinya nama. Query jadi terbaca dari atas ke bawah, seperti langkah memasak.</p>
${example('cte-dasar', 'sql', `
-- Langkah 1: hitung total setiap pesanan
WITH total_pesanan AS (
  SELECT order_id, SUM(price) AS total
  FROM order_items
  GROUP BY order_id
)
-- Langkah 2: pakai hasilnya seperti tabel biasa
SELECT order_id, total
FROM total_pesanan
WHERE total > 300
ORDER BY order_id;
`)}
<h3>Lebih dari satu langkah</h3><p>Pisahkan dengan koma. <code>WITH</code> hanya ditulis sekali, dan langkah berikutnya boleh memakai langkah sebelumnya: <code>WITH langkah_satu AS (...), langkah_dua AS (...)</code>.</p>
${mistake('Menulis titik koma setelah kurung tutup CTE. CTE dan <code>SELECT</code> di bawahnya adalah satu perintah, jadi titik koma hanya ada di paling akhir.')}`,
  { links: [['WITH Queries, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/queries-with.html']] }),

  reading('r2', 'Mengenal Window Function', `
<p><code>GROUP BY</code> meringkas beberapa baris menjadi satu, sehingga rinciannya hilang. Window function menghitung nilai kelompok, tetapi semua barisnya tetap ada.</p>
${example('window-dasar', 'sql', `
-- Setiap barang tetap tampil, ditemani total pesanannya
SELECT order_id, product_id, price,
       SUM(price) OVER (PARTITION BY order_id) AS total_pesanan
FROM order_items
WHERE order_id IN ('O01', 'O06')
ORDER BY order_id, product_id;
`)}
<ul><li><code>OVER</code> menandai bahwa ini window function.</li><li><code>PARTITION BY order_id</code> berarti hitungannya dimulai ulang untuk setiap pesanan.</li></ul>
<p>Dengan hasil ini, kamu bisa menghitung porsi setiap barang di dalam pesanannya dalam satu query.</p>
${mistake('Window function tidak bisa ditulis di <code>WHERE</code>, karena dihitung setelah <code>WHERE</code> selesai. Simpan dulu di CTE, lalu saring dari luar.')}`,
  { links: [['Window Functions, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/tutorial-window.html']] }),

  reading('b2', 'Memberi Nomor dan Peringkat', `
<p>Pertanyaan seperti "tiga teratas di setiap kategori" dijawab dengan memberi nomor urut di dalam kelompok, lalu mengambil nomor yang diinginkan.</p>
${example('peringkat', 'sql', `
-- Urutkan barang dari yang termahal di dua pesanan
SELECT order_id, product_id, price,
       ROW_NUMBER() OVER (
         PARTITION BY order_id ORDER BY price DESC
       ) AS nomor,
       RANK() OVER (
         PARTITION BY order_id ORDER BY price DESC
       ) AS peringkat
FROM order_items
WHERE order_id IN ('O01', 'O08')
ORDER BY order_id, nomor;
`)}
<p>Di pesanan O08 ada dua barang seharga 45. <code>ROW_NUMBER</code> tetap memberi nomor berbeda, sedangkan <code>RANK</code> memberi peringkat yang sama.</p>
<h3>Memilih yang tepat</h3><p>Pakai <code>ROW_NUMBER</code> jika kamu butuh tepat satu baris per kelompok. Pakai <code>RANK</code> jika nilai yang sama harus mendapat peringkat yang sama.</p>`,
  { aside: `<h3>Beda ketiganya untuk nilai yang sama</h3><table><tr><th>Nilai</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr><tr><td>90</td><td>1</td><td>1</td><td>1</td></tr><tr><td>80</td><td>2</td><td>2</td><td>2</td></tr><tr><td>80</td><td>3</td><td>2</td><td>2</td></tr><tr><td>70</td><td>4</td><td>4</td><td>3</td></tr></table>` }),

  reading('b3', 'Melihat Baris Sebelumnya', `
<p>Untuk menghitung perubahan, kamu perlu membandingkan sebuah baris dengan baris sebelumnya. <code>LAG</code> mengambil nilai dari baris sebelumnya, dan <code>LEAD</code> dari baris berikutnya.</p>
${example('lag-dasar', 'sql', `
-- Tanggal beli pelanggan C1, ditemani tanggal beli sebelumnya
SELECT order_id, purchase_date,
       LAG(purchase_date) OVER (
         ORDER BY purchase_date
       ) AS beli_sebelumnya
FROM orders
WHERE customer_id = 'C1'
ORDER BY purchase_date;
`)}
<p>Baris pertama tidak punya pendahulu, jadi hasilnya NULL. Urutan di dalam <code>OVER</code> menentukan siapa yang dianggap "sebelumnya".</p>
<h3>Untuk banyak pelanggan sekaligus</h3><p>Tambahkan <code>PARTITION BY customer_id</code>. Tanpa itu, pesanan pertama seorang pelanggan dibandingkan dengan pesanan orang lain.</p>`),

  reading('b4', 'Total Berjalan dan Porsi', `
<p>Menambahkan <code>ORDER BY</code> di dalam <code>OVER</code> mengubah arti <code>SUM</code>: dari "jumlah satu kelompok" menjadi "jumlah dari awal sampai baris ini".</p>
${example('total-berjalan', 'sql', `
SELECT item_no, price,
       SUM(price) OVER (ORDER BY item_no) AS total_berjalan,
       SUM(price) OVER () AS total_semua
FROM order_items
WHERE order_id = 'O08'
ORDER BY item_no;
`)}
<ul><li><code>OVER (ORDER BY item_no)</code> menjumlahkan dari barang pertama sampai barang itu.</li><li><code>OVER ()</code> dengan kurung kosong menjumlahkan semua baris.</li></ul>
<p>Porsi dihitung dengan membagi nilai sendiri dengan total semua: <code>100.0 * price / SUM(price) OVER ()</code>.</p>
${mistake('Menulis <code>100 * a / b</code> untuk bilangan bulat membuang angka di belakang koma. Tulis <code>100.0</code> supaya hasilnya pecahan.')}`),
];

export const windowPractice = [
  reading('b1', 'Menghitung Sebagian Baris', `
<p>Sering kali kamu butuh beberapa hitungan berdampingan, misalnya semua pembayaran dan pembayaran dengan kartu saja. <code>FILTER</code> menghitung sebagian baris tanpa membuang yang lain.</p>
${example('filter-agregasi', 'sql', `
SELECT COUNT(*) AS semua_pembayaran,
       COUNT(*) FILTER (WHERE type = 'credit_card') AS kartu_kredit,
       SUM(value) FILTER (WHERE type = 'voucher') AS total_voucher
FROM payments;
`)}
<p>Di database lain yang tidak mengenal <code>FILTER</code>, tulis dengan <code>CASE WHEN</code>: <code>SUM(CASE WHEN type = 'credit_card' THEN 1 ELSE 0 END)</code>. Hasilnya sama, dan cara ini sering muncul di tes kerja.</p>`),

  reading('r1', 'Batas Hitungan di Dalam Window', `
<p>Total berjalan menghitung dari baris paling awal. Kadang kamu hanya ingin beberapa baris terakhir, misalnya rata-rata tujuh hari. Batas ini disebut <em>frame</em>.</p>
${example('frame-dasar', 'sql', `
-- Jumlahkan harga barang ini dengan satu barang sebelumnya
SELECT item_no, price,
       SUM(price) OVER (
         ORDER BY item_no
         ROWS BETWEEN 1 PRECEDING AND CURRENT ROW
       ) AS dua_barang_terakhir
FROM order_items
WHERE order_id = 'O08'
ORDER BY item_no;
`)}
<p>Baca batasnya seperti kalimat: "dari satu baris sebelumnya sampai baris ini". Untuk tujuh hari, tulis <code>6 PRECEDING</code>, karena hari ini juga dihitung.</p>
<p>Baris pertama hanya menjumlahkan dirinya sendiri, karena belum ada baris sebelumnya.</p>`,
  { links: [['Fungsi window, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/functions-window.html'], ['Latihan agregasi, PostgreSQL Exercises', 'https://pgexercises.com/questions/aggregates/']] }),

  reading('b2', 'Nilai Tengah dan Pembagian Kelompok', `
<p>Rata-rata mudah tertarik oleh beberapa nilai yang sangat besar. Nilai tengah atau median lebih tahan: separuh data berada di bawahnya.</p>
${example('median-dasar', 'sql', `
SELECT ROUND(AVG(price), 2) AS rata_rata,
       PERCENTILE_CONT(0.5) WITHIN GROUP (
         ORDER BY price
       ) AS nilai_tengah
FROM order_items;
`)}
<p>Rata-rata harga jauh di atas nilai tengahnya, karena ada beberapa barang seharga 310.</p>
<h3>Membagi menjadi kelompok sama besar</h3><p><code>NTILE(4)</code> membagi baris yang sudah diurutkan menjadi empat kelompok. Cara ini dipakai untuk mengelompokkan pelanggan dari yang paling banyak belanja sampai yang paling sedikit.</p>`),
];

export const timedTest = [
  reading('b1', 'Cara Membaca Soal SQL', `
<p>Banyak jawaban salah terjadi karena soalnya dibaca terlalu cepat. Sebelum menulis query, pecah soalnya menjadi empat pertanyaan.</p>
<table><tr><th>Pertanyaan</th><th>Contoh: "Rata-rata nilai pesanan terkirim per kota"</th></tr><tr><td>Satu baris hasil mewakili apa?</td><td>Satu kota</td></tr><tr><td>Kolom apa saja yang diminta?</td><td>Kota dan rata-rata</td></tr><tr><td>Baris mana yang ikut dihitung?</td><td>Hanya pesanan <code>delivered</code></td></tr><tr><td>Tabel apa yang dibutuhkan?</td><td><code>orders</code>, <code>order_items</code>, <code>customers</code></td></tr></table>
<h3>Bangun sedikit demi sedikit</h3><ol><li>Mulai dari <code>FROM</code> dan <code>JOIN</code>, lalu lihat hasilnya dengan <code>LIMIT 5</code>.</li><li>Tambahkan <code>WHERE</code>.</li><li>Tambahkan <code>GROUP BY</code> dan hitungannya.</li><li>Urutkan dan bulatkan di akhir.</li></ol>
<p>Kalau ada yang salah, kamu tahu bagian mana penyebabnya, karena langkah sebelumnya sudah benar.</p>`,
  { aside: `<h3>Jebakan yang sering muncul</h3><ul><li>"Per pesanan" padahal tabelnya per barang.</li><li>Pelanggan tanpa pesanan harus ikut tampil.</li><li>Nilai yang sama di peringkat.</li><li>Pembagian bilangan bulat.</li><li>Baris NULL yang ikut terbuang.</li></ul>` }),
];
