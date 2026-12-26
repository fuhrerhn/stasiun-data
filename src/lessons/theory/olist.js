// Teori untuk modul Proyek Olist: audit, analisis, KPI, dan hubungan keterlambatan dengan ulasan.
import { reading } from '../arrange-steps.js';
import { example, mistake } from '../code-example.js';

export const audit = [
  reading('r1', 'Mengapa Data Diaudit Dulu', `
<p>Analisis yang rapi dari data yang salah tetap menghasilkan kesimpulan yang salah. Karena itu proyek ini dimulai dengan audit: apakah angka dari data ini bisa dipercaya?</p>
<table><tr><th>Pemeriksaan</th><th>Contoh di Olist</th></tr><tr><td>Kunci unik</td><td><code>order_id</code> tidak boleh ganda di <code>orders</code></td></tr><tr><td>Nilai kosong</td><td><code>delivered_date</code> kosong hanya untuk pesanan yang belum tiba</td></tr><tr><td>Hubungan antartabel</td><td>Setiap barang harus punya pesanan</td></tr><tr><td>Urutan tanggal</td><td>Barang tidak mungkin tiba sebelum dibeli</td></tr><tr><td>Rentang nilai</td><td>Skor ulasan antara 1 dan 5</td></tr></table>
<p>Tulis setiap pemeriksaan sebagai fungsi. Saat datanya diperbarui, kamu cukup menjalankannya lagi.</p>`,
  { aside: `<h3>Isi satu temuan</h3><ul><li><b>Apa</b>: 2 pesanan tidak punya data barang.</li><li><b>Dampak</b>: pendapatannya tidak terhitung.</li><li><b>Tindakan</b>: tanyakan ke pemilik data, lalu catat di laporan.</li></ul>`,
    links: [['Data Cleaning, Python for Data Analysis', 'https://wesmckinney.com/book/data-cleaning']] }),

  reading('b1', 'Memeriksa dengan Benar atau Salah', `
<p>Hampir semua pemeriksaan memakai cara yang sama: buat kolom benar atau salah, lalu hitung yang benar. Python menganggap <code>True</code> sebagai 1, jadi bisa langsung dijumlahkan.</p>
${example('periksa-benar-salah', 'python', `
import pandas as pd

pesanan = pd.DataFrame({
    "kode": ["A1", "A2", "A2"],
    "skor": [5, 9, 3],
})
pelanggan_terdaftar = ["A1"]

skor_salah = (pesanan["skor"] < 1) | (pesanan["skor"] > 5)
print("Skor di luar 1 sampai 5:", skor_salah.sum())
print("Persentasenya:", round(skor_salah.mean() * 100, 1))

# isin: apakah kodenya ada di daftar? Tanda ~ membalik jawabannya
tidak_terdaftar = ~pesanan["kode"].isin(pelanggan_terdaftar)
print(pesanan.loc[tidak_terdaftar, "kode"].unique().tolist())
`)}
<p>Rata-rata dari benar dan salah sama dengan persentasenya. Trik kecil ini akan sering kamu pakai.</p>
${mistake('Lupa kurung saat menggabungkan dua syarat. Tulis <code>(a &lt; 1) | (a &gt; 5)</code>, bukan <code>a &lt; 1 | a &gt; 5</code>.')}`),
];

