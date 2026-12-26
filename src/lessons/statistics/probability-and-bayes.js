// Jalur Data Scientist, sesi 1: Peluang dan Teorema Bayes.
import { arrangeSteps } from '../arrange-steps.js';
import { probability } from '../theory/statistics.js';
const exercises = [
  {
    id: 'q1', type: 'quiz', title: 'Membaca Tabel Peluang',
    question: 'Dari tabel di materi, berapa P(ulasan buruk | tepat waktu)?',
    options: ['10 / 100', '10 / 80', '10 / 25', '70 / 80'], answer: 1,
    why: 'Syaratnya tepat waktu, jadi pembaginya hanya 80 pesanan yang tepat waktu.',
  },
  {
    id: 'c1', type: 'python', title: 'Peluang Bersyarat dari Data',
    body: '<p>Lengkapi <code>peluang(df, kejadian, syarat)</code>. Kedua nama kolom berisi benar atau salah. Kembalikan P(kejadian | syarat).</p><p>Jika tidak ada baris yang memenuhi syarat, kembalikan <code>None</code>.</p>',
    starter: `import pandas as pd

pesanan = pd.DataFrame({
    "terlambat": [True] * 20 + [False] * 80,
    "buruk": [True] * 15 + [False] * 5 + [True] * 10 + [False] * 70,
})


def peluang(df, kejadian, syarat):
    # Tulis kodemu di sini
    return None


print(peluang(pesanan, "buruk", "terlambat"))
`,
    setup: `import pandas as pd
DATA = pd.DataFrame({"terlambat": [True] * 20 + [False] * 80, "buruk": [True] * 15 + [False] * 5 + [True] * 10 + [False] * 70})
`,
    tests: [
      ['P(buruk | terlambat)', "peluang(DATA, 'buruk', 'terlambat')", '0.75'],
      ['P(terlambat | buruk)', "peluang(DATA, 'terlambat', 'buruk')", '0.6'],
      ['Tidak ada yang memenuhi syarat', "peluang(DATA.assign(nol=False), 'buruk', 'nol')", 'None'],
    ],
    hints: ['Ambil dulu baris yang syaratnya benar: <code>df[df[syarat]]</code>.', 'Rata-rata kolom benar atau salah adalah peluangnya.'],
    solution: `def peluang(df, kejadian, syarat):
    terpilih = df[df[syarat]]
    if len(terpilih) == 0:
        return None
    return float(terpilih[kejadian].mean())
`,
  },
  {
    id: 'c2', type: 'python', title: 'Menulis Rumus Bayes',
    body: '<p>Lengkapi <code>bayes(prior, benar, salah)</code>.</p><ul><li><code>prior</code>: P(A)</li><li><code>benar</code>: P(bukti | A)</li><li><code>salah</code>: P(bukti | bukan A)</li></ul><p>Kembalikan P(A | bukti).</p>',
    starter: `def bayes(prior, benar, salah):
    # Tulis kodemu di sini
    return 0


print(bayes(0.2, 0.5, 0.05))
`,
    tests: [
      ['Contoh email spam', 'round(bayes(0.2, 0.5, 0.05), 4)', '0.7143'],
      ['Bukti tidak membedakan apa pun', 'round(bayes(0.3, 0.4, 0.4), 4)', '0.3'],
      ['Kejadian yang sangat jarang', 'round(bayes(0.001, 0.99, 0.01), 4)', '0.0902'],
    ],
    hints: ['P(bukti) = prior × benar + (1 - prior) × salah.'],
    solution: `def bayes(prior, benar, salah):
    bukti = prior * benar + (1 - prior) * salah
    return prior * benar / bukti
`,
  },
  {
    id: 'c3', type: 'python', title: 'Memeriksa Rumus dengan Simulasi',
    body: '<p>Lengkapi <code>simulasi(prior, benar, salah, n)</code>. Buat <code>n</code> kejadian acak, lalu hitung bagian yang benar A di antara yang menunjukkan bukti.</p><p>Pakai <code>rng</code> yang sudah dibuat supaya hasilnya selalu sama.</p>',
    starter: `import numpy as np


def simulasi(prior, benar, salah, n):
    rng = np.random.default_rng(42)
    a = rng.random(n) < prior  # True jika A terjadi
    # Tulis kodemu di sini: tentukan bukti untuk setiap kejadian
    return 0


print(simulasi(0.2, 0.5, 0.05, 200_000))
`,
    setup: 'import numpy as np\n',
    tests: [
      ['Mendekati hasil rumus', 'abs(simulasi(0.2, 0.5, 0.05, 200_000) - 0.7143) < 0.01', 'True'],
      ['Mendekati untuk prior 0,5', 'abs(simulasi(0.5, 0.8, 0.3, 200_000) - 0.7273) < 0.01', 'True'],
    ],
    hints: ['Peluang munculnya bukti berbeda untuk setiap baris: <code>np.where(a, benar, salah)</code>.', '<code>bukti = rng.random(n) &lt; np.where(a, benar, salah)</code>, lalu <code>a[bukti].mean()</code>.'],
    solution: `import numpy as np

def simulasi(prior, benar, salah, n):
    rng = np.random.default_rng(42)
    a = rng.random(n) < prior
    bukti = rng.random(n) < np.where(a, benar, salah)
    return float(a[bukti].mean())
`,
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Statistik', bank: 'statistics', count: 4 },
  {
    id: 'e1', type: 'essay', title: 'Bayes dalam Kalimat Biasa', question: 'Jelaskan teorema Bayes kepada orang yang tidak belajar statistik, dengan satu contoh dari kehidupan sehari-hari.',
    key: 'Intinya: keyakinan awal diperbarui oleh bukti baru, dan bukti yang sama bisa berarti sedikit jika kejadiannya memang jarang. Contohnya harus punya keyakinan awal, bukti, dan keyakinan setelahnya.',
  },
  {
    id: 'c0', type: 'python', title: 'Ringkasan Sebuah Kolom',
    body: '<p>Lengkapi <code>ringkas(angka)</code> yang menerima satu kolom angka. Kembalikan dictionary berisi <code>"rata"</code>, <code>"median"</code>, dan <code>"condong"</code>.</p><p><code>"condong"</code> bernilai <code>True</code> jika rata-ratanya lebih dari 1,2 kali median, tanda bahwa ada nilai besar yang menariknya.</p>',
    starter: `import pandas as pd


def ringkas(angka):
    # Tulis kodemu di sini
    return {}


print(ringkas(pd.Series([5, 6, 6, 7, 96])))
`,
    setup: 'import pandas as pd\n',
    tests: [
      ['Gaji dengan satu nilai besar', 'ringkas(pd.Series([5, 6, 6, 7, 96]))', "{'rata': 24.0, 'median': 6.0, 'condong': True}"],
      ['Data yang seimbang', 'ringkas(pd.Series([4, 5, 6]))', "{'rata': 5.0, 'median': 5.0, 'condong': False}"],
    ],
    hints: ['Pakai <code>angka.mean()</code> dan <code>angka.median()</code>, lalu simpan di variabel supaya bisa dibandingkan.', 'Bungkus perbandingannya dengan <code>bool()</code>: <code>bool(rata &gt; 1.2 * median)</code>.'],
    solution: `def ringkas(angka):
    rata = float(angka.mean())
    median = float(angka.median())
    return {"rata": rata, "median": median, "condong": bool(rata > 1.2 * median)}
`,
  },
  {
    id: 'q0', type: 'quiz', title: 'Dua Pesanan Terlambat',
    question: 'Peluang satu pesanan terlambat adalah 0,1. Jika dua pesanan tidak saling memengaruhi, berapa peluang keduanya terlambat?',
    options: ['0,2', '0,1', '0,01', '0,9'], answer: 2,
    why: 'Kejadian yang tidak saling memengaruhi dikalikan: 0,1 × 0,1 = 0,01. Penjumlahan dipakai untuk "salah satu", bukan untuk "keduanya".',
  },
  {
    id: 'x1', type: 'external', minutes: 30, title: 'Delapan Soal dari OpenIntro',
    body: '<p>Buka OpenIntro Statistics yang bisa diunduh gratis, lalu kerjakan delapan soal di akhir bab 2 dan 3. Kerjakan di kertas, lalu cocokkan dengan kunci jawaban soal bernomor ganjil di bagian belakang buku.</p>',
    tasks: ['Empat soal dari bab 2', 'Empat soal dari bab 3', 'Soal yang salah sudah dipahami penyebabnya'],
    proof: 'Contoh: 6 dari 8 benar, salah di peluang bersyarat.',
    links: [['OpenIntro Statistics', 'https://www.openintro.org/book/os/']],
  },
];

export default arrangeSteps([probability, exercises], `
  b1 c0
  b2 q0
  r1 q1 c1
  r2 c2 c3
  a1 e1 x1
`);
