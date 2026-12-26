// Teori statistik awal: ukuran data, peluang, Bayes, dan base rate.
import { reading } from '../arrange-steps.js';
import { example, formula, mistake } from '../code-example.js';

export const probability = [
  reading('b1', 'Meringkas Data dengan Satu Angka', `
<p>Statistik dimulai dari pertanyaan sederhana: kalau data ini harus diwakili oleh satu angka, angka berapa? Ada dua jawaban umum.</p>
<ul><li><b>Rata-rata</b>: jumlahkan semuanya, lalu bagi dengan banyaknya.</li><li><b>Median</b>: urutkan, lalu ambil yang di tengah.</li></ul>
${example('rata-dan-median', 'python', `
import pandas as pd

# Gaji lima orang, dalam juta rupiah. Orang kelima adalah direktur.
gaji = pd.Series([5, 6, 6, 7, 96])

print("Rata-rata:", gaji.mean())
print("Median:", gaji.median())
print("Simpangan baku:", round(gaji.std(), 1))
`)}
<p>Rata-ratanya 24 juta, padahal empat dari lima orang bergaji di bawah 8 juta. Satu nilai besar menarik rata-rata ke atas, sedangkan median tidak terpengaruh.</p>
<h3>Seberapa menyebar datanya</h3><p>Simpangan baku mengukur jarak umum antara data dan rata-ratanya. Nilai kecil berarti datanya berkumpul. Nilai besar berarti datanya menyebar.</p>`,
  { links: [['OpenIntro Statistics, bab 2', 'https://www.openintro.org/book/os/']] }),

  reading('b2', 'Arti Peluang', `
<p>Peluang adalah ukuran seberapa sering sesuatu terjadi, dari 0 (tidak pernah) sampai 1 (selalu). Peluang 0,2 berarti kira-kira 20 dari 100 kejadian.</p>
${formula('Peluang = banyaknya kejadian yang dicari ÷ banyaknya semua kemungkinan')}
${example('peluang-simulasi', 'python', `
import random
random.seed(1)   # supaya hasil acaknya selalu sama

# Lempar dadu berkali-kali, hitung seberapa sering muncul angka 6
for banyak_lemparan in [10, 100, 100_000]:
    muncul_enam = 0
    for nomor in range(banyak_lemparan):
        if random.randint(1, 6) == 6:
            muncul_enam = muncul_enam + 1
    peluang = muncul_enam / banyak_lemparan
    print(banyak_lemparan, "lemparan:", round(peluang, 3))

print("Menurut hitungan:", round(1 / 6, 3))
`)}
<p>Dengan sedikit lemparan, hasilnya bisa jauh meleset. Semakin banyak lemparan, semakin dekat dengan hitungannya. Alasan yang sama membuat kesimpulan dari sedikit data mudah keliru.</p>
<h3>Dua aturan dasar</h3><ul><li>Peluang sesuatu <em>tidak</em> terjadi adalah 1 dikurangi peluangnya.</li><li>Jika dua kejadian tidak saling memengaruhi, peluang keduanya terjadi adalah hasil kalinya.</li></ul>`),

  reading('r1', 'Peluang Bersyarat', `
<p>Peluang bersyarat menjawab pertanyaan "berapa peluang A, jika B sudah terjadi?". Penulisannya P(A | B), dibaca "peluang A jika B".</p>
${formula('P(A | B) = kejadian A dan B ÷ semua kejadian B')}
<p>Contoh dari toko: dari 100 pesanan, 20 terlambat, dan 15 dari yang terlambat mendapat ulasan buruk. Kita hanya melihat 20 pesanan yang terlambat, jadi peluang ulasan buruk jika terlambat adalah 15 / 20 = 0,75.</p>
<h3>Arahnya tidak bisa dibalik</h3>
<p>Peluang ulasan buruk jika terlambat berbeda dengan peluang terlambat jika ulasannya buruk. Ada 25 ulasan buruk, jadi yang kedua adalah 15 / 25 = 0,6.</p>
${mistake('Memakai semua data sebagai pembagi. Begitu ada kata "jika", pembaginya hanya kelompok yang memenuhi syarat itu.')}`,
  { aside: `<h3>Tabel 100 pesanan</h3><table><tr><th></th><th>Ulasan buruk</th><th>Lainnya</th><th>Jumlah</th></tr><tr><td>Terlambat</td><td>15</td><td>5</td><td>20</td></tr><tr><td>Tepat waktu</td><td>10</td><td>70</td><td>80</td></tr><tr><td>Jumlah</td><td>25</td><td>75</td><td>100</td></tr></table><p class="secondary">Menggambar tabel seperti ini sering lebih cepat daripada menghafal rumus.</p>`,
    links: [['OpenIntro Statistics, bab 3', 'https://www.openintro.org/book/os/']] }),

  reading('r2', 'Teorema Bayes', `
<p>Teorema Bayes membalik arah peluang bersyarat. Kita sering tahu seberapa sering bukti muncul pada suatu kejadian, tetapi yang dibutuhkan justru sebaliknya.</p>
<p>Contoh: kata "gratis" muncul di 50% email spam dan 5% email biasa. Dari semua email, 20% adalah spam. Kalau sebuah email memuat "gratis", berapa peluangnya spam?</p>
${example('bayes-hitung', 'python', `
semua_email = 1000
spam = semua_email * 0.20          # 200 email
email_biasa = semua_email - spam   # 800 email

spam_memuat_gratis = spam * 0.50          # 100 email
biasa_memuat_gratis = email_biasa * 0.05  # 40 email

semua_memuat_gratis = spam_memuat_gratis + biasa_memuat_gratis
peluang_spam = spam_memuat_gratis / semua_memuat_gratis
print("Peluang spam jika memuat gratis:", round(peluang_spam, 2))
`)}
<p>Keyakinan awalnya 20%. Setelah melihat bukti, naik menjadi 71%. Begitulah cara kerja Bayes: keyakinan diperbarui oleh bukti.</p>
${formula('P(A | bukti) = P(bukti | A) × P(A) ÷ P(bukti)')}`,
  { aside: `<h3>Nama setiap bagian</h3><table><tr><th>Bagian</th><th>Nama</th><th>Arti</th></tr><tr><td>P(A)</td><td>Prior</td><td>Keyakinan sebelum ada bukti</td></tr><tr><td>P(bukti | A)</td><td>Likelihood</td><td>Seberapa sering bukti muncul jika A benar</td></tr><tr><td>P(A | bukti)</td><td>Posterior</td><td>Keyakinan setelah ada bukti</td></tr></table>`,
    links: [['Teorema Bayes, 3Blue1Brown', 'https://www.3blue1brown.com/lessons/bayes-theorem']] }),
];

