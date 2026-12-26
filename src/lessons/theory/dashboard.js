// Teori untuk modul Dashboard: merancang, membangun, mencocokkan, dan menerbitkan.
import { reading } from '../arrange-steps.js';
import { example, mistake } from '../code-example.js';

export const planning = [
  reading('r1', 'Satu Halaman, Satu Pertanyaan', `
<p>Dashboard membantu seseorang mengambil keputusan. Karena itu, mulai dari siapa yang membuka halaman itu dan apa yang ingin mereka putuskan. Grafik dipilih paling akhir.</p>
<table><tr><th>Halaman</th><th>Pembaca</th><th>Pertanyaan utama</th></tr><tr><td>Eksekutif</td><td>Pimpinan</td><td>Apakah penjualan sesuai harapan?</td></tr><tr><td>Operasional</td><td>Tim pengiriman</td><td>Di mana keterlambatan terjadi?</td></tr><tr><td>Pelanggan</td><td>Tim pemasaran</td><td>Siapa yang belanja lagi, dan siapa yang tidak?</td></tr></table>
<h3>Uji pertanyaanmu</h3><p>Pertanyaan yang baik memicu tindakan. "Berapa pesanan bulan ini?" hanya meminta angka. "Wilayah mana yang perlu ditambah kurir?" langsung mengarah ke keputusan.</p>
${mistake('Memasukkan semua grafik yang bisa dibuat. Pembaca lalu tidak tahu harus melihat ke mana, dan dashboard berhenti dibuka setelah minggu pertama.')}`,
  { links: [['Tutorial Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-home.htm']] }),

  reading('b1', 'Memilih Grafik dari Kebutuhan', `
<p>Mulai dari kalimat yang ingin disampaikan, lalu pilih bentuk yang paling mudah dibaca untuk kalimat itu.</p>
<table><tr><th>Yang ingin ditunjukkan</th><th>Bentuk</th><th>Contoh</th></tr><tr><td>Perubahan menurut waktu</td><td>Garis</td><td>Pendapatan per bulan</td></tr><tr><td>Perbandingan kategori</td><td>Batang mendatar, diurutkan</td><td>Penjualan per kategori</td></tr><tr><td>Sebaran satu angka</td><td>Histogram</td><td>Lama pengiriman</td></tr><tr><td>Hubungan dua angka</td><td>Sebar</td><td>Harga dan ongkos kirim</td></tr><tr><td>Bagian dari keseluruhan</td><td>Batang bertumpuk, maksimal 3 sampai 4 bagian</td><td>Status pesanan</td></tr><tr><td>Nilai yang persis</td><td>Tabel</td><td>Daftar pesanan tertunda</td></tr></table>
<h3>Mengapa jarang memakai diagram lingkaran</h3><p>Mata kita pandai membandingkan panjang, tetapi buruk dalam membandingkan sudut. Dua potongan 22% dan 25% terlihat hampir sama di lingkaran, padahal jelas berbeda sebagai batang.</p>`,
  { links: [['Memilih jenis grafik, Datawrapper', 'https://www.datawrapper.de/blog/chart-types-guide']] }),

  reading('b2', 'Tata Letak dan Warna', `
<p>Orang membaca layar dari kiri atas. Taruh yang paling penting di sana.</p>
<ol><li><b>Atas</b>: tiga atau empat angka utama, masing-masing dengan pembandingnya.</li><li><b>Tengah</b>: perubahan dari waktu ke waktu.</li><li><b>Bawah</b>: rincian untuk mencari penyebab.</li></ol>
<h3>Angka butuh pembanding</h3><p>"Pendapatan Rp1,7 miliar" belum berarti apa-apa. "Rp1,7 miliar, naik 12% dari bulan lalu" sudah bisa dinilai baik atau buruk.</p>
<h3>Warna sebagai penanda</h3><ul><li>Pakai satu warna untuk hampir semua grafik.</li><li>Pakai warna kedua hanya untuk hal yang ingin disorot.</li><li>Pastikan warnanya tetap terbaca oleh orang yang buta warna: jangan hanya mengandalkan merah dan hijau.</li></ul>`,
  { aside: `<h3>Susunan halaman eksekutif</h3><table><tr><td>Pendapatan</td><td>Jumlah pesanan</td><td>Rata-rata nilai</td></tr><tr><td colspan="3">Garis: pendapatan per bulan</td></tr><tr><td colspan="2">Batang: lima kategori teratas</td><td>Batang: lima wilayah teratas</td></tr></table>` }),
];

