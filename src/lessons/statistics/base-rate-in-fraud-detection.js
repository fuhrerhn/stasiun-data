// Jalur Data Scientist, sesi 2: Base Rate pada Deteksi Fraud.
import { arrangeSteps } from '../arrange-steps.js';
import { baseRate } from '../theory/statistics.js';
const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Pengaruh Base Rate',
    question: 'Detektornya tetap sama, tetapi base rate fraud naik dari 0,1% menjadi 1%. Apa yang terjadi pada precision?',
    options: ['Tetap sama, karena detektornya tidak berubah', 'Turun', 'Naik', 'Tidak bisa ditentukan'], answer: 2,
    why: 'Recall dan false positive rate milik detektor, jadi tidak berubah. Precision ikut naik karena proporsi fraud di antara transaksi yang ditandai menjadi lebih besar.',
  },
  {
    id: 'c1', type: 'python', title: 'Precision dari Base Rate',
    body: '<p>Lengkapi <code>precision(base_rate, recall, fpr)</code>. Ketiganya berupa angka dari 0 sampai 1, dan <code>fpr</code> adalah false positive rate.</p>',
    starter: `def precision(base_rate, recall, fpr):
    # Tulis kodemu di sini
    return 0


print(precision(0.001, 0.99, 0.01))
`,
    tests: [
      ['Fraud 0,1%', 'round(precision(0.001, 0.99, 0.01), 4)', '0.0902'],
      ['Fraud 1%', 'round(precision(0.01, 0.99, 0.01), 4)', '0.5'],
      ['Fraud 10%', 'round(precision(0.1, 0.99, 0.01), 4)', '0.9167'],
    ],
    hints: ['Rumusnya sama dengan Bayes: benar ditandai dibagi semua yang ditandai.', 'Semua yang ditandai = <code>base_rate * recall + (1 - base_rate) * fpr</code>.'],
    solution: `def precision(base_rate, recall, fpr):
    benar = base_rate * recall
    salah = (1 - base_rate) * fpr
    return benar / (benar + salah)
`,
  },
  {
    id: 'c2', type: 'python', title: 'Simulasi Transaksi',
    body: `<p>Lengkapi <code>simulasi(n, base_rate, recall, fpr)</code>. Buat <code>n</code> transaksi acak, tandai sesuai kemampuan detektor, lalu kembalikan precision-nya.</p><p>Hasil simulasi harus berselisih kurang dari 1 poin persen dari rumus.</p>`,
    starter: `import numpy as np


def simulasi(n, base_rate, recall, fpr):
    rng = np.random.default_rng(7)
    # Tulis kodemu di sini
    return 0


print(simulasi(1_000_000, 0.001, 0.99, 0.01))
`,
    setup: 'import numpy as np\n',
    tests: [
      ['Selisih di bawah 1 poin persen', 'abs(simulasi(1_000_000, 0.001, 0.99, 0.01) - 0.0902) < 0.01', 'True'],
      ['Base rate 5%', 'abs(simulasi(1_000_000, 0.05, 0.9, 0.02) - 0.7031) < 0.01', 'True'],
    ],
    hints: ['Langkah 1: <code>fraud = rng.random(n) &lt; base_rate</code>.', 'Langkah 2: <code>ditandai = rng.random(n) &lt; np.where(fraud, recall, fpr)</code>. Precision adalah bagian fraud di antara yang ditandai.'],
    solution: `import numpy as np

def simulasi(n, base_rate, recall, fpr):
    rng = np.random.default_rng(7)
    fraud = rng.random(n) < base_rate
    ditandai = rng.random(n) < np.where(fraud, recall, fpr)
    return float(fraud[ditandai].mean())
`,
  },
  {
    id: 'c3', type: 'python', title: 'Beban Tim Pemeriksa',
    body: `<p>Tim hanya sanggup memeriksa sejumlah alarm per hari. Lengkapi <code>rencana(transaksi, base_rate, recall, fpr, kapasitas)</code> yang mengembalikan dictionary:</p>
<ul><li><code>"alarm"</code>: jumlah alarm per hari, dibulatkan.</li><li><code>"fraud_tertangkap"</code>: jumlah fraud di dalam alarm itu, dibulatkan.</li><li><code>"cukup"</code>: benar jika alarm tidak melebihi kapasitas.</li></ul>`,
    starter: `def rencana(transaksi, base_rate, recall, fpr, kapasitas):
    # Tulis kodemu di sini
    return {}


print(rencana(100_000, 0.001, 0.99, 0.01, 500))
`,
    tests: [
      ['100.000 transaksi, kapasitas 500', 'rencana(100_000, 0.001, 0.99, 0.01, 500)', "{'alarm': 1098, 'fraud_tertangkap': 99, 'cukup': False}"],
      ['Detektor lebih ketat', 'rencana(100_000, 0.001, 0.80, 0.002, 500)', "{'alarm': 280, 'fraud_tertangkap': 80, 'cukup': True}"],
    ],
    hints: ['Hitung jumlah fraud dan transaksi normal dulu, lalu kalikan dengan <code>recall</code> dan <code>fpr</code>.', 'Bulatkan di akhir dengan <code>round()</code>, bukan di tengah perhitungan.'],
    solution: `def rencana(transaksi, base_rate, recall, fpr, kapasitas):
    fraud = transaksi * base_rate
    tertangkap = fraud * recall
    salah = (transaksi - fraud) * fpr
    alarm = round(tertangkap + salah)
    return {"alarm": alarm, "fraud_tertangkap": round(tertangkap), "cukup": alarm <= kapasitas}
`,
  },
  {
    id: 'q2', type: 'quiz', title: 'Memilih Detektor',
    question: 'Tim hanya bisa memeriksa 500 alarm per hari. Detektor A menghasilkan 1.098 alarm dan 99 fraud. Detektor B menghasilkan 280 alarm dan 80 fraud. Mana yang lebih masuk akal?',
    options: ['A, karena menangkap lebih banyak fraud', 'B, karena semua alarmnya sempat diperiksa', 'Keduanya sama', 'Tidak keduanya, karena precision-nya di bawah 50%'], answer: 1,
    why: 'Dengan kapasitas 500, sebagian besar alarm A tidak akan diperiksa. Jika yang diperiksa dipilih acak, hanya sekitar 45 fraud yang ditemukan. B memberi 80.',
  },
  {
    id: 'e1', type: 'essay', title: 'Menjelaskan kepada Manajer', question: 'Manajer bertanya: "Detektornya 99% akurat, kenapa sebagian besar alarmnya salah?" Tulis jawabanmu dalam tiga kalimat tanpa rumus.',
    key: 'Contoh: Fraud sangat jarang, hanya 1 dari 1.000 transaksi. Karena transaksi normal jauh lebih banyak, kesalahan 1% saja sudah menghasilkan hampir 1.000 alarm palsu, sedangkan fraud yang tertangkap hanya 99. Jadi yang perlu dilihat adalah berapa alarm yang benar dan apakah tim sanggup memeriksanya.',
  },
  {
    id: 'c4', type: 'python', title: 'Menghitung Empat Kemungkinan',
    body: '<p>Lengkapi <code>hitung_hasil(data)</code>. Tabelnya punya kolom <code>fraud</code> dan <code>ditandai</code>, keduanya benar atau salah. Kembalikan dictionary berisi <code>"tertangkap"</code>, <code>"lolos"</code>, dan <code>"salah_tuduh"</code>.</p>',
    starter: `import pandas as pd

contoh = pd.DataFrame({
    "fraud":    [True, True, False, False, True],
    "ditandai": [True, False, True, False, True],
})


def hitung_hasil(data):
    # Tulis kodemu di sini
    return {}


print(hitung_hasil(contoh))
`,
    setup: 'import pandas as pd\nCONTOH = pd.DataFrame({"fraud": [True, True, False, False, True], "ditandai": [True, False, True, False, True]})\n',
    tests: [
      ['Lima transaksi', 'hitung_hasil(CONTOH)', "{'tertangkap': 2, 'lolos': 1, 'salah_tuduh': 1}"],
      ['Tidak ada yang ditandai', 'hitung_hasil(CONTOH.assign(ditandai=False))', "{'tertangkap': 0, 'lolos': 3, 'salah_tuduh': 0}"],
    ],
    hints: ['Tertangkap berarti fraud dan ditandai: <code>(data["fraud"] &amp; data["ditandai"]).sum()</code>.', 'Tanda <code>~</code> membalik benar menjadi salah. Lolos adalah fraud yang tidak ditandai. Bungkus hasilnya dengan <code>int()</code>.'],
    solution: `def hitung_hasil(data):
    fraud, ditandai = data["fraud"], data["ditandai"]
    return {
        "tertangkap": int((fraud & ditandai).sum()),
        "lolos": int((fraud & ~ditandai).sum()),
        "salah_tuduh": int((~fraud & ditandai).sum()),
    }
`,
  },
  {
    id: 'c5', type: 'python', title: 'Memilih Batas dengan Kapasitas Terbatas',
    body: '<p>Tim hanya sanggup memeriksa sejumlah alarm. Lengkapi <code>pilih_batas(skor, kapasitas)</code>. Kembalikan batas terendah dari daftar <code>[50, 60, 70, 80, 90]</code> yang jumlah alarmnya tidak melebihi kapasitas. Transaksi ditandai jika skornya sama dengan batas atau lebih.</p><p>Jika tidak ada batas yang cukup, kembalikan <code>None</code>.</p>',
    starter: `import pandas as pd


def pilih_batas(skor, kapasitas):
    # Tulis kodemu di sini
    return None


print(pilih_batas(pd.Series([95, 80, 72, 60, 40, 30]), 3))
`,
    setup: 'import pandas as pd\nSKOR = pd.Series([95, 80, 72, 60, 40, 30])\n',
    tests: [
      ['Kapasitas 3', 'pilih_batas(SKOR, 3)', '70'],
      ['Kapasitas 10', 'pilih_batas(SKOR, 10)', '50'],
      ['Kapasitas 0', 'pilih_batas(SKOR, 0)', 'None'],
    ],
    hints: ['Periksa batas dari yang terendah dengan perulangan <code>for</code>.', 'Jumlah alarmnya <code>(skor &gt;= batas).sum()</code>. Begitu tidak melebihi kapasitas, langsung <code>return batas</code>.'],
    solution: `def pilih_batas(skor, kapasitas):
    for batas in [50, 60, 70, 80, 90]:
        jumlah_alarm = (skor >= batas).sum()
        if jumlah_alarm <= kapasitas:
            return batas
    return None
`,
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Statistik', bank: 'statistics', count: 5 },
  {
    id: 'e2', type: 'essay', title: 'Alarm di Kehidupan Sehari-hari',
    question: 'Cari satu contoh lain ketika alarm sering salah karena kejadiannya jarang, misalnya tes kesehatan atau pendeteksi asap. Perkirakan angkanya, lalu hitung precision-nya.',
    key: 'Jawaban yang baik menyebut base rate, recall, dan false positive rate, meskipun berupa perkiraan, lalu menghitung precision dengan benar. Contoh: penyakit 0,5%, tes menangkap 95% dan salah pada 5% orang sehat. Dari 1.000 orang, 4,75 benar dan 49,75 salah, jadi precision sekitar 9%.',
  },
];

export default arrangeSteps([baseRate, exercises], `
  b1 c4
  r1 q1 c1 c2
  b2 c5
  c3 q2
  a1 e1 e2
`);