export const analysis = [
  reading('r1', 'Dari Pertanyaan ke Query', `
<p>Atasan jarang meminta query. Mereka bertanya, "Apakah penjualan kita bagus?" Tugasmu mengubah pertanyaan itu menjadi sesuatu yang bisa dihitung.</p>
<ol><li>Satu baris hasil mewakili apa?</li><li>Pesanan mana yang ikut dihitung?</li><li>Angkanya diambil dari kolom mana?</li></ol>
<p>Di sesi ini, <strong>pendapatan</strong> berarti jumlah <code>price</code> pada pesanan berstatus <code>delivered</code>. Ongkos kirim tidak termasuk.</p>
${example('dua-definisi', 'sql', `
-- Pertanyaan yang sama, dua definisi, dua jawaban
SELECT SUM(order_items.freight) AS ongkir_semua_pesanan,
       SUM(order_items.freight) FILTER (
         WHERE orders.status = 'delivered'
       ) AS ongkir_yang_terkirim
FROM orders
JOIN order_items ON order_items.order_id = orders.order_id;
`)}
<p>Kedua angka itu benar menurut definisinya masing-masing. Karena itu, definisi harus disepakati sebelum angka dikirim.</p>`),

  reading('b1', 'Bekerja dengan Tanggal', `
<p>Data harian terlalu rinci untuk melihat arah. Biasanya tanggal dikelompokkan menjadi bulan, atau dikurangkan untuk mendapat lama waktu.</p>
${example('tanggal-sql', 'sql', `
SELECT order_id,
       TO_CHAR(purchase_date, 'YYYY-MM') AS bulan,
       delivered_date - purchase_date AS lama_hari
FROM orders
WHERE order_id IN ('O01', 'O06', 'O09')
ORDER BY order_id;
`)}
<p>Pesanan O09 belum tiba, jadi lamanya NULL. Hitungan apa pun dengan NULL menghasilkan NULL.</p>`,
  { aside: `<h3>Bentuk tanggal di PostgreSQL</h3><table><tr><th>Kebutuhan</th><th>Penulisan</th></tr><tr><td>Bulan sebagai teks</td><td><code>TO_CHAR(tgl, 'YYYY-MM')</code></td></tr><tr><td>Awal bulan</td><td><code>DATE_TRUNC('month', tgl)</code></td></tr><tr><td>Hari dalam pekan</td><td><code>EXTRACT(ISODOW FROM tgl)</code>, Senin bernilai 1</td></tr><tr><td>Selisih hari</td><td><code>tgl_akhir - tgl_awal</code></td></tr></table>`,
    links: [['Fungsi tanggal, dokumentasi PostgreSQL', 'https://www.postgresql.org/docs/current/functions-datetime.html']] }),

  reading('b2', 'Rata-Rata dari Apa?', `
<p>Kata "rata-rata" selalu butuh lanjutan: rata-rata per apa? Per barang, per pesanan, dan per pelanggan menghasilkan angka yang berbeda.</p>
${example('rata-rata-per-apa', 'sql', `
SELECT ROUND(AVG(price), 2) AS per_barang,
       ROUND(
         SUM(price) / COUNT(DISTINCT order_id), 2
       ) AS per_pesanan
FROM order_items;
`)}
<p><code>AVG(price)</code> membagi dengan jumlah barang. Untuk nilai per pesanan, pembaginya harus jumlah pesanan yang berbeda, yaitu <code>COUNT(DISTINCT order_id)</code>.</p>
${mistake('Merata-ratakan rata-rata. Rata-rata dari dua kota tidak bisa dirata-ratakan lagi kalau jumlah pesanannya berbeda. Hitung ulang dari total dan jumlahnya.')}`),

  reading('b3', 'Membuat Kategori dengan CASE WHEN', `
<p><code>CASE WHEN</code> bekerja seperti <code>if</code> di Python. Setiap baris diperiksa, lalu diberi nilai sesuai syarat pertama yang cocok.</p>
${example('case-when', 'sql', `
SELECT product_id, price,
       CASE
         WHEN price >= 300 THEN 'mahal'
         WHEN price >= 100 THEN 'sedang'
         ELSE 'murah'
       END AS kelompok_harga
FROM order_items
WHERE order_id IN ('O01', 'O02')
ORDER BY price DESC;
`)}
<h3>Menghitung persentase</h3><p>Beri nilai 100 untuk yang memenuhi syarat dan 0 untuk yang tidak, lalu ambil rata-ratanya: <code>AVG(CASE WHEN syarat THEN 100.0 ELSE 0 END)</code>. Hasilnya langsung berupa persen.</p>`),

  reading('b4', 'Merangkai Temuan Menjadi Cerita', `
<p>Delapan query menghasilkan delapan tabel, tetapi pembaca butuh satu cerita. Susun dengan urutan ini:</p>
<ol><li><b>Keadaan</b>: berapa pendapatan dan ke mana arahnya?</li><li><b>Sumber</b>: kategori dan wilayah mana yang paling menyumbang?</li><li><b>Masalah</b>: apa yang bisa mengganggu, misalnya keterlambatan?</li><li><b>Saran</b>: satu atau dua tindakan yang masuk akal.</li></ol>
<h3>Hubungan belum tentu sebab</h3><p>Pesanan terlambat punya ulasan lebih rendah. Itu hubungan. Untuk menyebutnya sebab, kamu harus menyingkirkan penjelasan lain, misalnya barang yang memang rapuh dan dikirim dari kota yang jauh.</p>`,
  { aside: `<h3>Kata yang aman</h3><table><tr><th>Kalau datanya menunjukkan</th><th>Tulis</th></tr><tr><td>Dua hal bergerak bersama</td><td>"berkaitan dengan"</td></tr><tr><td>Perbedaan dua kelompok</td><td>"lebih rendah di data ini"</td></tr><tr><td>Hasil eksperimen</td><td>"menyebabkan"</td></tr></table>` }),
];