export const operations = [
  reading('r1', 'Hitung di SQL sebelum Membuka Tableau', `
<p>Hitung semua angka penting di SQL lebih dulu. Nanti kamu punya kunci jawaban untuk memeriksa dashboard. Tanpa itu, filter yang salah tidak akan ketahuan.</p>
${example('data-operasional', 'sql', `
-- Pesanan yang belum tiba, dikelompokkan menurut statusnya
SELECT status, COUNT(*) AS jumlah
FROM orders
WHERE delivered_date IS NULL
GROUP BY status
ORDER BY status;
`)}
<h3>Isi halaman operasional</h3><ol><li>Persentase terlambat dan rata-rata lama kirim, dibandingkan bulan lalu.</li><li>Persentase terlambat per bulan.</li><li>Persentase terlambat per negara bagian, diurutkan.</li><li>Daftar pesanan yang belum tiba.</li></ol>
<h3>Nama yang dipahami pembaca</h3><p>Ganti <code>delivered_date</code> menjadi "Tanggal diterima". Pembaca dashboard tidak perlu tahu nama kolom di database.</p>`),

  reading('b1', 'Dasar Tableau', `
<p>Tableau bekerja dengan cara menyeret kolom ke area gambar. Setelah memahami empat istilah ini, sebagian besar tutorialnya menjadi mudah diikuti.</p>
<table><tr><th>Istilah</th><th>Arti</th><th>Contoh di Olist</th></tr><tr><td>Dimension</td><td>Keterangan untuk mengelompokkan, biasanya biru</td><td>Kategori, negara bagian</td></tr><tr><td>Measure</td><td>Angka yang dihitung, biasanya hijau</td><td>Harga, lama kirim</td></tr><tr><td>Worksheet</td><td>Tempat membuat satu grafik</td><td>Grafik pendapatan per bulan</td></tr><tr><td>Dashboard</td><td>Kumpulan worksheet dalam satu halaman</td><td>Halaman operasional</td></tr></table>
<h3>Grafik pertamamu</h3><ol><li>Hubungkan ke file CSV atau PostgreSQL.</li><li>Seret tanggal beli ke Columns, lalu pilih bulan.</li><li>Seret harga ke Rows. Tableau otomatis menjumlahkannya.</li><li>Seret status ke Filters, lalu pilih delivered.</li><li>Ganti judulnya dengan temuan.</li></ol>
<h3>Filter untuk satu halaman</h3><p>Di dashboard, klik panah kecil di filter, lalu pilih <em>Apply to Worksheets</em>. Dengan begitu, satu filter mengubah semua grafik.</p>
${mistake('Tableau menjumlahkan semua angka secara bawaan, termasuk skor ulasan. Ubah menjadi rata-rata lewat menu <em>Measure</em>.')}`,
  { links: [['Membuat dashboard, tutorial Tableau', 'https://help.tableau.com/current/guides/get-started-tutorial/en-us/get-started-tutorial-build.htm']] }),
];

