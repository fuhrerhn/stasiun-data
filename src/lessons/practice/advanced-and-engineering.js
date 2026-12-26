// Contoh dan soal kode Data Science Lanjutan, ML Engineering, AI, dan Capstone (minggu 29 sampai 40).
// PyTorch, Docker, FastAPI, dan MLflow tidak berjalan di browser. Untuk sesi itu,
// soalnya melatih logika di baliknya dengan Python biasa.
import { codeTask, demo, quiz, task } from './task.js';

const NUMPY = 'import numpy as np';

export default {
  'm29-s1': {
    demo: demo('matriks-perkiraan', `
import numpy as np

# Dua paket: [berat, jarak]
X = np.array([[2, 10],
              [5, 30]])
w = np.array([3, 0.5])      # bobot berat dan jarak

print("Baris pertama:", 2 * 3 + 10 * 0.5)
print("Semua sekaligus:", X @ w)

# Matriks yang meregangkan: x dikali 3, y tetap
M = np.array([[3, 0], [0, 1]])
print("Arah [1, 0] menjadi", M @ np.array([1, 0]))
print("Arah [1, 1] menjadi", M @ np.array([1, 1]))
`, 'Arah [1, 0] hanya memanjang tanpa berbelok, jadi ia eigenvector dengan eigenvalue 3. Arah [1, 1] berubah menjadi [3, 1], jadi bukan.'),
    tasks: [
      task('c1', 'Kali Matriks dan Vektor', 'Tanpa NumPy, kalikan setiap baris matriks dengan vektor memakai dot product. Kembalikan daftar hasilnya.',
        'kali(matriks, vektor)', 'kali([[2, 10], [5, 30]], [3, 0.5])',
        [['Dua paket', 'kali([[2, 10], [5, 30]], [3, 0.5])', '[11.0, 30.0]'], ['Tiga baris', 'kali([[1, 0], [0, 1], [1, 1]], [4, 7])', '[4, 7, 11]']],
        ['Untuk satu baris, jumlahkan <code>a * b</code> dari <code>zip(baris, vektor)</code>.'], `
hasil = []
for baris in matriks:
    hasil.append(sum(a * b for a, b in zip(baris, vektor)))
return hasil`),
      task('c2', 'Apakah Ini Eigenvector?', 'Kembalikan <code>True</code> jika <code>M @ v</code> searah dengan <code>v</code>, artinya hanya berubah panjangnya. Vektornya dua angka dan tidak berisi nol semua.',
        'eigenvector(M, v)', 'eigenvector([[3, 0], [0, 1]], [1, 0])',
        [['Searah', 'eigenvector([[3, 0], [0, 1]], [1, 0])', 'True'], ['Berbelok', 'eigenvector([[3, 0], [0, 1]], [1, 1])', 'False'], ['Matriks lain', 'eigenvector([[2, 1], [1, 2]], [1, 1])', 'True']],
        ['Hitung <code>hasil = np.array(M) @ np.array(v)</code>.', 'Dua vektor searah jika <code>hasil[0] * v[1] == hasil[1] * v[0]</code>.'], `
hasil = np.array(M) @ np.array(v)
return bool(np.isclose(hasil[0] * v[1], hasil[1] * v[0]))`, { top: NUMPY }),
    ],
  },
  'm29-s2': {
    tasks: [
      task('c1', 'Nilai Bersih Kerumitan', 'Hitung keuntungan bersih per tahun dari memakai model rumit dibanding model sederhana: tambahan kerugian yang dicegah dikurangi tambahan biaya perawatan.',
        'untung_model_rumit(dicegah_sederhana, dicegah_rumit, biaya_sederhana, biaya_rumit)', 'untung_model_rumit(400, 420, 10, 70)',
        [['Tidak sepadan', 'untung_model_rumit(400, 420, 10, 70)', '-40'], ['Sepadan', 'untung_model_rumit(400, 600, 10, 70)', '140']],
        ['Kurangi dulu manfaatnya, lalu kurangi biayanya.'], `
tambahan_manfaat = dicegah_rumit - dicegah_sederhana
tambahan_biaya = biaya_rumit - biaya_sederhana
return tambahan_manfaat - tambahan_biaya`),
    ],
  },
  'm29-s3': {
    demo: demo('pca-dua-kolom', `
import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
rng = np.random.default_rng(0)

tinggi = rng.normal(165, 8, 200)
berat = tinggi * 0.9 - 90 + rng.normal(0, 4, 200)   # ikut tinggi
umur = rng.integers(18, 60, 200)        # tidak berkaitan
X = np.column_stack([tinggi, berat, umur])
X = StandardScaler().fit_transform(X)

pca = PCA().fit(X)
porsi = pca.explained_variance_ratio_
print("Informasi per komponen:", porsi.round(2))
print("Kumulatif             :", porsi.cumsum().round(2))
`, 'Tinggi dan berat hampir membawa informasi yang sama, jadi tiga kolom bisa diringkas menjadi dua dengan kehilangan sangat sedikit.'),
    tasks: [
      task('c1', 'Pilih Jumlah Komponen', 'Kembalikan jumlah komponen paling sedikit supaya informasi kumulatifnya minimal <code>target</code>.',
        'jumlah_komponen(porsi, target)', 'jumlah_komponen([0.6, 0.25, 0.1, 0.05], 0.8)',
        [['Minimal 80%', 'jumlah_komponen([0.6, 0.25, 0.1, 0.05], 0.8)', '2'], ['Minimal 90%', 'jumlah_komponen([0.6, 0.25, 0.1, 0.05], 0.9)', '3'], ['Satu sudah cukup', 'jumlah_komponen([0.95, 0.05], 0.9)', '1']],
        ['Tambahkan porsinya satu per satu, berhenti saat jumlahnya mencapai target.'], `
jumlah = 0
for nomor, nilai in enumerate(porsi, start=1):
    jumlah = jumlah + nilai
    if jumlah >= target:
        return nomor
return len(porsi)`),
      task('c2', 'PCA pada Transaksi', 'Standarkan data, jalankan PCA dengan <code>banyak</code> komponen, lalu kembalikan total informasi yang dipertahankan.',
        'informasi_tersisa(X, banyak)', 'informasi_tersisa(contoh, 1)',
        [['Semua komponen', 'round(informasi_tersisa(contoh, 3), 6)', '1.0'], ['Dua kolom kembar terangkum satu komponen', 'informasi_tersisa(contoh, 1) > 0.6', 'True']],
        ['Standarkan dengan <code>StandardScaler().fit_transform(X)</code>.', 'Hasilnya ada di <code>explained_variance_ratio_</code>, jumlahkan dengan <code>.sum()</code>.'], `
skala = StandardScaler().fit_transform(X)
pca = PCA(n_components=banyak).fit(skala)
return float(pca.explained_variance_ratio_.sum())`, { top: `import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

contoh = np.array([[1, 2, 9], [2, 4, 1], [3, 6, 5], [4, 8, 7], [5, 10, 2]])` }),
    ],
  },
  'm29-s5': {
    demo: demo('knn-tangan', `
# Dua pelanggan mana yang paling mirip dengan pelanggan baru?
# [umur, belanja per bulan (ratus ribu)]
pelanggan = [([20, 2], "tidak"), ([22, 3], "tidak"),
             ([45, 9], "langganan"), ([50, 8], "langganan"),
             ([47, 10], "langganan")]
baru = [44, 8]

jarak = []
for ciri, jawaban in pelanggan:
    selisih = sum((a - b) ** 2 for a, b in zip(ciri, baru)) ** 0.5
    jarak.append((round(selisih, 1), jawaban))

print(sorted(jarak)[:3])
`, 'Tiga tetangga terdekatnya semua langganan, jadi tebakannya "langganan". Umur berpengaruh jauh lebih besar di sini karena angkanya lebih besar. Itulah alasan KNN membutuhkan penyamaan skala.'),
    tasks: [
      task('c1', 'KNN dari Nol', 'Kembalikan label terbanyak di antara <code>k</code> data terdekat. Gunakan jarak lurus (Euclidean). <code>data</code> berisi pasangan <code>(titik, label)</code>.',
        'knn(data, titik_baru, k)', 'knn(contoh, [1, 1], 3)',
        [['Dekat kelompok A', 'knn(contoh, [1, 1], 3)', "'A'"], ['Dekat kelompok B', 'knn(contoh, [8, 9], 3)', "'B'"], ['Satu tetangga', 'knn(contoh, [6, 6], 1)', "'B'"]],
        ['Kumpulkan <code>(jarak, label)</code>, urutkan, lalu ambil <code>[:k]</code>.', 'Label terbanyak: <code>max(set(label), key=label.count)</code>.'], `
jarak = []
for titik, label in data:
    selisih = sum((a - b) ** 2 for a, b in zip(titik, titik_baru)) ** 0.5
    jarak.append((selisih, label))
terdekat = [label for nilai, label in sorted(jarak)[:k]]
return max(set(terdekat), key=terdekat.count)`, { top: `contoh = [([0, 0], "A"), ([1, 2], "A"), ([2, 1], "A"),
          ([7, 7], "B"), ([8, 8], "B"), ([9, 9], "B")]` }),
      task('c2', 'Peluang Kata dengan Smoothing', `<p>Untuk Naive Bayes, hitung peluang sebuah kata muncul di satu kelas.</p><p class="formula">(jumlah kata itu + 1) ÷ (jumlah semua kata + banyak kosakata)</p><p>Angka 1 mencegah peluangnya menjadi nol.</p>`,
        'peluang_kata(kata, kata_di_kelas, banyak_kosakata)', 'peluang_kata("gratis", ["gratis", "promo", "gratis"], 7)',
        [['Muncul dua kali', 'peluang_kata("gratis", ["gratis", "promo", "gratis"], 7)', '0.3'], ['Belum pernah muncul', 'peluang_kata("rapat", ["gratis", "promo", "gratis"], 7)', '0.1']],
        ['Jumlah kata: <code>kata_di_kelas.count(kata)</code>.'], `
return (kata_di_kelas.count(kata) + 1) / (len(kata_di_kelas) + banyak_kosakata)`),
      task('c3', 'Naive Bayes untuk Pesan', 'Untuk setiap kelas, mulai dari logaritma porsi kelasnya, lalu tambahkan logaritma peluang setiap kata di pesan. Kembalikan kelas dengan nilai tertinggi. Semua kosakata: 6 kata.',
        'tebak_kelas(pesan)', 'tebak_kelas("promo gratis")',
        [['Spam', 'tebak_kelas("promo gratis")', "'spam'"], ['Biasa', 'tebak_kelas("rapat besok")', "'biasa'"]],
        ['Porsi kelas di sini 0,5 untuk keduanya, jadi mulai dari <code>math.log(0.5)</code>.', 'Peluang kata memakai rumus smoothing dari soal sebelumnya.'], `
nilai = {}
for kelas, kata_kelas in contoh_kata.items():
    jumlah = math.log(0.5)
    for kata in pesan.split():
        peluang = (kata_kelas.count(kata) + 1) / (len(kata_kelas) + 6)
        jumlah = jumlah + math.log(peluang)
    nilai[kelas] = jumlah
return max(nilai, key=nilai.get)`, { top: `import math

contoh_kata = {
    "spam": ["gratis", "promo", "gratis", "hadiah"],
    "biasa": ["rapat", "besok", "laporan", "rapat"],
}` }),
    ],
  },
  'm29-s6': {
    tasks: [
      task('c1', 'Peringkat Benchmark', 'Setiap model punya daftar skor per fold. Kembalikan daftar <code>(model, rata-rata)</code> dari yang tertinggi, dibulatkan 3 angka.',
        'peringkat(hasil)', 'peringkat({"logistik": [0.40, 0.44], "forest": [0.50, 0.48]})',
        [['Dua model', 'peringkat({"logistik": [0.40, 0.44], "forest": [0.50, 0.48]})', "[('forest', 0.49), ('logistik', 0.42)]"]],
        ['Hitung rata-ratanya dulu, lalu urutkan dengan <code>key=lambda pasangan: pasangan[1]</code>.'], `
rata = [(nama, round(sum(skor) / len(skor), 3)) for nama, skor in hasil.items()]
return sorted(rata, key=lambda pasangan: pasangan[1], reverse=True)`),
      task('c2', 'Benchmark yang Adil', 'Latih setiap model di <code>semua_model</code> dengan data latih, lalu kembalikan dictionary PR-AUC di data uji.',
        'jalankan(semua_model)', 'jalankan({"logistik": LogisticRegression(), "bayes": GaussianNB()})',
        [['Semua model dinilai', 'sorted(jalankan({"logistik": LogisticRegression(), "bayes": GaussianNB()}))', "['bayes', 'logistik']"], ['Lebih baik daripada acak', 'min(jalankan({"logistik": LogisticRegression(), "bayes": GaussianNB()}).values()) > 0.1', 'True']],
        ['Isi perulangannya: <code>fit</code>, <code>predict_proba(...)[:, 1]</code>, lalu <code>average_precision_score</code>.'], `
hasil = {}
for nama, model in semua_model.items():
    model.fit(latih[fitur], latih["isFraud"])
    peluang = model.predict_proba(uji[fitur])[:, 1]
    hasil[nama] = average_precision_score(uji["isFraud"], peluang)
return hasil`, { top: `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.naive_bayes import GaussianNB

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]).astype(int)
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]).astype(int)
fitur = ["dikuras", "berisiko"]
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]` }),
    ],
  },

  'm30-s1': {
    demo: demo('jaringan-xor', `
import numpy as np
rng = np.random.default_rng(1)

# Jawabannya 1 hanya jika kedua angka berbeda
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])

# Bobot dan bias: masukan -> 8 neuron -> jawaban
w1 = rng.normal(size=(2, 8)); b1 = np.zeros(8)
w2 = rng.normal(size=(8, 1)); b2 = np.zeros(1)

for putaran in range(5001):
    tengah = np.tanh(X @ w1 + b1)                  # 1. maju
    tebakan = 1 / (1 + np.exp(-(tengah @ w2 + b2)))
    salah = (tebakan - y) / 4                      # 2. kesalahan
    # 3. bagikan kesalahan ke lapisan sebelumnya
    mundur = salah @ w2.T * (1 - tengah ** 2)
    w2 -= 1.0 * tengah.T @ salah; b2 -= 1.0 * salah.sum(axis=0)
    w1 -= 1.0 * X.T @ mundur; b1 -= 1.0 * mundur.sum(axis=0)

print(tebakan.round(2).ravel())
`, 'Jaringan kecil ini belajar pola yang tidak bisa dipelajari regresi logistik. Baris bernomor 3 adalah backpropagation: kesalahan di ujung dibagikan ke bobot lapisan pertama.'),
    tasks: [
      task('c1', 'Satu Neuron', 'Hitung keluaran satu neuron: kalikan masukan dengan bobot, jumlahkan bersama bias, lalu terapkan ReLU (nilai negatif menjadi 0).',
        'neuron(masukan, bobot, bias)', 'neuron([1, 2], [0.5, 1], -1)',
        [['Positif', 'neuron([1, 2], [0.5, 1], -1)', '1.5'], ['Negatif menjadi nol', 'neuron([1, 2], [-1, -1], 0)', '0']],
        ['ReLU: <code>max(0, nilai)</code>.'], `
nilai = bias
for x, w in zip(masukan, bobot):
    nilai = nilai + x * w
return max(0, nilai)`),
      task('c2', 'Satu Lapisan', 'Satu lapisan berisi beberapa neuron dengan bobot dan bias masing-masing. Kembalikan daftar keluaran semuanya, dengan ReLU.',
        'lapisan(masukan, semua_bobot, semua_bias)', 'lapisan([1, 2], [[0.5, 1], [-1, -1]], [-1, 0])',
        [['Dua neuron', 'lapisan([1, 2], [[0.5, 1], [-1, -1]], [-1, 0])', '[1.5, 0]'], ['Tiga neuron', 'lapisan([2], [[1], [2], [3]], [0, 0, -10])', '[2, 4, 0]']],
        ['Ulangi <code>zip(semua_bobot, semua_bias)</code>, lalu hitung setiap neuron seperti soal sebelumnya.'], `
hasil = []
for bobot, bias in zip(semua_bobot, semua_bias):
    nilai = bias + sum(x * w for x, w in zip(masukan, bobot))
    hasil.append(max(0, nilai))
return hasil`),
    ],
  },
  'm30-s3': {
    tasks: [
      task('c1', 'Hitung Jumlah Parameter', 'Jaringan <code>[4, 8, 1]</code> punya 4 masukan, 8 neuron tengah, dan 1 keluaran. Setiap neuron punya satu bobot per masukan ditambah satu bias. Hitung semua parameternya.',
        'jumlah_parameter(ukuran)', 'jumlah_parameter([4, 8, 1])',
        [['Satu lapisan tersembunyi', 'jumlah_parameter([4, 8, 1])', '49'], ['Regresi logistik', 'jumlah_parameter([3, 1])', '4'], ['Dua lapisan tersembunyi', 'jumlah_parameter([10, 16, 8, 1])', '321']],
        ['Untuk dua ukuran berurutan: <code>masuk * keluar + keluar</code>.', 'Pasangan berurutan: <code>zip(ukuran, ukuran[1:])</code>.'], `
jumlah = 0
for masuk, keluar in zip(ukuran, ukuran[1:]):
    jumlah = jumlah + masuk * keluar + keluar
return jumlah`),
      task('c2', 'Bagi Menjadi Batch', 'Potong daftar menjadi beberapa batch dengan ukuran tertentu. Batch terakhir boleh lebih kecil.',
        'bagi_batch(data, ukuran)', 'bagi_batch([1, 2, 3, 4, 5], 2)',
        [['Sisa satu', 'bagi_batch([1, 2, 3, 4, 5], 2)', '[[1, 2], [3, 4], [5]]'], ['Pas', 'bagi_batch([1, 2], 2)', '[[1, 2]]']],
        ['Pakai <code>range(0, len(data), ukuran)</code> sebagai titik awal setiap batch.'], `
hasil = []
for awal in range(0, len(data), ukuran):
    hasil.append(data[awal:awal + ukuran])
return hasil`),
      quiz('g1', 'Mode Evaluasi', 'Mengapa <code>model.eval()</code> dipanggil sebelum validasi?', ['Supaya bobotnya terhapus', 'Supaya dropout dan batch normalization berhenti bersikap seperti saat latihan', 'Supaya lebih akurat', 'Karena wajib untuk menyimpan model'], 1, 'Tanpa itu, dropout masih mematikan sebagian neuron secara acak, sehingga skornya berubah-ubah.'),
    ],
  },
  'm30-s5': {
    tasks: [
      quiz('g1', 'Urutan Training Loop', 'Urutan mana yang benar di dalam satu batch?', ['backward, prediksi, loss, step, zero_grad', 'prediksi, loss, zero_grad, backward, step', 'step, zero_grad, prediksi, backward, loss', 'loss, prediksi, step, backward, zero_grad'], 1, 'Gradient lama harus kosong sebelum backward, dan step memakai gradient yang baru dihitung.'),
      task('c1', 'Training Loop Tanpa PyTorch', 'Latih satu neuron sigmoid dengan gradient descent. Di setiap epoch: hitung peluang, hitung kesalahan <code>(peluang - y)</code>, lalu perbarui <code>w</code> dan <code>b</code>. Mulai dari nol. Kembalikan daftar tebakan 0 atau 1.',
        'latih_neuron(X, y, epoch, learning_rate)', 'latih_neuron(X, y, 500, 0.5)',
        [['Belajar memisahkan', 'latih_neuron(X, y, 500, 0.5)', '[0, 0, 1, 1]'], ['Label dibalik', 'latih_neuron(X, np.array([1, 1, 0, 0]), 500, 0.5)', '[1, 1, 0, 0]']],
        ['Peluang: <code>1 / (1 + np.exp(-(X @ w + b)))</code>.', 'Gradient w: <code>X.T @ kesalahan / len(y)</code>. Gradient b: <code>kesalahan.mean()</code>.'], `
w = np.zeros(X.shape[1])
b = 0.0
for putaran in range(epoch):
    peluang = 1 / (1 + np.exp(-(X @ w + b)))
    kesalahan = peluang - y
    w = w - learning_rate * X.T @ kesalahan / len(y)
    b = b - learning_rate * kesalahan.mean()
peluang = 1 / (1 + np.exp(-(X @ w + b)))
return (peluang >= 0.5).astype(int)`, { top: `import numpy as np

X = np.array([[-2.0], [-1.0], [1.0], [2.0]])
y = np.array([0, 0, 1, 1])` }),
    ],
  },

  'm31-s1': {
    demo: demo('tfidf-ulasan', `
from sklearn.feature_extraction.text import TfidfVectorizer

ulasan = ["paket datang terlambat",
          "paket datang cepat",
          "barang rusak dan terlambat"]

alat = TfidfVectorizer()
nilai = alat.fit_transform(ulasan).toarray()[0]
print("Ulasan pertama:")
for kata, angka in zip(alat.get_feature_names_out(), nilai):
    if angka > 0:
        print(" ", kata, round(angka, 2))
`, 'Ketiga kata muncul di dua ulasan, jadi nilainya sama. Coba tambahkan ulasan yang memuat kata "paket", lalu lihat nilainya turun karena menjadi lebih umum.'),
    tasks: [
      task('c1', 'Pecah Menjadi Kata', 'Ubah teks menjadi huruf kecil, hapus tanda titik, koma, seru, dan tanya, lalu kembalikan daftar katanya.',
        'tokenisasi(teks)', 'tokenisasi("Paket telat, kecewa!")',
        [['Tanda baca hilang', 'tokenisasi("Paket telat, kecewa!")', "['paket', 'telat', 'kecewa']"], ['Teks kosong', 'tokenisasi("")', '[]']],
        ['Ulangi <code>for tanda in ".,!?"</code>, lalu pakai <code>replace(tanda, " ")</code>.', 'Pecah dengan <code>split()</code> tanpa isi.'], `
teks = teks.lower()
for tanda in ".,!?":
    teks = teks.replace(tanda, " ")
return teks.split()`),
      task('c2', 'Hitung IDF', `<p>IDF bernilai tinggi untuk kata yang jarang.</p><p class="formula">IDF = ln( jumlah dokumen ÷ jumlah dokumen yang memuat kata itu )</p><p>Setiap dokumen berupa daftar kata. Bulatkan 3 angka.</p>`,
        'idf(kata, dokumen)', 'idf("rusak", contoh)',
        [['Hanya di satu dokumen', 'idf("rusak", contoh)', '1.099'], ['Ada di semua dokumen', 'idf("paket", contoh)', '0.0']],
        ['Hitung dokumen yang memenuhi <code>kata in isi</code>.'], `
memuat = sum(1 for isi in dokumen if kata in isi)
return round(math.log(len(dokumen) / memuat), 3)`, { top: `import math

contoh = [["paket", "telat"], ["paket", "cepat"], ["paket", "rusak"]]` }),
      task('c3', 'Kemiripan Dua Vektor', 'Cosine similarity adalah dot product dibagi hasil kali panjang kedua vektor. Bulatkan 2 angka.',
        'cosine(a, b)', 'cosine([1, 0], [1, 1])',
        [['Arah sama', 'cosine([1, 2], [2, 4])', '1.0'], ['Tegak lurus', 'cosine([1, 0], [0, 3])', '0.0'], ['45 derajat', 'cosine([1, 0], [1, 1])', '0.71']],
        ['Panjang vektor: akar dari jumlah kuadratnya.'], `
dot = sum(x * y for x, y in zip(a, b))
panjang_a = sum(x ** 2 for x in a) ** 0.5
panjang_b = sum(y ** 2 for y in b) ** 0.5
return round(dot / (panjang_a * panjang_b), 2)`),
    ],
  },
  'm31-s3': {
    demo: demo('klasifikasi-ulasan', `
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

ulasan = ["barang bagus dan cepat", "suka sekali kualitas bagus",
          "pengiriman cepat mantap", "paket rusak kecewa",
          "terlambat dan rusak", "kecewa barang tidak sampai"]
positif = [1, 1, 1, 0, 0, 0]

model = make_pipeline(TfidfVectorizer(), LogisticRegression())
model.fit(ulasan, positif)
print(model.predict(["cepat dan bagus", "paket tidak sampai"]))

kata = model[0].get_feature_names_out()
bobot = sorted(zip(model[1].coef_[0].round(2).tolist(), kata))
print("Paling negatif:", bobot[:2])
print("Paling positif:", bobot[-2:])
`, 'Koefisiennya bisa langsung dibaca sebagai alasan: kata "kecewa" dan "rusak" menarik ke arah negatif. Enam ulasan hanya cukup untuk memahami cara kerjanya.'),
    tasks: [
      task('c1', 'Label dari Skor Bintang', 'Skor 1 dan 2 menjadi 0 (negatif), skor 4 dan 5 menjadi 1 (positif), dan skor 3 menjadi <code>None</code> karena maknanya campur.',
        'label_ulasan(skor)', 'label_ulasan([1, 3, 5])',
        [['Tiga skor', 'label_ulasan([1, 3, 5])', '[0, None, 1]'], ['Batasnya', 'label_ulasan([2, 4])', '[0, 1]']],
        ['Pakai <code>if nilai &lt;= 2</code>, <code>elif nilai &gt;= 4</code>, dan <code>else</code>.'], `
hasil = []
for nilai in skor:
    if nilai <= 2:
        hasil.append(0)
    elif nilai >= 4:
        hasil.append(1)
    else:
        hasil.append(None)
return hasil`),
      task('c2', 'Latih dan Tebak', 'Latih pipeline <code>TfidfVectorizer</code> dan <code>LogisticRegression</code> dari <code>teks</code> dan <code>label</code>, lalu kembalikan tebakan untuk <code>teks_baru</code>.',
        'tebak_ulasan(teks, label, teks_baru)', 'tebak_ulasan(teks, label, ["bagus cepat"])',
        [['Dua ulasan baru', 'tebak_ulasan(teks, label, ["bagus cepat", "rusak dan kecewa"])', '[1, 0]']],
        ['Susun dengan <code>make_pipeline(TfidfVectorizer(), LogisticRegression())</code>.'], `
model = make_pipeline(TfidfVectorizer(), LogisticRegression())
model.fit(teks, label)
return model.predict(teks_baru)`, { top: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

teks = ["barang bagus", "cepat dan bagus", "paket rusak", "kecewa sekali rusak"]
label = [1, 1, 0, 0]` }),
    ],
  },
  'm31-s5': {
    tasks: [
      task('c1', 'Penyebab Terbesar', 'Dari daftar label penyebab kesalahan, kembalikan daftar <code>(penyebab, jumlah, persen kumulatif)</code> dari yang terbanyak. Bulatkan persen ke bilangan bulat.',
        'ringkas_penyebab(penyebab)', 'ringkas_penyebab(["label salah"] * 5 + ["sindiran"] * 3 + ["salah ketik"] * 2)',
        [['Tiga penyebab', 'ringkas_penyebab(["label salah"] * 5 + ["sindiran"] * 3 + ["salah ketik"] * 2)', "[('label salah', 5, 50), ('sindiran', 3, 80), ('salah ketik', 2, 100)]"]],
        ['Hitung dengan <code>Counter(penyebab).most_common()</code>.', 'Simpan jumlah berjalan, lalu ubah menjadi persen dari total.'], `
total = len(penyebab)
berjalan = 0
hasil = []
for nama, jumlah in Counter(penyebab).most_common():
    berjalan = berjalan + jumlah
    hasil.append((nama, jumlah, round(berjalan / total * 100)))
return hasil`, { top: 'from collections import Counter' }),
    ],
  },
  'm31-s6': {
    tasks: [
      task('c1', 'Pasangan Kata Tersering', 'Kembalikan <code>banyak</code> pasangan kata berurutan yang paling sering muncul di semua ulasan, sebagai daftar <code>(pasangan, jumlah)</code>. Contoh pasangan: <code>"belum sampai"</code>.',
        'pasangan_tersering(ulasan, banyak)', 'pasangan_tersering(contoh, 1)',
        [['Keluhan utama', 'pasangan_tersering(contoh, 1)', "[('belum sampai', 3)]"], ['Dua teratas', 'pasangan_tersering(contoh, 2)[1]', "('paket belum', 2)"]],
        ['Pasangan berurutan: <code>zip(kata, kata[1:])</code>.', 'Kumpulkan di <code>Counter</code>, lalu pakai <code>most_common(banyak)</code>.'], `
hitungan = Counter()
for teks in ulasan:
    kata = teks.split()
    for pertama, kedua in zip(kata, kata[1:]):
        hitungan[f"{pertama} {kedua}"] += 1
return hitungan.most_common(banyak)`, { top: `from collections import Counter

contoh = ["paket belum sampai", "barang belum sampai",
          "paket belum sampai juga", "barang rusak parah"]` }),
    ],
  },

  'm32-s1': {
    demo: demo('graph-pertama', `
import networkx as nx

G = nx.DiGraph()      # berarah: dari pengirim ke penerima
G.add_edges_from([("Ani", "X"), ("Budi", "X"), ("Citra", "X"),
                  ("X", "Y"), ("Dedi", "Eka")])

for akun in ["X", "Ani", "Eka"]:
    print(akun, "| menerima dari", G.in_degree(akun),
          "| mengirim ke", G.out_degree(akun))

for kelompok in nx.weakly_connected_components(G):
    print("Satu kelompok:", sorted(kelompok))
`, 'Akun X menerima dari tiga orang dan meneruskan ke satu tujuan, bentuk khas rekening penampung. Dedi dan Eka berada di kelompok terpisah, karena tidak punya hubungan dengan yang lain.'),
    tasks: [
      task('c1', 'Hitung Degree', 'Dari daftar <code>(pengirim, penerima)</code>, kembalikan dictionary akun → <code>(jumlah pengirim berbeda, jumlah penerima berbeda)</code>.',
        'degree(transfer)', 'degree([("A", "X"), ("B", "X"), ("A", "X")])',
        [['Kiriman ganda dihitung sekali', 'degree([("A", "X"), ("B", "X"), ("A", "X")])', "{'A': (0, 1), 'X': (2, 0), 'B': (0, 1)}"]],
        ['Ubah dulu daftarnya menjadi <code>set</code> supaya pasangan yang sama hilang.', 'Untuk setiap akun, hitung pasangan yang berakhir dan yang berawal di akun itu.'], `
garis = set(transfer)
akun = {nama for pasangan in garis for nama in pasangan}
hasil = {}
for nama in akun:
    masuk = sum(1 for asal, tujuan in garis if tujuan == nama)
    keluar = sum(1 for asal, tujuan in garis if asal == nama)
    hasil[nama] = (masuk, keluar)
return hasil`),
      task('c2', 'Cari Satu Kelompok', 'Mulai dari satu akun, kembalikan semua akun yang bisa dijangkau lewat garis mana pun tanpa melihat arahnya. Urutkan menurut abjad.',
        'satu_kelompok(transfer, awal)', 'satu_kelompok([("A", "X"), ("X", "Y"), ("D", "E")], "A")',
        [['Tiga akun terhubung', 'satu_kelompok([("A", "X"), ("X", "Y"), ("D", "E")], "A")', "['A', 'X', 'Y']"], ['Kelompok lain', 'satu_kelompok([("A", "X"), ("D", "E")], "E")', "['D', 'E']"]],
        ['Simpan antrean berisi akun yang belum diperiksa, dan <code>set</code> berisi yang sudah ditemukan.', 'Setiap mengambil satu akun, tambahkan semua tetangganya yang belum ditemukan.'], `
ditemukan = {awal}
antrean = [awal]
while antrean:
    sekarang = antrean.pop()
    for asal, tujuan in transfer:
        if sekarang == asal:
            tetangga = tujuan
        elif sekarang == tujuan:
            tetangga = asal
        else:
            continue
        if tetangga not in ditemukan:
            ditemukan.add(tetangga)
            antrean.append(tetangga)
return sorted(ditemukan)`),
    ],
  },
  'm32-s3': {
    demo: demo('graph-transaksi', `
import networkx as nx
import pandas as pd

data = pd.read_csv("transactions.csv")
data = data[data["type"].isin(["TRANSFER", "CASH_OUT"])]
G = nx.from_pandas_edgelist(data, "nameOrig", "nameDest",
                            create_using=nx.DiGraph)

jumlah_pengirim = pd.Series(dict(G.in_degree))
for akun, pengirim in jumlah_pengirim.nlargest(3).items():
    masuk = data[data["nameDest"] == akun]
    fraud = masuk["isFraud"].sum()
    print(akun, "|", pengirim, "pengirim")
    print("  fraud", fraud, "dari", len(masuk), "kiriman")
`, 'Dua dari tiga penerima teramai hanya menerima uang fraud. Yang satu lagi sama ramainya, tetapi semua kirimannya wajar. Jadi, ramai saja belum cukup untuk menuduh, dan sinyal lain tetap dibutuhkan.'),
    tasks: [
      task('c1', 'Penerima Teramai', 'Kembalikan <code>banyak</code> penerima dengan pengirim berbeda terbanyak, sebagai daftar <code>(penerima, jumlah)</code>. Jika jumlahnya sama, urutkan menurut nama.',
        'penerima_teramai(data, banyak)', 'penerima_teramai(contoh, 1)',
        [['X paling ramai', 'penerima_teramai(contoh, 1)', "[('X', 3)]"], ['Dua teratas', 'penerima_teramai(contoh, 2)', "[('X', 3), ('Y', 1)]"]],
        ['<code>data.groupby("nameDest")["nameOrig"].nunique()</code> menghitung pengirim unik.', 'Urutkan dengan <code>key=lambda p: (-p[1], p[0])</code>.'], `
jumlah = data.groupby("nameDest")["nameOrig"].nunique()
pasangan = [(nama, int(nilai)) for nama, nilai in jumlah.items()]
return sorted(pasangan, key=lambda p: (-p[1], p[0]))[:banyak]`, { top: `import pandas as pd

contoh = pd.DataFrame({"nameOrig": ["A", "B", "C", "A", "A"],
                       "nameDest": ["X", "X", "X", "X", "Y"]})` }),
    ],
  },
  'm32-s5': {
    tasks: [
      task('c1', 'Fraud yang Sudah Diketahui', `<p>Untuk setiap transaksi, hitung berapa fraud ke penerima yang sama yang <em>sudah dilaporkan</em> sebelum transaksi itu terjadi.</p><p>Setiap transaksi punya <code>jam</code>, <code>penerima</code>, dan <code>lapor</code>: jam laporan fraud masuk, atau <code>None</code>.</p>`,
        'fraud_diketahui(transaksi)', 'fraud_diketahui(contoh)',
        [['Laporan pertama masuk di jam 5', 'fraud_diketahui(contoh)', '[0, 0, 1, 0]']],
        ['Laporan yang masuk setelah transaksi tidak boleh dihitung, walaupun fraud-nya sudah terjadi.', 'Syaratnya: penerima sama, <code>lapor</code> tidak None, dan <code>lapor &lt; jam</code> transaksi ini.'], `
hasil = []
for sekarang in transaksi:
    jumlah = 0
    for lain in transaksi:
        sama = lain["penerima"] == sekarang["penerima"]
        if sama and lain["lapor"] is not None and lain["lapor"] < sekarang["jam"]:
            jumlah = jumlah + 1
    hasil.append(jumlah)
return hasil`, { top: `contoh = [
    {"jam": 1, "penerima": "X", "lapor": 5},
    {"jam": 3, "penerima": "X", "lapor": None},
    {"jam": 8, "penerima": "X", "lapor": None},
    {"jam": 9, "penerima": "Y", "lapor": None},
]` }),
      task('c2', 'Pengirim Berbeda dalam Jendela', 'Data berupa daftar <code>(jam, pengirim, penerima)</code> yang sudah urut. Untuk setiap baris, hitung pengirim berbeda ke penerima itu dalam <code>jendela</code> jam terakhir, tidak termasuk baris itu sendiri.',
        'pengirim_jendela(data, jendela)', 'pengirim_jendela([(1, "A", "X"), (2, "B", "X"), (30, "C", "X")], 24)',
        [['Yang lama tidak dihitung', 'pengirim_jendela([(1, "A", "X"), (2, "B", "X"), (30, "C", "X")], 24)', '[0, 1, 0]'], ['Jendela panjang', 'pengirim_jendela([(1, "A", "X"), (2, "B", "X"), (30, "C", "X")], 100)', '[0, 1, 2]']],
        ['Kumpulkan pengirim ke dalam <code>set</code> dari baris-baris sebelumnya yang penerimanya sama dan <code>jam - jam_lama &lt;= jendela</code>.'], `
hasil = []
for i, (jam, pengirim, penerima) in enumerate(data):
    dikenal = set()
    for jam_lama, pengirim_lama, penerima_lama in data[:i]:
        if penerima_lama == penerima and jam - jam_lama <= jendela:
            dikenal.add(pengirim_lama)
    hasil.append(len(dikenal))
return hasil`),
    ],
  },
  'm32-s6': {
    tasks: [
      task('c1', 'Ringkas Dampaknya', 'Dari skor per fold tanpa dan dengan fitur graph, susun kalimat persis seperti contoh: <code>"Membaik di 4 dari 5 periode, rata-rata +0.030."</code>',
        'kalimat_dampak(tanpa, dengan)', 'kalimat_dampak([0.40, 0.42], [0.45, 0.41])',
        [['Satu dari dua', 'kalimat_dampak([0.40, 0.42], [0.45, 0.41])', "'Membaik di 1 dari 2 periode, rata-rata +0.020.'"], ['Memburuk', 'kalimat_dampak([0.5], [0.4])', "'Membaik di 0 dari 1 periode, rata-rata -0.100.'"]],
        ['Format dengan tanda plus atau minus: <code>{angka:+.3f}</code>.'], `
selisih = [b - a for a, b in zip(tanpa, dengan)]
membaik = sum(1 for nilai in selisih if nilai > 0)
rata = sum(selisih) / len(selisih)
return f"Membaik di {membaik} dari {len(selisih)} periode, rata-rata {rata:+.3f}."`),
    ],
  },

  'm33-s1': {
    demo: demo('logging-pertama', `
import logging
import sys

logging.basicConfig(
    level=logging.INFO, stream=sys.stdout, force=True,
    format="%(levelname)s | %(message)s",
)

def bersihkan(jumlah):
    bersih = [nilai for nilai in jumlah if nilai >= 0]
    dibuang = len(jumlah) - len(bersih)
    if dibuang:
        logging.warning("%s baris negatif dibuang", dibuang)
    logging.info("%s baris siap dipakai", len(bersih))
    return bersih

bersihkan([100, -5, 250])
`, 'Setiap pesan punya tingkat. Saat dijalankan setiap hari, kamu bisa menampilkan WARNING saja, tanpa menghapus satu baris pun dari kodenya.'),
    tasks: [
      quiz('g1', 'Tempat yang Tepat', 'Di mana fungsi pembuat fitur sebaiknya disimpan?', ['Di setiap notebook', 'Di <code>src/features.py</code>, lalu di-import', 'Di README', 'Di folder data'], 1, 'Satu sumber dipakai bersama oleh training, API, dan notebook.'),
      task('c1', 'Urutan Tahapan', 'Setiap tahap punya daftar tahap yang harus selesai lebih dulu. Kembalikan urutan pengerjaan yang benar. Jika ada beberapa pilihan, dahulukan menurut abjad.',
        'urutan_tahap(butuh)', 'urutan_tahap({"latih": ["fitur"], "fitur": ["muat"], "muat": []})',
        [['Tiga tahap', 'urutan_tahap({"latih": ["fitur"], "fitur": ["muat"], "muat": []})', "['muat', 'fitur', 'latih']"], ['Dua cabang', 'urutan_tahap({"nilai": ["latih", "uji"], "latih": [], "uji": []})', "['latih', 'uji', 'nilai']"]],
        ['Ulangi sampai semua tahap selesai: cari tahap yang semua syaratnya sudah selesai.', 'Pakai <code>all(syarat in selesai for syarat in butuh[nama])</code>.'], `
selesai = []
while len(selesai) < len(butuh):
    for nama in sorted(butuh):
        siap = all(syarat in selesai for syarat in butuh[nama])
        if nama not in selesai and siap:
            selesai.append(nama)
            break
return selesai`),
    ],
  },
  'm33-s3': {
    tasks: [
      task('c1', 'Fungsi yang Tidak Mengubah Masukan', 'Kembalikan DataFrame baru dengan kolom <code>dikuras</code> (1 jika amount minimal sebesar saldo). DataFrame aslinya tidak boleh berubah.',
        'tambah_fitur(data)', 'tambah_fitur(contoh)',
        [['Kolom baru benar', 'tambah_fitur(contoh)["dikuras"]', '[1, 0]'], ['Data asli tetap', '[tambah_fitur(contoh) is not None, "dikuras" in contoh.columns]', '[True, False]']],
        ['Mulai dengan <code>hasil = data.copy()</code>, atau pakai <code>data.assign(...)</code>.'], `
hasil = data.copy()
hasil["dikuras"] = (hasil["amount"] >= hasil["saldo"]).astype(int)
return hasil`, { top: `import pandas as pd

contoh = pd.DataFrame({"amount": [100, 20], "saldo": [100, 90]})` }),
      task('c2', 'Bandingkan Hasil Lama dan Baru', 'Kembalikan daftar nama angka yang berbeda lebih dari 0,000001 antara hasil notebook dan hasil <code>src/</code>.',
        'yang_berbeda(lama, baru)', 'yang_berbeda({"baris": 100, "skor": 0.41}, {"baris": 100, "skor": 0.43})',
        [['Skornya berubah', 'yang_berbeda({"baris": 100, "skor": 0.41}, {"baris": 100, "skor": 0.43})', "['skor']"], ['Sama persis', 'yang_berbeda({"baris": 5}, {"baris": 5})', '[]']],
        ['Bandingkan dengan <code>abs(lama[nama] - baru[nama]) &gt; 1e-6</code>.'], `
hasil = []
for nama in lama:
    if abs(lama[nama] - baru[nama]) > 1e-6:
        hasil.append(nama)
return hasil`),
    ],
  },
  'm33-s5': {
    tasks: [
      task('c1', 'Tulis Tes yang Bisa Menangkap Kesalahan', `<p>Kali ini kamu menulis tesnya. <code>uji_rata(fungsi)</code> menerima sebuah fungsi rata-rata, dan mengembalikan <code>True</code> hanya jika fungsi itu benar.</p><p>Aturan fungsi yang benar: <code>[2, 4]</code> menghasilkan 3, dan daftar kosong menghasilkan 0. Tesmu akan dicoba pada satu fungsi yang benar dan dua yang rusak.</p>`,
        'uji_rata(fungsi)', 'uji_rata(rata_benar)',
        [['Fungsi benar lolos', 'uji_rata(rata_benar)', 'True'], ['Lupa membagi, harus gagal', 'uji_rata(rata_rusak_1)', 'False'], ['Error pada daftar kosong, harus gagal', 'uji_rata(rata_rusak_2)', 'False']],
        ['Periksa <code>fungsi([2, 4]) == 3</code> lebih dulu.', 'Pembagian nol menimbulkan <code>ZeroDivisionError</code>. Tangkap dengan <code>try</code> dan <code>except</code>, lalu kembalikan False.'], `
try:
    return fungsi([2, 4]) == 3 and fungsi([]) == 0
except ZeroDivisionError:
    return False`, { top: `def rata_benar(angka):
    return sum(angka) / len(angka) if angka else 0

def rata_rusak_1(angka):
    return sum(angka)

def rata_rusak_2(angka):
    return sum(angka) / len(angka)` }),
      task('c2', 'Tes Kebocoran Waktu', 'Kembalikan <code>True</code> jika nilai fitur sebuah baris tetap sama walaupun baris-baris <em>setelahnya</em> dihapus. <code>buat_fitur</code> menerima daftar angka dan mengembalikan daftar fitur.',
        'aman_dari_masa_depan(buat_fitur, data)', 'aman_dari_masa_depan(jumlah_sebelumnya, [1, 2, 3])',
        [['Fitur yang aman', 'aman_dari_masa_depan(jumlah_sebelumnya, [1, 2, 3])', 'True'], ['Fitur yang bocor', 'aman_dari_masa_depan(bagi_total, [1, 2, 3])', 'False']],
        ['Untuk setiap panjang <code>n</code>, bandingkan <code>buat_fitur(data[:n])</code> dengan <code>buat_fitur(data)[:n]</code>.'], `
lengkap = buat_fitur(data)
for n in range(1, len(data) + 1):
    if buat_fitur(data[:n]) != lengkap[:n]:
        return False
return True`, { top: `def jumlah_sebelumnya(data):
    return [sum(data[:i]) for i in range(len(data))]

def bagi_total(data):
    return [nilai / sum(data) for nilai in data]` }),
    ],
  },
  'm33-s6': {
    tasks: [
      task('c1', 'Gabungkan Pengaturan', 'Mulai dari pengaturan bawaan, lalu timpa dengan yang diberikan pengguna. Jika ada nama yang tidak dikenal, timbulkan <code>ValueError</code>. Pengaturan bawaan tidak boleh berubah.',
        'pengaturan(dari_pengguna)', 'pengaturan({"batas": 0.2})',
        [['Satu diganti', 'pengaturan({"batas": 0.2})', "{'model': 'logistik', 'batas': 0.2}"], ['Bawaan tetap', 'pengaturan({"batas": 0.9}) and bawaan', "{'model': 'logistik', 'batas': 0.5}"], ['Salah ketik ketahuan', 'gagal(pengaturan, {"bats": 1})', 'True']],
        ['Salin dulu: <code>hasil = bawaan.copy()</code>.', 'Periksa <code>if nama not in bawaan: raise ValueError(...)</code>.'], `
hasil = bawaan.copy()
for nama, nilai in dari_pengguna.items():
    if nama not in bawaan:
        raise ValueError(f"Pengaturan tidak dikenal: {nama}")
    hasil[nama] = nilai
return hasil`, { top: `bawaan = {"model": "logistik", "batas": 0.5}

def gagal(fungsi, masukan):
    """True jika fungsi menimbulkan ValueError."""
    try:
        fungsi(masukan)
    except ValueError:
        return True
    return False` }),
    ],
  },

  'm34-s1': {
    tasks: [
      quiz('g1', 'GET atau POST', 'Aplikasi mengirim data transaksi untuk dinilai. Metode mana yang cocok?', ['GET', 'POST', 'DELETE', 'HEAD'], 1, 'Data transaksi dikirim di dalam isi permintaan. Data sensitif juga tidak boleh muncul di alamat URL, yang sering tercatat di log.'),
      task('c1', 'Periksa Isi Permintaan', 'Tiru pekerjaan Pydantic. Jika <code>amount</code> ada, berupa angka, dan lebih besar dari 0, kembalikan <code>(200, "ok")</code>. Selain itu, kembalikan <code>(422, "amount harus angka lebih besar dari 0")</code>.',
        'periksa_permintaan(isi)', 'periksa_permintaan({"amount": 5000})',
        [['Sah', 'periksa_permintaan({"amount": 5000})', "(200, 'ok')"], ['Berupa teks', 'periksa_permintaan({"amount": "seratus"})', "(422, 'amount harus angka lebih besar dari 0')"], ['Tidak ada', 'periksa_permintaan({})', "(422, 'amount harus angka lebih besar dari 0')"], ['Negatif', 'periksa_permintaan({"amount": -1})[0]', '422']],
        ['Ambil dengan aman: <code>isi.get("amount")</code>.', 'Periksa jenisnya: <code>isinstance(jumlah, (int, float))</code>.'], `
jumlah = isi.get("amount")
if isinstance(jumlah, (int, float)) and jumlah > 0:
    return (200, "ok")
return (422, "amount harus angka lebih besar dari 0")`),
    ],
  },
  'm34-s2': {
    tasks: [
      task('c1', 'Hitung p95', 'Urutkan waktu dari yang tercepat, lalu ambil nilai di posisi ke-95%. Posisinya <code>math.ceil(0.95 * n)</code>, dihitung dari 1.',
        'p95(waktu)', 'p95([80] * 19 + [900])',
        [['19 cepat, 1 lambat', 'p95([80] * 19 + [900])', '80'], ['18 cepat, 2 lambat', 'p95([80] * 18 + [900, 950])', '900'], ['Belum urut', 'p95([5, 1, 3])', '5']],
        ['Daftar Python dimulai dari 0, jadi kurangi posisinya dengan 1.'], `
urut = sorted(waktu)
posisi = math.ceil(0.95 * len(urut))
return urut[posisi - 1]`, { top: 'import math' }),
    ],
  },
  'm34-s3': {
    tasks: [
      task('c1', 'Isi Endpoint Scoring', `<p>Lengkapi fungsi di balik <code>POST /score</code>:</p><ol><li>Hitung fitur dengan <code>buat_fitur</code>, fungsi yang sama dengan saat training.</li><li>Ambil skornya dari <code>model</code>.</li><li>Keputusan <code>"tahan"</code> jika skor minimal 0,8, <code>"periksa"</code> jika minimal 0,3, dan <code>"loloskan"</code> selain itu.</li></ol><p>Kembalikan dictionary berisi <code>skor</code> dan <code>keputusan</code>.</p>`,
        'score(transaksi)', 'score({"amount": 100, "saldo": 100})',
        [['Saldo dikuras', 'score({"amount": 100, "saldo": 100})', "{'skor': 0.9, 'keputusan': 'tahan'}"], ['Separuh saldo', 'score({"amount": 50, "saldo": 100})', "{'skor': 0.4, 'keputusan': 'periksa'}"], ['Kecil', 'score({"amount": 1, "saldo": 100})', "{'skor': 0.1, 'keputusan': 'loloskan'}"]],
        ['Skor: <code>model(buat_fitur(transaksi))</code>.'], `
skor = model(buat_fitur(transaksi))
if skor >= 0.8:
    keputusan = "tahan"
elif skor >= 0.3:
    keputusan = "periksa"
else:
    keputusan = "loloskan"
return {"skor": skor, "keputusan": keputusan}`, { top: `def buat_fitur(transaksi):
    return transaksi["amount"] / transaksi["saldo"]

def model(porsi_saldo):      # pengganti model sungguhan
    if porsi_saldo >= 1:
        return 0.9
    return 0.4 if porsi_saldo >= 0.5 else 0.1` }),
    ],
  },
  'm34-s5': {
    tasks: [
      task('c1', 'Kumpulkan Semua Kesalahan', 'Lebih baik memberi tahu semua kesalahan sekaligus daripada satu per satu. Kembalikan daftar pesan, urut: amount, type, step. Pesannya: <code>"amount harus lebih besar dari 0"</code>, <code>"type tidak dikenal"</code>, <code>"step tidak boleh negatif"</code>.',
        'semua_kesalahan(isi)', 'semua_kesalahan({"amount": -5, "type": "QRIS", "step": 3})',
        [['Dua salah', 'semua_kesalahan({"amount": -5, "type": "QRIS", "step": 3})', "['amount harus lebih besar dari 0', 'type tidak dikenal']"], ['Sah', 'semua_kesalahan({"amount": 5, "type": "PAYMENT", "step": 0})', '[]'], ['Ketiganya salah', 'len(semua_kesalahan({"amount": 0, "type": "", "step": -1}))', '3']],
        ['Mulai dari daftar kosong, lalu tambahkan pesan di setiap <code>if</code>. Jangan <code>return</code> di tengah.'], `
pesan = []
if isi["amount"] <= 0:
    pesan.append("amount harus lebih besar dari 0")
if isi["type"] not in jenis_sah:
    pesan.append("type tidak dikenal")
if isi["step"] < 0:
    pesan.append("step tidak boleh negatif")
return pesan`, { top: 'jenis_sah = ["PAYMENT", "TRANSFER", "CASH_OUT", "CASH_IN", "DEBIT"]' }),
      quiz('g1', 'Pesan yang Aman', 'Server gagal karena koneksi database putus. Apa yang dikirim ke pengguna?', ['Traceback lengkap beserta alamat database', 'Pesan umum dan nomor kejadian, sedangkan rinciannya dicatat di log', 'Tidak ada balasan', 'Kode 200 dengan skor 0'], 1, 'Alamat dan struktur server berguna bagi penyerang. Nomor kejadian cukup untuk mencari rinciannya di log.'),
    ],
  },
  'm34-s6': {
    tasks: [
      task('c1', 'Ubah Menjadi Kode Alasan', 'Kembalikan daftar maksimal <code>banyak</code> alasan sebagai dictionary berisi <code>kode</code> dan <code>kalimat</code>, dari dorongan positif terbesar. Fitur tanpa kode dilewati.',
        'alasan(dorongan, banyak)', 'alasan({"dikuras": 2.0, "jam": 0.4}, 1)',
        [['Satu alasan', 'alasan({"dikuras": 2.0, "jam": 0.4}, 1)', "[{'kode': 'BALANCE_DRAINED', 'kalimat': 'Seluruh saldo dipindahkan'}]"], ['Dorongan negatif dilewati', 'alasan({"dikuras": -1.0, "jam": 0.4}, 2)', "[{'kode': 'NIGHT_TIME', 'kalimat': 'Terjadi antara pukul 00.00 dan 05.00'}]"], ['Fitur tanpa kode', 'alasan({"acak": 5.0}, 2)', '[]']],
        ['Saring yang positif dan ada di <code>daftar_kode</code>, urutkan, lalu potong.'], `
dipakai = [nama for nama in dorongan if dorongan[nama] > 0 and nama in daftar_kode]
dipakai = sorted(dipakai, key=lambda nama: dorongan[nama], reverse=True)
hasil = []
for nama in dipakai[:banyak]:
    kode, kalimat = daftar_kode[nama]
    hasil.append({"kode": kode, "kalimat": kalimat})
return hasil`, { top: `daftar_kode = {
    "dikuras": ("BALANCE_DRAINED", "Seluruh saldo dipindahkan"),
    "jam": ("NIGHT_TIME", "Terjadi antara pukul 00.00 dan 05.00"),
}` }),
    ],
  },

  'm35-s1': {
    tasks: [
      quiz('g1', 'Image dan Container', 'Kamu menjalankan image yang sama tiga kali. Apa hasilnya?', ['Satu container yang diperbarui', 'Tiga container yang terpisah', 'Tiga image', 'Error'], 1, 'Satu image bisa menjadi banyak container, seperti satu resep untuk banyak porsi.'),
      quiz('g2', 'Arti Port', 'Apa arti <code>docker run -p 8080:80 web</code>?', ['Port 80 di laptopmu diteruskan ke 8080 di container', 'Port 8080 di laptopmu diteruskan ke port 80 di container', 'Container memakai 8.080 MB', 'Ada 80 container'], 1, 'Urutannya selalu komputermu dulu, lalu container. Jadi alamat yang dibuka adalah localhost:8080.'),
      quiz('g3', 'Data yang Bertahan', 'Data PostgreSQL harus tetap ada setelah container dihapus. Apa yang dipakai?', ['Port', 'Volume', 'CMD', 'Tag'], 1, 'Volume disimpan di luar container, jadi umurnya tidak bergantung pada container.'),
    ],
  },
  'm35-s2': {
    tasks: [
      task('c1', 'Biaya per Keputusan', 'Jumlahkan biaya tetap bulanan dan biaya variabel per 1.000 transaksi, lalu bagi dengan jumlah transaksi. Bulatkan 2 angka.',
        'biaya_per_keputusan(biaya_tetap, biaya_per_seribu, transaksi)', 'biaya_per_keputusan(2_000_000, 500, 1_000_000)',
        [['Satu juta transaksi', 'biaya_per_keputusan(2_000_000, 500, 1_000_000)', '2.5'], ['Sedikit transaksi, lebih mahal', 'biaya_per_keputusan(2_000_000, 500, 10_000)', '200.5']],
        ['Biaya variabel: <code>biaya_per_seribu * transaksi / 1000</code>.'], `
variabel = biaya_per_seribu * transaksi / 1000
return round((biaya_tetap + variabel) / transaksi, 2)`),
    ],
  },
  'm35-s3': {
    tasks: [
      quiz('g1', 'Urutan yang Memanfaatkan Cache', 'Urutan mana yang membuat build ulang paling cepat setelah kode berubah?', ['COPY semua file, lalu pip install', 'COPY requirements.txt, pip install, lalu COPY kode', 'pip install, lalu COPY requirements.txt', 'CMD, lalu COPY'], 1, 'Lapisan pustaka dipakai ulang dari cache selama requirements.txt tidak berubah.'),
      quiz('g2', 'File yang Tidak Boleh Ikut', 'File mana yang harus ditulis di <code>.dockerignore</code>?', ['requirements.txt', '.env dan folder data mentah', 'app.py', 'Dockerfile saja'], 1, 'File .env berisi rahasia. Data mentah membuat image besar dan mungkin memuat data pribadi.'),
      codeTask('c1', 'Periksa Dockerfile', 'Lengkapi fungsi yang memeriksa Dockerfile berupa daftar baris. Kembalikan <code>True</code> jika <code>requirements.txt</code> disalin sebelum baris <code>COPY . .</code>.', `
def urutan_baik(baris):
    # Tulis kodemu di sini
    return None


print(urutan_baik(["FROM python:3.12-slim", "COPY requirements.txt .", "RUN pip install -r requirements.txt", "COPY . ."]))
`, [['Urutan baik', 'urutan_baik(["COPY requirements.txt .", "RUN pip install -r requirements.txt", "COPY . ."])', 'True'], ['Terbalik', 'urutan_baik(["COPY . .", "COPY requirements.txt ."])', 'False'], ['Tidak ada requirements', 'urutan_baik(["COPY . ."])', 'False']],
        ['Cari posisinya dengan <code>baris.index("COPY requirements.txt .")</code>.', 'Periksa dulu apakah barisnya ada, supaya <code>index</code> tidak error.'], `
def urutan_baik(baris):
    if "COPY requirements.txt ." not in baris or "COPY . ." not in baris:
        return False
    return baris.index("COPY requirements.txt .") < baris.index("COPY . .")
`),
    ],
  },
  'm35-s5': {
    tasks: [
      quiz('g1', 'Alamat Database', 'Nama layanan database di Compose adalah <code>db</code>. Alamat mana yang dipakai API?', ['localhost:5432', 'db:5432', '127.0.0.1:5432', 'postgres.com:5432'], 1, 'Di jaringan Compose, nama layanan menjadi nama komputernya.'),
      quiz('g2', 'Menunggu Siap', 'API menyala lebih cepat daripada database, lalu error. Solusi yang tepat?', ['Menambah memori', 'Healthcheck di database dan depends_on dengan syarat service_healthy', 'Menghapus volume', 'Mengganti port'], 1, 'depends_on saja hanya mengatur urutan menyala, belum memastikan databasenya siap menerima koneksi.'),
      quiz('g3', 'Kata Sandi Database', 'Di mana kata sandi database disimpan?', ['Di compose.yaml yang masuk Git', 'Di file .env yang tidak masuk Git, dengan contoh .env.example', 'Di README', 'Di nama container'], 1, 'File contoh menunjukkan nama pengaturannya tanpa membuka isinya.'),
    ],
  },

  'm36-s1': {
    demo: demo('sidik-jari-data', `
import hashlib

def sidik_jari(teks):
    return hashlib.sha256(teks.encode()).hexdigest()[:12]

print(sidik_jari("step,amount\\n1,500"))
print(sidik_jari("step,amount\\n1,500"))    # isi sama
print(sidik_jari("step,amount\\n1,501"))    # beda satu angka
`, 'Isi yang sama selalu menghasilkan sidik jari yang sama. Satu angka berubah, dan sidik jarinya berbeda total. Simpan sidik jari ini bersama hasil training untuk memastikan datanya sama.'),
    tasks: [
      task('c1', 'Apakah Bisa Diulang?', 'Kembalikan daftar hal yang berbeda di antara dua catatan training: <code>kode</code>, <code>data</code>, <code>seed</code>, <code>pustaka</code>. Urutannya mengikuti daftar itu. Kunci yang tidak ada dianggap berbeda.',
        'penyebab_beda(catatan_a, catatan_b)', 'penyebab_beda({"kode": "a1", "data": "x", "seed": 1, "pustaka": "1.0"}, {"kode": "a1", "data": "y", "seed": 1})',
        [['Data dan pustaka', 'penyebab_beda({"kode": "a1", "data": "x", "seed": 1, "pustaka": "1.0"}, {"kode": "a1", "data": "y", "seed": 1})', "['data', 'pustaka']"], ['Sama', 'penyebab_beda(sama, sama)', '[]']],
        ['Bandingkan dengan <code>catatan_a.get(hal) != catatan_b.get(hal)</code>.'], `
hasil = []
for hal in ["kode", "data", "seed", "pustaka"]:
    if catatan_a.get(hal) != catatan_b.get(hal):
        hasil.append(hal)
return hasil`, { top: 'sama = {"kode": "a1", "data": "x", "seed": 1, "pustaka": "1.0"}' }),
    ],
  },
  'm36-s3': {
    tasks: [
      task('c1', 'Run Terbaik', 'Dari daftar run, kembalikan <code>id</code> run berstatus <code>"selesai"</code> dengan <code>pr_auc</code> tertinggi.',
        'run_terbaik(semua_run)', 'run_terbaik(contoh)',
        [['Yang gagal tidak dihitung', 'run_terbaik(contoh)', "'r2'"]],
        ['Saring dulu yang selesai, lalu pakai <code>max(..., key=lambda run: run["pr_auc"])</code>.'], `
selesai = [run for run in semua_run if run["status"] == "selesai"]
return max(selesai, key=lambda run: run["pr_auc"])["id"]`, { top: `contoh = [
    {"id": "r1", "status": "selesai", "pr_auc": 0.40},
    {"id": "r2", "status": "selesai", "pr_auc": 0.46},
    {"id": "r3", "status": "gagal", "pr_auc": 0.99},
]` }),
      task('c2', 'Apa Bedanya?', 'Kembalikan parameter yang nilainya berbeda di antara dua run, sebagai dictionary nama → <code>(nilai pertama, nilai kedua)</code>.',
        'beda_parameter(run_a, run_b)', 'beda_parameter({"daun": 31, "lr": 0.1}, {"daun": 15, "lr": 0.1})',
        [['Satu parameter', 'beda_parameter({"daun": 31, "lr": 0.1}, {"daun": 15, "lr": 0.1})', "{'daun': (31, 15)}"], ['Sama', 'beda_parameter({"lr": 1}, {"lr": 1})', '{}']],
        ['Ulangi nama parameter di run pertama.'], `
hasil = {}
for nama in run_a:
    if run_a[nama] != run_b[nama]:
        hasil[nama] = (run_a[nama], run_b[nama])
return hasil`),
    ],
  },
  'm36-s5': {
    tasks: [
      task('c1', 'Sama dalam Toleransi', 'Kembalikan <code>True</code> jika semua metrik di kedua run berselisih tidak lebih dari <code>toleransi</code>.',
        'run_sama(run_a, run_b, toleransi)', 'run_sama({"pr_auc": 0.4512}, {"pr_auc": 0.4513}, 0.001)',
        [['Selisih kecil', 'run_sama({"pr_auc": 0.4512}, {"pr_auc": 0.4513}, 0.001)', 'True'], ['Salah satu meleset', 'run_sama({"pr_auc": 0.45, "recall": 0.7}, {"pr_auc": 0.45, "recall": 0.6}, 0.001)', 'False']],
        ['Pakai <code>all(abs(...) &lt;= toleransi for nama in run_a)</code>.'], `
return all(abs(run_a[nama] - run_b[nama]) <= toleransi for nama in run_a)`),
    ],
  },
  'm36-s6': {
    tasks: [
      task('c1', 'Perlu Rollback?', 'Kembalikan <code>True</code> jika jumlah alarm melebihi dua kali <code>biasanya</code> selama minimal 3 pengukuran berturut-turut.',
        'perlu_rollback(alarm, biasanya)', 'perlu_rollback([50, 210, 220, 230], 100)',
        [['Tiga berturut-turut', 'perlu_rollback([50, 210, 220, 230], 100)', 'True'], ['Terputus', 'perlu_rollback([210, 220, 90, 230], 100)', 'False'], ['Hanya sekali', 'perlu_rollback([900, 90, 80], 100)', 'False']],
        ['Simpan hitungan berturut-turut. Kembalikan ke 0 saat nilainya normal.'], `
berturut = 0
for jumlah in alarm:
    if jumlah > 2 * biasanya:
        berturut = berturut + 1
        if berturut == 3:
            return True
    else:
        berturut = 0
return False`),
      task('c2', 'Kembali ke Versi Mana?', 'Dari daftar versi yang urut dari lama ke baru, kembalikan nama versi stabil terakhir sebelum versi yang sedang dipakai (yang paling akhir).',
        'versi_rollback(versi)', 'versi_rollback([("v1", True), ("v2", True), ("v3", False), ("v4", False)])',
        [['Lewati v3 yang tidak stabil', 'versi_rollback([("v1", True), ("v2", True), ("v3", False), ("v4", False)])', "'v2'"], ['Versi sebelumnya', 'versi_rollback([("v1", True), ("v2", True), ("v3", True)])', "'v2'"]],
        ['Buang versi terakhir dengan <code>versi[:-1]</code>, lalu telusuri dari belakang dengan <code>reversed()</code>.'], `
for nama, stabil in reversed(versi[:-1]):
    if stabil:
        return nama
return None`),
    ],
  },

  'm37-s1': {
    tasks: [
      quiz('g1', 'Pemicu yang Tepat', 'Kapan tes otomatis paling berguna dijalankan?', ['Setelah pengguna mengeluh', 'Saat pull request dibuka atau diperbarui', 'Setahun sekali', 'Hanya di laptop pembuatnya'], 1, 'Masalah ditemukan sebelum perubahannya digabung.'),
      quiz('g2', 'Arti Artefak', 'Apa yang dimaksud artefak di CI?', ['Kode sumber', 'File hasil dari sebuah langkah, misalnya laporan tes atau model', 'Nama branch', 'Komentar PR'], 1, 'Artefak bisa diunduh atau dipakai oleh langkah berikutnya.'),
      quiz('g3', 'Rahasia di CI', 'Workflow membutuhkan kunci API. Bagaimana cara memberikannya?', ['Ditulis di file YAML', 'Disimpan di pengaturan Secrets, lalu dibaca sebagai variabel', 'Dikirim lewat komentar', 'Ditaruh di README'], 1, 'File YAML masuk ke Git dan bisa dibaca siapa pun yang membuka repositori.'),
    ],
  },
  'm37-s2': {
    tasks: [
      task('c1', 'Urutkan Risiko', 'Setiap risiko punya <code>(kemungkinan, dampak)</code>. Kembalikan daftar nama dari hasil kali terbesar. Jika sama, dahulukan yang dampaknya lebih besar.',
        'urutkan_risiko(risiko)', 'urutkan_risiko({"A": (5, 4), "B": (2, 5), "C": (4, 5)})',
        [['A dan C sama-sama 20', 'urutkan_risiko({"A": (5, 4), "B": (2, 5), "C": (4, 5)})', "['C', 'A', 'B']"]],
        ['Kunci pengurutan boleh berupa dua nilai: <code>(kemungkinan * dampak, dampak)</code>.'], `
def kunci(nama):
    kemungkinan, dampak = risiko[nama]
    return (kemungkinan * dampak, dampak)

return sorted(risiko, key=kunci, reverse=True)`),
    ],
  },
  'm37-s5': {
    tasks: [
      task('c1', 'Periksa Skema', 'Bandingkan kolom DataFrame dengan <code>skema</code> (nama → jenis: <code>"angka"</code> atau <code>"teks"</code>). Kembalikan daftar kolom yang hilang atau jenisnya salah, sesuai urutan skema.',
        'salah_skema(data, skema)', 'salah_skema(contoh, {"amount": "angka", "type": "teks"})',
        [['Benar semua', 'salah_skema(contoh, {"amount": "angka", "type": "teks"})', '[]'], ['Kolom hilang', 'salah_skema(contoh, {"step": "angka", "type": "teks"})', "['step']"], ['Jenis salah', 'salah_skema(contoh, {"type": "angka"})', "['type']"]],
        ['Periksa dulu <code>nama not in data.columns</code>.', 'Angka atau bukan: <code>pd.api.types.is_numeric_dtype(data[nama])</code>.'], `
hasil = []
for nama, jenis in skema.items():
    if nama not in data.columns:
        hasil.append(nama)
        continue
    berupa_angka = pd.api.types.is_numeric_dtype(data[nama])
    if berupa_angka != (jenis == "angka"):
        hasil.append(nama)
return hasil`, { top: `import pandas as pd

contoh = pd.DataFrame({"amount": [10, 20], "type": ["A", "B"]})` }),
      task('c2', 'Periksa Volume', 'Bandingkan jumlah baris hari ini dengan rata-rata <code>riwayat</code>. Kembalikan <code>"berhenti"</code> jika kurang dari 50%, <code>"peringatan"</code> jika kurang dari 80% atau lebih dari 150%, dan <code>"lanjut"</code> selain itu.',
        'periksa_volume(hari_ini, riwayat)', 'periksa_volume(400, [1000, 1000])',
        [['Turun drastis', 'periksa_volume(400, [1000, 1000])', "'berhenti'"], ['Agak turun', 'periksa_volume(700, [1000, 1000])', "'peringatan'"], ['Melonjak', 'periksa_volume(1600, [1000, 1000])', "'peringatan'"], ['Wajar', 'periksa_volume(950, [1000, 1000])', "'lanjut'"]],
        ['Hitung perbandingannya: <code>hari_ini / rata</code>.'], `
rata = sum(riwayat) / len(riwayat)
bagian = hari_ini / rata
if bagian < 0.5:
    return "berhenti"
if bagian < 0.8 or bagian > 1.5:
    return "peringatan"
return "lanjut"`),
    ],
  },
  'm37-s6': {
    tasks: [
      task('c1', 'Tulis Quality Gate', 'Kembalikan exit code: 1 jika <code>pr_auc</code> model baru turun lebih dari <code>batas_turun</code> dibanding model lama, atau jika <code>pr_auc</code> tidak ada di metrik baru. Selain itu, 0.',
        'quality_gate(lama, baru, batas_turun)', 'quality_gate({"pr_auc": 0.45}, {"pr_auc": 0.43}, 0.01)',
        [['Turun terlalu banyak', 'quality_gate({"pr_auc": 0.45}, {"pr_auc": 0.43}, 0.01)', '1'], ['Turun sedikit', 'quality_gate({"pr_auc": 0.45}, {"pr_auc": 0.445}, 0.01)', '0'], ['Metrik hilang', 'quality_gate({"pr_auc": 0.45}, {}, 0.01)', '1'], ['Membaik', 'quality_gate({"pr_auc": 0.45}, {"pr_auc": 0.5}, 0.01)', '0']],
        ['Periksa metrik yang hilang lebih dulu. Gate yang diam saat datanya kosong tidak menjaga apa pun.'], `
if "pr_auc" not in baru:
    return 1
if lama["pr_auc"] - baru["pr_auc"] > batas_turun:
    return 1
return 0`),
    ],
  },

  'm38-s1': {
    demo: demo('psi-pertama', `
import numpy as np

# Porsi transaksi kecil, sedang, dan besar
saat_latih = np.array([0.50, 0.30, 0.20])
minggu_ini = np.array([0.48, 0.32, 0.20])
hari_raya = np.array([0.25, 0.30, 0.45])

def hitung_psi(sekarang):
    selisih = sekarang - saat_latih
    return (selisih * np.log(sekarang / saat_latih)).sum()

print("minggu ini -> PSI", round(hitung_psi(minggu_ini), 3))
print("hari raya  -> PSI", round(hitung_psi(hari_raya), 3))
`, 'Kebiasaan yang umum dipakai: di bawah 0,1 stabil, 0,1 sampai 0,25 perlu diperhatikan, dan di atasnya bergeser jauh. Hari raya jelas mengubah sebaran nilai transaksi.'),
    tasks: [
      task('c1', 'Hitung PSI', `<p>PSI membandingkan porsi setiap kelompok.</p><p class="formula">PSI = jumlah dari (sekarang − acuan) × ln(sekarang ÷ acuan)</p><p>Bulatkan 3 angka.</p>`,
        'psi(acuan, sekarang)', 'psi([0.5, 0.3, 0.2], [0.25, 0.3, 0.45])',
        [['Bergeser jauh', 'psi([0.5, 0.3, 0.2], [0.25, 0.3, 0.45])', '0.376'], ['Tidak berubah', 'psi([0.5, 0.5], [0.5, 0.5])', '0.0']],
        ['Logaritma alami: <code>math.log(s / a)</code>.'], `
jumlah = 0
for a, s in zip(acuan, sekarang):
    jumlah = jumlah + (s - a) * math.log(s / a)
return round(jumlah, 3)`, { top: 'import math' }),
      task('c2', 'Data Mentah Menjadi Porsi', 'Hitung porsi data di setiap rentang. Batas <code>[100, 500]</code> berarti tiga rentang: di bawah 100, 100 sampai di bawah 500, dan 500 ke atas.',
        'porsi_rentang(data, batas)', 'porsi_rentang([50, 100, 300, 900], [100, 500])',
        [['Tiga rentang', 'porsi_rentang([50, 100, 300, 900], [100, 500])', '[0.25, 0.5, 0.25]'], ['Rentang kosong', 'porsi_rentang([1, 2], [100])', '[1.0, 0.0]']],
        ['Nomor rentang sebuah nilai adalah banyaknya batas yang tidak melebihi nilai itu.'], `
jumlah = [0] * (len(batas) + 1)
for nilai in data:
    nomor = sum(1 for b in batas if nilai >= b)
    jumlah[nomor] = jumlah[nomor] + 1
return [n / len(data) for n in jumlah]`),
    ],
  },
  'm38-s2': {
    tasks: [
      task('c1', 'Deteksi Lonjakan', 'Kembalikan <code>True</code> jika jumlah fraud hari ini lebih dari rata-rata ditambah tiga simpangan baku <code>riwayat</code>. Pakai <code>np.std</code>.',
        'ada_lonjakan(hari_ini, riwayat)', 'ada_lonjakan(30, [10, 12, 11, 9])',
        [['Melonjak', 'ada_lonjakan(30, [10, 12, 11, 9])', 'True'], ['Masih wajar', 'ada_lonjakan(13, [10, 12, 11, 9])', 'False']],
        ['Batas: <code>np.mean(riwayat) + 3 * np.std(riwayat)</code>.'], `
batas = np.mean(riwayat) + 3 * np.std(riwayat)
return bool(hari_ini > batas)`, { top: NUMPY }),
    ],
  },
  'm38-s3': {
    tasks: [
      task('c1', 'Suntikkan Drift', 'Kembalikan DataFrame baru dengan <code>amount</code> dikali <code>pengali</code> untuk jenis transaksi tertentu saja. Data aslinya tidak boleh berubah.',
        'suntik_drift(data, jenis, pengali)', 'suntik_drift(contoh, "TRANSFER", 2)',
        [['Hanya transfer yang berubah', 'suntik_drift(contoh, "TRANSFER", 2)["amount"]', '[200, 50]'], ['Data asli tetap', '[suntik_drift(contoh, "TRANSFER", 2) is not None, contoh["amount"].tolist()]', '[True, [100, 50]]']],
        ['Salin datanya, lalu ubah dengan <code>hasil.loc[hasil["type"] == jenis, "amount"] *= pengali</code>.'], `
hasil = data.copy()
hasil.loc[hasil["type"] == jenis, "amount"] *= pengali
return hasil`, { top: `import pandas as pd

contoh = pd.DataFrame({"type": ["TRANSFER", "PAYMENT"], "amount": [100, 50]})` }),
      task('c2', 'Fitur Mana yang Bergeser?', 'Dari dictionary PSI setiap fitur, kembalikan dictionary status: <code>"stabil"</code> di bawah 0,1, <code>"perhatikan"</code> di bawah 0,25, dan <code>"bergeser"</code> selebihnya.',
        'status_drift(psi)', 'status_drift({"amount": 0.38, "jam": 0.02, "type": 0.1})',
        [['Tiga fitur', 'status_drift({"amount": 0.38, "jam": 0.02, "type": 0.1})', "{'amount': 'bergeser', 'jam': 'stabil', 'type': 'perhatikan'}"]],
        ['Pakai <code>if</code>, <code>elif</code>, dan <code>else</code> dari batas terkecil.'], `
hasil = {}
for nama, nilai in psi.items():
    if nilai < 0.1:
        hasil[nama] = "stabil"
    elif nilai < 0.25:
        hasil[nama] = "perhatikan"
    else:
        hasil[nama] = "bergeser"
return hasil`),
    ],
  },
  'm38-s5': {
    tasks: [
      task('c1', 'Uji Ambang pada Riwayat', 'Untuk setiap ambang, hitung berapa kali alarm berbunyi dan berapa yang benar-benar masalah. Kembalikan dictionary ambang → <code>(bunyi, benar)</code>.',
        'uji_ambang(nilai, masalah, ambang)', 'uji_ambang([5, 9, 12, 20], [0, 0, 0, 1], [8, 15])',
        [['Dua ambang', 'uji_ambang([5, 9, 12, 20], [0, 0, 0, 1], [8, 15])', '{8: (3, 1), 15: (1, 1)}']],
        ['Alarm berbunyi jika nilainya minimal sebesar ambang.'], `
hasil = {}
for batas in ambang:
    bunyi = 0
    benar = 0
    for angka, salah in zip(nilai, masalah):
        if angka >= batas:
            bunyi = bunyi + 1
            benar = benar + salah
    hasil[batas] = (bunyi, benar)
return hasil`),
      task('c2', 'Bunyikan Hanya Jika Bertahan', 'Kembalikan posisi (mulai dari 0) saat nilai sudah mencapai ambang selama <code>lama</code> pengukuran berturut-turut untuk pertama kalinya, atau <code>None</code>.',
        'alarm_bertahan(nilai, ambang, lama)', 'alarm_bertahan([9, 2, 9, 9, 9], 8, 3)',
        [['Lonjakan sesaat diabaikan', 'alarm_bertahan([9, 2, 9, 9, 9], 8, 3)', '4'], ['Tidak pernah bertahan', 'alarm_bertahan([9, 1, 9, 1], 8, 2)', 'None']],
        ['Simpan hitungan berturut-turut, dan kembalikan ke 0 saat nilainya di bawah ambang.'], `
berturut = 0
for posisi, angka in enumerate(nilai):
    berturut = berturut + 1 if angka >= ambang else 0
    if berturut == lama:
        return posisi
return None`),
    ],
  },
  'm38-s6': {
    tasks: [
      task('c1', 'Status Keseluruhan', 'Status model ditentukan oleh panel yang paling buruk. Urutannya: darurat, perhatikan, sehat. Kembalikan <code>(status, daftar panel dengan status itu)</code>.',
        'status_model(panel)', 'status_model({"skor": "sehat", "drift": "perhatikan", "alarm": "perhatikan"})',
        [['Dua panel perlu dilihat', 'status_model({"skor": "sehat", "drift": "perhatikan", "alarm": "perhatikan"})', "('perhatikan', ['drift', 'alarm'])"], ['Ada yang darurat', 'status_model({"skor": "darurat", "drift": "perhatikan"})', "('darurat', ['skor'])"]],
        ['Ulangi status dari yang terburuk, dan kembalikan yang pertama kali punya panel.'], `
for status in ["darurat", "perhatikan", "sehat"]:
    nama = [p for p, nilai in panel.items() if nilai == status]
    if nama:
        return (status, nama)`),
    ],
  },

  'm39-s1': {
    demo: demo('rag-sederhana', `
aturan = {
    "A1": "Transfer besar ke penerima baru harus ditahan",
    "A2": "Perubahan kata sandi harus dicatat",
    "A3": "Pembayaran tagihan rutin tidak perlu diperiksa",
}
pertanyaan = "apakah transfer ke penerima baru harus ditahan"

# 1. Cari dokumen yang paling cocok
kata = set(pertanyaan.split())
nilai = {}
for kode, isi in aturan.items():
    nilai[kode] = len(kata & set(isi.lower().split()))
terbaik = max(nilai, key=nilai.get)
print("Kecocokan:", nilai)

# 2. Susun perintah untuk model bahasa
print("\\nJawab hanya dari aturan berikut. Sebutkan nomornya.")
print(f"[{terbaik}] {aturan[terbaik]}")
print("Pertanyaan:", pertanyaan)
`, 'Pencariannya di sini hanya menghitung kata yang sama. Sistem sungguhan memakai embedding, tetapi alurnya serupa: cari dulu, lalu minta model menjawab dari yang ditemukan.'),
    tasks: [
      task('c1', 'Cari Dokumen yang Cocok', 'Kembalikan kode dokumen yang paling banyak punya kata yang sama dengan pertanyaan. Abaikan huruf besar dan kecil. Jika tidak ada kata yang sama sama sekali, kembalikan <code>None</code>.',
        'cari_dokumen(pertanyaan, dokumen)', 'cari_dokumen("Bagaimana aturan refund?", contoh)',
        [['Ditemukan', 'cari_dokumen("aturan refund pelanggan", contoh)', "'D2'"], ['Tidak ada yang cocok', 'cari_dokumen("cuaca hari ini", contoh)', 'None']],
        ['Ubah keduanya menjadi <code>set</code> kata, lalu hitung irisannya.'], `
kata = set(pertanyaan.lower().split())
terbaik = None
terbanyak = 0
for kode, isi in dokumen.items():
    cocok = len(kata & set(isi.lower().split()))
    if cocok > terbanyak:
        terbaik = kode
        terbanyak = cocok
return terbaik`, { top: `contoh = {"D1": "Jam kerja kantor cabang",
          "D2": "Aturan refund untuk pelanggan"}` }),
    ],
  },
  'm39-s2': {
    tasks: [
      task('c1', 'Samarkan Sebelum Dikirim', 'Kembalikan dictionary baru: kolom di <code>dilarang</code> dihapus, kolom di <code>disamarkan</code> diganti <code>"***"</code> ditambah 4 karakter terakhirnya, dan sisanya tetap.',
        'samarkan(data, dilarang, disamarkan)', 'samarkan({"nama": "Ani", "rekening": "12345678", "jumlah": 50}, ["nama"], ["rekening"])',
        [['Nama hilang, rekening tersamar', 'samarkan({"nama": "Ani", "rekening": "12345678", "jumlah": 50}, ["nama"], ["rekening"])', "{'rekening': '***5678', 'jumlah': 50}"], ['Tidak ada yang sensitif', 'samarkan({"jumlah": 5}, ["nama"], [])', "{'jumlah': 5}"]],
        ['Empat karakter terakhir: <code>str(nilai)[-4:]</code>.'], `
hasil = {}
for kolom, nilai in data.items():
    if kolom in dilarang:
        continue
    if kolom in disamarkan:
        nilai = "***" + str(nilai)[-4:]
    hasil[kolom] = nilai
return hasil`),
    ],
  },
  'm39-s3': {
    tasks: [
      task('c1', 'Periksa Jawaban Terstruktur', 'Model diminta menjawab dengan JSON berisi <code>ringkasan</code>, <code>tanda</code>, dan <code>data_kurang</code>. Kembalikan <code>"sah"</code>, <code>"bukan JSON"</code>, atau <code>"kurang: ..."</code> dengan nama kunci pertama yang hilang.',
        'periksa_jawaban(teks)', "periksa_jawaban('{\"ringkasan\": \"a\", \"tanda\": [], \"data_kurang\": []}')",
        [['Lengkap', "periksa_jawaban('{\"ringkasan\": \"a\", \"tanda\": [], \"data_kurang\": []}')", "'sah'"], ['Bukan JSON', 'periksa_jawaban("Baik, ini ringkasannya")', "'bukan JSON'"], ['Kunci hilang', "periksa_jawaban('{\"ringkasan\": \"a\", \"data_kurang\": []}')", "'kurang: tanda'"]],
        ['<code>json.loads(teks)</code> menimbulkan <code>json.JSONDecodeError</code> jika formatnya salah.'], `
try:
    isi = json.loads(teks)
except json.JSONDecodeError:
    return "bukan JSON"
for kunci in ["ringkasan", "tanda", "data_kurang"]:
    if kunci not in isi:
        return f"kurang: {kunci}"
return "sah"`, { top: 'import json' }),
      task('c2', 'Angka yang Dikarang', 'Kembalikan daftar angka di ringkasan yang tidak ada di kasus aslinya, sesuai urutan muncul.',
        'angka_karangan(kasus, ringkasan)', 'angka_karangan("Transfer 500 pukul 23", "Transfer 500 sebanyak 7 kali")',
        [['Angka 7 tidak ada sumbernya', 'angka_karangan("Transfer 500 pukul 23", "Transfer 500 sebanyak 7 kali")', "['7']"], ['Semua berdasar', 'angka_karangan("Transfer 500 pukul 23", "Pukul 23 ada transfer 500")', '[]']],
        ['Ambil semua angka dengan <code>re.findall(r"\\d+", teks)</code>.'], `
sumber = re.findall(r"\\d+", kasus)
hasil = []
for angka in re.findall(r"\\d+", ringkasan):
    if angka not in sumber:
        hasil.append(angka)
return hasil`, { top: 'import re' }),
    ],
  },
  'm39-s5': {
    tasks: [
      task('c1', 'Bandingkan Dua Versi Prompt', 'Setiap versi punya hasil per kasus: benar atau salah. Kembalikan <code>(membaik, memburuk)</code>, dua daftar nama kasus yang berubah.',
        'bandingkan_versi(lama, baru)', 'bandingkan_versi({"k1": True, "k2": False}, {"k1": False, "k2": True})',
        [['Satu naik, satu turun', 'bandingkan_versi({"k1": True, "k2": False, "k3": True}, {"k1": False, "k2": True, "k3": True})', "(['k2'], ['k1'])"], ['Tidak ada perubahan', 'bandingkan_versi({"k1": True}, {"k1": True})', '([], [])']],
        ['Membaik: dulu salah, sekarang benar.'], `
membaik = []
memburuk = []
for kasus in lama:
    if not lama[kasus] and baru[kasus]:
        membaik.append(kasus)
    if lama[kasus] and not baru[kasus]:
        memburuk.append(kasus)
return (membaik, memburuk)`),
    ],
  },
  'm39-s6': {
    tasks: [
      task('c1', 'Asisten yang Berani Bilang Tidak Tahu', 'Hitung kemiripan TF-IDF pertanyaan dengan setiap aturan. Jika kemiripan tertinggi minimal 0,2, kembalikan kode aturannya. Jika tidak, kembalikan <code>"tidak ditemukan"</code>.',
        'jawab(pertanyaan)', 'jawab("kapan transfer ke penerima baru ditahan")',
        [['Ada aturannya', 'jawab("kapan transfer ke penerima baru ditahan")', "'A1'"], ['Aturan lain', 'jawab("apakah tagihan rutin perlu diperiksa")', "'A3'"], ['Di luar aturan', 'jawab("berapa gaji manajer")', "'tidak ditemukan'"]],
        ['Latih <code>TfidfVectorizer()</code> pada isi aturan, lalu <code>transform([pertanyaan])</code>.', '<code>cosine_similarity(vektor_tanya, vektor_aturan)[0]</code> memberi satu nilai untuk setiap aturan.'], `
alat = TfidfVectorizer()
vektor_aturan = alat.fit_transform(aturan.values())
nilai = cosine_similarity(alat.transform([pertanyaan]), vektor_aturan)[0]
if nilai.max() < 0.2:
    return "tidak ditemukan"
return list(aturan)[nilai.argmax()]`, { top: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

aturan = {
    "A1": "Transfer besar ke penerima baru harus ditahan",
    "A2": "Perubahan kata sandi harus dicatat",
    "A3": "Pembayaran tagihan rutin tidak perlu diperiksa",
}` }),
    ],
  },

  'm40-s2': {
    tasks: [
      task('c1', 'Nilai Bersih Tiga Skenario', 'Setiap skenario berisi <code>(dicegah, biaya_layanan, biaya_salah_tuduh)</code>. Kembalikan nilai bersih setiap skenario dan nama skenario yang merugi, sebagai <code>(nilai, merugi)</code>.',
        'nilai_bersih(skenario)', 'nilai_bersih({"wajar": (500, 80, 120), "buruk": (150, 80, 120)})',
        [['Satu skenario merugi', 'nilai_bersih({"wajar": (500, 80, 120), "buruk": (150, 80, 120)})', "({'wajar': 300, 'buruk': -50}, ['buruk'])"]],
        ['Nilai bersih: dicegah dikurangi kedua biaya.'], `
nilai = {}
for nama, (dicegah, layanan, salah) in skenario.items():
    nilai[nama] = dicegah - layanan - salah
merugi = [nama for nama in nilai if nilai[nama] < 0]
return (nilai, merugi)`),
    ],
  },
  'm40-s3': {
    tasks: [
      task('c1', 'Periksa Kontrak Antarbagian', 'Bagian pertama mengirim data, bagian kedua mengharapkan kolom dan jenis tertentu. Kembalikan daftar masalah: <code>"nama: hilang"</code> atau <code>"nama: jenis salah"</code>.',
        'masalah_kontrak(dikirim, diharapkan)', 'masalah_kontrak({"skor": "0.9"}, {"skor": float, "id": str})',
        [['Jenis salah dan kolom hilang', 'masalah_kontrak({"skor": "0.9"}, {"skor": float, "id": str})', "['skor: jenis salah', 'id: hilang']"], ['Cocok', 'masalah_kontrak({"id": "T1"}, {"id": str})', '[]']],
        ['Periksa jenisnya dengan <code>isinstance(dikirim[nama], jenis)</code>.'], `
masalah = []
for nama, jenis in diharapkan.items():
    if nama not in dikirim:
        masalah.append(f"{nama}: hilang")
    elif not isinstance(dikirim[nama], jenis):
        masalah.append(f"{nama}: jenis salah")
return masalah`),
    ],
  },
  'm40-s5': {
    tasks: [
      quiz('g1', 'Batch atau Real-Time', 'Transaksi harus diputuskan sebelum uang berpindah. Mana yang cocok?', ['Batch setiap malam', 'Real-time, dengan jawaban di bawah satu detik', 'Batch mingguan', 'Pemeriksaan manual untuk semuanya'], 1, 'Batch malam hari baru menemukan fraud setelah uangnya hilang. Batch tetap berguna untuk melatih ulang model.'),
      quiz('g2', 'Fitur yang Berat', 'Fitur "jumlah transaksi 30 hari terakhir" terlalu lambat dihitung saat transaksi datang. Solusi yang umum?', ['Menghapus fiturnya', 'Menghitungnya lebih dulu dan menyimpannya di feature store', 'Menunggu saja', 'Memakai model lebih besar'], 1, 'Nilainya diperbarui di belakang layar, dan saat transaksi datang tinggal diambil.'),
      quiz('g3', 'Saat Model Tidak Menjawab', 'Layanan model mati selama 5 menit. Rancangan yang baik melakukan apa?', ['Menolak semua transaksi', 'Beralih ke aturan sederhana dan mencatat transaksi untuk diperiksa nanti', 'Meloloskan semuanya diam-diam', 'Mematikan aplikasi'], 1, 'Layanan tetap berjalan dengan perlindungan minimal, dan tidak ada yang hilang dari catatan.'),
    ],
  },
};
