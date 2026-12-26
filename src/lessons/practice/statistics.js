// Contoh dan soal kode Statistik Inti (minggu 7 dan 8).
import { demo, task } from './task.js';

const NUMPY = 'import numpy as np';

export default {
  'm7-s1': {
    demo: demo('uji-koin', `
import random
random.seed(3)   # supaya hasil acaknya selalu sama

# Koin dilempar 20 kali dan muncul gambar 15 kali. Koinnya curang?
# H0: koinnya adil. Kita tiru koin adil sebanyak 10.000 kali.
sejauh_ini = 0
for percobaan in range(10_000):
    gambar = 0
    for lemparan in range(20):
        if random.random() < 0.5:
            gambar = gambar + 1
    if gambar >= 15 or gambar <= 5:
        sejauh_ini = sejauh_ini + 1

print("p-value:", sejauh_ini / 10_000)
`, 'Koin yang adil hanya sesekali memberi hasil seekstrem ini, sekitar 4 dari 100 kali. Karena jarang, kita mulai meragukan H0. Angka 5 ikut dihitung karena sama jauhnya dari 10, hanya arahnya berbeda.'),
    tasks: [
      task('c1', 'P-value dari Simulasi', 'Kamu punya daftar selisih hasil simulasi saat H0 benar, dan satu selisih dari data asli. Kembalikan bagian simulasi yang sama jauhnya atau lebih jauh dari nol, ke arah mana pun. Bulatkan 4 angka.',
        'nilai_p(simulasi, selisih_asli)', 'nilai_p([-3, -1, 0, 1, 2, 3], 3)',
        [['Dua dari enam', 'nilai_p([-3, -1, 0, 1, 2, 3], 3)', '0.3333'], ['Selisih negatif', 'nilai_p([0, 0, 1, -1], -1)', '0.5'], ['Tidak ada yang sejauh itu', 'nilai_p([0.1, -0.2], 5)', '0.0']],
        ['Pakai <code>abs()</code> supaya arah positif dan negatif sama-sama dihitung.', 'Hitung berapa kali <code>abs(nilai) &gt;= abs(selisih_asli)</code>, lalu bagi dengan <code>len(simulasi)</code>.'], `
sejauh_itu = 0
for nilai in simulasi:
    if abs(nilai) >= abs(selisih_asli):
        sejauh_itu = sejauh_itu + 1
return round(sejauh_itu / len(simulasi), 4)`),
      task('c2', 'Tulis Kesimpulannya', 'Kembalikan <code>"tolak H0"</code> jika p-value lebih kecil dari alpha. Selain itu, kembalikan <code>"bukti belum cukup"</code>.',
        'kesimpulan(p_value, alpha)', 'kesimpulan(0.03, 0.05)',
        [['Di bawah batas', 'kesimpulan(0.03, 0.05)', "'tolak H0'"], ['Di atas batas', 'kesimpulan(0.2, 0.05)', "'bukti belum cukup'"], ['Batas lebih ketat', 'kesimpulan(0.03, 0.01)', "'bukti belum cukup'"]],
        ['Bandingkan <code>p_value &lt; alpha</code>.', 'Kesimpulannya "bukti belum cukup", karena data ini tidak pernah membuktikan H0 benar.'], `
if p_value < alpha:
    return "tolak H0"
return "bukti belum cukup"`),
      task('c3', 'Uji Permutasi', `<p>Kalau tidak ada perbedaan antara dua kelompok, label kelompoknya boleh ditukar-tukar. Lengkapi <code>uji_permutasi(a, b)</code>:</p><ol><li>Hitung selisih rata-rata asli.</li><li>Gabungkan data, acak urutannya, lalu bagi lagi dengan ukuran yang sama.</li><li>Ulangi 2.000 kali, lalu hitung p-value-nya.</li></ol>`,
        'uji_permutasi(a, b)', 'uji_permutasi([5, 5, 4, 5, 4, 5], [1, 2, 1, 2, 1, 1])',
        [['Jauh berbeda', 'uji_permutasi([5, 5, 4, 5, 4, 5], [1, 2, 1, 2, 1, 1]) < 0.02', 'True'], ['Kelompok yang sama', 'uji_permutasi([1, 2, 3, 4], [1, 2, 3, 4]) > 0.9', 'True'], ['Hasilnya peluang', '0 <= uji_permutasi([1, 5, 2], [4, 3, 6]) <= 1', 'True']],
        ['Pakai <code>rng = np.random.default_rng(1)</code>, lalu <code>acak = rng.permutation(semua)</code>.', 'Kelompok acak pertama adalah <code>acak[:len(a)]</code>, sisanya kelompok kedua.'], `
rng = np.random.default_rng(1)
asli = abs(np.mean(a) - np.mean(b))
semua = np.array(list(a) + list(b))
sejauh_itu = 0
for percobaan in range(2000):
    acak = rng.permutation(semua)
    selisih = abs(acak[:len(a)].mean() - acak[len(a):].mean())
    if selisih >= asli - 1e-9:   # toleransi untuk pembulatan komputer
        sejauh_itu = sejauh_itu + 1
return sejauh_itu / 2000`, { top: NUMPY }),
    ],
  },

  'm7-s3': {
    demo: demo('tiga-uji', `
from scipy import stats

# Angka di dua kelompok: lama kirim dalam hari
kota_a = [7, 9, 8, 10, 7, 9]
kota_b = [12, 14, 11, 15, 13, 12]
hasil = stats.ttest_ind(kota_a, kota_b, equal_var=False)
print("t-test, p-value:", round(hasil.pvalue, 4))

# Kategori dan kategori: cara bayar (baris) dan status (kolom)
#          selesai  batal
tabel = [[90, 10],      # kartu
         [70, 30]]      # transfer
hasil = stats.chi2_contingency(tabel, correction=False)
print("chi-square, p-value:", round(hasil.pvalue, 4))
`, 'Kedua p-value sangat kecil. Lama kirim di dua kota berbeda, dan cara bayar berkaitan dengan status pesanan. <code>equal_var=False</code> memakai versi Welch, yang tetap aman saat sebarannya tidak sama.'),
    tasks: [
      task('c1', 'Pilih Ujinya', 'Kembalikan nama uji yang cocok. Jika <code>jenis_data</code> adalah <code>"kategori"</code>, jawabannya <code>"chi-square"</code>. Jika <code>"angka"</code>, jawabannya <code>"t-test"</code> untuk dua kelompok dan <code>"ANOVA"</code> untuk tiga kelompok atau lebih.',
        'pilih_uji(jenis_data, banyak_kelompok)', 'pilih_uji("angka", 2)',
        [['Angka, dua kelompok', 'pilih_uji("angka", 2)', "'t-test'"], ['Angka, lima kelompok', 'pilih_uji("angka", 5)', "'ANOVA'"], ['Kategori', 'pilih_uji("kategori", 2)', "'chi-square'"]],
        ['Periksa jenis data dulu, baru jumlah kelompoknya.', 'Pakai <code>if</code> yang langsung <code>return</code> untuk setiap keadaan.'], `
if jenis_data == "kategori":
    return "chi-square"
if banyak_kelompok == 2:
    return "t-test"
return "ANOVA"`),
      task('c2', 'Uji Dua Proporsi', `<p>Hitung nilai z untuk membandingkan persentase pesanan terlambat di dua kota.</p><p class="formula">z = (p_a − p_b) ÷ √( p × (1 − p) × (1/n_a + 1/n_b) )</p><p><code>p</code> adalah persentase gabungan kedua kota. Bulatkan 2 angka.</p>`,
        'nilai_z(terlambat_a, total_a, terlambat_b, total_b)', 'nilai_z(30, 200, 50, 200)',
        [['15% dan 25%', 'nilai_z(30, 200, 50, 200)', '-2.5'], ['Persentase sama', 'nilai_z(10, 100, 20, 200)', '0.0'], ['Urutan dibalik', 'nilai_z(50, 200, 30, 200)', '2.5']],
        ['Persentase gabungan: <code>(terlambat_a + terlambat_b) / (total_a + total_b)</code>.', 'Akar ditulis <code>** 0.5</code>. Untuk contoh pertama, penyebutnya 0,04.'], `
p_a = terlambat_a / total_a
p_b = terlambat_b / total_b
gabungan = (terlambat_a + terlambat_b) / (total_a + total_b)
penyebut = (gabungan * (1 - gabungan) * (1 / total_a + 1 / total_b)) ** 0.5
return round((p_a - p_b) / penyebut, 2)`),
      task('c3', 'Chi-Square dengan Tangan', `<p>Chi-square membandingkan isi tabel dengan isi yang <em>diharapkan</em> jika kedua kategori tidak berkaitan.</p><p class="formula">harapan = jumlah baris × jumlah kolom ÷ jumlah semua<br>chi-square = jumlah dari (isi − harapan)² ÷ harapan</p><p>Kembalikan nilai chi-square, bulatkan 4 angka.</p>`,
        'chi_square(tabel)', 'chi_square([[10, 20], [30, 40]])',
        [['Tabel 2 × 2', 'chi_square([[10, 20], [30, 40]])', '0.7937'], ['Tidak berkaitan', 'chi_square([[10, 20], [20, 40]])', '0.0'], ['Sangat berkaitan', 'chi_square([[50, 0], [0, 50]])', '100.0']],
        ['Jadikan array: <code>isi = np.array(tabel)</code>. Jumlah baris: <code>isi.sum(axis=1)</code>, jumlah kolom: <code>isi.sum(axis=0)</code>.', '<code>np.outer(baris, kolom) / isi.sum()</code> menghasilkan tabel harapan sekaligus.'], `
isi = np.array(tabel)
baris = isi.sum(axis=1)
kolom = isi.sum(axis=0)
harapan = np.outer(baris, kolom) / isi.sum()
return round(((isi - harapan) ** 2 / harapan).sum(), 4)`, { top: NUMPY }),
    ],
  },

  'm7-s6': {
    demo: demo('besar-perbedaan', `
from scipy import stats

tepat = [5, 4, 5, 5, 4, 5, 4, 3]
terlambat = [2, 1, 2, 3, 1, 2]

rata_tepat = sum(tepat) / len(tepat)
rata_terlambat = sum(terlambat) / len(terlambat)
print("Selisih rata-rata:", round(rata_tepat - rata_terlambat, 2))

hasil = stats.mannwhitneyu(tepat, terlambat)
print("Mann-Whitney, p-value:", round(hasil.pvalue, 4))
`, 'Dua angka ini menjawab dua pertanyaan berbeda. Selisih 2,54 poin menunjukkan besarnya perbedaan. P-value yang kecil menunjukkan perbedaannya sulit dijelaskan oleh kebetulan.'),
    tasks: [
      task('c1', 'Hitung Effect Size', `<p>Cohen's d adalah selisih rata-rata dibagi simpangan baku gabungan.</p><p class="formula">gabungan = √( ((n_a − 1) × var_a + (n_b − 1) × var_b) ÷ (n_a + n_b − 2) )</p><p>Bulatkan 2 angka.</p>`,
        'cohen_d(a, b)', 'cohen_d([5, 4, 5, 4], [2, 1, 2, 1])',
        [['Selisih 3 poin', 'cohen_d([5, 4, 5, 4], [2, 1, 2, 1])', '5.2'], ['Tanpa selisih', 'cohen_d([1, 2, 3], [1, 2, 3])', '0.0'], ['Kelompok b lebih besar', 'cohen_d([1, 2, 3], [2, 3, 4])', '-1.0']],
        ['Variansi sampel: <code>np.var(a, ddof=1)</code>.', 'Hitung variansi gabungannya dulu, lalu akarkan dengan <code>** 0.5</code>.'], `
var_a = np.var(a, ddof=1)
var_b = np.var(b, ddof=1)
derajat = len(a) + len(b) - 2
gabungan = ((len(a) - 1) * var_a + (len(b) - 1) * var_b) / derajat
return round((np.mean(a) - np.mean(b)) / gabungan ** 0.5, 2)`, { top: NUMPY }),
      task('c2', 'Beri Arti pada Angkanya', 'Ubah effect size menjadi kata: di bawah 0,2 <code>"sangat kecil"</code>, di bawah 0,5 <code>"kecil"</code>, di bawah 0,8 <code>"sedang"</code>, selebihnya <code>"besar"</code>. Tanda minus hanya menunjukkan arah, jadi abaikan.',
        'arti_efek(d)', 'arti_efek(-0.6)',
        [['Negatif', 'arti_efek(-0.6)', "'sedang'"], ['Hampir nol', 'arti_efek(0.05)', "'sangat kecil'"], ['Tepat di batas', 'arti_efek(0.8)', "'besar'"], ['Kecil', 'arti_efek(0.3)', "'kecil'"]],
        ['Ambil <code>abs(d)</code> lebih dulu.', 'Periksa dari batas terkecil ke terbesar dengan <code>if</code> dan <code>elif</code>.'], `
besar = abs(d)
if besar < 0.2:
    return "sangat kecil"
elif besar < 0.5:
    return "kecil"
elif besar < 0.8:
    return "sedang"
return "besar"`),
      task('c3', 'Susun Laporannya', `<p>Lengkapi <code>laporan(tepat, terlambat)</code> yang mengembalikan dictionary:</p><ul><li><code>"selisih"</code>: rata-rata tepat waktu dikurangi rata-rata terlambat, dibulatkan 1 angka.</li><li><code>"nyata"</code>: benar jika p-value Mann-Whitney di bawah 0,05.</li></ul>`,
        'laporan(tepat, terlambat)', 'laporan([5, 5, 4, 5, 4, 5, 5, 4], [1, 2, 1, 2, 1, 1, 2, 2])',
        [['Berbeda jauh', 'laporan([5, 5, 4, 5, 5, 5, 5, 6], [1, 2, 1, 2, 1, 1, 2, 2])', "{'selisih': 3.5, 'nyata': True}"], ['Mirip', 'laporan([3, 4, 5, 4], [4, 3, 5, 4])', "{'selisih': 0.0, 'nyata': False}"]],
        ['<code>stats.mannwhitneyu(tepat, terlambat).pvalue</code> memberi p-value.', 'Bungkus perbandingannya dengan <code>bool(...)</code> supaya hasilnya True atau False biasa.'], `
selisih = np.mean(tepat) - np.mean(terlambat)
p_value = stats.mannwhitneyu(tepat, terlambat).pvalue
return {"selisih": round(float(selisih), 1), "nyata": bool(p_value < 0.05)}`, { top: `${NUMPY}\nfrom scipy import stats` }),
    ],
  },

  'm8-s1': {
    demo: demo('bootstrap-pertama', `
import numpy as np
rng = np.random.default_rng(1)

# Skor dari 10 ulasan
skor = np.array([5, 4, 5, 1, 4, 5, 3, 5, 4, 2])
print("Rata-rata sampel:", skor.mean())

# Ambil ulang 10 skor secara acak. Satu skor boleh terambil lagi.
rata_rata = []
for ulangan in range(5000):
    sampel_baru = rng.choice(skor, size=len(skor))
    rata_rata.append(sampel_baru.mean())

bawah, atas = np.percentile(rata_rata, [2.5, 97.5])
print("Interval 95%:", round(bawah, 2), "sampai", round(atas, 2))
`, 'Dengan hanya 10 ulasan, rata-rata sebenarnya bisa berada di rentang yang cukup lebar. Kalau datanya 1.000 ulasan, rentangnya menjadi jauh lebih sempit.'),
    tasks: [
      task('c1', 'Standard Error', 'Standard error menunjukkan seberapa besar rata-rata sampel biasanya meleset. Rumusnya simpangan baku sampel dibagi akar jumlah data. Bulatkan 4 angka.',
        'standard_error(data)', 'standard_error([2, 4, 4, 4, 5, 5, 7, 9])',
        [['Delapan angka', 'standard_error([2, 4, 4, 4, 5, 5, 7, 9])', '0.7559'], ['Semua sama', 'standard_error([3, 3, 3])', '0.0'], ['Data empat kali lebih banyak', 'standard_error([1, 3] * 200) < standard_error([1, 3] * 50)', 'True']],
        ['Simpangan baku sampel: <code>np.std(data, ddof=1)</code>.', 'Bagi dengan <code>len(data) ** 0.5</code>.'], `
return round(np.std(data, ddof=1) / len(data) ** 0.5, 4)`, { top: NUMPY }),
      task('c2', 'Tulis Bootstrap Sendiri', 'Lengkapi <code>bootstrap(data, ulangan)</code> yang mengembalikan pasangan <code>(bawah, atas)</code> untuk interval 95% dari rata-rata. Pakai <code>np.random.default_rng(1)</code>.',
        'bootstrap(data, ulangan)', 'bootstrap([5, 4, 5, 1, 4, 5, 3, 5, 4, 2], 2000)',
        [['Memuat rata-rata sampel', 'bootstrap([5, 4, 5, 1, 4], 2000)[0] < 3.8 < bootstrap([5, 4, 5, 1, 4], 2000)[1]', 'True'], ['Data lebih banyak, interval lebih sempit', '(lambda a, b: b[1] - b[0] < a[1] - a[0])(bootstrap([1, 5] * 5, 1000), bootstrap([1, 5] * 200, 1000))', 'True'], ['Data yang semuanya sama', 'bootstrap([3, 3, 3], 100)', '(3.0, 3.0)']],
        ['Di dalam perulangan: <code>rng.choice(data, size=len(data)).mean()</code>.', 'Di akhir: <code>np.percentile(semua_rata, [2.5, 97.5])</code>.'], `
rng = np.random.default_rng(1)
semua_rata = []
for nomor in range(ulangan):
    sampel_baru = rng.choice(data, size=len(data))
    semua_rata.append(sampel_baru.mean())
bawah, atas = np.percentile(semua_rata, [2.5, 97.5])
return (float(bawah), float(atas))`, { top: NUMPY }),
      task('c3', 'Interval untuk Persentase', `<p>Untuk persentase, ada rumus cepat tanpa simulasi.</p><p class="formula">p ± 1,96 × √( p × (1 − p) ÷ n )</p><p>Kembalikan pasangan <code>(bawah, atas)</code>, masing-masing dibulatkan 4 angka.</p>`,
        'interval_persen(berhasil, total)', 'interval_persen(90, 100)',
        [['90 dari 100', 'interval_persen(90, 100)', '(0.8412, 0.9588)'], ['9.000 dari 10.000', 'interval_persen(9000, 10000)', '(0.8941, 0.9059)']],
        ['Hitung <code>p = berhasil / total</code> dan jaraknya secara terpisah.', 'Jarak: <code>1.96 * (p * (1 - p) / total) ** 0.5</code>.'], `
p = berhasil / total
jarak = 1.96 * (p * (1 - p) / total) ** 0.5
return (round(p - jarak, 4), round(p + jarak, 4))`),
    ],
  },

  'm8-s2': {
    demo: demo('garis-pertama', `
from scipy import stats

# Berat paket (kg) dan ongkos kirim (ribu rupiah)
berat = [1, 2, 3, 4, 5]
ongkir = [12, 15, 21, 24, 28]

garis = stats.linregress(berat, ongkir)
print("Kemiringan:", round(garis.slope, 2))
print("Titik awal:", round(garis.intercept, 2))

# Perkiraan ongkir untuk paket 6 kg
print("Paket 6 kg:", round(garis.intercept + garis.slope * 6, 1))
`, 'Setiap tambahan 1 kg berkaitan dengan ongkir sekitar Rp4.100 lebih mahal. Paket 6 kg berada di luar data yang kita punya, jadi perkiraannya perlu dibaca dengan hati-hati.'),
    tasks: [
      task('c1', 'Hitung Residual', 'Residual adalah nilai sebenarnya dikurangi perkiraan garis. Perkiraannya <code>awal + kemiringan * x</code>. Kembalikan daftar residual.',
        'residual(x, y, awal, kemiringan)', 'residual([1, 2, 3], [3, 5, 8], 1, 2)',
        [['Titik ketiga meleset', 'residual([1, 2, 3], [3, 5, 8], 1, 2)', '[0, 0, 1]'], ['Garis datar', 'residual([1, 2], [4, 6], 5, 0)', '[-1, 1]']],
        ['Ulangi dua daftar bersamaan dengan <code>zip(x, y)</code>.', 'Tambahkan <code>nilai_y - (awal + kemiringan * nilai_x)</code> ke daftar hasil.'], `
hasil = []
for nilai_x, nilai_y in zip(x, y):
    perkiraan = awal + kemiringan * nilai_x
    hasil.append(nilai_y - perkiraan)
return hasil`),
      task('c2', 'Cari Garis Terbaik', `<p>Garis dengan jumlah kuadrat residual terkecil punya rumus langsung.</p><p class="formula">kemiringan = jumlah( (x − rata_x) × (y − rata_y) ) ÷ jumlah( (x − rata_x)² )<br>awal = rata_y − kemiringan × rata_x</p><p>Kembalikan <code>(kemiringan, awal)</code>, dibulatkan 2 angka.</p>`,
        'garis_terbaik(x, y)', 'garis_terbaik([1, 2, 3, 4], [2, 4, 5, 8])',
        [['Empat titik', 'garis_terbaik([1, 2, 3, 4], [2, 4, 5, 8])', '(1.9, 0.0)'], ['Tepat di garis', 'garis_terbaik([0, 1, 2], [1, 3, 5])', '(2.0, 1.0)']],
        ['Ubah keduanya menjadi array NumPy, supaya bisa dikurangi rata-ratanya sekaligus.', 'Pembilang: <code>((x - x.mean()) * (y - y.mean())).sum()</code>.'], `
x = np.array(x)
y = np.array(y)
jarak_x = x - x.mean()
jarak_y = y - y.mean()
kemiringan = (jarak_x * jarak_y).sum() / (jarak_x ** 2).sum()
awal = y.mean() - kemiringan * x.mean()
return (round(kemiringan, 2), round(awal, 2) + 0.0)`, { top: NUMPY }),
    ],
  },

  'm8-s3': {
    demo: demo('ols-dua-faktor', `
import pandas as pd
import statsmodels.formula.api as smf

data = pd.DataFrame({
    "skor":   [5, 5, 4, 4, 3, 3, 2, 1, 5, 2],
    "telat":  [0, 0, 1, 2, 4, 5, 7, 10, 0, 8],
    "harga":  [90, 60, 75, 120, 80, 95, 110, 70, 100, 85],
})

model = smf.ols("skor ~ telat + harga", data).fit()
print(model.params.round(3))
print("R-squared:", round(model.rsquared, 3))
`, 'Dengan harga yang sama, setiap tambahan satu hari terlambat berkaitan dengan skor sekitar 0,4 lebih rendah. Koefisien harga hampir nol. Datanya buatan dan hanya 10 baris, jadi angka ini hanya untuk latihan membaca.'),
    tasks: [
      task('c1', 'Koefisien Beberapa Faktor', 'Tambahkan kolom berisi angka 1 di depan <code>X</code> untuk titik awal, lalu cari koefisiennya dengan <code>np.linalg.lstsq</code>. Kembalikan daftar koefisien, dibulatkan 2 angka.',
        'koefisien(X, y)', 'koefisien([[1, 0], [0, 1], [1, 1], [2, 1]], [3, 4, 6, 8])',
        [['y = 1 + 2a + 3b', 'koefisien([[1, 0], [0, 1], [1, 1], [2, 1]], [3, 4, 6, 8])', '[1.0, 2.0, 3.0]'], ['Satu faktor', 'koefisien([[0], [1], [2]], [5, 4, 3])', '[5.0, -1.0]']],
        ['Kolom angka 1: <code>np.column_stack([np.ones(len(y)), X])</code>.', '<code>np.linalg.lstsq(lengkap, y, rcond=None)[0]</code> memberi koefisiennya.'], `
lengkap = np.column_stack([np.ones(len(y)), X])
hasil = np.linalg.lstsq(lengkap, np.array(y), rcond=None)[0]
return [round(float(nilai), 2) + 0.0 for nilai in hasil]`, { top: NUMPY }),
      task('c2', 'Kenali Pola Corong', 'Urutkan data menurut perkiraan, lalu bagi dua sama banyak. Kembalikan <code>True</code> jika simpangan baku residual di separuh atas lebih dari dua kali separuh bawah.',
        'berbentuk_corong(perkiraan, residual)', 'berbentuk_corong([1, 2, 3, 4], [0.1, -0.1, 3, -3])',
        [['Melebar ke kanan', 'berbentuk_corong([1, 2, 3, 4], [0.1, -0.1, 3, -3])', 'True'], ['Sebarannya sama', 'berbentuk_corong([1, 2, 3, 4], [1, -1, 1, -1])', 'False'], ['Data belum urut', 'berbentuk_corong([4, 1, 3, 2], [-3, 0.1, 3, -0.1])', 'True']],
        ['Urutan data: <code>np.argsort(perkiraan)</code>, lalu <code>np.array(residual)[urutan]</code>.', 'Bagi di <code>tengah = len(residual) // 2</code>, lalu bandingkan <code>.std()</code> kedua bagian.'], `
urutan = np.argsort(perkiraan)
residual = np.array(residual)[urutan]
tengah = len(residual) // 2
bawah = residual[:tengah].std()
atas = residual[tengah:].std()
return bool(atas > 2 * bawah)`, { top: NUMPY }),
      task('c3', 'Faktor yang Terlalu Mirip', 'Dua faktor yang hampir sama membuat koefisien sulit dibaca. Kembalikan daftar pasangan kolom yang korelasi mutlaknya di atas <code>batas</code>, sesuai urutan kolom di tabel.',
        'pasangan_mirip(data, batas)', 'pasangan_mirip(contoh, 0.9)',
        [['Berat dan ongkir', 'pasangan_mirip(contoh, 0.9)', "[('berat', 'ongkir')]"], ['Batas mustahil', 'pasangan_mirip(contoh, 1.1)', '[]']],
        ['Tabel korelasi: <code>data.corr().abs()</code>.', 'Pakai dua perulangan nomor kolom. Yang kedua mulai dari <code>i + 1</code> supaya pasangan tidak berulang.'], `
korelasi = data.corr().abs()
kolom = list(data.columns)
hasil = []
for i in range(len(kolom)):
    for j in range(i + 1, len(kolom)):
        if korelasi.iloc[i, j] > batas:
            hasil.append((kolom[i], kolom[j]))
return hasil`, { top: `import pandas as pd

contoh = pd.DataFrame({"berat": [1, 2, 3, 4], "ongkir": [10, 20, 31, 40],
                       "jam": [9, 4, 8, 5]})` }),
    ],
  },

  'm8-s5': {
    demo: demo('confounder-kurir', `
import pandas as pd

data = pd.DataFrame({
    "kurir":  ["Anjani", "Anjani", "Bima", "Bima"],
    "jarak":  ["dekat", "jauh", "dekat", "jauh"],
    "paket":  [100, 400, 400, 100],
    "tepat":  [95, 280, 360, 60],
})

total = data.groupby("kurir")[["paket", "tepat"]].sum()
print((total["tepat"] / total["paket"]).round(2))

data["persen"] = data["tepat"] / data["paket"]
print(data[["jarak", "kurir", "persen"]].sort_values("jarak"))
`, 'Secara keseluruhan Bima terlihat lebih baik: 84% dibanding 75%. Setelah jaraknya disamakan, Anjani lebih baik di jarak dekat maupun jauh. Jarak adalah confounder, karena Anjani lebih sering mendapat paket jauh. Pembalikan seperti ini disebut paradoks Simpson.'),
    tasks: [
      task('c1', 'Bandingkan per Kelompok', 'Kembalikan dictionary berisi kurir terbaik di setiap jarak, dilihat dari persentase tepat waktu.',
        'kurir_terbaik(data)', 'kurir_terbaik(contoh)',
        [['Dua jarak', 'kurir_terbaik(contoh)', "{'dekat': 'Anjani', 'jauh': 'Anjani'}"], ['Satu jarak saja', 'kurir_terbaik(contoh[contoh["jarak"] == "jauh"])', "{'jauh': 'Anjani'}"]],
        ['Buat kolom persen di salinan data: <code>data = data.copy()</code>.', 'Di setiap kelompok jarak, ambil baris dengan persen terbesar memakai <code>idxmax()</code>.'], `
data = data.copy()
data["persen"] = data["tepat"] / data["paket"]
hasil = {}
for jarak, kelompok in data.groupby("jarak"):
    hasil[jarak] = kelompok.loc[kelompok["persen"].idxmax(), "kurir"]
return hasil`, { top: `import pandas as pd

contoh = pd.DataFrame({
    "kurir": ["Anjani", "Anjani", "Bima", "Bima"],
    "jarak": ["dekat", "jauh", "dekat", "jauh"],
    "paket": [100, 400, 400, 100],
    "tepat": [95, 280, 360, 60],
})` }),
      task('c2', 'Rata-Rata yang Adil', `<p>Bandingkan kurir seolah-olah keduanya mendapat campuran jarak yang sama. Caranya, kalikan persentase setiap jarak dengan porsi jarak itu di seluruh data, lalu jumlahkan.</p><p>Fungsi menerima dua dictionary: <code>persen</code> per jarak dan <code>porsi</code> per jarak. Bulatkan 3 angka.</p>`,
        'persen_disesuaikan(persen, porsi)', 'persen_disesuaikan({"dekat": 0.95, "jauh": 0.70}, {"dekat": 0.5, "jauh": 0.5})',
        [['Anjani', 'persen_disesuaikan({"dekat": 0.95, "jauh": 0.70}, {"dekat": 0.5, "jauh": 0.5})', '0.825'], ['Bima', 'persen_disesuaikan({"dekat": 0.90, "jauh": 0.60}, {"dekat": 0.5, "jauh": 0.5})', '0.75']],
        ['Ulangi setiap jarak di <code>persen</code>.', 'Tambahkan <code>persen[jarak] * porsi[jarak]</code> ke jumlahnya.'], `
jumlah = 0
for jarak in persen:
    jumlah = jumlah + persen[jarak] * porsi[jarak]
return round(jumlah, 3)`),
    ],
  },

  'm8-s6': {
    demo: demo('kontrol-jarak', `
import numpy as np

# Data buatan: skor turun karena telat DAN karena jarak jauh
telat = np.array([0, 1, 2, 3, 4, 5])
jarak = np.array([10, 40, 30, 60, 50, 80])
skor = 5 - 0.5 * telat - 0.01 * jarak

def cari_koefisien(*faktor):
    X = np.column_stack([np.ones(len(skor)), *faktor])
    return np.linalg.lstsq(X, skor, rcond=None)[0].round(3)

print("Tanpa jarak :", cari_koefisien(telat))
print("Dengan jarak:", cari_koefisien(telat, jarak))
`, 'Angka kedua di setiap baris adalah koefisien telat. Tanpa jarak, pengaruh telat terlihat lebih besar dari yang sebenarnya, karena ikut menanggung pengaruh jarak. Setelah jarak dimasukkan, nilainya kembali ke -0,5, sesuai cara data ini dibuat.'),
    tasks: [
      task('c1', 'Koefisien setelah Dikontrol', 'Hitung koefisien <code>telat</code> terhadap <code>skor</code>, dengan memasukkan semua kolom di daftar <code>kontrol</code>. Bulatkan 3 angka.',
        'koefisien_telat(data, kontrol)', 'koefisien_telat(contoh, ["jarak"])',
        [['Dengan kontrol jarak', 'koefisien_telat(contoh, ["jarak"])', '-0.5'], ['Tanpa kontrol, terlihat lebih besar', 'koefisien_telat(contoh, []) < -0.5', 'True']],
        ['Kolom yang dipakai: <code>["telat"] + kontrol</code>.', 'Tambahkan kolom angka 1 dengan <code>np.column_stack</code>. Koefisien telat ada di urutan kedua.'], `
faktor = data[["telat"] + kontrol].to_numpy()
X = np.column_stack([np.ones(len(data)), faktor])
hasil = np.linalg.lstsq(X, data["skor"].to_numpy(), rcond=None)[0]
return round(float(hasil[1]), 3)`, { top: `import numpy as np
import pandas as pd

contoh = pd.DataFrame({"telat": [0, 1, 2, 3, 4, 5],
                       "jarak": [10, 40, 30, 60, 50, 80]})
contoh["skor"] = 5 - 0.5 * contoh["telat"] - 0.01 * contoh["jarak"]` }),
      task('c2', 'Seberapa Banyak Berubah', 'Hitung berapa persen koefisien berubah setelah kontrol dimasukkan, dibanding koefisien awal. Kembalikan nilai positif, dibulatkan 1 angka.',
        'perubahan_persen(awal, akhir)', 'perubahan_persen(-0.8, -0.5)',
        [['Dari -0,8 ke -0,5', 'perubahan_persen(-0.8, -0.5)', '37.5'], ['Tidak berubah', 'perubahan_persen(-0.4, -0.4)', '0.0'], ['Berganti arah', 'perubahan_persen(-0.2, 0.1)', '150.0']],
        ['Selisihnya dibagi koefisien awal, lalu dikali 100.', 'Pakai <code>abs()</code> supaya hasilnya positif.'], `
return round(abs((akhir - awal) / awal) * 100, 1)`),
    ],
  },
};
