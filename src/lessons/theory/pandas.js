// Teori pandas dari dasar, untuk sesi Pembersihan Data dan Eksplorasi Dataset Baru.
import { reading } from '../arrange-steps.js';
import { example, mistake } from '../code-example.js';

export const cleaning = [
  reading('b1', 'Mengenal DataFrame', `
<p>pandas adalah pustaka Python untuk mengolah tabel. Tabelnya disebut <em>DataFrame</em>, mirip lembar Excel: ada baris, kolom, dan nama kolom.</p>
<p>Kemarin kamu mengolah baris satu per satu dengan perulangan. Dengan pandas, satu perintah berlaku untuk seluruh kolom.</p>
${example('dataframe-pertama', 'python', `
import pandas as pd

penjualan = pd.DataFrame({
    "nama": ["Ani", "Budi", "Citra"],
    "harga": [15000, 20000, 12000],
    "jumlah": [2, 1, 3],
})

# Hitung total untuk semua baris sekaligus
penjualan["total"] = penjualan["harga"] * penjualan["jumlah"]

print(penjualan)
print("Total semua:", penjualan["total"].sum())
`)}
<p><code>import pandas as pd</code> artinya "pakai pandas, dan singkat namanya menjadi pd". Angka 0, 1, 2 di sebelah kiri disebut indeks, yaitu nomor baris.</p>
<h3>Membuka file</h3><p><code>pd.read_csv("orders.csv")</code> langsung menghasilkan DataFrame. pandas juga menebak jenis setiap kolom.</p>`,
  { aside: `<h3>Istilah di pandas dan Excel</h3><table><tr><th>pandas</th><th>Excel</th></tr><tr><td>DataFrame</td><td>Lembar kerja</td></tr><tr><td>Series</td><td>Satu kolom</td></tr><tr><td>Indeks</td><td>Nomor baris</td></tr><tr><td><code>read_csv</code></td><td>Buka file</td></tr></table>`,
    links: [['10 menit mengenal pandas', 'https://pandas.pydata.org/docs/user_guide/10min.html']] }),

  reading('b2', 'Memilih Kolom dan Baris', `
<p>Sebagian besar pekerjaan dimulai dengan mengambil bagian tabel yang diperlukan.</p>
${example('pilih-baris', 'python', `
import pandas as pd

pesanan = pd.read_csv("orders.csv")

# Satu kolom
status = pesanan["status"]
print(status.head(3))

# Beberapa kolom: perhatikan dua pasang kurung siku
print(pesanan[["order_id", "status"]].head(2))

# Baris yang memenuhi syarat
belum_tiba = pesanan[pesanan["status"] == "shipped"]
print(belum_tiba[["order_id", "status"]])
`)}
<h3>Cara kerja penyaringan</h3><p>Bagian <code>pesanan["status"] == "shipped"</code> menghasilkan benar atau salah untuk setiap baris. Saat dimasukkan ke dalam <code>pesanan[...]</code>, hanya baris yang benar yang diambil.</p>
<p>Untuk dua syarat, bungkus masing-masing dengan kurung, lalu gabungkan dengan <code>&amp;</code> (dan) atau <code>|</code> (atau).</p>
${mistake('Di pandas, kata <code>and</code> dan <code>or</code> tidak bisa dipakai untuk menyaring baris. Pakai <code>&amp;</code> dan <code>|</code>, lengkap dengan kurungnya.')}`,
  { aside: `<h3>Perintah untuk mengubah sebagian baris</h3><p><code>tabel.loc[syarat, "kolom"] = nilai</code></p><p>Baca sebagai: "di baris yang memenuhi syarat, ubah kolom ini menjadi nilai".</p><h3>Contoh</h3><table><tr><th>Kebutuhan</th><th>Penulisan</th></tr><tr><td>Kosongkan harga negatif</td><td><code>df.loc[df["harga"] &lt; 0, "harga"] = None</code></td></tr></table>`,
    links: [['Memilih data, dokumentasi pandas', 'https://pandas.pydata.org/docs/user_guide/indexing.html']] }),

  reading('r1', 'Periksa Dulu, Baru Bersihkan', `
<p>Dokter memeriksa pasien sebelum memberi obat. Data juga begitu. Lihat bentuk dan masalahnya dulu, baru putuskan apa yang diubah.</p>
${example('periksa-data', 'python', `
import pandas as pd

pesanan = pd.read_csv("orders_raw.csv")

print("Baris dan kolom:", pesanan.shape)
print()
print("Jenis setiap kolom:")
print(pesanan.dtypes)
print()
print("Penulisan status yang berbeda:")
print(pesanan["status"].unique())
`)}
<p>Dari hasil itu terlihat dua masalah. Kolom <code>total</code> tidak berisi angka, dan status yang sama ditulis dengan banyak cara.</p>
<h3>Catat keputusanmu</h3><p>Setiap perubahan pada data adalah keputusan. Tulis alasannya, karena orang lain akan bertanya mengapa jumlah barisnya berkurang.</p>`,
  { aside: `<h3>Pertanyaan sebelum bertindak</h3><table><tr><th>Masalah</th><th>Tanyakan</th></tr><tr><td>Nilai kosong</td><td>Tidak diketahui, atau memang tidak ada?</td></tr><tr><td>Baris ganda</td><td>Benar ganda, atau dua kejadian yang mirip?</td></tr><tr><td>Tulisan berbeda</td><td>Apakah maksudnya memang sama?</td></tr></table><p class="secondary">File <code>orders_raw.csv</code> berisi 16 baris yang sengaja dibuat kotor untuk latihan ini.</p>`,
    links: [['Data Cleaning, Python for Data Analysis', 'https://wesmckinney.com/book/data-cleaning']] }),

  reading('b3', 'Menangani Nilai Kosong', `
<p>pandas menulis nilai kosong sebagai <code>NaN</code>. Saat menghitung rata-rata atau jumlah, nilai kosong dilewati.</p>
${example('nilai-kosong', 'python', `
import pandas as pd

belanja = pd.DataFrame({
    "nama": ["Ani", "Budi", "Citra"],
    "total": [50, None, 70],
})

print("Kosong atau tidak:")
print(belanja["total"].isna())

print("Rata-rata, sel kosong dilewati:", belanja["total"].mean())
diisi_nol = belanja["total"].fillna(0)
print("Rata-rata, sel kosong diisi 0:", diisi_nol.mean())
`)}
<h3>Tiga pilihan</h3><ul><li><b>Biarkan</b> jika kolom itu tidak dipakai, atau perhitungannya memang boleh melewatinya.</li><li><b>Isi</b> jika kamu tahu nilai yang benar. Contoh: diskon kosong berarti 0.</li><li><b>Buang barisnya</b> jika tanpa nilai itu barisnya tidak berguna.</li></ul>
${mistake('<code>dropna()</code> tanpa keterangan membuang baris yang kosong di kolom mana pun. Sebutkan kolomnya: <code>dropna(subset=["total"])</code>.')}`,
  { links: [['Nilai kosong, dokumentasi pandas', 'https://pandas.pydata.org/docs/user_guide/missing_data.html']] }),

  reading('b4', 'Merapikan Teks', `
<p>Bagi komputer, "Jakarta", "jakarta", dan "Jakarta " adalah tiga hal berbeda. Kalau tidak dirapikan, satu kota terhitung sebagai tiga kota.</p>
<p>Fungsi teks untuk kolom dipanggil lewat <code>.str</code>.</p>
${example('rapikan-teks', 'python', `
import pandas as pd

kota = pd.Series(["Jakarta", "jakarta ", " BANDUNG", "Bandung"])
print("Sebelum:", kota.nunique(), "nama berbeda")

# buang spasi di awal dan akhir
kota_rapi = kota.str.strip()
# huruf besar di awal kata
kota_rapi = kota_rapi.str.title()

print("Sesudah:", kota_rapi.nunique(), "nama berbeda")
print(kota_rapi.tolist())
`)}
<p>Setelah merapikan, periksa lagi dengan <code>unique()</code>. Salah ketik seperti "Jakrata" tidak hilang dengan cara ini, jadi harus dibetulkan satu per satu.</p>`,
  { aside: `<h3>Fungsi teks yang sering dipakai</h3><table><tr><th>Fungsi</th><th>Kegunaan</th></tr><tr><td><code>.str.strip()</code></td><td>Membuang spasi di tepi</td></tr><tr><td><code>.str.lower()</code></td><td>Menjadi huruf kecil</td></tr><tr><td><code>.str.replace(a, b)</code></td><td>Mengganti a dengan b</td></tr><tr><td><code>.str.contains(a)</code></td><td>Memeriksa apakah memuat a</td></tr></table>` }),

  reading('b5', 'Menemukan Baris Ganda', `
<p>Baris ganda membuat total membengkak. Sebelum membuangnya, tentukan dulu apa yang membuat dua baris dianggap sama. Biasanya jawabannya sebuah kode unik, misalnya kode pesanan.</p>
${example('baris-ganda', 'python', `
import pandas as pd

catatan = pd.DataFrame({
    "kode": ["A1", "A2", "A2"],
    "status": ["terkirim", "diproses", "terkirim"],
    "diperbarui": ["2024-01-05", "2024-01-06", "2024-01-09"],
})

print("Kode yang berulang:", catatan["kode"].duplicated().sum())

# Urutkan dari yang lama ke yang baru, lalu simpan yang terakhir
urut = catatan.sort_values("diperbarui")
terbaru = urut.drop_duplicates("kode", keep="last")
print(terbaru)
`)}
<p>Pesanan A2 tercatat dua kali karena statusnya berubah. Catatan terbaru yang benar, jadi datanya diurutkan dulu sebelum gandanya dibuang.</p>
${mistake('<code>drop_duplicates()</code> tanpa nama kolom hanya membuang baris yang seluruh isinya sama. Dua catatan A2 di atas akan tetap ada.')}`),

  reading('b6', 'Mengubah Jenis Kolom', `
<p>Tanggal dan angka yang terbaca sebagai teks tidak bisa dihitung atau diurutkan dengan benar. Sebagai teks, "9" lebih besar daripada "10".</p>
${example('ubah-jenis', 'python', `
import pandas as pd

data = pd.DataFrame({
    "tanggal": ["2024-01-05", "2024-02-10", "kosong"],
    "total": ["120000", "Rp85.000", "64000"],
})

# errors="coerce": yang tidak bisa dibaca menjadi kosong
data["tanggal"] = pd.to_datetime(
    data["tanggal"], format="%Y-%m-%d", errors="coerce"
)

teks_total = data["total"].str.replace("Rp", "")
teks_total = teks_total.str.replace(".", "", regex=False)
data["total"] = pd.to_numeric(teks_total)

# bagian tanggal diambil lewat .dt
data["bulan"] = data["tanggal"].dt.month
print(data)
print("Tanggal yang gagal dibaca:", data["tanggal"].isna().sum())
`)}
<p><code>format</code> memberi tahu urutan penulisan tanggal: <code>%Y</code> tahun, <code>%m</code> bulan, <code>%d</code> hari. Tanpa keterangan ini, 09/01/2024 bisa dibaca sebagai 1 September.</p>
${mistake('Setelah memakai <code>errors="coerce"</code>, selalu hitung berapa yang menjadi kosong. Kalau tidak, data yang hilang tidak pernah ketahuan.')}`,
  { aside: `<h3>Bagian tanggal lewat .dt</h3><table><tr><th>Penulisan</th><th>Hasil untuk 5 Januari 2024</th></tr><tr><td><code>.dt.year</code></td><td>2024</td></tr><tr><td><code>.dt.month</code></td><td>1</td></tr><tr><td><code>.dt.dayofweek</code></td><td>4, karena Senin dihitung 0</td></tr></table>` }),

  reading('r2', 'Menggabungkan Dua Tabel', `
<p>Data sering disimpan terpisah. Tabel pesanan hanya berisi kode pelanggan, sedangkan nama kotanya ada di tabel pelanggan. <code>merge</code> menyatukannya lewat kolom yang sama.</p>
${example('gabung-tabel', 'python', `
import pandas as pd

pesanan = pd.DataFrame({
    "kode_pesanan": ["A1", "A2", "A3"],
    "kode_pelanggan": ["C1", "C2", "C9"],
})
pelanggan = pd.DataFrame({
    "kode_pelanggan": ["C1", "C2"],
    "kota": ["Jakarta", "Medan"],
})

gabungan = pesanan.merge(
    pelanggan,
    # kolom yang menghubungkan kedua tabel
    on="kode_pelanggan",
    how="left",               # semua pesanan tetap ada
    # berhenti jika pelanggan tercatat ganda
    validate="many_to_one",
)
print(gabungan)
`)}
<p>Pelanggan C9 tidak ada di tabel pelanggan, jadi kotanya kosong. Dengan <code>how="inner"</code>, pesanan A3 akan hilang tanpa pemberitahuan.</p>
${mistake('Jika satu pelanggan tercatat dua kali di tabel kanan, setiap pesanannya ikut menjadi dua baris. <code>validate</code> membuat pandas berhenti saat itu terjadi.')}`,
  { aside: `<h3>Pilihan how</h3><table><tr><th>how</th><th>Baris yang disimpan</th></tr><tr><td><code>left</code></td><td>Semua baris tabel kiri</td></tr><tr><td><code>inner</code></td><td>Hanya yang cocok di keduanya</td></tr><tr><td><code>outer</code></td><td>Semua baris dari keduanya</td></tr></table><h3>Pilihan validate</h3><table><tr><th>Nilai</th><th>Yang harus unik</th></tr><tr><td><code>one_to_one</code></td><td>Kunci di kedua tabel</td></tr><tr><td><code>many_to_one</code></td><td>Kunci di tabel kanan</td></tr></table>`,
    links: [['Merge dan join, dokumentasi pandas', 'https://pandas.pydata.org/docs/user_guide/merging.html']] }),
];