export const baseRate = [
  reading('b1', 'Empat Kemungkinan Hasil Deteksi', `
<p>Setiap kali sebuah detektor menilai transaksi, ada empat kemungkinan. Tabelnya disebut <em>confusion matrix</em>.</p>
<table><tr><th></th><th>Ditandai fraud</th><th>Tidak ditandai</th></tr><tr><td><b>Sebenarnya fraud</b></td><td>Tertangkap<br><span class="secondary">true positive</span></td><td>Lolos<br><span class="secondary">false negative</span></td></tr><tr><td><b>Sebenarnya normal</b></td><td>Salah tuduh<br><span class="secondary">false positive</span></td><td>Benar dibiarkan<br><span class="secondary">true negative</span></td></tr></table>
<h3>Dua pertanyaan, dua ukuran</h3><ul><li><b>Recall</b>: dari semua fraud, berapa yang tertangkap?</li><li><b>Precision</b>: dari semua yang ditandai, berapa yang benar fraud?</li></ul>
${example('recall-precision', 'python', `
tertangkap = 80
lolos = 20
salah_tuduh = 120

recall = tertangkap / (tertangkap + lolos)
precision = tertangkap / (tertangkap + salah_tuduh)

print("Recall:", recall)
print("Precision:", precision)
`)}
<p>Detektor ini menangkap 80% fraud, tetapi hanya 40% alarmnya benar. Keduanya perlu dilihat bersama.</p>`,
  { links: [['Klasifikasi: precision dan recall, Google', 'https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall']] }),

  reading('r1', 'Kejadian Jarang Membuat Alarm Menipu', `
<p>Sebuah detektor menangkap 99% fraud dan hanya salah menandai 1% transaksi normal. Kedengarannya hampir sempurna.</p>
<p>Namun, jika fraud hanya 0,1% dari semua transaksi, sebagian besar alarmnya tetap salah. Penyebabnya jumlah transaksi normal yang jauh lebih banyak.</p>
<h3>Hitung dengan 100.000 transaksi</h3>
<ul><li>Fraud: 100. Tertangkap: 99.</li><li>Normal: 99.900. Salah ditandai: 999.</li><li>Alarm: 1.098. Yang benar fraud: 99, sekitar 9%.</li></ul>
<p>Angka 0,1% disebut <em>base rate</em>, yaitu seberapa umum kejadiannya sebelum ada alarm. Mengabaikannya adalah kesalahan yang sering terjadi, termasuk pada orang berpengalaman.</p>`,
  { aside: `<h3>Hasil untuk 100.000 transaksi</h3><table><tr><th></th><th>Ditandai</th><th>Tidak ditandai</th></tr><tr><td>Fraud</td><td><b>99</b></td><td>1</td></tr><tr><td>Normal</td><td><b>999</b></td><td>98.901</td></tr></table><h3>Istilahnya</h3><table><tr><td>Recall</td><td>99 / 100 = 99%</td></tr><tr><td>Precision</td><td>99 / 1.098 ≈ 9%</td></tr><tr><td>False positive rate</td><td>999 / 99.900 = 1%</td></tr></table>` }),

  reading('b2', 'Mengatur Batas Curiga', `
<p>Kebanyakan detektor memberi skor, misalnya 0 sampai 100, bukan langsung "fraud" atau "normal". Kamu yang menentukan mulai skor berapa sebuah transaksi ditandai. Batas ini disebut <em>threshold</em>.</p>
${example('atur-batas', 'python', `
import pandas as pd

transaksi = pd.DataFrame({
    "skor":  [95, 80, 72, 60, 55, 40],
    "fraud": [True, False, True, False, True, False],
})

for batas in [90, 70, 50]:
    ditandai = transaksi[transaksi["skor"] >= batas]
    recall = ditandai["fraud"].sum() / transaksi["fraud"].sum()
    precision = ditandai["fraud"].mean()
    print("Batas", batas)
    print("  recall", round(recall, 2))
    print("  precision", round(precision, 2))
`)}
<p>Menurunkan batas menangkap lebih banyak fraud, tetapi menambah salah tuduh. Tidak ada batas yang benar untuk semua orang. Pilihannya bergantung pada biaya setiap kesalahan dan kemampuan tim memeriksa.</p>`),
];
