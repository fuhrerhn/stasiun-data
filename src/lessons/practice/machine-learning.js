// Contoh dan soal kode Machine Learning Klasik (minggu 9 sampai 16).
// Soal model memakai transactions.csv: 4.000 transaksi buatan dengan kolom seperti PaySim.
import { demo, task } from './task.js';

const NUMPY = 'import numpy as np';
const PANDAS = 'import pandas as pd';
// Transaksi kecil yang hasilnya bisa dihitung dengan tangan.
const SMALL = `import pandas as pd

contoh = pd.DataFrame({
    "step":    [1, 2, 3, 4, 5, 6],
    "type":    ["TRANSFER", "PAYMENT", "CASH_OUT", "PAYMENT", "TRANSFER", "CASH_OUT"],
    "amount":  [900, 50, 700, 30, 100, 80],
    "isFraud": [1, 0, 1, 0, 0, 0],
})`;
// Data latih dan uji siap pakai, dibagi menurut waktu.
const SPLIT = `import pandas as pd

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]).astype(int)
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]).astype(int)
fitur = ["dikuras", "berisiko", "amount"]

latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]`;

export default {
  'm9-s1': {
    demo: demo('bagi-menurut-waktu', `
import pandas as pd

data = pd.read_csv("transactions.csv")
data = data.sort_values("step")

# 70% transaksi pertama untuk belajar, sisanya untuk ujian
batas = int(len(data) * 0.7)
latih = data.iloc[:batas]
uji = data.iloc[batas:]

jam_akhir = latih["step"].max()
jam_mulai = uji["step"].min()
print("Latih:", len(latih), "transaksi, sampai jam", jam_akhir)
print("Uji  :", len(uji), "transaksi, mulai jam", jam_mulai)
persen = uji["isFraud"].mean() * 100
print("Fraud di data uji:", round(persen, 2), "%")
`, 'Data uji selalu berada setelah data latih, sama seperti keadaan sebenarnya. File ini buatan dan fraud-nya sengaja diperbanyak. Di PaySim, fraud hanya sekitar 0,13%.'),
    tasks: [
      task('c1', 'Bagi Data menurut Waktu', 'Urutkan data menurut <code>step</code>, lalu bagi: bagian awal sebesar <code>porsi</code> untuk latih, sisanya untuk uji. Kembalikan <code>(latih, uji)</code>.',
        'bagi_waktu(data, porsi)', 'bagi_waktu(contoh, 0.5)',
        [['Isi data latih', 'bagi_waktu(contoh, 0.5)[0]["step"]', '[1, 2, 3]'], ['Isi data uji', 'bagi_waktu(contoh, 0.5)[1]["step"]', '[4, 5, 6]'], ['Data yang belum urut', 'bagi_waktu(contoh.iloc[::-1], 0.5)[0]["step"]', '[1, 2, 3]']],
        ['Urutkan dengan <code>sort_values("step")</code>.', 'Titik potong: <code>int(len(data) * porsi)</code>, lalu pakai <code>iloc</code>.'], `
urut = data.sort_values("step")
batas = int(len(urut) * porsi)
return urut.iloc[:batas], urut.iloc[batas:]`, { top: SMALL }),
      task('c2', 'Skor Baseline', 'Baseline paling sederhana selalu menebak kelas yang paling sering. Hitung accuracy-nya dari daftar label 0 dan 1.',
        'akurasi_baseline(label)', 'akurasi_baseline([0, 0, 0, 1])',
        [['Satu fraud dari empat', 'akurasi_baseline([0, 0, 0, 1])', '0.75'], ['Fraud lebih banyak', 'akurasi_baseline([1, 1, 0])', '2 / 3'], ['Fraud 0,1%', 'akurasi_baseline([1] + [0] * 999)', '0.999']],
        ['Hitung jumlah 1 dengan <code>sum(label)</code>. Sisanya adalah 0.', 'Ambil yang terbesar dengan <code>max()</code>, lalu bagi dengan jumlah data.'], `
jumlah_satu = sum(label)
jumlah_nol = len(label) - jumlah_satu
return max(jumlah_satu, jumlah_nol) / len(label)`),
      task('c3', 'Kolom yang Boleh Dipakai', 'Setiap kolom punya keterangan kapan nilainya diketahui: <code>"sebelum"</code> atau <code>"sesudah"</code> keputusan. Kembalikan daftar kolom yang boleh dipakai model.',
        'kolom_aman(kolom)', 'kolom_aman({"amount": "sebelum", "chargeback": "sesudah"})',
        [['Satu aman, satu bocor', 'kolom_aman({"amount": "sebelum", "chargeback": "sesudah"})', "['amount']"], ['Urutan tetap', 'kolom_aman({"type": "sebelum", "saldo_akhir": "sesudah", "jam": "sebelum"})', "['type', 'jam']"]],
        ['Ulangi dengan <code>for nama, waktu in kolom.items()</code>.', 'Tambahkan nama ke daftar hanya jika <code>waktu == "sebelum"</code>.'], `
aman = []
for nama, waktu in kolom.items():
    if waktu == "sebelum":
        aman.append(nama)
return aman`),
    ],
  },

  'm9-s2': {
    tasks: [
      task('c1', 'Hitung Total Biayanya', 'Hitung total biaya dari jumlah fraud yang lolos dan jumlah transaksi normal yang salah diblokir, beserta biaya masing-masing.',
        'total_biaya(lolos, salah_blokir, biaya_lolos, biaya_salah)', 'total_biaya(10, 200, 1_000_000, 50_000)',
        [['Dua jenis kesalahan', 'total_biaya(10, 200, 1_000_000, 50_000)', '20_000_000'], ['Tanpa kesalahan', 'total_biaya(0, 0, 1_000_000, 50_000)', '0']],
        ['Kalikan setiap jumlah dengan biayanya, lalu jumlahkan.'], `
return lolos * biaya_lolos + salah_blokir * biaya_salah`),
    ],
  },

  'm9-s3': {
    demo: demo('baseline-dan-logistik', `
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score

data = pd.read_csv("transactions.csv")
berisiko = data["type"].isin(["TRANSFER", "CASH_OUT"])
dikuras = data["amount"] >= data["oldbalanceOrg"]
data["curiga"] = (berisiko & dikuras) * 1
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

for model in [DummyClassifier(), LogisticRegression()]:
    model.fit(latih[["curiga"]], latih["isFraud"])
    tebakan = model.predict(uji[["curiga"]])
    benar = accuracy_score(uji["isFraud"], tebakan)
    tertangkap = recall_score(uji["isFraud"], tebakan)
    nama = type(model).__name__
    print(nama)
    print("  accuracy", round(benar, 3))
    print("  recall  ", round(tertangkap, 3))
`, 'Accuracy keduanya sama-sama tinggi, padahal DummyClassifier tidak menangkap satu fraud pun. Recall menunjukkan perbedaannya. Itulah alasan baseline selalu dibandingkan dengan lebih dari satu metrik.'),
    tasks: [
      task('c1', 'Accuracy, Precision, Recall', 'Hitung ketiganya dari label sebenarnya dan tebakan. Kembalikan dictionary, dibulatkan 3 angka. Jika pembaginya nol, hasilnya 0.',
        'ukur(label, tebakan)', 'ukur([1, 1, 0, 0, 0], [1, 0, 1, 0, 0])',
        [['Satu benar, satu salah tuduh', 'ukur([1, 1, 0, 0, 0], [1, 0, 1, 0, 0])', "{'accuracy': 0.6, 'precision': 0.5, 'recall': 0.5}"], ['Selalu menebak normal', 'ukur([1, 0, 0, 0], [0, 0, 0, 0])', "{'accuracy': 0.75, 'precision': 0, 'recall': 0}"], ['Semua benar', 'ukur([1, 0], [1, 0])', "{'accuracy': 1.0, 'precision': 1.0, 'recall': 1.0}"]],
        ['Hitung empat hal dengan perulangan: benar tertangkap, salah tuduh, lolos, dan jumlah yang tepat.', 'Precision: <code>tertangkap / (tertangkap + salah_tuduh)</code>. Recall: <code>tertangkap / (tertangkap + lolos)</code>.'], `
tertangkap = salah_tuduh = lolos = tepat = 0
for asli, tebak in zip(label, tebakan):
    if asli == tebak:
        tepat = tepat + 1
    if asli == 1 and tebak == 1:
        tertangkap = tertangkap + 1
    if asli == 0 and tebak == 1:
        salah_tuduh = salah_tuduh + 1
    if asli == 1 and tebak == 0:
        lolos = lolos + 1
ditandai = tertangkap + salah_tuduh
fraud = tertangkap + lolos
return {
    "accuracy": round(tepat / len(label), 3),
    "precision": round(tertangkap / ditandai, 3) if ditandai else 0,
    "recall": round(tertangkap / fraud, 3) if fraud else 0,
}`),
      task('c2', 'Latih dan Nilai Model Apa Pun', 'Latih <code>model</code> dengan data latih, ambil peluang fraud untuk data uji, lalu kembalikan PR-AUC-nya. Data dan daftar <code>fitur</code> sudah disiapkan.',
        'nilai_model(model)', 'nilai_model(LogisticRegression())',
        [['Dummy sama dengan proporsi fraud', 'abs(nilai_model(DummyClassifier()) - uji["isFraud"].mean()) < 0.001', 'True'], ['Logistik mengalahkan dummy', 'nilai_model(LogisticRegression()) > nilai_model(DummyClassifier()) + 0.1', 'True']],
        ['Latih dengan <code>model.fit(latih[fitur], latih["isFraud"])</code>.', 'Peluang fraud ada di kolom kedua: <code>model.predict_proba(uji[fitur])[:, 1]</code>. Nilai dengan <code>average_precision_score</code>.'], `
model.fit(latih[fitur], latih["isFraud"])
peluang = model.predict_proba(uji[fitur])[:, 1]
return average_precision_score(uji["isFraud"], peluang)`, { top: `${SPLIT}

from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score` }),
    ],
  },

  'm9-s5': {
    demo: demo('pipeline-pertama', `
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# Dua fitur. Satu nilai di baris ketiga kosong.
X = np.array([[1, 200], [2, 180], [3, np.nan], [8, 900], [9, 950]])
y = np.array([0, 0, 0, 1, 1])

model = make_pipeline(
    SimpleImputer(strategy="median"),   # 1. isi yang kosong
    StandardScaler(),                   # 2. samakan skala
    LogisticRegression(),               # 3. belajar
)
model.fit(X, y)
print(model.predict([[2, np.nan], [9, 920]]))
`, 'Satu <code>fit</code> menjalankan tiga langkah berurutan. Saat memprediksi, nilai kosong diisi dengan median dari data latih, bukan dari data baru.'),
    tasks: [
      task('c1', 'Isi Kosong tanpa Bocor', 'Kembalikan daftar nilai <code>uji</code> dengan nilai kosong diisi median dari <code>latih</code>. Median data uji tidak boleh dipakai.',
        'isi_kosong(latih, uji)', 'isi_kosong([1, 2, 9], [5, None])',
        [['Median latih adalah 2', 'isi_kosong([1, 2, 9], [5, None])', '[5, 2]'], ['Data uji jauh lebih besar', 'isi_kosong([1, 3], [100, None, 200])', '[100, 2, 200]']],
        ['Ubah ke Series: <code>pd.Series(latih).median()</code>.', 'Lalu <code>pd.Series(uji).fillna(median).tolist()</code>.'], `
median = pd.Series(latih).median()
return pd.Series(uji).fillna(median).tolist()`, { top: PANDAS }),
      task('c2', 'Susun Pipeline', 'Kembalikan pipeline berisi <code>SimpleImputer</code> dengan median, <code>StandardScaler</code>, lalu <code>LogisticRegression</code>.',
        'buat_pipeline()', 'buat_pipeline()',
        [['Urutan langkah', '[type(langkah).__name__ for nama, langkah in buat_pipeline().steps]', "['SimpleImputer', 'StandardScaler', 'LogisticRegression']"], ['Bisa menerima nilai kosong', 'buat_pipeline().fit(X, y).predict([[1, np.nan], [9, 9]])', '[0, 1]'], ['Memakai median', 'buat_pipeline().steps[0][1].strategy', "'median'"]],
        ['Pakai <code>make_pipeline(langkah_1, langkah_2, langkah_3)</code>.', 'Imputer dibuat dengan <code>SimpleImputer(strategy="median")</code>.'], `
return make_pipeline(
    SimpleImputer(strategy="median"),
    StandardScaler(),
    LogisticRegression(),
)`, { top: `import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X = np.array([[1, 1], [2, np.nan], [8, 9], [9, 8]])
y = np.array([0, 0, 1, 1])` }),
    ],
  },

  'm9-s6': {
    demo: demo('kenali-transaksi', `
import pandas as pd

data = pd.read_csv("transactions.csv")
print(data.shape)
print(data.head(3))

ringkas = data.groupby("type")["isFraud"].agg(["size", "sum"])
print(ringkas)
`, 'Fraud hanya muncul di TRANSFER dan CASH_OUT. Pola yang sama akan kamu temukan di PaySim. File latihan ini jauh lebih kecil, jadi pakai untuk melatih kodenya, lalu jalankan di PaySim yang sebenarnya.'),
    tasks: [
      task('c1', 'Persentase Fraud per Jenis', 'Kembalikan dictionary berisi persentase fraud untuk setiap jenis transaksi, dibulatkan 1 angka.',
        'fraud_per_jenis(data)', 'fraud_per_jenis(contoh)',
        [['Enam transaksi', 'fraud_per_jenis(contoh)', "{'CASH_OUT': 50.0, 'PAYMENT': 0.0, 'TRANSFER': 50.0}"], ['File latihan', 'fraud_per_jenis(pd.read_csv("transactions.csv"))["PAYMENT"]', '0.0']],
        ['<code>data.groupby("type")["isFraud"].mean()</code> memberi proporsinya.', 'Kali 100, bulatkan, lalu <code>.to_dict()</code>.'], `
persen = data.groupby("type")["isFraud"].mean() * 100
return persen.round(1).to_dict()`, { top: SMALL }),
      task('c2', 'Periksa Kualitas Data', `<p>Kembalikan dictionary berisi tiga hitungan:</p><ul><li><code>"kosong"</code>: jumlah sel yang kosong.</li><li><code>"ganda"</code>: jumlah baris yang sama persis dengan baris sebelumnya.</li><li><code>"negatif"</code>: jumlah <code>amount</code> di bawah nol.</li></ul>`,
        'periksa(data)', 'periksa(kotor)',
        [['Data kotor', 'periksa(kotor)', "{'kosong': 1, 'ganda': 1, 'negatif': 1}"], ['File latihan bersih', 'periksa(pd.read_csv("transactions.csv"))', "{'kosong': 0, 'ganda': 0, 'negatif': 0}"]],
        ['Kosong: <code>data.isna().sum().sum()</code>. Ganda: <code>data.duplicated().sum()</code>.', 'Negatif: <code>(data["amount"] &lt; 0).sum()</code>. Bungkus dengan <code>int()</code>.'], `
return {
    "kosong": int(data.isna().sum().sum()),
    "ganda": int(data.duplicated().sum()),
    "negatif": int((data["amount"] < 0).sum()),
}`, { top: `import pandas as pd

kotor = pd.DataFrame({"type": ["PAYMENT", "PAYMENT", None, "DEBIT"],
                      "amount": [50, 50, 20, -5]})` }),
      task('c3', 'Tandai Saldo yang Dikuras', 'Tambahkan kolom <code>dikuras</code> berisi 1 jika <code>amount</code> sama dengan atau lebih besar dari <code>oldbalanceOrg</code>, selain itu 0. Kembalikan persentase fraud di antara yang dikuras dan yang tidak, sebagai <code>(dikuras, tidak)</code>, dibulatkan 1 angka.',
        'fraud_saat_dikuras(data)', 'fraud_saat_dikuras(mini)',
        [['Empat transaksi', 'fraud_saat_dikuras(mini)', '(50.0, 0.0)'], ['File latihan: yang dikuras jauh lebih berisiko', '(lambda a, b: a > 5 * b)(*fraud_saat_dikuras(pd.read_csv("transactions.csv")))', 'True']],
        ['Buat penanda: <code>dikuras = data["amount"] &gt;= data["oldbalanceOrg"]</code>.', 'Saring dengan <code>data[dikuras]</code> dan <code>data[~dikuras]</code>, lalu ambil rata-rata <code>isFraud</code>.'], `
dikuras = data["amount"] >= data["oldbalanceOrg"]
persen_dikuras = data[dikuras]["isFraud"].mean() * 100
persen_tidak = data[~dikuras]["isFraud"].mean() * 100
return (round(persen_dikuras, 1), round(persen_tidak, 1))`, { top: `import pandas as pd

mini = pd.DataFrame({"amount": [100, 80, 30, 10],
                     "oldbalanceOrg": [100, 80, 90, 50],
                     "isFraud": [1, 0, 0, 0]})` }),
    ],
  },

  'm10-s1': {
    demo: demo('menuruni-bukit', `
# Mencari kemiringan w yang paling cocok untuk y = w * x
x = [1, 2, 3]
y = [2, 4, 6]      # jawabannya jelas: w = 2

w = 0.0            # mulai dari tebakan sembarang
langkah = 0.05     # learning rate

for putaran in range(1, 9):
    gradient = 0
    for nilai_x, nilai_y in zip(x, y):
        kesalahan = w * nilai_x - nilai_y
        gradient = gradient + 2 * kesalahan * nilai_x / len(x)
    w = w - langkah * gradient
    print("Putaran", putaran, "w =", round(w, 3))
`, 'Langkah pertama besar karena tebakannya masih jauh. Semakin dekat ke 2, langkahnya semakin kecil dengan sendirinya. Coba ubah <code>langkah</code> menjadi 0.25 dan lihat nilainya melompat menjauh.'),
    tasks: [
      task('c1', 'Dot Product', 'Kalikan pasangan angka di posisi yang sama, lalu jumlahkan semuanya.',
        'dot(a, b)', 'dot([2, 3], [4, 1])',
        [['Dua angka', 'dot([2, 3], [4, 1])', '11'], ['Tegak lurus', 'dot([1, 0], [0, 5])', '0'], ['Tiga angka', 'dot([1, 2, 3], [1, 2, 3])', '14']],
        ['Ulangi pasangannya dengan <code>zip(a, b)</code>.', 'Tambahkan <code>angka_a * angka_b</code> ke jumlahnya.'], `
jumlah = 0
for angka_a, angka_b in zip(a, b):
    jumlah = jumlah + angka_a * angka_b
return jumlah`),
      task('c2', 'Hitung MSE', 'Untuk garis <code>perkiraan = w * x</code>, hitung rata-rata kuadrat kesalahannya. Bulatkan 4 angka.',
        'mse(x, y, w)', 'mse([1, 2, 3], [2, 4, 6], 1)',
        [['Kemiringan kurang', 'mse([1, 2, 3], [2, 4, 6], 1)', '4.6667'], ['Tepat', 'mse([1, 2, 3], [2, 4, 6], 2)', '0.0'], ['Kemiringan berlebih', 'mse([1, 2, 3], [2, 4, 6], 3)', '4.6667']],
        ['Kesalahan satu titik: <code>w * nilai_x - nilai_y</code>.', 'Kuadratkan, jumlahkan, lalu bagi dengan jumlah titik.'], `
jumlah = 0
for nilai_x, nilai_y in zip(x, y):
    jumlah = jumlah + (w * nilai_x - nilai_y) ** 2
return round(jumlah / len(x), 4)`),
      task('c3', 'Arah Turunnya', `<p>Gradient memberi tahu apakah <code>w</code> perlu dinaikkan atau diturunkan.</p><p class="formula">gradient = 2 ÷ n × jumlah( (w × x − y) × x )</p><p>Kembalikan gradient, dibulatkan 4 angka. Nilai negatif berarti <code>w</code> perlu dinaikkan.</p>`,
        'gradient(x, y, w)', 'gradient([1, 2, 3], [2, 4, 6], 1)',
        [['w terlalu kecil', 'gradient([1, 2, 3], [2, 4, 6], 1)', '-9.3333'], ['w sudah tepat', 'gradient([1, 2, 3], [2, 4, 6], 2)', '0.0'], ['w terlalu besar', 'gradient([1, 2, 3], [2, 4, 6], 3)', '9.3333']],
        ['Bentuknya mirip MSE, tetapi kesalahannya dikali <code>nilai_x</code>, bukan dikuadratkan.'], `
jumlah = 0
for nilai_x, nilai_y in zip(x, y):
    kesalahan = w * nilai_x - nilai_y
    jumlah = jumlah + kesalahan * nilai_x
return round(2 * jumlah / len(x), 4)`),
    ],
  },

  'm10-s3': {
    demo: demo('gradient-descent-numpy', `
import numpy as np

# Kolom pertama selalu 1, untuk titik awal garis
X = np.array([[1, 0], [1, 1], [1, 2], [1, 3]])
y = np.array([1, 3, 5, 7])          # y = 1 + 2x

w = np.zeros(2)                     # mulai dari [0, 0]
for putaran in range(2000):
    kesalahan = X @ w - y           # @ adalah perkalian matriks
    gradient = 2 / len(y) * X.T @ kesalahan
    w = w - 0.05 * gradient

print("Titik awal dan kemiringan:", w.round(3))
`, 'Program tidak diberi tahu rumusnya, tetapi menemukan 1 dan 2 hanya dengan memperbaiki kesalahan sedikit demi sedikit.'),
    tasks: [
      task('c1', 'Satu Langkah Pembaruan', 'Lakukan satu kali pembaruan: hitung kesalahan, hitung gradient, lalu geser <code>w</code>. Kembalikan <code>w</code> yang baru.',
        'satu_langkah(X, y, w, learning_rate)', 'satu_langkah(X, y, np.array([1.0]), 0.1)',
        [['Dari 1 menuju 2', 'satu_langkah(X, y, np.array([1.0]), 0.1).round(4)', '[1.9333]'], ['Sudah tepat', 'satu_langkah(X, y, np.array([2.0]), 0.1)', '[2.0]']],
        ['Kesalahan: <code>X @ w - y</code>.', 'Gradient: <code>2 / len(y) * X.T @ kesalahan</code>. Kurangi <code>w</code> dengan learning rate kali gradient.'], `
kesalahan = X @ w - y
gradient = 2 / len(y) * X.T @ kesalahan
return w - learning_rate * gradient`, { top: `import numpy as np

X = np.array([[1], [2], [3]])
y = np.array([2, 4, 6])` }),
      task('c2', 'Latih sampai Selesai', 'Mulai dari <code>w</code> berisi nol, ulangi pembaruan sebanyak <code>iterasi</code>, lalu kembalikan <code>w</code> yang dibulatkan 2 angka.',
        'latih(X, y, learning_rate, iterasi)', 'latih(X, y, 0.05, 3000)',
        [['y = 1 + 2x', 'latih(X, y, 0.05, 3000)', '[1.0, 2.0]'], ['y = 4 - x', 'latih(X, np.array([4, 3, 2, 1]), 0.05, 3000)', '[4.0, -1.0]'], ['Tanpa iterasi', 'latih(X, y, 0.05, 0)', '[0.0, 0.0]']],
        ['Mulai dengan <code>w = np.zeros(X.shape[1])</code>.', 'Isi perulangannya sama dengan soal sebelumnya.'], `
w = np.zeros(X.shape[1])
for putaran in range(iterasi):
    kesalahan = X @ w - y
    gradient = 2 / len(y) * X.T @ kesalahan
    w = w - learning_rate * gradient
return w.round(2)`, { top: `import numpy as np

X = np.array([[1, 0], [1, 1], [1, 2], [1, 3]])
y = np.array([1, 3, 5, 7])` }),
      task('c3', 'Apakah Loss Turun?', 'Dari daftar loss setiap iterasi, kembalikan <code>"turun"</code> jika nilai terakhir lebih kecil dari yang pertama, <code>"meledak"</code> jika lebih besar, dan <code>"tetap"</code> jika sama.',
        'keadaan_loss(riwayat)', 'keadaan_loss([10, 4, 1])',
        [['Belajar dengan baik', 'keadaan_loss([10, 4, 1])', "'turun'"], ['Learning rate terlalu besar', 'keadaan_loss([10, 50, 900])', "'meledak'"], ['Learning rate nol', 'keadaan_loss([10, 10])', "'tetap'"]],
        ['Nilai pertama <code>riwayat[0]</code>, nilai terakhir <code>riwayat[-1]</code>.'], `
if riwayat[-1] < riwayat[0]:
    return "turun"
if riwayat[-1] > riwayat[0]:
    return "meledak"
return "tetap"`),
    ],
  },

  'm10-s5': {
    demo: demo('sigmoid-dan-loss', `
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for z in [-4, -1, 0, 1, 4]:
    print("z =", z, "-> peluang", round(sigmoid(z), 3))

# Transaksi ini fraud. Seberapa besar hukuman untuk tiap tebakan?
for peluang in [0.9, 0.5, 0.01]:
    hukuman = -math.log(peluang)
    print("menebak", peluang, "-> hukuman", round(hukuman, 2))
`, 'Angka berapa pun diubah menjadi peluang antara 0 dan 1. Hukuman untuk tebakan 0,01 jauh lebih besar, karena model sangat yakin pada jawaban yang salah.'),
    tasks: [
      task('c1', 'Tulis Sigmoid', 'Lengkapi <code>sigmoid(z)</code> dengan rumus 1 / (1 + e pangkat minus z). Bulatkan 4 angka.',
        'sigmoid(z)', 'sigmoid(0)',
        [['Tengah', 'sigmoid(0)', '0.5'], ['Positif', 'sigmoid(2)', '0.8808'], ['Negatif', 'sigmoid(-2)', '0.1192']],
        ['Pakai <code>math.exp(-z)</code> untuk e pangkat minus z.'], `
return round(1 / (1 + math.exp(-z)), 4)`, { top: 'import math' }),
      task('c2', 'Tulis Log Loss', `<p>Untuk setiap data, ambil peluang yang diberikan model pada jawaban yang benar. Kalau labelnya 1, pakai <code>p</code>. Kalau labelnya 0, pakai <code>1 - p</code>.</p><p>Log loss adalah rata-rata dari minus logaritma peluang itu. Bulatkan 4 angka.</p>`,
        'log_loss(label, peluang)', 'log_loss([1, 0], [0.9, 0.2])',
        [['Dua tebakan bagus', 'log_loss([1, 0], [0.9, 0.2])', '0.1643'], ['Ragu-ragu', 'log_loss([1, 0], [0.5, 0.5])', '0.6931'], ['Yakin tetapi salah', 'log_loss([1], [0.01])', '4.6052']],
        ['Tentukan <code>benar = p if y == 1 else 1 - p</code>.', 'Jumlahkan <code>-math.log(benar)</code>, lalu bagi dengan jumlah data.'], `
jumlah = 0
for y, p in zip(label, peluang):
    benar = p if y == 1 else 1 - p
    jumlah = jumlah - math.log(benar)
return round(jumlah / len(label), 4)`, { top: 'import math' }),
      task('c3', 'Dari Skor ke Keputusan', 'Hitung skor <code>z = awal + jumlah(koefisien × fitur)</code>, ubah dengan sigmoid, lalu kembalikan <code>True</code> jika peluangnya minimal <code>batas</code>.',
        'tandai(fitur, koefisien, awal, batas)', 'tandai([1, 2], [2, 1], -3, 0.5)',
        [['z = 1, peluang 0,73', 'tandai([1, 2], [2, 1], -3, 0.5)', 'True'], ['Batas lebih tinggi', 'tandai([1, 2], [2, 1], -3, 0.8)', 'False'], ['z = -3', 'tandai([0, 0], [2, 1], -3, 0.5)', 'False']],
        ['Hitung z dengan <code>zip(fitur, koefisien)</code>.', 'Bandingkan peluangnya dengan <code>&gt;= batas</code>.'], `
z = awal
for nilai, bobot in zip(fitur, koefisien):
    z = z + nilai * bobot
peluang = 1 / (1 + math.exp(-z))
return peluang >= batas`, { top: 'import math' }),
    ],
  },

  'm10-s6': {
    demo: demo('model-fraud-v1', `
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score

data = pd.read_csv("transactions.csv")
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
data["log_jumlah"] = np.log1p(data["amount"])
fitur = ["berisiko", "log_jumlah"]

latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]
model = LogisticRegression().fit(latih[fitur], latih["isFraud"])

peluang = model.predict_proba(uji[fitur])[:, 1]
skor = average_precision_score(uji["isFraud"], peluang)
print("Tebakan acak :", round(uji["isFraud"].mean(), 3))
print("PR-AUC v1    :", round(skor, 3))
for nama, nilai in zip(fitur, model.coef_[0]):
    print("Koefisien", nama, "=", round(nilai, 2))
`, 'Versi pertama hanya memakai dua fitur, tetapi sudah beberapa kali lebih baik daripada tebakan acak. Koefisien positif berarti fitur itu menaikkan kecurigaan. Versi berikutnya tinggal mengalahkan angka ini.'),
    tasks: [
      task('c1', 'Siapkan Dua Fitur', `<p>Kembalikan DataFrame baru berisi dua kolom:</p><ul><li><code>berisiko</code>: 1 untuk TRANSFER dan CASH_OUT, selain itu 0.</li><li><code>log_jumlah</code>: <code>np.log1p</code> dari <code>amount</code>, dibulatkan 2 angka.</li></ul>`,
        'siapkan_fitur(data)', 'siapkan_fitur(contoh)',
        [['Kolom berisiko', 'siapkan_fitur(contoh)["berisiko"]', '[1, 0, 1, 0, 1, 1]'], ['Logaritma', 'siapkan_fitur(contoh)["log_jumlah"].iloc[0]', '6.8'], ['Hanya dua kolom', 'list(siapkan_fitur(contoh).columns)', "['berisiko', 'log_jumlah']"]],
        ['Penanda jenis: <code>data["type"].isin([...]).astype(int)</code>.', 'Susun dengan <code>pd.DataFrame({"berisiko": ..., "log_jumlah": ...})</code>.'], `
return pd.DataFrame({
    "berisiko": data["type"].isin(["TRANSFER", "CASH_OUT"]).astype(int),
    "log_jumlah": np.log1p(data["amount"]).round(2),
})`, { top: `import numpy as np\n${SMALL}` }),
      task('c2', 'Kalahkan Versi Pertama', 'Latih <code>LogisticRegression</code> dengan <code>fitur</code> yang tersedia, termasuk <code>dikuras</code>. Kembalikan PR-AUC di data uji.',
        'pr_auc_v2()', 'pr_auc_v2()',
        [['Lebih baik daripada 0,25', 'pr_auc_v2() > 0.25', 'True'], ['Masih berupa peluang', '0 < pr_auc_v2() < 1', 'True']],
        ['Skala fitur jauh berbeda, jadi pakai <code>make_pipeline(StandardScaler(), LogisticRegression())</code>.', 'Peluang fraud: <code>predict_proba(uji[fitur])[:, 1]</code>.'], `
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(latih[fitur], latih["isFraud"])
peluang = model.predict_proba(uji[fitur])[:, 1]
return average_precision_score(uji["isFraud"], peluang)`, { top: `${SPLIT}

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler` }),
    ],
  },

  'm11-s1': {
    demo: demo('geser-batas', `
label = [1, 0, 1, 0, 0, 1, 0, 0]
skor = [0.95, 0.80, 0.70, 0.55, 0.40, 0.35, 0.20, 0.05]

for batas in [0.9, 0.6, 0.3]:
    ditandai = 0
    benar = 0
    for asli, nilai in zip(label, skor):
        if nilai >= batas:
            ditandai = ditandai + 1
            benar = benar + asli
    precision = round(benar / ditandai, 2)
    recall = round(benar / sum(label), 2)
    print("Batas", batas, "precision", precision, "recall", recall)
`, 'Batas yang longgar menangkap semua fraud, tetapi separuh alarmnya salah. Batas yang ketat hampir selalu benar, tetapi banyak fraud lolos. Kurva precision-recall menggambar semua pilihan ini sekaligus.'),
    tasks: [
      task('c1', 'Precision dan Recall di Satu Batas', 'Tandai data yang skornya minimal <code>batas</code>. Kembalikan <code>(precision, recall)</code>, dibulatkan 2 angka. Jika tidak ada yang ditandai, precision-nya 0.',
        'nilai_batas(label, skor, batas)', 'nilai_batas([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1], 0.75)',
        [['Batas 0,75', 'nilai_batas([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1], 0.75)', '(0.5, 0.5)'], ['Batas 0,5', 'nilai_batas([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1], 0.5)', '(0.67, 1.0)'], ['Tidak ada yang ditandai', 'nilai_batas([1, 0], [0.2, 0.1], 0.9)', '(0, 0.0)']],
        ['Hitung jumlah yang ditandai dan jumlah fraud di antaranya.', 'Recall selalu dibagi jumlah fraud: <code>sum(label)</code>.'], `
ditandai = 0
benar = 0
for asli, nilai in zip(label, skor):
    if nilai >= batas:
        ditandai = ditandai + 1
        benar = benar + asli
precision = round(benar / ditandai, 2) if ditandai else 0
return (precision, round(benar / sum(label), 2))`),
      task('c2', 'F1', `<p>F1 menggabungkan precision dan recall menjadi satu angka yang rendah jika salah satunya rendah.</p><p class="formula">F1 = 2 × precision × recall ÷ (precision + recall)</p><p>Bulatkan 3 angka. Jika keduanya 0, hasilnya 0.</p>`,
        'f1(precision, recall)', 'f1(0.5, 1.0)',
        [['Tidak seimbang', 'f1(0.5, 1.0)', '0.667'], ['Seimbang', 'f1(0.6, 0.6)', '0.6'], ['Keduanya nol', 'f1(0, 0)', '0']],
        ['Periksa pembaginya dulu: <code>if precision + recall == 0</code>.'], `
if precision + recall == 0:
    return 0
return round(2 * precision * recall / (precision + recall), 3)`),
      task('c3', 'Average Precision', `<p>PR-AUC sering dihitung sebagai average precision. Urutkan dari skor tertinggi. Setiap kali bertemu fraud, catat precision sampai titik itu. Hasilnya adalah rata-rata catatan tersebut.</p><p>Bulatkan 4 angka.</p>`,
        'average_precision(label, skor)', 'average_precision([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1])',
        [['Fraud di urutan 1 dan 3', 'average_precision([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1])', '0.8333'], ['Urutan sempurna', 'average_precision([0, 1, 1], [0.1, 0.9, 0.8])', '1.0'], ['Fraud paling bawah', 'average_precision([0, 0, 0, 1], [0.9, 0.8, 0.7, 0.1])', '0.25']],
        ['Urutkan pasangannya: <code>sorted(zip(skor, label), reverse=True)</code>.', 'Untuk contoh pertama: precision di urutan 1 adalah 1/1, di urutan 3 adalah 2/3.'], `
urut = sorted(zip(skor, label), reverse=True)
fraud_ditemukan = 0
catatan = []
for urutan, (nilai, asli) in enumerate(urut, start=1):
    if asli == 1:
        fraud_ditemukan = fraud_ditemukan + 1
        catatan.append(fraud_ditemukan / urutan)
return round(sum(catatan) / len(catatan), 4)`),
    ],
  },

  'm11-s3': {
    demo: demo('fold-waktu', `
import numpy as np
from sklearn.model_selection import TimeSeriesSplit

hari = np.arange(1, 13)     # 12 hari data
pembagi = TimeSeriesSplit(n_splits=3)

for nomor, (latih, uji) in enumerate(pembagi.split(hari), start=1):
    print("Putaran", nomor)
    print("  belajar dari hari", hari[latih].tolist())
    print("  diuji di hari    ", hari[uji].tolist())
`, 'Data latihnya bertambah panjang di setiap putaran, dan ujinya selalu di masa sesudahnya. KFold biasa akan mencampur hari-hari itu, sehingga model bisa mengintip masa depan.'),
    tasks: [
      task('c1', 'Buat Fold Waktu Sendiri', 'Bagi <code>n</code> data menjadi <code>banyak + 1</code> blok sama besar. Putaran pertama berlatih di blok 1 dan diuji di blok 2, putaran kedua berlatih di blok 1 sampai 2 dan diuji di blok 3, dan seterusnya. Kembalikan daftar <code>(akhir_latih, akhir_uji)</code>.',
        'fold_waktu(n, banyak)', 'fold_waktu(10, 4)',
        [['10 data, 4 putaran', 'fold_waktu(10, 4)', '[(2, 4), (4, 6), (6, 8), (8, 10)]'], ['12 data, 3 putaran', 'fold_waktu(12, 3)', '[(3, 6), (6, 9), (9, 12)]']],
        ['Ukuran blok: <code>n // (banyak + 1)</code>.', 'Di putaran ke-i, akhir latihnya <code>i * blok</code> dan akhir ujinya <code>(i + 1) * blok</code>.'], `
blok = n // (banyak + 1)
hasil = []
for i in range(1, banyak + 1):
    hasil.append((i * blok, (i + 1) * blok))
return hasil`),
      task('c2', 'Periksa Kebocoran Waktu', 'Kembalikan <code>True</code> jika semua waktu di data latih lebih awal daripada semua waktu di data uji.',
        'aman_menurut_waktu(waktu_latih, waktu_uji)', 'aman_menurut_waktu([1, 2, 3], [4, 5])',
        [['Berurutan', 'aman_menurut_waktu([1, 2, 3], [4, 5])', 'True'], ['Tercampur', 'aman_menurut_waktu([1, 5], [3, 6])', 'False'], ['Waktu yang sama', 'aman_menurut_waktu([1, 2], [2, 3])', 'False']],
        ['Cukup bandingkan waktu latih yang terakhir dengan waktu uji yang pertama.'], `
return max(waktu_latih) < min(waktu_uji)`),
      task('c3', 'Ringkas Skor Antarputaran', 'Kembalikan dictionary berisi <code>"rata"</code>, <code>"terendah"</code>, dan <code>"goyah"</code>. Skor disebut goyah jika nilai terendah kurang dari separuh rata-ratanya. Bulatkan rata-rata 3 angka.',
        'ringkas_skor(skor)', 'ringkas_skor([0.30, 0.31, 0.29, 0.30, 0.10])',
        [['Satu putaran jatuh', 'ringkas_skor([0.30, 0.31, 0.29, 0.30, 0.10])', "{'rata': 0.26, 'terendah': 0.1, 'goyah': True}"], ['Stabil', 'ringkas_skor([0.30, 0.32, 0.28])', "{'rata': 0.3, 'terendah': 0.28, 'goyah': False}"]],
        ['Rata-rata: <code>sum(skor) / len(skor)</code>.', 'Goyah: <code>min(skor) &lt; rata / 2</code>.'], `
rata = sum(skor) / len(skor)
terendah = min(skor)
return {"rata": round(rata, 3), "terendah": terendah, "goyah": terendah < rata / 2}`),
    ],
  },

  'm11-s5': {
    demo: demo('leakage-terlihat', `
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]) * 1
# Kolom ini baru terisi setelah tim selesai menyelidiki
data["akun_diblokir"] = data["isFraud"]

latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

for fitur in [["dikuras"], ["dikuras", "akun_diblokir"]]:
    model = LogisticRegression().fit(latih[fitur], latih["isFraud"])
    peluang = model.predict_proba(uji[fitur])[:, 1]
    skor = average_precision_score(uji["isFraud"], peluang)
    print(fitur, "-> PR-AUC", round(skor, 3))
`, 'Skor sempurna adalah tanda bahaya. Kolom <code>akun_diblokir</code> adalah akibat dari fraud, bukan petunjuk sebelum kejadian. Saat transaksi baru datang, isinya masih kosong.'),
    tasks: [
      task('c1', 'Samakan Skala dengan Benar', 'Ubah <code>uji</code> menjadi berapa simpangan baku dari rata-rata. Rata-rata dan simpangan bakunya harus berasal dari <code>latih</code>. Bulatkan 2 angka.',
        'samakan_skala(latih, uji)', 'samakan_skala([1, 3], [5])',
        [['Rata-rata 2, simpangan 1', 'samakan_skala([1, 3], [5])', '[3.0]'], ['Beberapa nilai', 'samakan_skala([10, 20], [15, 25])', '[0.0, 2.0]']],
        ['Rata-rata: <code>np.mean(latih)</code>. Simpangan: <code>np.std(latih)</code>.', 'Kurangi lalu bagi: <code>(np.array(uji) - rata) / simpangan</code>.'], `
rata = np.mean(latih)
simpangan = np.std(latih)
return ((np.array(uji) - rata) / simpangan).round(2)`, { top: NUMPY }),
      task('c2', 'Pelanggan di Dua Sisi', 'Kembalikan daftar pelanggan yang muncul di data latih dan data uji sekaligus, diurutkan.',
        'pelanggan_ganda(latih, uji)', 'pelanggan_ganda(["C1", "C2", "C2"], ["C2", "C3"])',
        [['Satu sama', 'pelanggan_ganda(["C1", "C2", "C2"], ["C2", "C3"])', "['C2']"], ['Tidak ada', 'pelanggan_ganda(["C1"], ["C9"])', '[]'], ['Beberapa', 'pelanggan_ganda(["C3", "C1"], ["C1", "C3"])', "['C1', 'C3']"]],
        ['Ubah keduanya menjadi <code>set</code>, lalu ambil irisannya dengan <code>&amp;</code>.', 'Bungkus dengan <code>sorted()</code>.'], `
return sorted(set(latih) & set(uji))`),
      task('c3', 'Fitur yang Terlalu Hebat', 'Kembalikan daftar kolom yang korelasi mutlaknya dengan <code>isFraud</code> di atas <code>batas</code>. Kolom <code>isFraud</code> sendiri tidak ikut.',
        'fitur_mencurigakan(data, batas)', 'fitur_mencurigakan(contoh, 0.95)',
        [['Kolom bocor', 'fitur_mencurigakan(contoh, 0.95)', "['akun_diblokir']"], ['Tidak ada yang lolos', 'fitur_mencurigakan(contoh, 1.5)', '[]']],
        ['Hitung <code>data.corr()["isFraud"].drop("isFraud").abs()</code>.', 'Saring yang di atas batas, lalu ambil <code>.index.tolist()</code>.'], `
korelasi = data.corr()["isFraud"].drop("isFraud").abs()
return korelasi[korelasi > batas].index.tolist()`, { top: `import pandas as pd

contoh = pd.DataFrame({"amount": [900, 50, 700, 30, 100, 800],
                       "akun_diblokir": [1, 0, 1, 0, 0, 0],
                       "isFraud": [1, 0, 1, 0, 0, 0]})` }),
    ],
  },

  'm11-s6': {
    demo: demo('baca-kesalahan', `
import pandas as pd

data = pd.read_csv("transactions.csv")
uji = data[data["step"] > 500].copy()

# Aturan sederhana: curigai saldo yang dikuras
berisiko = uji["type"].isin(["TRANSFER", "CASH_OUT"])
dikuras = uji["amount"] >= uji["oldbalanceOrg"]
uji["ditandai"] = berisiko & dikuras

lolos = uji[(uji["isFraud"] == 1) & ~uji["ditandai"]]
print("Fraud yang lolos:", len(lolos))
print(lolos[["step", "type", "amount", "oldbalanceOrg"]].head())
`, 'Semua fraud yang lolos hanya mengambil sebagian saldo. Dari sini muncul ide fitur baru: perbandingan jumlah transfer dengan saldo, atau seberapa sering rekening penerima mendapat kiriman.'),
    tasks: [
      task('c1', 'Kasus yang Lolos', 'Ambil transaksi fraud yang skornya di bawah <code>batas</code>, urutkan dari <code>amount</code> terbesar, lalu kembalikan daftar <code>id</code>-nya.',
        'fraud_lolos(data, batas)', 'fraud_lolos(hasil, 0.5)',
        [['Batas 0,5', 'fraud_lolos(hasil, 0.5)', "['T4', 'T2']"], ['Batas rendah', 'fraud_lolos(hasil, 0.05)', '[]']],
        ['Saring dengan dua syarat memakai <code>&amp;</code>, masing-masing di dalam kurung.', 'Urutkan dengan <code>sort_values("amount", ascending=False)</code>.'], `
lolos = data[(data["isFraud"] == 1) & (data["skor"] < batas)]
return lolos.sort_values("amount", ascending=False)["id"].tolist()`, { top: `import pandas as pd

hasil = pd.DataFrame({"id": ["T1", "T2", "T3", "T4", "T5"],
                      "type": ["TRANSFER", "CASH_OUT", "PAYMENT", "CASH_OUT", "TRANSFER"],
                      "amount": [900, 200, 50, 800, 300],
                      "isFraud": [1, 1, 0, 1, 0],
                      "skor": [0.9, 0.2, 0.1, 0.4, 0.7]})` }),
      task('c2', 'Kesalahan per Jenis', 'Hitung jumlah kesalahan per jenis transaksi, baik fraud yang lolos maupun yang salah tuduh, untuk satu <code>batas</code>. Kembalikan dictionary, hanya jenis yang punya kesalahan.',
        'kesalahan_per_jenis(data, batas)', 'kesalahan_per_jenis(hasil, 0.5)',
        [['Batas 0,5', 'kesalahan_per_jenis(hasil, 0.5)', "{'CASH_OUT': 2, 'TRANSFER': 1}"], ['Semua ditandai', 'kesalahan_per_jenis(hasil, 0)', "{'PAYMENT': 1, 'TRANSFER': 1}"]],
        ['Tebakan: <code>(data["skor"] &gt;= batas).astype(int)</code>. Salah jika berbeda dari <code>isFraud</code>.', 'Kelompokkan baris yang salah dengan <code>groupby("type").size().to_dict()</code>.'], `
tebakan = (data["skor"] >= batas).astype(int)
salah = data[tebakan != data["isFraud"]]
return salah.groupby("type").size().to_dict()`, { top: `import pandas as pd

hasil = pd.DataFrame({"id": ["T1", "T2", "T3", "T4", "T5"],
                      "type": ["TRANSFER", "CASH_OUT", "PAYMENT", "CASH_OUT", "TRANSFER"],
                      "amount": [900, 200, 50, 800, 300],
                      "isFraud": [1, 1, 0, 1, 0],
                      "skor": [0.9, 0.2, 0.1, 0.4, 0.7]})` }),
    ],
  },

  'm12-s1': {
    demo: demo('pohon-pertama', `
import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]) * 1
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
fitur = ["dikuras", "berisiko", "amount"]

pohon = DecisionTreeClassifier(max_depth=2, random_state=0)
pohon.fit(data[fitur], data["isFraud"])
print(export_text(pohon, feature_names=fitur, show_weights=True))
`, 'Baca dari kiri ke kanan. Setiap garis adalah satu pertanyaan. Angka di dalam kurung siku adalah jumlah transaksi normal dan jumlah fraud di ujung cabang itu.'),
    tasks: [
      task('c1', 'Hitung Gini', `<p>Gini mengukur seberapa campur isi sebuah cabang. Nilainya 0 jika semuanya sama.</p><p class="formula">Gini = 1 − (porsi kelas 0)² − (porsi kelas 1)²</p>`,
        'gini(label)', 'gini([1, 1, 0, 0])',
        [['Separuh-separuh', 'gini([1, 1, 0, 0])', '0.5'], ['Semua sama', 'gini([1, 1, 1])', '0.0'], ['Satu dari empat', 'gini([0, 0, 0, 1])', '0.375']],
        ['Porsi kelas 1: <code>sum(label) / len(label)</code>. Porsi kelas 0 adalah sisanya.'], `
satu = sum(label) / len(label)
nol = 1 - satu
return 1 - satu ** 2 - nol ** 2`),
      task('c2', 'Nilai Satu Pertanyaan', 'Sebuah pertanyaan membagi data menjadi sisi kiri dan kanan. Hitung Gini gabungannya: Gini setiap sisi dikali porsi datanya, lalu dijumlahkan.',
        'gini_pisah(kiri, kanan)', 'gini_pisah([0, 0, 0, 1], [1, 1])',
        [['Kanan sudah murni', 'gini_pisah([0, 0, 0, 1], [1, 1])', '0.25'], ['Pemisahan sempurna', 'gini_pisah([0, 0], [1, 1])', '0.0'], ['Tidak membantu', 'gini_pisah([0, 1], [0, 1])', '0.5']],
        ['Tulis fungsi kecil <code>gini</code> di dalam atau di atas fungsi ini.', 'Bobot sisi kiri: <code>len(kiri) / (len(kiri) + len(kanan))</code>.'], `
def gini(label):
    satu = sum(label) / len(label)
    return 1 - satu ** 2 - (1 - satu) ** 2

semua = len(kiri) + len(kanan)
return len(kiri) / semua * gini(kiri) + len(kanan) / semua * gini(kanan)`),
      task('c3', 'Suara Terbanyak', 'Setiap baris berisi tebakan satu pohon untuk semua transaksi. Kembalikan tebakan akhir dengan suara terbanyak untuk setiap transaksi. Jumlah pohonnya selalu ganjil.',
        'suara_terbanyak(tebakan)', 'suara_terbanyak([[1, 0, 1], [1, 1, 0], [0, 0, 1]])',
        [['Tiga pohon', 'suara_terbanyak([[1, 0, 1], [1, 1, 0], [0, 0, 1]])', '[1, 0, 1]'], ['Satu pohon', 'suara_terbanyak([[0, 1]])', '[0, 1]']],
        ['<code>zip(*tebakan)</code> menukar baris dan kolom, sehingga setiap transaksi mendapat semua suaranya.', 'Hasilnya 1 jika jumlah suaranya lebih dari separuh jumlah pohon.'], `
hasil = []
for suara in zip(*tebakan):
    hasil.append(1 if sum(suara) > len(suara) / 2 else 0)
return hasil`),
    ],
  },

  'm12-s3': {
    demo: demo('kedalaman-pohon', `
import pandas as pd
from sklearn.metrics import average_precision_score
from sklearn.tree import DecisionTreeClassifier

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]) * 1
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
data["jam"] = data["step"] % 24
fitur = ["dikuras", "berisiko", "amount", "jam"]
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

for dalam in [2, 4, 8, None]:
    pohon = DecisionTreeClassifier(max_depth=dalam, random_state=0)
    pohon.fit(latih[fitur], latih["isFraud"])
    skor = []
    for bagian in [latih, uji]:
        peluang = pohon.predict_proba(bagian[fitur])[:, 1]
        nilai = average_precision_score(bagian["isFraud"], peluang)
        skor.append(round(nilai, 2))
    print("Kedalaman", dalam, "| latih", skor[0], "| uji", skor[1])
`, 'Pohon tanpa batas mendapat nilai sempurna di data latih, tetapi turun di data uji. Jarak antara keduanya menunjukkan seberapa banyak pohon menghafal.'),
    tasks: [
      task('c1', 'Pilih Kedalaman Terbaik', 'Setiap kedalaman punya pasangan skor <code>(latih, validasi)</code>. Kembalikan kedalaman dengan skor validasi tertinggi.',
        'kedalaman_terbaik(hasil)', 'kedalaman_terbaik({2: (0.50, 0.45), 6: (0.80, 0.60), 20: (1.0, 0.40)})',
        [['Bukan yang latihnya sempurna', 'kedalaman_terbaik({2: (0.50, 0.45), 6: (0.80, 0.60), 20: (1.0, 0.40)})', '6'], ['Yang paling dangkal', 'kedalaman_terbaik({1: (0.4, 0.4), 9: (0.9, 0.3)})', '1']],
        ['Simpan skor validasi terbaik sejauh ini sambil mengulang <code>hasil.items()</code>.', 'Skor validasi adalah unsur kedua: <code>skor[1]</code>.'], `
terbaik = None
skor_terbaik = -1
for kedalaman, skor in hasil.items():
    if skor[1] > skor_terbaik:
        terbaik = kedalaman
        skor_terbaik = skor[1]
return terbaik`),
      task('c2', 'Cari Titik Potong Terbaik', 'Pohon mencoba banyak titik potong, lalu memilih yang membuat kedua sisi paling murni. Coba titik tengah di antara setiap dua nilai berurutan, dan kembalikan titik dengan Gini gabungan terkecil. Data sudah diurutkan.',
        'titik_potong(nilai, label)', 'titik_potong([1, 2, 8, 9], [0, 0, 1, 1])',
        [['Terpisah jelas', 'titik_potong([1, 2, 8, 9], [0, 0, 1, 1])', '5.0'], ['Fraud hanya yang terbesar', 'titik_potong([10, 20, 30, 90], [0, 0, 0, 1])', '60.0']],
        ['Titik tengah: <code>(nilai[i] + nilai[i + 1]) / 2</code>. Sisi kirinya <code>label[:i + 1]</code>.', 'Hitung Gini gabungan seperti di sesi sebelumnya, lalu simpan titik dengan nilai terkecil.'], `
def gini(isi):
    satu = sum(isi) / len(isi)
    return 1 - satu ** 2 - (1 - satu) ** 2

titik_terbaik = None
gini_terkecil = 1
for i in range(len(nilai) - 1):
    kiri = label[:i + 1]
    kanan = label[i + 1:]
    gabungan = (len(kiri) * gini(kiri) + len(kanan) * gini(kanan)) / len(label)
    if gabungan < gini_terkecil:
        gini_terkecil = gabungan
        titik_terbaik = (nilai[i] + nilai[i + 1]) / 2
return titik_terbaik`),
    ],
  },

  'm12-s5': {
    tasks: [
      task('c1', 'Pohon Buatan Sendiri', `<p>Tulis pohon keputusan ini dengan <code>if</code>:</p><ol><li>Jika jenisnya bukan TRANSFER atau CASH_OUT, kembalikan <code>"normal"</code>.</li><li>Jika saldonya dikuras (<code>jumlah &gt;= saldo</code>), kembalikan <code>"periksa"</code>.</li><li>Jika jumlahnya di atas 200.000, kembalikan <code>"periksa"</code>.</li><li>Selain itu, <code>"normal"</code>.</li></ol>`,
        'pohon(jenis, jumlah, saldo)', 'pohon("TRANSFER", 100, 100)',
        [['Saldo dikuras', 'pohon("TRANSFER", 100, 100)', "'periksa'"], ['Jenis aman', 'pohon("PAYMENT", 100, 100)', "'normal'"], ['Jumlah besar', 'pohon("CASH_OUT", 300_000, 900_000)', "'periksa'"], ['Biasa', 'pohon("CASH_OUT", 5_000, 90_000)', "'normal'"]],
        ['Pakai <code>if jenis not in ["TRANSFER", "CASH_OUT"]</code> di baris pertama.', 'Setiap syarat langsung <code>return</code>, jadi tidak perlu <code>else</code> bertingkat.'], `
if jenis not in ["TRANSFER", "CASH_OUT"]:
    return "normal"
if jumlah >= saldo:
    return "periksa"
if jumlah > 200_000:
    return "periksa"
return "normal"`),
      task('c2', 'Bandingkan Tree dan Forest', 'Latih <code>DecisionTreeClassifier</code> dan <code>RandomForestClassifier</code> dengan <code>random_state=0</code>. Kembalikan dictionary PR-AUC di data uji dengan kunci <code>"tree"</code> dan <code>"forest"</code>.',
        'bandingkan()', 'bandingkan()',
        [['Dua model dinilai', 'sorted(bandingkan())', "['forest', 'tree']"], ['Forest lebih baik daripada satu pohon dalam', '(lambda h: h["forest"] > h["tree"])(bandingkan())', 'True']],
        ['Simpan kedua model di dictionary, lalu ulangi langkah latih dan nilai yang sama.', 'Nilainya: <code>average_precision_score(uji["isFraud"], peluang)</code>.'], `
semua_model = {
    "tree": DecisionTreeClassifier(random_state=0),
    "forest": RandomForestClassifier(random_state=0),
}
hasil = {}
for nama, model in semua_model.items():
    model.fit(latih[fitur], latih["isFraud"])
    peluang = model.predict_proba(uji[fitur])[:, 1]
    hasil[nama] = average_precision_score(uji["isFraud"], peluang)
return hasil`, { top: `${SPLIT}

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score
from sklearn.tree import DecisionTreeClassifier` }),
    ],
  },

  'm12-s6': {
    tasks: [
      task('c1', 'Pilih Model dengan Masuk Akal', 'Setiap model punya <code>skor</code> dan <code>waktu</code> (milidetik per prediksi). Anggap setara semua model yang skornya tidak lebih dari 0,02 di bawah skor terbaik, lalu pilih yang paling cepat.',
        'pilih_model(hasil)', 'pilih_model({"logistik": {"skor": 0.41, "waktu": 1}, "forest": {"skor": 0.42, "waktu": 40}})',
        [['Hampir sama, pilih yang cepat', 'pilih_model({"logistik": {"skor": 0.41, "waktu": 1}, "forest": {"skor": 0.42, "waktu": 40}})', "'logistik'"], ['Selisihnya nyata', 'pilih_model({"logistik": {"skor": 0.30, "waktu": 1}, "forest": {"skor": 0.42, "waktu": 40}})', "'forest'"]],
        ['Cari skor terbaik dulu: <code>max(model["skor"] for model in hasil.values())</code>.', 'Saring yang <code>skor &gt;= terbaik - 0.02</code>, lalu cari waktu terkecil.'], `
terbaik = max(model["skor"] for model in hasil.values())
pilihan = None
for nama, model in hasil.items():
    setara = model["skor"] >= terbaik - 0.02
    if setara and (pilihan is None or model["waktu"] < hasil[pilihan]["waktu"]):
        pilihan = nama
return pilihan`),
      task('c2', 'Bandingkan di Beberapa Periode', 'Setiap model punya daftar skor per periode. Kembalikan berapa periode yang dimenangkan <code>model_b</code> dan rata-rata selisihnya (b dikurangi a), dibulatkan 3 angka.',
        'bandingkan_periode(model_a, model_b)', 'bandingkan_periode([0.30, 0.35, 0.40], [0.33, 0.34, 0.46])',
        [['Menang dua dari tiga', 'bandingkan_periode([0.30, 0.35, 0.40], [0.33, 0.34, 0.46])', '(2, 0.027)'], ['Sama', 'bandingkan_periode([0.3, 0.3], [0.3, 0.3])', '(0, 0.0)']],
        ['Kumpulkan selisihnya dengan <code>zip(model_a, model_b)</code>.', 'Jumlah menang adalah banyaknya selisih yang lebih besar dari 0.'], `
selisih = [b - a for a, b in zip(model_a, model_b)]
menang = sum(1 for nilai in selisih if nilai > 0)
return (menang, round(sum(selisih) / len(selisih), 3))`),
    ],
  },

  'm13-s5': {
    tasks: [
      task('c1', 'Pohon Pilihan Uji', `<p>Kembalikan nama uji yang cocok:</p><ul><li>Kedua data berupa kategori: <code>"chi-square"</code>.</li><li>Angka di dua kelompok yang berpasangan: <code>"t-test berpasangan"</code>.</li><li>Angka di dua kelompok berbeda: <code>"t-test"</code>, atau <code>"Mann-Whitney"</code> jika datanya sangat miring.</li><li>Angka di tiga kelompok atau lebih: <code>"ANOVA"</code>.</li></ul>`,
        'pilih_uji(jenis, kelompok, berpasangan=False, miring=False)', 'pilih_uji("angka", 2)',
        [['Lama kirim di lima wilayah', 'pilih_uji("angka", 5)', "'ANOVA'"], ['Skor sebelum dan sesudah pelatihan', 'pilih_uji("angka", 2, berpasangan=True)', "'t-test berpasangan'"], ['Nilai belanja yang sangat miring', 'pilih_uji("angka", 2, miring=True)', "'Mann-Whitney'"], ['Cara bayar dan status', 'pilih_uji("kategori", 2)', "'chi-square'"], ['Tinggi badan dua kelas', 'pilih_uji("angka", 2)', "'t-test'"]],
        ['Periksa jenis datanya dulu, lalu jumlah kelompok, lalu berpasangan, baru kemiringannya.'], `
if jenis == "kategori":
    return "chi-square"
if kelompok > 2:
    return "ANOVA"
if berpasangan:
    return "t-test berpasangan"
if miring:
    return "Mann-Whitney"
return "t-test"`),
      { id: 'a1', type: 'adaptive', title: 'Latihan Statistik', bank: 'statistics', count: 6 },
    ],
  },

  'm14-s1': {
    demo: demo('fitur-jam-melingkar', `
import numpy as np

# Jam 23 dan jam 0 hanya berjarak satu jam, tetapi angkanya jauh
for jam in [0, 6, 12, 23]:
    sudut = 2 * np.pi * jam / 24
    sinus = round(float(np.sin(sudut)), 2)
    kosinus = round(float(np.cos(sudut)), 2)
    print("Jam", jam, "-> sinus", sinus, "| kosinus", kosinus)
`, 'Bayangkan jam dinding. Setiap jam menjadi satu titik di lingkaran, sehingga jam 23 dan jam 0 kembali berdekatan: (-0,26, 0,97) dan (0, 1).'),
    tasks: [
      task('c1', 'One-Hot dengan Tangan', 'Ubah daftar kategori menjadi daftar dictionary berisi 0 dan 1 untuk setiap kategori di <code>pilihan</code>. Kategori yang tidak dikenal menghasilkan 0 semua.',
        'one_hot(nilai, pilihan)', 'one_hot(["A", "B"], ["A", "B"])',
        [['Dua kategori', 'one_hot(["A", "B"], ["A", "B"])', "[{'A': 1, 'B': 0}, {'A': 0, 'B': 1}]"], ['Kategori baru', 'one_hot(["C"], ["A", "B"])', "[{'A': 0, 'B': 0}]"]],
        ['Untuk setiap isi, buat dictionary kosong lalu ulangi semua pilihan.', 'Nilainya <code>1 if isi == kategori else 0</code>.'], `
hasil = []
for isi in nilai:
    baris = {}
    for kategori in pilihan:
        baris[kategori] = 1 if isi == kategori else 0
    hasil.append(baris)
return hasil`),
      task('c2', 'Fitur Waktu dari Step', 'Di PaySim, <code>step</code> adalah jam sejak awal. Tambahkan kolom <code>jam</code> (0 sampai 23) dan <code>malam</code> (1 jika jam di bawah 6). Kembalikan kedua kolom itu.',
        'fitur_waktu(data)', 'fitur_waktu(contoh)',
        [['Kolom jam', 'fitur_waktu(contoh)["jam"]', '[1, 0, 5, 12]'], ['Kolom malam', 'fitur_waktu(contoh)["malam"]', '[1, 1, 1, 0]']],
        ['Sisa bagi memberi jam: <code>data["step"] % 24</code>.', 'Malam: <code>(jam &lt; 6).astype(int)</code>.'], `
jam = data["step"] % 24
return pd.DataFrame({"jam": jam, "malam": (jam < 6).astype(int)})`, { top: `import pandas as pd

contoh = pd.DataFrame({"step": [1, 24, 53, 36]})` }),
      task('c3', 'Standarisasi', 'Ubah setiap angka menjadi jaraknya dari rata-rata dalam satuan simpangan baku. Jika semua angkanya sama, kembalikan nol semua. Bulatkan 2 angka.',
        'standarkan(nilai)', 'standarkan([1, 2, 3])',
        [['Tiga angka', 'standarkan([1, 2, 3])', '[-1.22, 0.0, 1.22]'], ['Semua sama', 'standarkan([5, 5])', '[0, 0]']],
        ['Pakai <code>np.mean</code> dan <code>np.std</code>.', 'Periksa simpangan nol sebelum membagi.'], `
nilai = np.array(nilai)
simpangan = nilai.std()
if simpangan == 0:
    return [0] * len(nilai)
return ((nilai - nilai.mean()) / simpangan).round(2)`, { top: NUMPY }),
    ],
  },

  'm14-s3': {
    demo: demo('column-transformer', `
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

data = pd.read_csv("transactions.csv")
persiapan = ColumnTransformer([
    ("angka", StandardScaler(), ["amount", "oldbalanceOrg"]),
    ("jenis", OneHotEncoder(handle_unknown="ignore"), ["type"]),
])
model = make_pipeline(persiapan, LogisticRegression())
model.fit(data, data["isFraud"])

# Jenis yang belum pernah ada tidak membuat program berhenti
baru = pd.DataFrame({
    "amount": [5000], "oldbalanceOrg": [9000], "type": ["QRIS"],
})
print("Peluang fraud:", model.predict_proba(baru)[0, 1].round(3))
print(persiapan.fit(data).get_feature_names_out())
`, 'Data mentah masuk, peluang keluar. Setiap kelompok kolom mendapat perlakuan yang sesuai, dan jenis baru seperti QRIS diabaikan tanpa error.'),
    tasks: [
      task('c1', 'Kelompokkan Kolom', 'Pisahkan nama kolom menjadi dua daftar: kolom angka dan kolom teks. Kembalikan <code>(angka, teks)</code>.',
        'kelompokkan(data)', 'kelompokkan(contoh)',
        [['Tiga kolom', 'kelompokkan(contoh)', "(['amount', 'step'], ['type'])"], ['Hanya teks', 'kelompokkan(contoh[["type"]])', "([], ['type'])"]],
        ['<code>data.select_dtypes("number").columns.tolist()</code> memberi kolom angka.', 'Kolom teks adalah yang tidak ada di daftar angka.'], `
angka = data.select_dtypes("number").columns.tolist()
teks = [kolom for kolom in data.columns if kolom not in angka]
return angka, teks`, { top: `import pandas as pd

contoh = pd.DataFrame({"amount": [10, 20], "type": ["A", "B"], "step": [1, 2]})` }),
      task('c2', 'Rakit Pipeline Lengkap', 'Kembalikan pipeline yang menstandarkan <code>amount</code>, mengubah <code>type</code> dengan one-hot (kategori baru diabaikan), lalu memakai <code>LogisticRegression</code>.',
        'rakit_model()', 'rakit_model()',
        [['Menerima data mentah', 'len(rakit_model().fit(contoh, label).predict(contoh))', '4'], ['Jenis baru tidak error', 'len(rakit_model().fit(contoh, label).predict(pd.DataFrame({"amount": [5], "type": ["QRIS"]})))', '1'], ['Menghasilkan tiga fitur', 'rakit_model().fit(contoh, label)[0].transform(contoh).shape', '(4, 3)']],
        ['<code>ColumnTransformer</code> menerima daftar <code>(nama, langkah, kolom)</code>.', 'Kategori baru diabaikan dengan <code>OneHotEncoder(handle_unknown="ignore")</code>.'], `
persiapan = ColumnTransformer([
    ("angka", StandardScaler(), ["amount"]),
    ("jenis", OneHotEncoder(handle_unknown="ignore"), ["type"]),
])
return make_pipeline(persiapan, LogisticRegression())`, { top: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

contoh = pd.DataFrame({"amount": [10, 20, 900, 800],
                       "type": ["PAYMENT", "PAYMENT", "TRANSFER", "TRANSFER"]})
label = [0, 0, 1, 1]` }),
    ],
  },

  'm14-s5': {
    demo: demo('fitur-tanpa-bocor', `
import pandas as pd

data = pd.DataFrame({
    "akun":   ["A", "A", "B", "A", "B"],
    "jam":    [1, 2, 3, 5, 9],
    "jumlah": [100, 200, 50, 900, 60],
}).sort_values("jam")

per_akun = data.groupby("akun")["jumlah"]
# shift(1) menggeser satu baris, jadi transaksi ini tidak ikut
data["rata_sebelum"] = per_akun.transform(
    lambda nilai: nilai.shift(1).expanding().mean()
)
data["kali_lipat"] = data["jumlah"] / data["rata_sebelum"]
print(data)
`, 'Transaksi 900 milik akun A bernilai 6 kali rata-rata sebelumnya, yaitu 150. Transaksi pertama setiap akun kosong karena belum punya riwayat. Kekosongan itu sendiri informasi: akunnya baru.'),
    tasks: [
      task('c1', 'Jumlah Transaksi Sebelumnya', 'Data sudah urut menurut waktu. Kembalikan daftar berisi berapa transaksi yang sudah dilakukan setiap pengirim sebelum baris itu.',
        'transaksi_sebelumnya(data)', 'transaksi_sebelumnya(contoh)',
        [['Lima transaksi', 'transaksi_sebelumnya(contoh)', '[0, 1, 0, 2, 1]']],
        ['Kelompokkan dengan <code>groupby("akun")</code>, lalu pakai <code>cumcount()</code>.'], `
return data.groupby("akun").cumcount().tolist()`, { top: `import pandas as pd

contoh = pd.DataFrame({"akun": ["A", "A", "B", "A", "B"],
                       "jam": [1, 2, 3, 5, 9],
                       "jumlah": [100, 200, 50, 900, 60]})` }),
      task('c2', 'Rata-Rata Sebelumnya', 'Kembalikan rata-rata jumlah transaksi setiap akun sebelum baris itu. Transaksi pertama berisi <code>None</code>.',
        'rata_sebelumnya(data)', 'rata_sebelumnya(contoh)',
        [['Transaksi ini tidak ikut dihitung', 'rata_sebelumnya(contoh)', '[None, 100, None, 150, 50]']],
        ['Di setiap akun: geser dengan <code>shift(1)</code>, lalu <code>expanding().mean()</code>.', 'Pakai <code>groupby("akun")["jumlah"].transform(lambda s: ...)</code>. Nilai NaN dianggap sama dengan None.'], `
rata = data.groupby("akun")["jumlah"].transform(lambda s: s.shift(1).expanding().mean())
return rata.tolist()`, { top: `import pandas as pd

contoh = pd.DataFrame({"akun": ["A", "A", "B", "A", "B"],
                       "jam": [1, 2, 3, 5, 9],
                       "jumlah": [100, 200, 50, 900, 60]})` }),
      task('c3', 'Transaksi Satu Jam Terakhir', 'Untuk setiap transaksi, hitung berapa transaksi lain dari akun yang sama dalam 60 menit sebelumnya. Data berupa daftar <code>(akun, menit)</code> yang sudah urut.',
        'kecepatan(transaksi)', 'kecepatan([("A", 0), ("A", 30), ("A", 45), ("A", 200)])',
        [['Tiga berturut-turut', 'kecepatan([("A", 0), ("A", 30), ("A", 45), ("A", 200)])', '[0, 1, 2, 0]'], ['Dua akun', 'kecepatan([("A", 0), ("B", 10), ("A", 60)])', '[0, 0, 1]']],
        ['Untuk setiap nomor <code>i</code>, periksa semua baris sebelum <code>i</code>.', 'Hitung jika akunnya sama dan <code>menit - menit_lama &lt;= 60</code>.'], `
hasil = []
for i in range(len(transaksi)):
    akun, menit = transaksi[i]
    jumlah = 0
    for akun_lama, menit_lama in transaksi[:i]:
        if akun_lama == akun and menit - menit_lama <= 60:
            jumlah = jumlah + 1
    hasil.append(jumlah)
return hasil`),
    ],
  },

  'm14-s6': {
    demo: demo('acak-satu-kolom', `
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]) * 1
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
data["jam"] = data["step"] % 24
fitur = ["dikuras", "berisiko", "amount", "jam"]
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

model = RandomForestClassifier(
    n_estimators=50, min_samples_leaf=5, random_state=0
)
model.fit(latih[fitur], latih["isFraud"])
hasil = permutation_importance(
    model, uji[fitur], uji["isFraud"],
    scoring="average_precision", random_state=0,
)
for nama, turun in zip(fitur, hasil.importances_mean):
    print(nama, "-> skor turun", round(turun, 3))
`, 'Semakin besar penurunannya, semakin bergantung model pada kolom itu. Nilai di sekitar nol berarti mengacaknya hampir tidak berpengaruh.'),
    tasks: [
      task('c1', 'Kontribusi Setiap Fitur', 'Kamu punya skor dengan semua fitur, dan skor saat satu fitur dilepas. Kembalikan daftar <code>(fitur, kontribusi)</code> dari yang terbesar. Kontribusi adalah penurunan skor, dibulatkan 3 angka.',
        'kontribusi(skor_lengkap, skor_tanpa)', 'kontribusi(0.50, {"dikuras": 0.20, "jam": 0.49})',
        [['Dua fitur', 'kontribusi(0.50, {"jam": 0.49, "dikuras": 0.20})', "[('dikuras', 0.3), ('jam', 0.01)]"], ['Fitur yang mengganggu', 'kontribusi(0.50, {"acak": 0.52})', "[('acak', -0.02)]"]],
        ['Kontribusi: <code>skor_lengkap - skor</code>.', 'Urutkan dengan <code>sorted(daftar, key=lambda pasangan: pasangan[1], reverse=True)</code>.'], `
daftar = []
for nama, skor in skor_tanpa.items():
    daftar.append((nama, round(skor_lengkap - skor, 3)))
return sorted(daftar, key=lambda pasangan: pasangan[1], reverse=True)`),
      task('c2', 'Lepas Satu Fitur', 'Latih regresi logistik tanpa fitur bernama <code>dilepas</code>, lalu kembalikan PR-AUC di data uji. Jika <code>dilepas</code> berisi <code>None</code>, pakai semua fitur.',
        'skor_tanpa(dilepas)', 'skor_tanpa("dikuras")',
        [['Melepas dikuras menurunkan skor', 'skor_tanpa("dikuras") < skor_tanpa(None) - 0.05', 'True'], ['Hasilnya peluang', '0 < skor_tanpa("amount") < 1', 'True']],
        ['Buat daftar baru: <code>[nama for nama in fitur if nama != dilepas]</code>.', 'Pakai pipeline StandardScaler dan LogisticRegression.'], `
dipakai = [nama for nama in fitur if nama != dilepas]
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(latih[dipakai], latih["isFraud"])
peluang = model.predict_proba(uji[dipakai])[:, 1]
return average_precision_score(uji["isFraud"], peluang)`, { top: `${SPLIT}

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler` }),
    ],
  },

  'm15-s1': {
    demo: demo('boosting-tangan', `
from sklearn.tree import DecisionTreeRegressor

# Menebak ongkir (ribu) dari berat paket
berat = [[1], [2], [3], [4], [5], [6]]
ongkir = [10, 12, 20, 22, 40, 44]

tebakan = [sum(ongkir) / len(ongkir)] * 6    # mulai dari rata-rata
for putaran in range(1, 5):
    kesalahan = [asli - t for asli, t in zip(ongkir, tebakan)]
    print("Putaran", putaran, "| kesalahan terbesar",
          round(max(abs(k) for k in kesalahan), 1))
    # Pohon kecil belajar dari KESALAHAN, bukan dari ongkirnya
    pohon = DecisionTreeRegressor(max_depth=1).fit(berat, kesalahan)
    perbaikan = pohon.predict(berat)
    tebakan = [t + 0.5 * p for t, p in zip(tebakan, perbaikan)]
`, 'Setiap pohon hanya memperbaiki sebagian kesalahan yang tersisa. Angka 0,5 adalah learning rate. LightGBM memakai gagasan yang sama, dengan ratusan pohon dan banyak penghematan waktu.'),
    tasks: [
      task('c1', 'Satu Putaran Boosting', 'Kembalikan tebakan baru: tebakan lama ditambah <code>learning_rate</code> kali perbaikan. Bulatkan 2 angka.',
        'satu_putaran(tebakan, perbaikan, learning_rate)', 'satu_putaran([10, 10], [4, -2], 0.5)',
        [['Separuh perbaikan', 'satu_putaran([10, 10], [4, -2], 0.5)', '[12.0, 9.0]'], ['Learning rate kecil', 'satu_putaran([10], [4], 0.1)', '[10.4]']],
        ['Ulangi dengan <code>zip(tebakan, perbaikan)</code>.'], `
baru = []
for lama, tambahan in zip(tebakan, perbaikan):
    baru.append(round(lama + learning_rate * tambahan, 2))
return baru`),
      task('c2', 'Early Stopping', 'Dari daftar skor validasi setiap pohon, hentikan proses jika skor tidak membaik selama <code>sabar</code> pohon berturut-turut. Kembalikan nomor pohon terbaik, dimulai dari 1.',
        'pohon_terbaik(skor, sabar)', 'pohon_terbaik([0.30, 0.35, 0.40, 0.39, 0.38, 0.90], 2)',
        [['Berhenti sebelum lonjakan', 'pohon_terbaik([0.30, 0.35, 0.40, 0.39, 0.38, 0.90], 2)', '3'], ['Lebih sabar', 'pohon_terbaik([0.30, 0.35, 0.40, 0.39, 0.38, 0.90], 3)', '6'], ['Terus membaik', 'pohon_terbaik([0.1, 0.2, 0.3], 2)', '3']],
        ['Simpan nomor dan skor terbaik sejauh ini.', 'Jika <code>nomor - terbaik &gt;= sabar</code>, keluar dari perulangan dengan <code>break</code>.'], `
terbaik = 0
skor_terbaik = -1
for nomor, nilai in enumerate(skor, start=1):
    if nilai > skor_terbaik:
        terbaik = nomor
        skor_terbaik = nilai
    elif nomor - terbaik >= sabar:
        break
return terbaik`),
    ],
  },

  'm15-s3': {
    demo: demo('boosting-histogram', `
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import average_precision_score

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]) * 1
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
data["jam"] = data["step"] % 24
fitur = ["dikuras", "berisiko", "amount", "jam"]
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

for daun in [4, 15, 60]:
    model = HistGradientBoostingClassifier(
        max_leaf_nodes=daun, max_iter=60,
        learning_rate=0.05, random_state=0,
    )
    model.fit(latih[fitur], latih["isFraud"])
    peluang = model.predict_proba(uji[fitur])[:, 1]
    skor = average_precision_score(uji["isFraud"], peluang)
    print("Daun maksimal", daun, "-> PR-AUC", round(skor, 3))
`, 'LightGBM perlu dipasang di komputermu, jadi contoh ini memakai <code>HistGradientBoostingClassifier</code> dari scikit-learn yang cara kerjanya serupa. <code>max_leaf_nodes</code> setara dengan <code>num_leaves</code> di LightGBM.'),
    tasks: [
      task('c1', 'Catatan Percobaan', 'Kembalikan nama percobaan terbaik dan perbaikannya dibanding percobaan <code>"bawaan"</code>, sebagai <code>(nama, selisih)</code>. Bulatkan selisihnya 3 angka.',
        'percobaan_terbaik(skor)', 'percobaan_terbaik({"bawaan": 0.40, "daun 15": 0.43, "daun 60": 0.38})',
        [['Ada yang lebih baik', 'percobaan_terbaik({"bawaan": 0.40, "daun 15": 0.43, "daun 60": 0.38})', "('daun 15', 0.03)"], ['Bawaan tetap terbaik', 'percobaan_terbaik({"bawaan": 0.40, "daun 60": 0.38})', "('bawaan', 0.0)"]],
        ['Kunci dengan nilai terbesar: <code>max(skor, key=skor.get)</code>.'], `
terbaik = max(skor, key=skor.get)
return (terbaik, round(skor[terbaik] - skor["bawaan"], 3))`),
      task('c2', 'Ubah Satu Hal Setiap Kali', 'Buat daftar percobaan dari pengaturan <code>bawaan</code>. Setiap percobaan hanya mengubah satu parameter ke salah satu nilai di <code>pilihan</code>, dan parameter lainnya tetap.',
        'rencana_percobaan(bawaan, pilihan)', 'rencana_percobaan({"daun": 31, "lr": 0.1}, {"daun": [15, 63]})',
        [['Dua nilai untuk satu parameter', 'rencana_percobaan({"daun": 31, "lr": 0.1}, {"daun": [15, 63]})', "[{'daun': 15, 'lr': 0.1}, {'daun': 63, 'lr': 0.1}]"], ['Pengaturan asli tidak berubah', 'rencana_percobaan(asli, {"daun": [15], "lr": [0.01]}) and asli', "{'daun': 31, 'lr': 0.1}"]],
        ['Salin dulu pengaturannya: <code>baru = bawaan.copy()</code>.', 'Pakai dua perulangan: parameter, lalu setiap nilainya.'], `
percobaan = []
for parameter, semua_nilai in pilihan.items():
    for nilai in semua_nilai:
        baru = bawaan.copy()
        baru[parameter] = nilai
        percobaan.append(baru)
return percobaan`, { top: 'asli = {"daun": 31, "lr": 0.1}' }),
    ],
  },

  'm15-s5': {
    demo: demo('cari-acak', `
import random
random.seed(1)

# Anggap ini skor model untuk setiap learning rate.
# Yang terbaik sebenarnya ada di 0.05.
def skor_model(learning_rate):
    return round(0.5 - 40 * (learning_rate - 0.05) ** 2, 4)

terbaik = None
for percobaan in range(1, 9):
    learning_rate = round(random.uniform(0.01, 0.2), 3)
    skor = skor_model(learning_rate)
    if terbaik is None or skor > terbaik[0]:
        terbaik = (skor, learning_rate)
        print("Nomor", percobaan, "| lr", learning_rate, "->", skor)

print("Terbaik:", terbaik)
`, 'Pencarian acak sudah cukup baik untuk sedikit parameter. Optuna lebih cerdas, karena lebih sering mencoba nilai di sekitar hasil yang bagus. Hanya percobaan yang memecahkan rekor yang dicetak di sini.'),
    tasks: [
      task('c1', 'Tulis Pencarian Acak', 'Coba <code>banyak</code> nilai acak antara <code>bawah</code> dan <code>atas</code>, lalu kembalikan nilai dengan skor tertinggi. <code>skor</code> adalah fungsi. Pakai <code>random.seed(0)</code> di awal.',
        'cari(skor, bawah, atas, banyak)', 'cari(lambda x: -(x - 3) ** 2, 0, 10, 500)',
        [['Puncak di 3', 'abs(cari(lambda x: -(x - 3) ** 2, 0, 10, 500) - 3) < 0.2', 'True'], ['Puncak di ujung', 'cari(lambda x: x, 0, 1, 500) > 0.95', 'True']],
        ['Nilai acak: <code>random.uniform(bawah, atas)</code>.', 'Simpan nilai terbaik dan skornya, ganti hanya jika skornya lebih tinggi.'], `
random.seed(0)
nilai_terbaik = None
skor_terbaik = None
for percobaan in range(banyak):
    nilai = random.uniform(bawah, atas)
    hasil = skor(nilai)
    if skor_terbaik is None or hasil > skor_terbaik:
        nilai_terbaik = nilai
        skor_terbaik = hasil
return nilai_terbaik`, { top: 'import random' }),
      task('c2', 'Apakah Tuning Sepadan?', 'Kembalikan <code>"pakai"</code> jika skor uji setelah tuning naik minimal <code>minimal</code> dibanding bawaan. Selain itu, <code>"tidak sepadan"</code>.',
        'putuskan_tuning(bawaan, tuning, minimal)', 'putuskan_tuning(0.40, 0.41, 0.02)',
        [['Kenaikan kecil', 'putuskan_tuning(0.40, 0.41, 0.02)', "'tidak sepadan'"], ['Kenaikan jelas', 'putuskan_tuning(0.40, 0.45, 0.02)', "'pakai'"], ['Malah turun', 'putuskan_tuning(0.40, 0.38, 0.02)', "'tidak sepadan'"]],
        ['Bandingkan <code>tuning - bawaan</code> dengan <code>minimal</code>.'], `
if tuning - bawaan >= minimal:
    return "pakai"
return "tidak sepadan"`),
    ],
  },

  'm15-s6': {
    tasks: [
      task('c1', 'Skor Berbobot', 'Setiap model dinilai 1 sampai 5 pada beberapa pertimbangan. Kalikan dengan bobotnya, jumlahkan, lalu kembalikan nama model dengan nilai tertinggi.',
        'model_final(nilai, bobot)', 'model_final({"logistik": {"skor": 3, "jelas": 5}, "boosting": {"skor": 5, "jelas": 2}}, {"skor": 0.5, "jelas": 0.5})',
        [['Kejelasan sama penting', 'model_final({"logistik": {"skor": 3, "jelas": 5}, "boosting": {"skor": 5, "jelas": 2}}, {"skor": 0.5, "jelas": 0.5})', "'logistik'"], ['Skor lebih penting', 'model_final({"logistik": {"skor": 3, "jelas": 5}, "boosting": {"skor": 5, "jelas": 2}}, {"skor": 0.9, "jelas": 0.1})', "'boosting'"]],
        ['Hitung total setiap model dengan mengulang <code>bobot.items()</code>.', 'Simpan totalnya di dictionary, lalu pakai <code>max(total, key=total.get)</code>.'], `
total = {}
for nama, isi in nilai.items():
    jumlah = 0
    for pertimbangan, berat in bobot.items():
        jumlah = jumlah + isi[pertimbangan] * berat
    total[nama] = jumlah
return max(total, key=total.get)`),
      task('c2', 'Seberapa Stabil?', 'Kembalikan selisih skor bulan terbaik dan terburuk untuk setiap model, dibulatkan 2 angka.',
        'rentang_skor(skor_bulanan)', 'rentang_skor({"A": [0.44, 0.46, 0.45], "B": [0.55, 0.20, 0.52]})',
        [['A stabil, B goyah', 'rentang_skor({"A": [0.44, 0.46, 0.45], "B": [0.55, 0.20, 0.52]})', "{'A': 0.02, 'B': 0.35}"]],
        ['Untuk setiap model: <code>max(skor) - min(skor)</code>.'], `
hasil = {}
for nama, skor in skor_bulanan.items():
    hasil[nama] = round(max(skor) - min(skor), 2)
return hasil`),
    ],
  },

  'm16-s1': {
    demo: demo('shap-linear', `
# Untuk model linear, SHAP bisa dihitung dengan tangan:
# koefisien x (nilai transaksi ini - nilai rata-rata)
koefisien = {"jumlah": 0.8, "penerima_baru": 1.5, "umur_akun": -0.6}
rata_rata = {"jumlah": 1.0, "penerima_baru": 0.2, "umur_akun": 3.0}
transaksi = {"jumlah": 4.0, "penerima_baru": 1.0, "umur_akun": 0.5}

nilai_dasar = -2.0       # skor rata-rata semua transaksi
skor = nilai_dasar
for nama in koefisien:
    dorongan = koefisien[nama] * (transaksi[nama] - rata_rata[nama])
    skor = skor + dorongan
    print(nama, "mendorong", round(dorongan, 2))

print("Skor akhir:", round(skor, 2))
`, 'Ketiga dorongan ditambah nilai dasar tepat sama dengan skor akhir. Itulah sifat utama SHAP. Umur akun mendorong naik karena akunnya jauh lebih muda daripada rata-rata.'),
    tasks: [
      task('c1', 'Dorongan Setiap Fitur', 'Hitung SHAP untuk model linear: koefisien dikali selisih nilai transaksi dari rata-ratanya. Kembalikan dictionary, dibulatkan 2 angka.',
        'dorongan(koefisien, rata_rata, transaksi)', 'dorongan({"a": 2, "b": -1}, {"a": 1, "b": 0}, {"a": 3, "b": 4})',
        [['Dua fitur', 'dorongan({"a": 2, "b": -1}, {"a": 1, "b": 0}, {"a": 3, "b": 4})', "{'a': 4, 'b': -4}"], ['Sama dengan rata-rata', 'dorongan({"a": 2}, {"a": 1}, {"a": 1})', "{'a': 0}"]],
        ['Ulangi <code>for nama in koefisien</code>.'], `
hasil = {}
for nama in koefisien:
    hasil[nama] = round(koefisien[nama] * (transaksi[nama] - rata_rata[nama]), 2)
return hasil`),
      task('c2', 'Dua Alasan Utama', 'Kembalikan dua fitur dengan dorongan mutlak terbesar, beserta arahnya: <code>"menaikkan"</code> atau <code>"menurunkan"</code> skor.',
        'alasan_utama(dorongan)', 'alasan_utama({"jumlah": 2.4, "jam": 0.1, "umur": -1.5})',
        [['Naik dan turun', 'alasan_utama({"jumlah": 2.4, "jam": 0.1, "umur": -1.5})', "[('jumlah', 'menaikkan'), ('umur', 'menurunkan')]"]],
        ['Urutkan nama dengan <code>key=lambda nama: abs(dorongan[nama])</code>, dari yang terbesar.', 'Ambil dua pertama dengan <code>[:2]</code>.'], `
urut = sorted(dorongan, key=lambda nama: abs(dorongan[nama]), reverse=True)
hasil = []
for nama in urut[:2]:
    arah = "menaikkan" if dorongan[nama] > 0 else "menurunkan"
    hasil.append((nama, arah))
return hasil`),
    ],
  },

  'm16-s3': {
    tasks: [
      task('c1', 'Alasan yang Bisa Dibaca', 'Setiap fitur punya kalimat penjelasan. Dari dictionary dorongan, ambil maksimal dua fitur yang <em>menaikkan</em> skor, dari yang terbesar, lalu gabungkan kalimatnya dengan <code>" dan "</code>.',
        'jelaskan(dorongan, kalimat)', 'jelaskan({"dikuras": 2.0, "jam": -1.0, "baru": 0.5}, kalimat)',
        [['Dua alasan', 'jelaskan({"dikuras": 2.0, "jam": -1.0, "baru": 0.5}, kalimat)', "'saldo dikuras habis dan penerimanya baru'"], ['Satu alasan', 'jelaskan({"jam": 1.0, "baru": -0.2}, kalimat)', "'terjadi tengah malam'"]],
        ['Saring dorongan yang lebih besar dari 0, lalu urutkan dari yang terbesar.', 'Gabungkan daftar kalimat dengan <code>" dan ".join(daftar)</code>.'], `
naik = [nama for nama in dorongan if dorongan[nama] > 0]
naik = sorted(naik, key=lambda nama: dorongan[nama], reverse=True)
return " dan ".join(kalimat[nama] for nama in naik[:2])`, { top: `kalimat = {
    "dikuras": "saldo dikuras habis",
    "baru": "penerimanya baru",
    "jam": "terjadi tengah malam",
}` }),
      task('c2', 'Pilih Contoh yang Beragam', 'Beri nama setiap kasus dari label dan tebakan: <code>"tertangkap"</code>, <code>"lolos"</code>, <code>"salah tuduh"</code>, atau <code>"normal"</code>.',
        'jenis_kasus(label, tebakan)', 'jenis_kasus(1, 0)',
        [['Fraud tidak ditandai', 'jenis_kasus(1, 0)', "'lolos'"], ['Fraud ditandai', 'jenis_kasus(1, 1)', "'tertangkap'"], ['Normal ditandai', 'jenis_kasus(0, 1)', "'salah tuduh'"], ['Normal', 'jenis_kasus(0, 0)', "'normal'"]],
        ['Periksa label dulu, lalu tebakannya.'], `
if label == 1:
    return "tertangkap" if tebakan == 1 else "lolos"
return "salah tuduh" if tebakan == 1 else "normal"`),
    ],
  },

  'm16-s5': {
    demo: demo('kmeans-tangan', `
import numpy as np

titik = np.array([[1, 1], [2, 1], [1, 2], [8, 8], [9, 8], [8, 9]])
pusat = np.array([[1.0, 1.0], [2.0, 1.0]])   # tebakan awal buruk

for putaran in range(1, 4):
    # 1. Setiap titik masuk ke pusat terdekat
    jarak = np.linalg.norm(titik[:, None] - pusat, axis=2)
    kelompok = jarak.argmin(axis=1)
    # 2. Pusat pindah ke tengah kelompoknya
    pusat = np.array([
        titik[kelompok == 0].mean(axis=0),
        titik[kelompok == 1].mean(axis=0),
    ])
    print("Putaran", putaran, kelompok, pusat.round(1).tolist())
`, 'Tebakan awalnya buruk, tetapi setelah beberapa putaran kedua kelompok terpisah jelas. Hasil K-Means bisa bergantung pada tebakan awal, jadi scikit-learn mencoba beberapa kali.'),
    tasks: [
      task('c1', 'Masukkan ke Pusat Terdekat', 'Untuk setiap angka, kembalikan nomor pusat yang paling dekat, dimulai dari 0.',
        'kelompok_terdekat(angka, pusat)', 'kelompok_terdekat([1, 2, 9, 10], [0, 10])',
        [['Dua pusat', 'kelompok_terdekat([1, 2, 9, 10], [0, 10])', '[0, 0, 1, 1]'], ['Tiga pusat', 'kelompok_terdekat([5, 21], [0, 6, 20])', '[1, 2]']],
        ['Hitung jarak ke semua pusat: <code>[abs(nilai - p) for p in pusat]</code>.', 'Nomor jarak terkecil: <code>jarak.index(min(jarak))</code>.'], `
hasil = []
for nilai in angka:
    jarak = [abs(nilai - p) for p in pusat]
    hasil.append(jarak.index(min(jarak)))
return hasil`),
      task('c2', 'Pindahkan Pusatnya', 'Kembalikan rata-rata setiap kelompok sebagai pusat baru, urut dari kelompok 0.',
        'pusat_baru(angka, kelompok)', 'pusat_baru([1, 3, 9, 11], [0, 0, 1, 1])',
        [['Dua kelompok', 'pusat_baru([1, 3, 9, 11], [0, 0, 1, 1])', '[2.0, 10.0]'], ['Isi tidak sama banyak', 'pusat_baru([1, 2, 3, 20], [0, 0, 0, 1])', '[2.0, 20.0]']],
        ['Nomor kelompok: <code>range(max(kelompok) + 1)</code>.', 'Kumpulkan anggota setiap kelompok dengan <code>zip</code>, lalu hitung rata-ratanya.'], `
hasil = []
for nomor in range(max(kelompok) + 1):
    anggota = [nilai for nilai, k in zip(angka, kelompok) if k == nomor]
    hasil.append(sum(anggota) / len(anggota))
return hasil`),
      { id: 'a1', type: 'adaptive', title: 'Ulangan Statistik dan Model', bank: 'statistics', count: 5 },
    ],
  },

  'm16-s6': {
    tasks: [
      task('c1', 'Periksa Model Card', 'Kembalikan daftar bagian wajib yang belum ada atau masih kosong di model card. Urutannya mengikuti daftar <code>wajib</code>.',
        'bagian_kurang(model_card)', 'bagian_kurang({"tujuan": "Mengurutkan transaksi", "batasan": ""})',
        [['Tiga bagian kurang', 'bagian_kurang({"tujuan": "Mengurutkan transaksi", "batasan": ""})', "['data latih', 'hasil', 'batasan']"], ['Sudah lengkap', 'bagian_kurang({"tujuan": "a", "data latih": "b", "hasil": "c", "batasan": "d"})', '[]']],
        ['<code>model_card.get(bagian, "")</code> memberi teks kosong jika bagiannya tidak ada.', 'Tambahkan ke daftar jika isinya kosong.'], `
kurang = []
for bagian in wajib:
    if not model_card.get(bagian, ""):
        kurang.append(bagian)
return kurang`, { top: 'wajib = ["tujuan", "data latih", "hasil", "batasan"]' }),
    ],
  },
};