export const kpi = [
  reading('r1', 'KPI Butuh Definisi yang Tertulis', `
<p>KPI adalah angka utama untuk menilai apakah pekerjaan berjalan baik. Dua orang bisa menghitung KPI yang sama dan mendapat angka berbeda, karena definisinya tidak sama.</p>
<p>Catat empat hal untuk setiap KPI:</p>
<table><tr><th>Bagian</th><th>Contoh untuk pendapatan</th></tr><tr><td>Rumus</td><td>Jumlah <code>price</code></td></tr><tr><td>Pesanan yang dihitung</td><td>Hanya <code>delivered</code></td></tr><tr><td>Tanggal acuan</td><td><code>purchase_date</code></td></tr><tr><td>Yang tidak termasuk</td><td>Ongkos kirim dan pesanan batal</td></tr></table>
<p>Validasi berarti menghitung KPI yang sama dengan dua cara, lalu memastikan hasilnya cocok.</p>`),

  reading('b1', 'Tabel Fact dan Dimension', `
<p>Tabel untuk dashboard biasanya dibagi dua jenis. Tabel <em>fact</em> mencatat kejadian beserta angkanya. Tabel <em>dimension</em> menyimpan keterangan untuk mengelompokkan kejadian itu.</p>
<table><tr><th>Jenis</th><th>Isi</th><th>Contoh</th></tr><tr><td>Fact</td><td>Kejadian dan angkanya</td><td><code>order_items</code>, <code>payments</code></td></tr><tr><td>Dimension</td><td>Keterangan</td><td><code>customers</code>, <code>products</code></td></tr></table>
<h3>Cara mengenalinya</h3><p>Kalau pertanyaannya "berapa", jawabannya dari fact. Kalau pertanyaannya "menurut apa", jawabannya dari dimension. Contoh: "berapa penjualan menurut kategori" memakai <code>order_items</code> dan <code>products</code>.</p>
${example('fact-dan-dimension', 'sql', `
-- Angkanya dari fact (order_items),
-- pengelompokannya dari dimension (products)
SELECT products.category, COUNT(*) AS barang_terjual
FROM order_items
JOIN products ON products.product_id = order_items.product_id
GROUP BY products.category
ORDER BY barang_terjual DESC, products.category;
`)}`,
  { links: [['Star schema, dokumentasi Power BI', 'https://learn.microsoft.com/en-us/power-bi/guidance/star-schema']] }),

  reading('b2', 'Mencocokkan Total dengan Rincian', `
<p>Rincian yang dijumlahkan harus sama dengan totalnya. Pemeriksaan sederhana ini menemukan banyak kesalahan: baris yang hilang karena join, atau baris yang terhitung ganda.</p>
${example('cocokkan-total', 'sql', `
WITH per_status AS (
  SELECT status, COUNT(*) AS jumlah
  FROM orders
  GROUP BY status
)
SELECT SUM(jumlah) AS jumlah_dari_rincian,
       (SELECT COUNT(*) FROM orders) AS jumlah_langsung
FROM per_status;
`)}
<h3>Kalau tidak cocok</h3><table><tr><th>Gejala</th><th>Kemungkinan penyebab</th></tr><tr><td>Rincian lebih kecil</td><td>Baris hilang karena <code>INNER JOIN</code></td></tr><tr><td>Rincian lebih besar</td><td>Baris terhitung ganda setelah join</td></tr><tr><td>Selisihnya kecil sekali</td><td>Pembulatan di setiap baris</td></tr></table>`),
];