export const customers = [
  reading('r1', 'Mengenal Pelanggan lewat Data', `
<p>Halaman pelanggan menjawab dua pertanyaan: siapa yang belanja lagi, dan seberapa puas mereka.</p>
<p>Di Olist asli, <code>customer_id</code> dibuat baru untuk setiap pesanan. Orang yang sama dikenali lewat <code>customer_unique_id</code>. Jika kamu memakai kolom yang salah, tidak ada satu pun pelanggan yang terlihat belanja lagi.</p>
<h3>Segmen sederhana</h3><table><tr><th>Segmen</th><th>Aturan</th></tr><tr><td>Pelanggan tetap</td><td>Lebih dari satu pesanan</td></tr><tr><td>Pelanggan baru</td><td>Tepat satu pesanan</td></tr><tr><td>Belum memesan</td><td>Terdaftar tanpa pesanan</td></tr></table>
<p>Segmen dibuat dengan dua langkah: hitung pesanan setiap pelanggan, lalu beri nama kelompoknya dengan <code>CASE WHEN</code>. Kamu sudah mempelajari keduanya di modul SQL.</p>`,
  { links: [['Penjelasan kolom Olist di Kaggle', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce']] }),

  reading('b1', 'Saat Angka Dashboard Berbeda', `
<p>Cepat atau lambat seseorang akan berkata, "Angka di dashboard beda dengan laporanku." Periksa penyebabnya dari yang paling sering terjadi.</p>
<ol><li><b>Filter.</b> Apakah ada filter yang aktif di salah satunya?</li><li><b>Definisi.</b> Apakah pesanan batal dan ongkos kirim diperlakukan sama?</li><li><b>Tanggal.</b> Apakah memakai tanggal beli atau tanggal terima?</li><li><b>Join.</b> Apakah ada baris yang hilang atau terhitung ganda?</li><li><b>Waktu.</b> Apakah datanya diperbarui pada jam yang sama?</li></ol>
${example('beda-definisi-tanggal', 'sql', `
-- Pesanan yang sama, dihitung menurut dua tanggal acuan
SELECT 'menurut tanggal beli' AS acuan, COUNT(*) AS pesanan_februari
FROM orders
WHERE TO_CHAR(purchase_date, 'YYYY-MM') = '2018-02'
UNION ALL
SELECT 'menurut tanggal terima', COUNT(*)
FROM orders
WHERE TO_CHAR(delivered_date, 'YYYY-MM') = '2018-02';
`)}
<p>Keduanya benar. Tulis tanggal acuannya di bawah grafik, supaya pertanyaan yang sama tidak datang lagi.</p>`),
];

export const publishing = [
  reading('r1', 'README yang Dibaca sampai Selesai', `
<p>README adalah halaman depan proyekmu. Perekrut biasanya tidak punya banyak waktu untuk satu proyek, jadi taruh hasil di atas dan langkah teknis di bawah.</p>
<ol><li><b>Judul dan satu kalimat</b> tentang masalah yang dijawab.</li><li><b>Tiga temuan utama</b> dengan angka.</li><li><b>Tangkapan layar</b> dashboard dan tautannya.</li><li><b>Data dan metode</b>: sumber, periode, dan definisi KPI.</li><li><b>Keterbatasan</b>.</li><li><b>Cara menjalankan ulang</b>.</li></ol>
<p>Dataset Olist boleh dipakai dengan menyebut sumbernya dan bukan untuk tujuan komersial. Tulis lisensinya, CC BY-NC-SA 4.0, di bagian data.</p>`,
  { aside: `<h3>Isi folder proyek</h3><pre style="margin-top:8px;font-size:14px;line-height:24px">README.md
sql/
  join_agg.sql
  window.sql
notebooks/
  audit.ipynb
dashboard/
  screenshot.png
.gitignore</pre><p class="secondary">File data mentah tidak perlu ikut. Cukup tulis tautan unduhnya.</p>`,
    links: [['Tentang README, GitHub Docs', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes']] }),

  reading('b1', 'Git dan GitHub dari Nol', `
<p>Git mencatat setiap perubahan pada proyekmu, seperti tombol simpan yang bisa diputar kembali. GitHub adalah tempat menyimpan catatan itu secara online supaya orang lain bisa melihatnya.</p>
<table><tr><th>Istilah</th><th>Arti</th></tr><tr><td>Repositori</td><td>Folder proyek yang perubahannya dicatat</td></tr><tr><td>Commit</td><td>Satu titik simpan, lengkap dengan keterangannya</td></tr><tr><td>Push</td><td>Mengirim titik simpan ke GitHub</td></tr></table>
<h3>Urutan perintahnya</h3><table><tr><th>Perintah</th><th>Kegunaan</th></tr><tr><td><code>git init</code></td><td>Mulai mencatat folder ini, cukup sekali</td></tr><tr><td><code>git add README.md sql/</code></td><td>Pilih file yang akan disimpan</td></tr><tr><td><code>git status</code></td><td>Periksa file yang terpilih</td></tr><tr><td><code>git commit -m "Tambah analisis keterlambatan"</code></td><td>Buat titik simpan</td></tr><tr><td><code>git push</code></td><td>Kirim ke GitHub</td></tr></table>
<h3>File yang tidak boleh ikut</h3><p>Tulis namanya di file <code>.gitignore</code>: kata sandi, kunci API, file <code>.env</code>, dan data mentah yang besar.</p>
${mistake('Memakai <code>git add .</code> tanpa memeriksa <code>git status</code>. Di situlah file berisi kata sandi sering ikut terunggah.')}`,
  { links: [['Memulai dengan GitHub', 'https://docs.github.com/en/get-started']] }),
];