export const exploring = [
  reading('r1', 'Rencana Eksplorasi', `
<p>Kamu mendapat file penjualan kedai kopi tanpa penjelasan apa pun. Tugasmu menemukan lima hal yang layak diceritakan. Tanpa rencana, mudah sekali tersesat membuat puluhan grafik.</p>
<ol><li><b>Kenali bentuknya.</b> Berapa baris, kolom apa saja, dan satu baris mewakili apa?</li><li><b>Periksa kualitasnya.</b> Cari nilai kosong, baris ganda, dan angka yang janggal.</li><li><b>Lihat satu kolom.</b> Bagaimana sebaran jumlah dan harganya?</li><li><b>Bandingkan kelompok.</b> Apa yang berbeda menurut waktu, cabang, atau produk?</li><li><b>Tulis temuannya.</b> Sertakan angka, pembanding, dan batasannya.</li></ol>
${example('kenali-kopi', 'python', `
import pandas as pd

penjualan = pd.read_csv("coffee_sales.csv")

print(penjualan.head(3).to_string())
print()
print("Baris dan kolom:", penjualan.shape)
print("Tanggal pertama:", penjualan["date"].min())
print("Tanggal terakhir:", penjualan["date"].max())
`)}
<p>Satu baris mewakili satu transaksi untuk satu produk. Kalimat ini terlihat sepele, tetapi menentukan cara menghitung semua angka berikutnya.</p>`,
  { aside: `<h3>Kolom di coffee_sales.csv</h3><table><tr><th>Kolom</th><th>Isi</th></tr><tr><td><code>transaction_id</code></td><td>Kode transaksi</td></tr><tr><td><code>date</code>, <code>hour</code></td><td>Tanggal dan jam</td></tr><tr><td><code>store</code></td><td>Cabang</td></tr><tr><td><code>product</code>, <code>category</code></td><td>Produk dan jenisnya</td></tr><tr><td><code>quantity</code>, <code>unit_price</code></td><td>Jumlah dan harga satuan</td></tr><tr><td><code>payment</code></td><td>Cara bayar</td></tr></table><p class="secondary">Datanya buatan untuk latihan.</p>` }),

  reading('b1', 'Melihat Satu Kolom', `
<p>Kolom kategori dan kolom angka dilihat dengan cara yang berbeda. Untuk kategori, hitung berapa kali setiap isi muncul. Untuk angka, lihat nilai terkecil, tengah, dan terbesarnya.</p>
${example('satu-kolom', 'python', `
import pandas as pd

penjualan = pd.read_csv("coffee_sales.csv")

print("Transaksi per cabang:")
print(penjualan["store"].value_counts())
print()
print("Ringkasan jumlah barang per transaksi:")
print(penjualan["quantity"].describe().round(2))
`)}
<h3>Cara membaca describe</h3><ul><li><code>50%</code> adalah nilai tengah: separuh data ada di bawahnya.</li><li><code>25%</code> dan <code>75%</code> menunjukkan rentang yang umum.</li><li>Kalau <code>max</code> jauh sekali dari <code>75%</code>, ada nilai yang perlu diperiksa.</li></ul>
<p>Di sini tiga perempat transaksi berisi paling banyak 2 barang, tetapi nilai terbesarnya 120. Itu petunjuk adanya kesalahan atau pesanan khusus.</p>`),

  reading('b2', 'Mencari Angka yang Janggal', `
<p>Angka janggal disebut <em>outlier</em>. Cara sederhana menemukannya: urutkan dari yang terbesar, lalu lihat apakah ada lompatan yang tidak masuk akal.</p>
${example('angka-janggal', 'python', `
import pandas as pd

penjualan = pd.read_csv("coffee_sales.csv")

terbesar = penjualan.sort_values("quantity", ascending=False)
print(terbesar[["transaction_id", "product", "quantity"]].head(4))
print()

# Baris yang seluruh isinya tercatat dua kali
ganda = penjualan[penjualan.duplicated()]
print("Baris ganda:", len(ganda))
print(ganda["transaction_id"].tolist())
`)}
<h3>Apa yang dilakukan setelah ketemu</h3><p>Jangan langsung dihapus. Cari tahu dulu apakah angka itu salah ketik atau memang terjadi. Kalau tidak bisa dipastikan, laporkan hasil dengan dan tanpa angka tersebut.</p>
${mistake('Menghapus semua nilai besar supaya grafiknya terlihat rapi. Pelanggan terbesar juga terlihat seperti outlier, padahal justru yang paling penting.')}`),

  reading('b3', 'Mengelompokkan dengan groupby', `
<p>Di sesi pertama kamu menjumlahkan belanja per pelanggan dengan dictionary. <code>groupby</code> melakukan hal yang sama dalam satu baris.</p>
<p>Polanya selalu tiga langkah: pisahkan menurut kelompok, hitung sesuatu di setiap kelompok, lalu satukan hasilnya.</p>
${example('groupby-dasar', 'python', `
import pandas as pd

belanja = pd.DataFrame({
    "cabang": ["Darmo", "Darmo", "Gubeng"],
    "produk": ["Kopi", "Teh", "Kopi"],
    "total": [22000, 17000, 44000],
})

# Satu hitungan per cabang
print(belanja.groupby("cabang")["total"].sum())
print()

# Beberapa hitungan sekaligus, dengan nama kolom pilihan sendiri
ringkasan = belanja.groupby("cabang")["total"].agg(
    jumlah_transaksi="count",
    rata_rata="mean",
)
print(ringkasan)
`)}
<p>Baca kodenya dari kiri: "kelompokkan menurut cabang, ambil kolom total, lalu jumlahkan".</p>
${mistake('Hasil <code>groupby</code> memakai nama kelompok sebagai indeks. Kalau kamu butuh nama itu sebagai kolom biasa, tambahkan <code>.reset_index()</code>.')}`,
  { links: [['GroupBy, dokumentasi pandas', 'https://pandas.pydata.org/docs/user_guide/groupby.html']] }),

  reading('b4', 'Membandingkan secara Adil', `
<p>Dua angka baru boleh dibandingkan jika ukurannya setara. Cabang yang buka 30 hari pasti punya total lebih besar daripada cabang yang buka 10 hari, walau penjualan hariannya kalah.</p>
${example('bandingkan-adil', 'python', `
import pandas as pd

cabang = pd.DataFrame({
    "nama": ["Lama", "Baru"],
    "pendapatan": [30_000_000, 15_000_000],
    "hari_buka": [30, 10],
})

# Bagi dengan hari buka supaya ukurannya setara
cabang["per_hari"] = cabang["pendapatan"] / cabang["hari_buka"]
print(cabang)
`)}
<p>Totalnya menunjukkan cabang Lama unggul. Per hari, cabang Baru yang lebih kuat.</p>
<h3>Pertanyaan sebelum membandingkan</h3><ul><li>Apakah jangka waktunya sama?</li><li>Apakah jumlah orang atau tokonya sama?</li><li>Apakah definisi angkanya sama?</li></ul>`),

  reading('b5', 'Grafik Pertama dengan Matplotlib', `
<p>Grafik membantu orang melihat pola tanpa membaca tabel. Di Python, pustaka yang paling umum adalah matplotlib.</p>
${example('grafik-pertama', 'python', `
import matplotlib.pyplot as plt

cabang = ["Darmo", "Gubeng", "Keputih"]
pendapatan_juta = [1.8, 2.4, 3.8]

# siapkan kertas gambarnya
gambar, sumbu = plt.subplots(figsize=(6, 3.5))
sumbu.bar(cabang, pendapatan_juta, color="#b87a00")

sumbu.set_title("Cabang Keputih menghasilkan paling banyak")
sumbu.set_xlabel("Cabang")
sumbu.set_ylabel("Pendapatan (juta rupiah)")
plt.show()
`)}
<p><code>gambar</code> adalah kertasnya, dan <code>sumbu</code> adalah area tempat menggambar. Semua pengaturan ditulis lewat <code>sumbu</code>. Di banyak tutorial, keduanya disebut <code>fig</code> dan <code>ax</code>.</p>
<h3>Tiga hal yang wajib ada</h3><ol><li>Judul berisi temuan.</li><li>Nama kedua sumbu.</li><li>Satuan angkanya.</li></ol>
${mistake('Grafik batang yang sumbunya tidak dimulai dari 0 membuat selisih kecil terlihat besar.')}`,
  { aside: `<h3>Memilih bentuk grafik</h3><table><tr><th>Kebutuhan</th><th>Perintah</th></tr><tr><td>Membandingkan kelompok</td><td><code>sumbu.bar()</code> atau <code>sumbu.barh()</code></td></tr><tr><td>Perubahan menurut waktu</td><td><code>sumbu.plot()</code></td></tr><tr><td>Sebaran satu angka</td><td><code>sumbu.hist()</code></td></tr><tr><td>Hubungan dua angka</td><td><code>sumbu.scatter()</code></td></tr></table>`,
    links: [['Panduan awal matplotlib', 'https://matplotlib.org/stable/users/explain/quick_start.html']] }),

  reading('b6', 'Menulis Temuan', `
<p>Temuan yang berguna punya tiga bagian: angkanya, pembandingnya, dan apa yang bisa dilakukan.</p>
<table><tr><th>Kurang berguna</th><th>Lebih berguna</th></tr><tr><td>Penjualan hari Minggu tinggi.</td><td>Rata-rata pendapatan hari Minggu Rp436.750, sekitar 25% di atas Jumat. Jadwal pegawai hari Minggu bisa ditambah.</td></tr><tr><td>Pagi hari ramai.</td><td>Pukul 08.00 dan 09.00 berisi 63 dari 236 transaksi. Bahan kopi sebaiknya siap sebelum pukul 08.00.</td></tr></table>
<h3>Tulis juga batasannya</h3><p>Data ini hanya mencakup 24 hari. Kamu belum bisa menyimpulkan pola tahunan. Menyebut batasan membuat pembaca lebih percaya pada bagian lainnya.</p>`,
  { aside: `<h3>Rumus kalimat temuan</h3><p>[Kelompok] punya [angka], sedangkan [pembanding] [angka]. Karena itu, [tindakan] bisa dipertimbangkan.</p><h3>Kata yang perlu dihindari</h3><ul><li>"Signifikan", jika belum ada uji statistik.</li><li>"Menyebabkan", jika datanya baru menunjukkan hubungan.</li></ul>` }),
];
