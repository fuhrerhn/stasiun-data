// Contoh dan soal kode Risk and Fraud (minggu 17 sampai 23).
import { demo, sqlTask, task } from './task.js';

const NUMPY = 'import numpy as np';
const START = 'SELECT *\nFROM transfers;';
const SPLIT = `import pandas as pd

data = pd.read_csv("transactions.csv")
data["dikuras"] = (data["amount"] >= data["oldbalanceOrg"]).astype(int)
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]).astype(int)
fitur = ["dikuras", "berisiko"]

latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]`;

export default {
  'm17-s1': {
    demo: demo('label-terlambat', `
import pandas as pd

# Hari terjadinya fraud dan hari korban melapor
fraud = pd.DataFrame({
    "terjadi":  [1, 3, 5, 10, 18, 25, 28],
    "dilaporkan": [2, 9, 35, 12, 48, 27, 70],
})

# Berapa fraud yang sudah kita ketahui di akhir hari ke-30?
diketahui = fraud[fraud["dilaporkan"] <= 30]
print("Fraud sebenarnya :", len(fraud))
print("Sudah dilaporkan :", len(diketahui))
jeda = fraud["dilaporkan"] - fraud["terjadi"]
print("Jeda lapor (hari):", jeda.tolist())
`, 'Di akhir bulan, tiga dari tujuh fraud masih terlihat seperti transaksi normal. Kalau model dilatih dengan data itu, ia belajar bahwa ketiganya wajar. Karena itu, data terbaru biasanya ditunggu dulu sampai labelnya matang.'),
    tasks: [
      task('c1', 'Status Label', 'Jika transaksi sudah dilaporkan paling lambat hari ini, statusnya <code>"fraud"</code>. Jika belum dilaporkan dan umurnya minimal 30 hari, statusnya <code>"normal"</code>. Selain itu, <code>"belum pasti"</code>. Nilai <code>dilaporkan</code> berisi <code>None</code> jika tidak ada laporan.',
        'status_label(terjadi, dilaporkan, hari_ini)', 'status_label(1, None, 40)',
        [['Sudah lama, tanpa laporan', 'status_label(1, None, 40)', "'normal'"], ['Baru terjadi', 'status_label(25, None, 40)', "'belum pasti'"], ['Sudah dilaporkan', 'status_label(25, 27, 40)', "'fraud'"], ['Laporannya baru datang besok', 'status_label(25, 41, 40)', "'belum pasti'"]],
        ['Periksa laporan dulu: <code>dilaporkan is not None and dilaporkan &lt;= hari_ini</code>.', 'Umur transaksi: <code>hari_ini - terjadi</code>.'], `
if dilaporkan is not None and dilaporkan <= hari_ini:
    return "fraud"
if hari_ini - terjadi >= 30:
    return "normal"
return "belum pasti"`),
      task('c2', 'Berapa Lama Menunggu?', 'Dari daftar jeda lapor dalam hari, hitung berapa persen fraud yang sudah dilaporkan dalam <code>batas</code> hari. Bulatkan 1 angka.',
        'persen_dilaporkan(jeda, batas)', 'persen_dilaporkan([1, 6, 30, 2, 30, 2, 42], 30)',
        [['Dalam 30 hari', 'persen_dilaporkan([1, 6, 30, 2, 30, 2, 42], 30)', '85.7'], ['Dalam 7 hari', 'persen_dilaporkan([1, 6, 30, 2, 30, 2, 42], 7)', '57.1']],
        ['Hitung jeda yang tidak melebihi batas, lalu bagi dengan jumlah semuanya.'], `
sudah = 0
for hari in jeda:
    if hari <= batas:
        sudah = sudah + 1
return round(sudah / len(jeda) * 100, 1)`),
    ],
  },

  'm17-s3': {
    tasks: [
      task('c1', 'Cocokkan Kejadian dengan Modus', 'Setiap modus punya daftar sinyal. Kembalikan nama modus yang paling banyak sinyalnya muncul di <code>kejadian</code>.',
        'tebak_modus(kejadian)', 'tebak_modus(["perangkat baru", "kata sandi diganti", "saldo dikuras"])',
        [['Akun diambil alih', 'tebak_modus(["perangkat baru", "kata sandi diganti", "saldo dikuras"])', "'pengambilalihan akun'"], ['Rekening penampung', 'tebak_modus(["banyak pengirim", "langsung ditarik"])', "'rekening penampung'"]],
        ['Untuk setiap modus, hitung sinyal yang ada di <code>kejadian</code>.', 'Simpan modus dengan jumlah terbanyak sejauh ini.'], `
terbaik = None
terbanyak = -1
for nama, sinyal in modus.items():
    cocok = 0
    for tanda in sinyal:
        if tanda in kejadian:
            cocok = cocok + 1
    if cocok > terbanyak:
        terbaik = nama
        terbanyak = cocok
return terbaik`, { top: `modus = {
    "pengambilalihan akun": ["perangkat baru", "kata sandi diganti", "saldo dikuras"],
    "rekening penampung": ["banyak pengirim", "langsung ditarik", "akun baru"],
    "kartu curian": ["banyak percobaan kecil", "negara berbeda"],
}` }),
      task('c2', 'Urutannya Juga Penting', 'Kembalikan <code>True</code> jika perangkat baru, kata sandi diganti, dan transfer terjadi berurutan, dan semuanya selesai dalam 10 menit. <code>waktu</code> berisi menit setiap kejadian.',
        'pola_ambil_alih(waktu)', 'pola_ambil_alih({"perangkat": 0, "sandi": 2, "transfer": 6})',
        [['Berurutan dan cepat', 'pola_ambil_alih({"perangkat": 0, "sandi": 2, "transfer": 6})', 'True'], ['Terlalu lama', 'pola_ambil_alih({"perangkat": 0, "sandi": 2, "transfer": 60})', 'False'], ['Transfer lebih dulu', 'pola_ambil_alih({"perangkat": 5, "sandi": 6, "transfer": 1})', 'False']],
        ['Python bisa membandingkan tiga nilai sekaligus: <code>a &lt; b &lt; c</code>.', 'Tambahkan syarat <code>transfer - perangkat &lt;= 10</code>.'], `
berurutan = waktu["perangkat"] < waktu["sandi"] < waktu["transfer"]
cepat = waktu["transfer"] - waktu["perangkat"] <= 10
return berurutan and cepat`),
    ],
  },

  'm18-s1': {
    demo: demo('bobot-kelas', `
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score

data = pd.read_csv("transactions.csv")
data["berisiko"] = data["type"].isin(["TRANSFER", "CASH_OUT"]) * 1
data["juta"] = data["amount"] / 1_000_000
fitur = ["berisiko", "juta"]
latih = data[data["step"] <= 500]
uji = data[data["step"] > 500]

for bobot in [None, "balanced"]:
    model = LogisticRegression(class_weight=bobot)
    model.fit(latih[fitur], latih["isFraud"])
    tebakan = model.predict(uji[fitur])
    recall = recall_score(uji["isFraud"], tebakan)
    precision = precision_score(uji["isFraud"], tebakan)
    print("Bobot:", bobot)
    print("  recall   ", round(recall, 2))
    print("  precision", round(precision, 2))
`, 'Dengan bobot seimbang, model jauh lebih berani menandai, sehingga recall naik dan precision turun. Informasi di datanya tetap sama. Yang berubah hanya keberaniannya, mirip dengan menurunkan batas curiga.'),
    tasks: [
      task('c1', 'Hitung Bobot Kelas', `<p>scikit-learn menghitung bobot seimbang dengan rumus ini:</p><p class="formula">bobot = jumlah data ÷ (2 × jumlah data di kelas itu)</p><p>Kembalikan dictionary bobot untuk kelas 0 dan 1, dibulatkan 2 angka.</p>`,
        'bobot_kelas(label)', 'bobot_kelas([0, 0, 0, 1])',
        [['Satu fraud dari empat', 'bobot_kelas([0, 0, 0, 1])', '{0: 0.67, 1: 2.0}'], ['Seimbang', 'bobot_kelas([0, 1])', '{0: 1.0, 1: 1.0}'], ['Sangat timpang', 'bobot_kelas([0] * 99 + [1])[1]', '50.0']],
        ['Jumlah kelas 1: <code>sum(label)</code>. Kelas 0 adalah sisanya.'], `
satu = sum(label)
nol = len(label) - satu
return {0: round(len(label) / (2 * nol), 2), 1: round(len(label) / (2 * satu), 2)}`),
      task('c2', 'Buat Contoh Baru ala SMOTE', 'SMOTE membuat contoh fraud baru di garis antara dua fraud yang berdekatan. Kembalikan titik baru: mulai dari <code>a</code>, bergerak sejauh <code>porsi</code> menuju <code>b</code>.',
        'titik_baru(a, b, porsi)', 'titik_baru([1, 1], [3, 5], 0.5)',
        [['Tepat di tengah', 'titik_baru([1, 1], [3, 5], 0.5)', '[2.0, 3.0]'], ['Dekat dengan a', 'titik_baru([0, 10], [10, 0], 0.1)', '[1.0, 9.0]']],
        ['Setiap angka: <code>nilai_a + porsi * (nilai_b - nilai_a)</code>.'], `
hasil = []
for nilai_a, nilai_b in zip(a, b):
    hasil.append(nilai_a + porsi * (nilai_b - nilai_a))
return hasil`),
      task('c3', 'Kurangi Transaksi Normal', 'Pertahankan semua fraud, lalu ambil transaksi normal secara acak sebanyak <code>rasio</code> kali jumlah fraud. Pakai <code>random_state=0</code>.',
        'kurangi_normal(data, rasio)', 'kurangi_normal(contoh, 3)',
        [['2 fraud dan 6 normal', '(lambda d: (int(d["isFraud"].sum()), len(d)))(kurangi_normal(contoh, 3))', '(2, 8)'], ['Rasio 1', 'len(kurangi_normal(contoh, 1))', '4']],
        ['Pisahkan dulu: <code>fraud = data[data["isFraud"] == 1]</code> dan <code>normal</code>.', 'Ambil sampel dengan <code>normal.sample(len(fraud) * rasio, random_state=0)</code>, lalu gabungkan dengan <code>pd.concat</code>.'], `
fraud = data[data["isFraud"] == 1]
normal = data[data["isFraud"] == 0]
terpilih = normal.sample(len(fraud) * rasio, random_state=0)
return pd.concat([fraud, terpilih])`, { top: `import pandas as pd

contoh = pd.DataFrame({"id": range(20), "isFraud": [1, 1] + [0] * 18})` }),
    ],
  },

  'm18-s3': {
    tasks: [
      task('c1', 'Pengaruh Bobot Kelas', 'Latih <code>LogisticRegression</code> dengan <code>class_weight</code> yang diberikan. Kembalikan <code>(recall, jumlah_alarm)</code> di data uji.',
        'coba_bobot(bobot)', 'coba_bobot("balanced")',
        [['Bobot membuat model lebih berani', 'coba_bobot("balanced")[1] >= coba_bobot(None)[1]', 'True'], ['Recall tidak turun', 'coba_bobot("balanced")[0] >= coba_bobot(None)[0]', 'True']],
        ['Buat model: <code>LogisticRegression(class_weight=bobot)</code>.', 'Jumlah alarm adalah <code>tebakan.sum()</code>.'], `
model = LogisticRegression(class_weight=bobot)
model.fit(latih[fitur], latih["isFraud"])
tebakan = model.predict(uji[fitur])
return (recall_score(uji["isFraud"], tebakan), int(tebakan.sum()))`, { top: `${SPLIT}

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import recall_score` }),
      task('c2', 'Pilih yang Sederhana', 'Pilih strategi dengan skor tertinggi. Namun, jika <code>"tanpa perlakuan"</code> hanya kalah kurang dari 0,01, pilih itu.',
        'pilih_strategi(skor)', 'pilih_strategi({"tanpa perlakuan": 0.450, "smote": 0.455})',
        [['Selisih tidak berarti', 'pilih_strategi({"tanpa perlakuan": 0.450, "smote": 0.455})', "'tanpa perlakuan'"], ['Selisih nyata', 'pilih_strategi({"tanpa perlakuan": 0.40, "smote": 0.41, "bobot": 0.46})', "'bobot'"]],
        ['Yang terbaik: <code>max(skor, key=skor.get)</code>.', 'Bandingkan <code>skor[terbaik] - skor["tanpa perlakuan"]</code> dengan 0,01.'], `
terbaik = max(skor, key=skor.get)
if skor[terbaik] - skor["tanpa perlakuan"] < 0.01:
    return "tanpa perlakuan"
return terbaik`),
    ],
  },

  'm18-s5': {
    demo: demo('duplikat-bocor', `
import numpy as np
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

rng = np.random.default_rng(0)
X = rng.normal(size=(1000, 5))         # angka acak tanpa pola
y = (rng.random(1000) < 0.03) * 1      # label juga acak

def skor(X_latih, X_uji, y_latih, y_uji):
    pohon = DecisionTreeClassifier(random_state=0)
    pohon.fit(X_latih, y_latih)
    peluang = pohon.predict_proba(X_uji)[:, 1]
    return round(average_precision_score(y_uji, peluang), 2)

benar = train_test_split(X, y, random_state=0, stratify=y)
print("Bagi dulu            :", skor(*benar))

# SALAH: fraud digandakan 30 kali sebelum data dibagi
X_ganda = np.vstack([X, np.repeat(X[y == 1], 30, axis=0)])
y_ganda = np.concatenate([y, np.ones(30 * y.sum())])
salah = train_test_split(X_ganda, y_ganda, random_state=0)
print("Gandakan, baru dibagi:", skor(*salah))
`, 'Datanya acak, jadi tidak ada yang bisa dipelajari. Skor hampir sempurna pada cara kedua muncul hanya karena fraud yang sama persis ada di data latih dan data uji.'),
    tasks: [
      task('c1', 'Gandakan dengan Benar', 'Gandakan baris fraud di data latih sehingga setiap fraud muncul <code>kali</code> kali. Data uji tidak boleh berubah. Kembalikan <code>(latih, uji)</code>.',
        'gandakan(latih, uji, kali)', 'gandakan(contoh_latih, contoh_uji, 3)',
        [['Fraud latih menjadi 3', 'int(gandakan(contoh_latih, contoh_uji, 3)[0]["isFraud"].sum())', '3'], ['Baris normal tetap 3', 'len(gandakan(contoh_latih, contoh_uji, 3)[0])', '6'], ['Data uji tetap', 'gandakan(contoh_latih, contoh_uji, 3)[1]["id"]', '[5, 6]']],
        ['Baris fraud: <code>latih[latih["isFraud"] == 1]</code>.', 'Tambahkan <code>[fraud] * (kali - 1)</code> ke dalam daftar yang digabung <code>pd.concat</code>.'], `
fraud = latih[latih["isFraud"] == 1]
latih_baru = pd.concat([latih] + [fraud] * (kali - 1))
return latih_baru, uji`, { top: `import pandas as pd

contoh_latih = pd.DataFrame({"id": [1, 2, 3, 4], "isFraud": [1, 0, 0, 0]})
contoh_uji = pd.DataFrame({"id": [5, 6], "isFraud": [1, 0]})` }),
      task('c2', 'Hitung Baris yang Bocor', 'Kembalikan jumlah baris di data uji yang <code>id</code>-nya juga ada di data latih.',
        'jumlah_bocor(id_latih, id_uji)', 'jumlah_bocor([1, 1, 2, 3], [1, 1, 4])',
        [['Duplikat dihitung', 'jumlah_bocor([1, 1, 2, 3], [1, 1, 4])', '2'], ['Bersih', 'jumlah_bocor([1, 2], [3, 4])', '0']],
        ['Ubah id latih menjadi <code>set</code>, lalu hitung id uji yang ada di dalamnya.'], `
sudah_dilihat = set(id_latih)
jumlah = 0
for nomor in id_uji:
    if nomor in sudah_dilihat:
        jumlah = jumlah + 1
return jumlah`),
    ],
  },

  'm18-s6': {
    demo: demo('cek-kalibrasi', `
# Setiap baris: skor model, jumlah transaksi, jumlah fraud
kelompok = [
    (0.1, 1000, 20),
    (0.3, 200, 24),
    (0.8, 50, 20),
]
for skor, jumlah, fraud in kelompok:
    kenyataan = fraud / jumlah
    print("Skor", skor, "-> kenyataannya", round(kenyataan, 2))
`, 'Model ini terlalu yakin di semua kelompok. Urutannya tetap benar, jadi masih berguna untuk menentukan siapa yang diperiksa dulu. Namun, skornya belum boleh dipakai langsung untuk menghitung kerugian.'),
    tasks: [
      task('c1', 'Brier Score', 'Brier score adalah rata-rata kuadrat selisih antara peluang dan kenyataan. Semakin kecil, semakin baik. Bulatkan 3 angka.',
        'brier(label, peluang)', 'brier([1, 0], [0.8, 0.3])',
        [['Dua tebakan', 'brier([1, 0], [0.8, 0.3])', '0.065'], ['Sempurna', 'brier([1, 0], [1, 0])', '0.0'], ['Salah total', 'brier([1], [0])', '1.0']],
        ['Untuk satu data: <code>(p - y) ** 2</code>.'], `
jumlah = 0
for y, p in zip(label, peluang):
    jumlah = jumlah + (p - y) ** 2
return round(jumlah / len(label), 3)`),
      task('c2', 'Tabel Kalibrasi', 'Bagi data menjadi dua kelompok: peluang di bawah <code>batas</code> dan sisanya. Untuk setiap kelompok, kembalikan <code>(rata-rata peluang, proporsi fraud)</code>, dibulatkan 2 angka.',
        'kalibrasi(label, peluang, batas)', 'kalibrasi([0, 0, 1, 1], [0.1, 0.3, 0.6, 0.8], 0.5)',
        [['Terpisah baik', 'kalibrasi([0, 0, 1, 1], [0.1, 0.3, 0.6, 0.8], 0.5)', '[(0.2, 0.0), (0.7, 1.0)]'], ['Terlalu yakin', 'kalibrasi([0, 0, 1, 0], [0.1, 0.1, 0.9, 0.9], 0.5)', '[(0.1, 0.0), (0.9, 0.5)]']],
        ['Ubah keduanya menjadi array NumPy, lalu buat penanda <code>rendah = peluang &lt; batas</code>.', 'Ulangi untuk <code>rendah</code> dan <code>~rendah</code>.'], `
label = np.array(label)
peluang = np.array(peluang)
rendah = peluang < batas
hasil = []
for pilihan in [rendah, ~rendah]:
    hasil.append((round(peluang[pilihan].mean(), 2), round(label[pilihan].mean(), 2)))
return hasil`, { top: NUMPY }),
    ],
  },

  'm19-s1': {
    demo: demo('zscore-dan-iqr', `
import numpy as np
jumlah = np.array([20, 22, 25, 21, 24, 23, 26, 500])

z = (jumlah - jumlah.mean()) / jumlah.std()
print("z-score 500:", round(z[-1], 2))
print("Lolos batas 3?", bool(z[-1] < 3))

q1, q3 = np.percentile(jumlah, [25, 75])
batas_atas = q3 + 1.5 * (q3 - q1)
print("Batas atas IQR:", batas_atas)
print("Yang aneh:", jumlah[jumlah > batas_atas])
`, 'Nilai 500 jelas aneh, tetapi z-score-nya di bawah 3. Penyebabnya, nilai itu sendiri memperbesar rata-rata dan simpangan baku. IQR hanya melihat bagian tengah data, jadi tidak ikut tertarik.'),
    tasks: [
      task('c1', 'Batas IQR', 'Kembalikan <code>(batas_bawah, batas_atas)</code> dengan aturan 1,5 kali IQR.',
        'batas_iqr(data)', 'batas_iqr([1, 2, 3, 4, 5, 100])',
        [['Enam angka', 'batas_iqr([1, 2, 3, 4, 5, 100])', '(-1.5, 8.5)'], ['Semua sama', 'batas_iqr([4, 4, 4])', '(4.0, 4.0)']],
        ['Kuartil: <code>np.percentile(data, [25, 75])</code>.', 'IQR adalah q3 dikurangi q1.'], `
q1, q3 = np.percentile(data, [25, 75])
iqr = q3 - q1
return (float(q1 - 1.5 * iqr), float(q3 + 1.5 * iqr))`, { top: NUMPY }),
      task('c2', 'Ambil yang Aneh', 'Kembalikan daftar nilai yang berada di luar batas IQR, sesuai urutan aslinya.',
        'nilai_aneh(data)', 'nilai_aneh([1, 2, 3, 4, 5, 100])',
        [['Satu nilai besar', 'nilai_aneh([1, 2, 3, 4, 5, 100])', '[100]'], ['Tidak ada', 'nilai_aneh([1, 2, 3])', '[]'], ['Di dua sisi', 'nilai_aneh([-90, 10, 11, 12, 13, 14, 99])', '[-90, 99]']],
        ['Hitung batasnya seperti soal sebelumnya, lalu saring dengan perulangan.'], `
q1, q3 = np.percentile(data, [25, 75])
iqr = q3 - q1
bawah = q1 - 1.5 * iqr
atas = q3 + 1.5 * iqr
return [nilai for nilai in data if nilai < bawah or nilai > atas]`, { top: NUMPY }),
      task('c3', 'Z-Score', 'Kembalikan z-score sebuah nilai terhadap <code>riwayat</code> transaksi sebelumnya, dibulatkan 1 angka. Pakai <code>np.std</code>.',
        'z_score(nilai, riwayat)', 'z_score(60, [10, 20, 30])',
        [['Jauh di atas kebiasaan', 'z_score(60, [10, 20, 30])', '4.9'], ['Biasa saja', 'z_score(20, [10, 20, 30])', '0.0']],
        ['Rata-rata dan simpangan bakunya hanya dari <code>riwayat</code>, tanpa nilai yang sedang diperiksa.'], `
return round((nilai - np.mean(riwayat)) / np.std(riwayat), 1)`, { top: NUMPY }),
    ],
  },

  'm19-s3': {
    tasks: [
      task('c1', 'Batas per Jenis Transaksi', 'Hitung batas atas IQR untuk setiap jenis transaksi. Kembalikan dictionary.',
        'batas_per_jenis(data)', 'batas_per_jenis(contoh)',
        [['Batas pulsa dan transfer berbeda', 'batas_per_jenis(contoh)', "{'PULSA': 25.0, 'TRANSFER': 1150.0}"]],
        ['Ulangi <code>for jenis, kelompok in data.groupby("type")</code>.', 'Di setiap kelompok, hitung <code>q3 + 1.5 * (q3 - q1)</code> dari kolom <code>amount</code>.'], `
hasil = {}
for jenis, kelompok in data.groupby("type"):
    q1, q3 = np.percentile(kelompok["amount"], [25, 75])
    hasil[jenis] = float(q3 + 1.5 * (q3 - q1))
return hasil`, { top: `import numpy as np
import pandas as pd

contoh = pd.DataFrame({
    "type": ["PULSA"] * 5 + ["TRANSFER"] * 5,
    "amount": [10, 10, 15, 16, 500, 100, 400, 500, 700, 800],
})` }),
      task('c2', 'Tandai Menurut Jenisnya', 'Kembalikan daftar <code>True</code> atau <code>False</code>: apakah setiap transaksi melebihi batas untuk jenisnya sendiri.',
        'tandai_per_jenis(data, batas)', 'tandai_per_jenis(contoh, {"PULSA": 25, "TRANSFER": 1150})',
        [['500 aneh untuk pulsa, wajar untuk transfer', 'tandai_per_jenis(contoh, {"PULSA": 25, "TRANSFER": 1150})', '[False, True, False]']],
        ['<code>data["type"].map(batas)</code> memberi batas untuk setiap baris.'], `
batas_baris = data["type"].map(batas)
return (data["amount"] > batas_baris).tolist()`, { top: `import pandas as pd

contoh = pd.DataFrame({"type": ["PULSA", "PULSA", "TRANSFER"],
                       "amount": [20, 500, 500]})` }),
    ],
  },

  'm19-s5': {
    demo: demo('frekuensi-penerima', `
import pandas as pd

data = pd.read_csv("transactions.csv").sort_values("step")
data = data[data["type"].isin(["TRANSFER", "CASH_OUT"])]

# Berapa kiriman yang sudah diterima rekening ini sebelumnya?
data["kiriman_sebelumnya"] = data.groupby("nameDest").cumcount()

ringkas = data.groupby("isFraud")["kiriman_sebelumnya"].mean()
print(ringkas.round(2))
`, 'Penerima uang fraud rata-rata sudah menerima lebih banyak kiriman daripada penerima biasa. <code>cumcount</code> hanya menghitung baris sebelumnya, jadi fitur ini aman dipakai.'),
    tasks: [
      task('c1', 'Kiriman Sebelumnya', 'Data berupa daftar <code>(pengirim, penerima)</code> yang sudah urut menurut waktu. Kembalikan jumlah kiriman yang sudah diterima setiap penerima sebelum baris itu.',
        'kiriman_sebelumnya(transaksi)', 'kiriman_sebelumnya([("A", "X"), ("B", "X"), ("A", "Y"), ("C", "X")])',
        [['Penerima X makin ramai', 'kiriman_sebelumnya([("A", "X"), ("B", "X"), ("A", "Y"), ("C", "X")])', '[0, 1, 0, 2]'], ['Kosong', 'kiriman_sebelumnya([])', '[]']],
        ['Simpan hitungan di dictionary: <code>jumlah.get(penerima, 0)</code>.', 'Catat hasilnya dulu, baru tambah hitungannya.'], `
jumlah = {}
hasil = []
for pengirim, penerima in transaksi:
    hasil.append(jumlah.get(penerima, 0))
    jumlah[penerima] = jumlah.get(penerima, 0) + 1
return hasil`),
      task('c2', 'Pengirim yang Berbeda', 'Sama seperti sebelumnya, tetapi hitung berapa pengirim <em>berbeda</em> yang sudah mengirim ke penerima itu.',
        'pengirim_berbeda(transaksi)', 'pengirim_berbeda([("A", "X"), ("A", "X"), ("B", "X"), ("C", "X")])',
        [['A mengirim dua kali', 'pengirim_berbeda([("A", "X"), ("A", "X"), ("B", "X"), ("C", "X")])', '[0, 1, 1, 2]'], ['Dua penerima', 'pengirim_berbeda([("A", "X"), ("B", "Y"), ("B", "X")])', '[0, 0, 1]']],
        ['Simpan <code>set</code> pengirim untuk setiap penerima. Set tidak menyimpan isi yang sama dua kali.', 'Pakai <code>dikenal.setdefault(penerima, set())</code>.'], `
dikenal = {}
hasil = []
for pengirim, penerima in transaksi:
    sebelumnya = dikenal.setdefault(penerima, set())
    hasil.append(len(sebelumnya))
    sebelumnya.add(pengirim)
return hasil`),
    ],
  },

  'm19-s6': {
    demo: demo('isolation-forest', `
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

data = pd.read_csv("transactions.csv")
data = data[data["type"].isin(["TRANSFER", "CASH_OUT"])].copy()
saldo = data["oldbalanceOrg"].clip(lower=1)     # hindari bagi nol
data["porsi_saldo"] = data["amount"] / saldo
data["log_jumlah"] = np.log1p(data["amount"])

# Label isFraud tidak dipakai sama sekali saat belajar
hutan = IsolationForest(random_state=0)
fitur = data[["porsi_saldo", "log_jumlah"]]
hutan.fit(fitur)
data["keanehan"] = -hutan.score_samples(fitur)

teratas = data.sort_values("keanehan", ascending=False).head(50)
print("Fraud di 50 teratas :", teratas["isFraud"].sum())
acak = 50 * data["isFraud"].mean()
print("Jika dipilih acak   :", round(acak, 1))
`, 'Tanpa satu label pun, 50 transaksi teraneh berisi fraud jauh lebih banyak daripada pilihan acak. Cara ini berguna saat modusnya belum pernah tercatat.'),
    tasks: [
      task('c1', 'Precision di k Teratas', 'Urutkan dari skor tertinggi, ambil <code>k</code> teratas, lalu hitung bagian yang benar fraud.',
        'precision_teratas(label, skor, k)', 'precision_teratas([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1], 2)',
        [['Dua teratas', 'precision_teratas([1, 0, 1, 0], [0.9, 0.8, 0.7, 0.1], 2)', '0.5'], ['Data belum urut', 'precision_teratas([0, 1, 1], [0.1, 0.9, 0.8], 2)', '1.0']],
        ['Urutkan: <code>sorted(zip(skor, label), reverse=True)[:k]</code>.'], `
teratas = sorted(zip(skor, label), reverse=True)[:k]
benar = sum(asli for nilai, asli in teratas)
return benar / k`),
      task('c2', 'Tangkapan yang Saling Melengkapi', 'Dari id yang ditandai kedua cara dan daftar id fraud, kembalikan tiga jumlah fraud: hanya tertangkap cara A, hanya cara B, dan keduanya.',
        'bandingkan_tangkapan(cara_a, cara_b, fraud)', 'bandingkan_tangkapan({1, 2, 3}, {3, 4}, {1, 3, 4, 9})',
        [['Saling melengkapi', 'bandingkan_tangkapan({1, 2, 3}, {3, 4}, {1, 3, 4, 9})', '(1, 1, 1)'], ['B tidak menambah apa pun', 'bandingkan_tangkapan({1, 2}, {2}, {1, 2})', '(1, 0, 1)']],
        ['Irisan set ditulis <code>&amp;</code>, selisih ditulis <code>-</code>.', 'Mulai dari <code>benar_a = cara_a &amp; fraud</code>.'], `
benar_a = cara_a & fraud
benar_b = cara_b & fraud
return (len(benar_a - benar_b), len(benar_b - benar_a), len(benar_a & benar_b))`),
    ],
  },

  'm20-s1': {
    demo: demo('aturan-sederhana', `
transaksi = [
    {"id": "T1", "jumlah": 12_000_000, "baru": True, "jam": 14},
    {"id": "T2", "jumlah": 200_000, "baru": False, "jam": 2},
    {"id": "T3", "jumlah": 15_000_000, "baru": True, "jam": 3},
]

for t in transaksi:
    terpicu = []
    if t["baru"] and t["jumlah"] > 10_000_000:
        terpicu.append("transfer besar ke penerima baru")
    if t["jam"] < 5 and t["jumlah"] > 5_000_000:
        terpicu.append("nilai besar tengah malam")
    print(t["id"], "->", terpicu or "lolos")
`, 'Setiap alarm langsung punya alasan yang bisa dibaca, dan itulah kekuatan aturan. Kelemahannya juga terlihat: pelaku yang tahu batasnya cukup mengirim Rp9.900.000.'),
    tasks: [
      task('c1', 'Jalankan Daftar Aturan', 'Setiap aturan berisi nama, kolom, dan batas. Aturan terpicu jika nilai kolomnya lebih besar dari batas. Kembalikan daftar nama aturan yang terpicu.',
        'aturan_terpicu(transaksi, aturan)', 'aturan_terpicu({"jumlah": 900, "kali": 2}, daftar)',
        [['Satu aturan', 'aturan_terpicu({"jumlah": 900, "kali": 2}, daftar)', "['nilai besar']"], ['Dua aturan', 'aturan_terpicu({"jumlah": 900, "kali": 9}, daftar)', "['nilai besar', 'terlalu sering']"], ['Lolos', 'aturan_terpicu({"jumlah": 1, "kali": 1}, daftar)', '[]']],
        ['Ulangi <code>for nama, kolom, batas in aturan</code>.'], `
hasil = []
for nama, kolom, batas in aturan:
    if transaksi[kolom] > batas:
        hasil.append(nama)
return hasil`, { top: `daftar = [
    ("nilai besar", "jumlah", 500),
    ("terlalu sering", "kali", 5),
]` }),
      task('c2', 'Tindakan yang Paling Tegas', 'Beberapa aturan bisa terpicu bersamaan. Kembalikan tindakan yang paling tegas di antaranya. Urutannya: tahan, periksa, catat. Jika tidak ada aturan yang terpicu, kembalikan <code>"loloskan"</code>.',
        'tindakan_akhir(tindakan)', 'tindakan_akhir(["catat", "tahan", "periksa"])',
        [['Tahan menang', 'tindakan_akhir(["catat", "tahan", "periksa"])', "'tahan'"], ['Tanpa tahan', 'tindakan_akhir(["catat", "periksa"])', "'periksa'"], ['Kosong', 'tindakan_akhir([])', "'loloskan'"]],
        ['Ulangi daftar <code>["tahan", "periksa", "catat"]</code>, dan kembalikan yang pertama kali ditemukan.'], `
for pilihan in ["tahan", "periksa", "catat"]:
    if pilihan in tindakan:
        return pilihan
return "loloskan"`),
    ],
  },

  'm20-s2': {
    tasks: [
      task('c1', 'Kapasitas Tim', 'Hitung berapa kasus yang bisa diperiksa tim dalam sehari, dibulatkan ke bawah.',
        'kapasitas(orang, jam_efektif, menit_per_kasus)', 'kapasitas(5, 6, 10)',
        [['5 orang', 'kapasitas(5, 6, 10)', '180'], ['Tidak habis dibagi', 'kapasitas(1, 1, 7)', '8']],
        ['Ubah jam menjadi menit, kalikan jumlah orang, lalu bagi dengan <code>//</code>.'], `
return orang * jam_efektif * 60 // menit_per_kasus`),
      task('c2', 'Antrean yang Menumpuk', 'Dari daftar jumlah alarm setiap hari, kembalikan sisa antrean di akhir setiap hari. Antrean tidak bisa kurang dari 0.',
        'antrean(alarm, kapasitas)', 'antrean([250, 200, 100], 180)',
        [['Naik lalu habis', 'antrean([250, 200, 100], 180)', '[70, 90, 10]'], ['Selalu cukup', 'antrean([10, 20], 50)', '[0, 0]']],
        ['Sisa hari ini: sisa kemarin + alarm hari ini − kapasitas.', 'Pakai <code>max(0, ...)</code>.'], `
sisa = 0
hasil = []
for jumlah in alarm:
    sisa = max(0, sisa + jumlah - kapasitas)
    hasil.append(sisa)
return hasil`),
    ],
  },

  'm20-s3': {
    demo: demo('lag-antar-transaksi', `
SELECT tx_id, sender, tx_time,
       LAG(tx_time) OVER (PARTITION BY sender ORDER BY tx_time)
         AS sebelumnya
FROM transfers
WHERE sender = 'A5'
ORDER BY tx_time;
`, '<code>LAG</code> mengambil waktu transaksi sebelumnya dari pengirim yang sama. Akun A5 mengirim tiga kali dalam 45 menit. Tabel <code>transfers</code> berisi 16 transaksi buatan.', 'sql'),
    tasks: [
      sqlTask('q1', 'Aturan 1: Saldo Dikuras', 'Tampilkan <code>tx_id</code>, <code>sender</code>, dan <code>amount</code> untuk TRANSFER atau CASH_OUT yang menghabiskan seluruh saldo. Urutkan menurut <code>tx_id</code>.', ['transfers'], START,
        ['Saldo habis berarti <code>amount &gt;= balance_before</code>.', 'Dua jenis transaksi: <code>type IN (\'TRANSFER\', \'CASH_OUT\')</code>.'], `
SELECT tx_id, sender, amount
FROM transfers
WHERE type IN ('TRANSFER', 'CASH_OUT')
  AND amount >= balance_before
ORDER BY tx_id;`),
      sqlTask('q2', 'Aturan 2: Nilai Besar Tengah Malam', 'Tampilkan <code>tx_id</code> dan <code>amount</code> untuk transaksi di atas 500.000 antara pukul 00.00 dan 04.59. Urutkan menurut <code>tx_id</code>.', ['transfers'], START,
        ['Ambil jamnya: <code>EXTRACT(HOUR FROM tx_time)</code>.', 'Pukul 00.00 sampai 04.59 berarti jamnya kurang dari 5.'], `
SELECT tx_id, amount
FROM transfers
WHERE amount > 500000
  AND EXTRACT(HOUR FROM tx_time) < 5
ORDER BY tx_id;`),
      sqlTask('q3', 'Aturan 3: Terlalu Cepat', 'Tampilkan <code>tx_id</code> dan <code>sender</code> untuk transaksi yang terjadi kurang dari 30 menit setelah transaksi sebelumnya dari pengirim yang sama. Urutkan menurut <code>tx_id</code>.', ['transfers'], START,
        ['Hitung waktu sebelumnya dengan <code>LAG</code> di dalam CTE.', 'Bandingkan di query luar: <code>tx_time - sebelumnya &lt; INTERVAL \'30 minutes\'</code>.'], `
WITH urut AS (
  SELECT tx_id, sender, tx_time,
         LAG(tx_time) OVER (PARTITION BY sender ORDER BY tx_time) AS sebelumnya
  FROM transfers
)
SELECT tx_id, sender
FROM urut
WHERE tx_time - sebelumnya < INTERVAL '30 minutes'
ORDER BY tx_id;`),
      sqlTask('q4', 'Aturan 4: Penerima Baru', 'Tampilkan <code>tx_id</code>, <code>sender</code>, dan <code>receiver</code> untuk TRANSFER di atas 400.000 yang merupakan kiriman pertama dari pengirim itu ke penerima itu. Urutkan menurut <code>tx_id</code>.', ['transfers'], START,
        ['Beri nomor urut untuk setiap pasangan pengirim dan penerima.', '<code>ROW_NUMBER() OVER (PARTITION BY sender, receiver ORDER BY tx_time)</code> bernilai 1 untuk kiriman pertama.'], `
WITH kiriman AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY sender, receiver ORDER BY tx_time) AS ke
  FROM transfers
)
SELECT tx_id, sender, receiver
FROM kiriman
WHERE type = 'TRANSFER' AND amount > 400000 AND ke = 1
ORDER BY tx_id;`),
      sqlTask('q5', 'Aturan 5: Rekening Penampung', 'Tampilkan <code>receiver</code> dan jumlah pengirim berbeda untuk rekening yang menerima TRANSFER atau CASH_OUT dari minimal tiga pengirim. Urutkan menurut <code>receiver</code>.', ['transfers'], START,
        ['Hitung pengirim unik dengan <code>COUNT(DISTINCT sender)</code>.', 'Syarat pada hasil hitungan ditulis di <code>HAVING</code>.'], `
SELECT receiver, COUNT(DISTINCT sender) AS pengirim
FROM transfers
WHERE type IN ('TRANSFER', 'CASH_OUT')
GROUP BY receiver
HAVING COUNT(DISTINCT sender) >= 3
ORDER BY receiver;`),
    ],
  },

  'm20-s5': {
    demo: demo('ukur-aturan', `
SELECT COUNT(*) AS alarm,
       SUM(is_fraud) AS benar_fraud,
       ROUND(100.0 * SUM(is_fraud) / COUNT(*), 1) AS persen_benar
FROM transfers
WHERE amount >= balance_before;
`, 'Aturan saldo dikuras memicu 4 alarm, dan 3 di antaranya benar fraud. Satu alarm yang salah adalah A3, yang kebetulan menghabiskan saldonya sendiri.', 'sql'),
    tasks: [
      sqlTask('q1', 'Precision Aturan Malam', 'Untuk transaksi di atas 500.000 sebelum pukul 05.00, tampilkan jumlah alarm dan jumlah yang benar fraud.', ['transfers'], START,
        ['Jumlah alarm: <code>COUNT(*)</code>. Fraud: <code>SUM(is_fraud)</code>.', 'Saring dengan <code>EXTRACT(HOUR FROM tx_time) &lt; 5</code>.'], `
SELECT COUNT(*) AS alarm, SUM(is_fraud) AS fraud
FROM transfers
WHERE amount > 500000 AND EXTRACT(HOUR FROM tx_time) < 5;`, false),
      sqlTask('q2', 'Recall Aturan Dikuras', 'Berapa persen dari semua fraud yang tertangkap aturan saldo dikuras (<code>amount &gt;= balance_before</code>)? Bulatkan 1 angka.', ['transfers'], START,
        ['Hitung fraud yang memenuhi aturan dengan <code>COUNT(*) FILTER (WHERE ...)</code>.', 'Bagi dengan <code>SUM(is_fraud)</code>, dan kalikan 100.0 supaya hasilnya desimal.'], `
SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE is_fraud = 1 AND amount >= balance_before)
             / SUM(is_fraud), 1) AS recall_persen
FROM transfers;`, false),
      task('c1', 'Simpan, Perbaiki, atau Matikan', 'Kembalikan <code>"matikan"</code> jika precision di bawah 0,01 dan tidak ada tangkapan unik. Kembalikan <code>"perbaiki"</code> jika precision di bawah 0,10. Selain itu, <code>"simpan"</code>.',
        'nasib_aturan(alarm, fraud, unik)', 'nasib_aturan(5000, 5, 0)',
        [['Hanya berisik', 'nasib_aturan(5000, 5, 0)', "'matikan'"], ['Berisik tetapi unik', 'nasib_aturan(5000, 5, 3)', "'perbaiki'"], ['Tajam', 'nasib_aturan(50, 30, 2)', "'simpan'"]],
        ['Precision: <code>fraud / alarm</code>.', 'Periksa syarat matikan lebih dulu.'], `
precision = fraud / alarm
if precision < 0.01 and unik == 0:
    return "matikan"
if precision < 0.10:
    return "perbaiki"
return "simpan"`),
    ],
  },

  'm20-s6': {
    tasks: [
      task('c1', 'Gabungkan Aturan dan Skor', 'Transaksi yang terkena aturan keras selalu masuk antrean. Sisa kapasitas diisi transaksi dengan skor tertinggi. Kembalikan daftar id yang diperiksa: aturan keras dulu sesuai urutan data, lalu menurut skor.',
        'antrean_periksa(transaksi, kapasitas)', 'antrean_periksa(contoh, 3)',
        [['Tiga kasus', 'antrean_periksa(contoh, 3)', "['T3', 'T2', 'T4']"], ['Kapasitas hanya satu', 'antrean_periksa(contoh, 1)', "['T3']"]],
        ['Pisahkan dulu yang <code>aturan_keras</code> bernilai benar.', 'Urutkan sisanya menurut skor dari yang tertinggi, gabungkan, lalu potong dengan <code>[:kapasitas]</code>.'], `
keras = [t for t in transaksi if t["aturan_keras"]]
sisa = [t for t in transaksi if not t["aturan_keras"]]
sisa = sorted(sisa, key=lambda t: t["skor"], reverse=True)
return [t["id"] for t in (keras + sisa)[:kapasitas]]`, { top: `contoh = [
    {"id": "T1", "skor": 0.10, "aturan_keras": False},
    {"id": "T2", "skor": 0.90, "aturan_keras": False},
    {"id": "T3", "skor": 0.05, "aturan_keras": True},
    {"id": "T4", "skor": 0.60, "aturan_keras": False},
]` }),
      task('c2', 'Bandingkan pada Anggaran yang Sama', 'Setiap cara memberi daftar id yang diperiksa, dengan panjang yang sama. Kembalikan dictionary berisi jumlah fraud yang ditemukan setiap cara.',
        'fraud_ditemukan(cara, fraud)', 'fraud_ditemukan({"aturan": [1, 2, 3], "model": [2, 4, 5]}, {2, 4, 9})',
        [['Model menemukan lebih banyak', 'fraud_ditemukan({"aturan": [1, 2, 3], "model": [2, 4, 5]}, {2, 4, 9})', "{'aturan': 1, 'model': 2}"]],
        ['Untuk setiap cara, hitung id yang juga ada di <code>fraud</code>.'], `
hasil = {}
for nama, diperiksa in cara.items():
    hasil[nama] = len(set(diperiksa) & fraud)
return hasil`),
    ],
  },

  'm21-s1': {
    demo: demo('biaya-setiap-batas', `
label = [1, 1, 0, 1, 0, 0, 0, 0]
skor = [0.9, 0.6, 0.5, 0.3, 0.25, 0.2, 0.1, 0.05]
biaya_lolos = 1_000_000      # fraud yang tidak tertangkap
biaya_salah = 50_000         # pelanggan normal yang diblokir

for batas in [0.8, 0.5, 0.3, 0.1]:
    total = 0
    for asli, nilai in zip(label, skor):
        if asli == 1 and nilai < batas:
            total = total + biaya_lolos
        if asli == 0 and nilai >= batas:
            total = total + biaya_salah
    print("Batas", batas, "-> biaya", f"{total:,}")
`, 'Batas 0,3 paling murah di antara keempatnya: semua fraud tertangkap dengan satu salah blokir. Batas 0,5 terlihat wajar, tetapi satu fraud yang lolos membuatnya puluhan kali lebih mahal.'),
    tasks: [
      task('c1', 'Biaya di Satu Batas', 'Hitung total biaya jika semua transaksi dengan skor minimal <code>batas</code> diblokir.',
        'biaya(label, skor, batas, biaya_lolos, biaya_salah)', 'biaya([1, 0, 1], [0.9, 0.6, 0.2], 0.5, 100, 10)',
        [['Satu lolos, satu salah', 'biaya([1, 0, 1], [0.9, 0.6, 0.2], 0.5, 100, 10)', '110'], ['Semua diblokir', 'biaya([1, 0, 1], [0.9, 0.6, 0.2], 0, 100, 10)', '10'], ['Semua lolos', 'biaya([1, 0, 1], [0.9, 0.6, 0.2], 2, 100, 10)', '200']],
        ['Fraud lolos: label 1 dan skor di bawah batas.', 'Salah blokir: label 0 dan skor minimal batas.'], `
total = 0
for asli, nilai in zip(label, skor):
    if asli == 1 and nilai < batas:
        total = total + biaya_lolos
    if asli == 0 and nilai >= batas:
        total = total + biaya_salah
return total`),
      task('c2', 'Cari Batas Termurah', 'Coba semua batas di <code>pilihan</code>, lalu kembalikan yang total biayanya paling kecil. Jika seri, ambil yang pertama.',
        'batas_termurah(label, skor, pilihan, biaya_lolos, biaya_salah)', 'batas_termurah([1, 0, 1], [0.9, 0.6, 0.2], [0.1, 0.5, 0.8], 100, 10)',
        [['Fraud lebih mahal', 'batas_termurah([1, 0, 1], [0.9, 0.6, 0.2], [0.1, 0.5, 0.8], 100, 10)', '0.1'], ['Salah blokir lebih mahal', 'batas_termurah([1, 0, 1], [0.9, 0.6, 0.2], [0.1, 0.5, 0.8], 10, 100)', '0.8']],
        ['Tulis hitungan biaya di dalam perulangan setiap batas.', 'Simpan batas dan biaya terkecil sejauh ini.'], `
terbaik = None
termurah = None
for batas in pilihan:
    total = 0
    for asli, nilai in zip(label, skor):
        if asli == 1 and nilai < batas:
            total = total + biaya_lolos
        if asli == 0 and nilai >= batas:
            total = total + biaya_salah
    if termurah is None or total < termurah:
        terbaik = batas
        termurah = total
return terbaik`),
      task('c3', 'Batas dari Rumus', `<p>Jika skornya terkalibrasi, batas terbaik bisa dihitung langsung.</p><p class="formula">batas = biaya salah blokir ÷ (biaya salah blokir + biaya fraud lolos)</p><p>Bulatkan 3 angka.</p>`,
        'batas_rumus(biaya_lolos, biaya_salah)', 'batas_rumus(1_000_000, 50_000)',
        [['Fraud 20 kali lebih mahal', 'batas_rumus(1_000_000, 50_000)', '0.048'], ['Sama mahalnya', 'batas_rumus(100, 100)', '0.5']],
        ['Rumus ini hanya berlaku jika skor 0,3 benar-benar berarti 30% fraud.'], `
return round(biaya_salah / (biaya_salah + biaya_lolos), 3)`),
    ],
  },

  'm21-s3': {
    tasks: [
      task('c1', 'Batas untuk Setiap Skenario', 'Setiap skenario punya pasangan <code>(biaya_lolos, biaya_salah)</code>. Kembalikan dictionary batas terbaik setiap skenario dengan rumus dari sesi sebelumnya, dibulatkan 2 angka.',
        'batas_skenario(skenario)', 'batas_skenario({"optimistis": (500, 50), "wajar": (1000, 50), "buruk": (3000, 50)})',
        [['Tiga skenario', 'batas_skenario({"optimistis": (500, 50), "wajar": (1000, 50), "buruk": (3000, 50)})', "{'optimistis': 0.09, 'wajar': 0.05, 'buruk': 0.02}"]],
        ['Ulangi <code>for nama, (lolos, salah) in skenario.items()</code>.'], `
hasil = {}
for nama, (lolos, salah) in skenario.items():
    hasil[nama] = round(salah / (salah + lolos), 2)
return hasil`),
      task('c2', 'Kerugian karena Salah Asumsi', 'Kamu memakai batas untuk skenario wajar, tetapi kenyataannya skenario buruk. Dari dictionary total biaya setiap batas di skenario buruk, hitung biaya tambahan dibanding batas terbaiknya.',
        'penyesalan(biaya_buruk, batas_dipakai)', 'penyesalan({0.02: 400, 0.05: 460, 0.09: 900}, 0.05)',
        [['Sedikit lebih mahal', 'penyesalan({0.02: 400, 0.05: 460, 0.09: 900}, 0.05)', '60'], ['Sudah terbaik', 'penyesalan({0.02: 400, 0.05: 460}, 0.02)', '0']],
        ['Biaya terkecil: <code>min(biaya_buruk.values())</code>.'], `
return biaya_buruk[batas_dipakai] - min(biaya_buruk.values())`),
    ],
  },

  'm21-s6': {
    tasks: [
      task('c1', 'Dua Angka untuk Grafik', 'Untuk satu batas, kembalikan total nilai fraud yang tertangkap dan jumlah pelanggan normal yang terganggu.',
        'dampak(label, skor, jumlah, batas)', 'dampak([1, 0, 1], [0.9, 0.6, 0.2], [500, 80, 300], 0.5)',
        [['Batas 0,5', 'dampak([1, 0, 1], [0.9, 0.6, 0.2], [500, 80, 300], 0.5)', '(500, 1)'], ['Batas 0,1', 'dampak([1, 0, 1], [0.9, 0.6, 0.2], [500, 80, 300], 0.1)', '(800, 1)'], ['Batas 0,8', 'dampak([1, 0, 1], [0.9, 0.6, 0.2], [500, 80, 300], 0.8)', '(500, 0)']],
        ['Ulangi tiga daftar bersamaan dengan <code>zip(label, skor, jumlah)</code>.'], `
dicegah = 0
terganggu = 0
for asli, nilai, uang in zip(label, skor, jumlah):
    if nilai >= batas:
        if asli == 1:
            dicegah = dicegah + uang
        else:
            terganggu = terganggu + 1
return (dicegah, terganggu)`),
      task('c2', 'Gambar Dua Panel', '<p>Lengkapi fungsi yang menggambar dua panel dari atas ke bawah: kerugian yang dicegah dan pelanggan yang terganggu. Sumbu mendatarnya sama, yaitu batas skor.</p><p>Beri judul setiap panel, dan kembalikan <code>fig</code>.</p>',
        'gambar(batas, dicegah, terganggu)', 'type(gambar([0.1, 0.5, 0.9], [800, 500, 100], [40, 10, 1])).__name__',
        [['Punya dua panel', 'len(gambar([0.1, 0.5], [8, 5], [4, 1]).axes)', '2'], ['Setiap panel punya judul', 'all(panel.get_title() for panel in gambar([0.1, 0.5], [8, 5], [4, 1]).axes)', 'True'], ['Setiap panel punya garis', '[len(panel.lines) for panel in gambar([0.1, 0.5], [8, 5], [4, 1]).axes]', '[1, 1]']],
        ['Mulai dengan <code>fig, (atas, bawah) = plt.subplots(2, 1, sharex=True)</code>.', 'Gambar dengan <code>atas.plot(batas, dicegah)</code> dan beri judul dengan <code>atas.set_title(...)</code>.'], `
fig, (atas, bawah) = plt.subplots(2, 1, sharex=True)
atas.plot(batas, dicegah)
atas.set_title("Kerugian yang dicegah")
bawah.plot(batas, terganggu)
bawah.set_title("Pelanggan normal yang terganggu")
bawah.set_xlabel("Batas skor")
return fig`, { top: 'import matplotlib.pyplot as plt' }),
    ],
  },

  'm22-s1': {
    demo: demo('woe-penghasilan', `
import math

# Setiap kelompok: jumlah peminjam baik dan peminjam gagal bayar
kelompok = {
    "di bawah 3 juta": (200, 40),
    "3 sampai 8 juta": (500, 45),
    "di atas 8 juta":  (300, 15),
}
semua_baik = 1000
semua_gagal = 100

for nama, (baik, gagal) in kelompok.items():
    porsi_baik = baik / semua_baik
    porsi_gagal = gagal / semua_gagal
    woe = math.log(porsi_baik / porsi_gagal)
    persen_gagal = gagal / (baik + gagal) * 100
    print(nama)
    print("  gagal bayar", round(persen_gagal, 1), "%")
    print("  WoE", round(woe, 2))
`, 'Semakin tinggi penghasilan, semakin kecil persentase gagal bayar, dan WoE-nya naik teratur dari negatif ke positif. Urutan yang teratur seperti ini membuat scorecard mudah dijelaskan.'),
    tasks: [
      task('c1', 'Hitung WoE', 'WoE = ln( porsi peminjam baik ÷ porsi peminjam gagal ) di sebuah kelompok. Bulatkan 4 angka.',
        'woe(baik, semua_baik, gagal, semua_gagal)', 'woe(20, 100, 40, 100)',
        [['Lebih banyak yang gagal', 'woe(20, 100, 40, 100)', '-0.6931'], ['Seimbang', 'woe(30, 100, 30, 100)', '0.0'], ['Lebih banyak yang baik', 'woe(80, 100, 60, 100)', '0.2877']],
        ['Logaritma alami: <code>math.log()</code>.'], `
porsi_baik = baik / semua_baik
porsi_gagal = gagal / semua_gagal
return round(math.log(porsi_baik / porsi_gagal), 4)`, { top: 'import math' }),
      task('c2', 'Information Value', `<p>IV menjumlahkan daya pisah semua kelompok di satu ciri.</p><p class="formula">IV = jumlah dari (porsi baik − porsi gagal) × WoE</p><p>Setiap kelompok berisi pasangan <code>(baik, gagal)</code>. Bulatkan 4 angka.</p>`,
        'iv(kelompok)', 'iv([(20, 40), (80, 60)])',
        [['Dua kelompok', 'iv([(20, 40), (80, 60)])', '0.1962'], ['Tidak memisahkan', 'iv([(50, 50), (50, 50)])', '0.0']],
        ['Hitung total baik dan total gagal dari semua kelompok lebih dulu.', 'Di setiap kelompok, WoE dihitung dari porsinya.'], `
semua_baik = sum(baik for baik, gagal in kelompok)
semua_gagal = sum(gagal for baik, gagal in kelompok)
total = 0
for baik, gagal in kelompok:
    porsi_baik = baik / semua_baik
    porsi_gagal = gagal / semua_gagal
    total = total + (porsi_baik - porsi_gagal) * math.log(porsi_baik / porsi_gagal)
return round(total, 4)`, { top: 'import math' }),
    ],
  },

  'm22-s3': {
    tasks: [
      task('c1', 'Kelompokkan Umur', 'Kembalikan nama kelompok untuk setiap umur: di bawah 25 <code>"muda"</code>, 25 sampai 45 <code>"tengah"</code>, di atas 45 <code>"matang"</code>.',
        'kelompok_umur(umur)', 'kelompok_umur([20, 25, 45, 60])',
        [['Termasuk nilai di batas', 'kelompok_umur([20, 25, 45, 60])', "['muda', 'tengah', 'tengah', 'matang']"]],
        ['Periksa dari yang termuda dengan <code>if</code>, <code>elif</code>, dan <code>else</code>.'], `
hasil = []
for angka in umur:
    if angka < 25:
        hasil.append("muda")
    elif angka <= 45:
        hasil.append("tengah")
    else:
        hasil.append("matang")
return hasil`),
      task('c2', 'Periksa Urutannya', 'Kembalikan <code>True</code> jika nilainya terus naik atau terus turun. Nilai yang sama berurutan masih dianggap teratur.',
        'teratur(nilai)', 'teratur([-0.7, 0.1, 0.7])',
        [['Naik', 'teratur([-0.7, 0.1, 0.7])', 'True'], ['Turun', 'teratur([3, 2, 2, 1])', 'True'], ['Melompat', 'teratur([1, 3, 2])', 'False']],
        ['Bandingkan dengan versi yang diurutkan: <code>sorted(nilai)</code> dan <code>sorted(nilai, reverse=True)</code>.'], `
return nilai == sorted(nilai) or nilai == sorted(nilai, reverse=True)`),
      task('c3', 'Hitung Poin Peminjam', 'Mulai dari poin dasar 500, lalu tambahkan poin sesuai kelompok peminjam di setiap ciri.',
        'poin(peminjam)', 'poin({"umur": "tengah", "penghasilan": "tinggi"})',
        [['Dua ciri baik', 'poin({"umur": "tengah", "penghasilan": "tinggi"})', '560'], ['Risiko lebih tinggi', 'poin({"umur": "muda", "penghasilan": "rendah"})', '445']],
        ['Poin satu ciri: <code>tabel[ciri][kelompok]</code>.'], `
total = 500
for ciri, kelompok in peminjam.items():
    total = total + tabel[ciri][kelompok]
return total`, { top: `tabel = {
    "umur": {"muda": -15, "tengah": 20, "matang": 10},
    "penghasilan": {"rendah": -40, "tinggi": 40},
}` }),
    ],
  },

  'm22-s5': {
    tasks: [
      task('c1', 'Lampu Status', 'Kembalikan <code>"darurat"</code> jika nilainya mencapai batas merah, <code>"perhatikan"</code> jika mencapai batas kuning, dan <code>"sehat"</code> selain itu.',
        'status(nilai, kuning, merah)', 'status(320, 250, 400)',
        [['Di antara dua batas', 'status(320, 250, 400)', "'perhatikan'"], ['Tepat di merah', 'status(400, 250, 400)', "'darurat'"], ['Aman', 'status(100, 250, 400)', "'sehat'"]],
        ['Periksa batas merah lebih dulu.'], `
if nilai >= merah:
    return "darurat"
if nilai >= kuning:
    return "perhatikan"
return "sehat"`),
      sqlTask('q1', 'Alarm Harian', 'Untuk setiap tanggal, tampilkan tanggal, jumlah transaksi, dan jumlah alarm. Alarm berarti <code>amount &gt;= balance_before</code>. Urutkan menurut tanggal.', ['transfers'], START,
        ['Tanggal tanpa jam: <code>tx_time::date</code>.', 'Hitung alarm dengan <code>COUNT(*) FILTER (WHERE ...)</code>.'], `
SELECT tx_time::date AS tanggal,
       COUNT(*) AS transaksi,
       COUNT(*) FILTER (WHERE amount >= balance_before) AS alarm
FROM transfers
GROUP BY tx_time::date
ORDER BY tanggal;`),
    ],
  },
};