export const lateDelivery = [
  reading('r1', 'Satu Pertanyaan untuk Satu Analisis', `
<p>Pertanyaan sesi ini: apakah pesanan yang terlambat mendapat skor ulasan lebih rendah?</p>
<ol><li>Hitung keterlambatan setiap pesanan yang sudah tiba.</li><li>Gabungkan dengan skor ulasannya.</li><li>Bandingkan kedua kelompok, termasuk jumlah pesanannya.</li><li>Buat satu grafik yang menjawab pertanyaan.</li></ol>
${example('selisih-tanggal', 'python', `
import pandas as pd

pesanan = pd.DataFrame({
    "tiba": pd.to_datetime(["2018-03-06", "2018-01-12"]),
    "dijanjikan": pd.to_datetime(["2018-02-28", "2018-01-20"]),
})

selisih = pesanan["tiba"] - pesanan["dijanjikan"]
# ubah menjadi angka hari
pesanan["hari_terlambat"] = selisih.dt.days
print(pesanan)
`)}
<p>Angka positif berarti terlambat. Angka negatif berarti tiba lebih cepat daripada janji.</p>`),

  reading('b1', 'Jumlah Data Ikut Bicara', `
<p>Rata-rata dari tiga pesanan jauh lebih goyah daripada rata-rata dari tiga ribu pesanan. Satu pelanggan yang sedang kesal sudah cukup untuk mengubahnya.</p>
${example('rata-rata-goyah', 'python', `
import pandas as pd

sedikit = pd.Series([5, 5, 1])
banyak = pd.Series([5, 5, 1] * 100)

# Tambahkan satu ulasan bernilai 1, lalu lihat perubahannya
for nama, skor in [("3 ulasan", sedikit), ("300 ulasan", banyak)]:
    sesudah = pd.concat([skor, pd.Series([1])])
    awal, akhir = round(skor.mean(), 2), round(sesudah.mean(), 2)
    print(nama, "dari", awal, "menjadi", akhir)
`)}
<p>Karena itu, tampilkan jumlah data di samping setiap rata-rata. Di pandas, keduanya bisa dihitung sekaligus dengan <code>.agg(jumlah="count", rata_rata="mean")</code>.</p>`),

  reading('b2', 'Grafik yang Menjawab Pertanyaan', `
<p>Sebelum menggambar, tulis kalimat yang ingin kamu sampaikan. Kalimat itu menjadi judul grafik, dan menentukan bentuknya.</p>
<table><tr><th>Kurang jelas</th><th>Lebih jelas</th></tr><tr><td>Skor ulasan</td><td>Pesanan terlambat dinilai lebih rendah</td></tr><tr><td>Grafik 1</td><td>Skor turun setelah terlambat lebih dari 3 hari</td></tr></table>
<h3>Sumbu untuk skor</h3><p>Skor ulasan berkisar 1 sampai 5. Buat sumbu tegak dari 0 sampai 5, supaya panjang batangnya jujur. Kalau sumbunya dipotong, selisih kecil terlihat besar.</p>
<h3>Mengelompokkan angka</h3><p><code>pd.cut</code> mengubah angka menjadi kelompok, misalnya "tepat waktu", "1-3 hari", dan "lebih dari 3 hari". Tiga kelompok yang jelas sering lebih mudah dibaca daripada ratusan titik.</p>`),

  reading('b3', 'Hubungan, Sebab, dan Faktor Lain', `
<p>Payung dan jalan basah sering muncul bersamaan, tetapi payung tidak membuat jalan basah. Ada faktor ketiga, yaitu hujan. Faktor seperti ini disebut <em>confounder</em>.</p>
<h3>Faktor lain di data Olist</h3><ul><li><b>Jarak</b>: kota yang jauh lebih sering terlambat, dan biaya kirimnya lebih mahal. Pelanggan bisa kesal karena biayanya.</li><li><b>Jenis barang</b>: barang besar lebih lama dikirim dan lebih sering rusak.</li><li><b>Penjual</b>: penjual yang lambat mungkin juga kurang teliti.</li></ul>
<h3>Yang bisa dilakukan</h3><p>Bandingkan pesanan yang mirip. Misalnya, hanya lihat pesanan ke satu kota dengan jenis barang yang sama. Jika perbedaannya tetap ada, dugaanmu menjadi lebih kuat, walau belum menjadi bukti.</p>`),
];
