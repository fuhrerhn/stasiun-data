// Sesi 11: Keterlambatan dan Skor Ulasan.
import { arrangeSteps } from '../arrange-steps.js';
import { lateDelivery } from '../theory/olist.js';
const LOAD = `import pandas as pd

pesanan = pd.read_csv("orders.csv", parse_dates=["purchase_date", "delivered_date", "estimated_date"])
ulasan = pd.read_csv("reviews.csv")
`;
const MARK_LATE = `def tandai_terlambat(pesanan):
    hasil = pesanan[pesanan["status"] == "delivered"].copy()
    hasil["hari_terlambat"] = (hasil["delivered_date"] - hasil["estimated_date"]).dt.days
    hasil["terlambat"] = hasil["hari_terlambat"] > 0
    return hasil
`;

const exercises = [
  {
    id: 'c1', type: 'python', title: 'Menandai Pesanan Terlambat',
    body: `<p>Lengkapi <code>tandai_terlambat(pesanan)</code>. Ambil pesanan <code>delivered</code> saja, lalu tambahkan dua kolom:</p>
<ul><li><code>hari_terlambat</code>: selisih hari antara <code>delivered_date</code> dan <code>estimated_date</code>. Nilai negatif berarti lebih cepat.</li><li><code>terlambat</code>: benar jika <code>hari_terlambat</code> lebih dari 0.</li></ul>`,
    starter: `${LOAD}
def tandai_terlambat(pesanan):
    hasil = pesanan.copy()
    # Tulis kodemu di sini

    return hasil


print(tandai_terlambat(pesanan))
`,
    setup: LOAD,
    tests: [
      ['Hanya pesanan yang sudah tiba', 'len(tandai_terlambat(pesanan))', '11'],
      ['O06 terlambat 6 hari', "tandai_terlambat(pesanan).set_index('order_id').loc['O06', 'hari_terlambat']", '6'],
      ['O01 lebih cepat 8 hari', "tandai_terlambat(pesanan).set_index('order_id').loc['O01', 'hari_terlambat']", '-8'],
      ['Tiga pesanan terlambat', "int(tandai_terlambat(pesanan)['terlambat'].sum())", '3'],
    ],
    hints: ['Saring dulu: <code>pesanan[pesanan["status"] == "delivered"].copy()</code>.', 'Selisih dua kolom tanggal diubah menjadi angka hari dengan <code>.dt.days</code>.'],
    solution: `import pandas as pd

${MARK_LATE}`,
  },
  {
    id: 'c2', type: 'python', title: 'Membandingkan Dua Kelompok',
    body: '<p>Lengkapi <code>ringkas_skor(pesanan, ulasan)</code>. Gabungkan dengan ulasan, lalu kembalikan DataFrame dengan indeks <code>terlambat</code> dan dua kolom: <code>jumlah</code> dan <code>rata_skor</code> (dibulatkan dua desimal).</p><p>Fungsi <code>tandai_terlambat</code> sudah tersedia.</p>',
    starter: `${LOAD}
def ringkas_skor(pesanan, ulasan):
    data = tandai_terlambat(pesanan)
    # Tulis kodemu di sini

    return data


print(ringkas_skor(pesanan, ulasan))
`,
    setup: LOAD + MARK_LATE,
    tests: [
      ['Delapan pesanan tepat waktu', "ringkas_skor(pesanan, ulasan).loc[False, 'jumlah']", '8'],
      ['Skor kelompok tepat waktu', "ringkas_skor(pesanan, ulasan).loc[False, 'rata_skor']", '4.38'],
      ['Skor kelompok terlambat', "ringkas_skor(pesanan, ulasan).loc[True, 'rata_skor']", '1.67'],
    ],
    hints: ['Gabungkan dengan <code>data.merge(ulasan, on="order_id")</code>.', '<code>groupby("terlambat")["score"].agg(jumlah="count", rata_skor="mean").round(2)</code>.'],
    solution: `import pandas as pd

def ringkas_skor(pesanan, ulasan):
    data = tandai_terlambat(pesanan).merge(ulasan, on="order_id")
    return data.groupby("terlambat")["score"].agg(jumlah="count", rata_skor="mean").round(2)
`,
  },
  {
    id: 'c3', type: 'python', title: 'Grafik Perbandingan Skor',
    body: `<p>Lengkapi <code>buat_grafik(ringkasan)</code> supaya menghasilkan grafik batang dari kolom <code>rata_skor</code>, lalu kembalikan objek <code>ax</code>-nya.</p>
<ul><li>Judul berisi temuan.</li><li>Sumbu tegak diberi nama dan mulai dari 0 sampai 5, sesuai rentang skor.</li></ul>`,
    starter: `import matplotlib.pyplot as plt
import pandas as pd

ringkasan = pd.DataFrame({"jumlah": [8, 3], "rata_skor": [4.38, 1.67]}, index=["Tepat waktu", "Terlambat"])


def buat_grafik(ringkasan):
    fig, ax = plt.subplots(figsize=(6, 4))
    # Tulis kodemu di sini

    return ax


buat_grafik(ringkasan)
`,
    setup: `import matplotlib.pyplot as plt
import pandas as pd
RINGKASAN = pd.DataFrame({"jumlah": [8, 3], "rata_skor": [4.38, 1.67]}, index=["Tepat waktu", "Terlambat"])
`,
    tests: [
      ['Ada dua batang', 'len(buat_grafik(RINGKASAN).patches)', '2'],
      ['Tinggi batang sesuai data', '[round(float(b.get_height()), 2) for b in buat_grafik(RINGKASAN).patches]', '[4.38, 1.67]'],
      ['Judul terisi', 'len(buat_grafik(RINGKASAN).get_title()) > 5', 'True'],
      ['Sumbu tegak punya nama', 'len(buat_grafik(RINGKASAN).get_ylabel()) > 0', 'True'],
      ['Sumbu tegak dari 0 sampai 5', '[float(v) for v in buat_grafik(RINGKASAN).get_ylim()]', '[0.0, 5.0]'],
    ],
    hints: ['Batangnya: <code>ax.bar(ringkasan.index, ringkasan["rata_skor"])</code>.', 'Lengkapi dengan <code>ax.set_title(...)</code>, <code>ax.set_ylabel(...)</code>, dan <code>ax.set_ylim(0, 5)</code>.'],
    solution: `import matplotlib.pyplot as plt

def buat_grafik(ringkasan):
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.bar(ringkasan.index, ringkasan["rata_skor"], color=["#2360b5", "#b87a00"])
    ax.set_title("Pesanan terlambat mendapat skor lebih rendah")
    ax.set_ylabel("Rata-rata skor ulasan (1 sampai 5)")
    ax.set_ylim(0, 5)
    return ax
`,
  },
  {
    id: 'q1', type: 'quiz', title: 'Sumbu yang Tidak Mulai dari Nol',
    question: 'Grafik batang rata-rata skor memakai sumbu tegak dari 4,0 sampai 4,5. Apa akibatnya?',
    options: ['Tidak ada, karena angkanya tetap benar', 'Selisih kecil terlihat jauh lebih besar daripada kenyataannya', 'Grafiknya tidak bisa dibaca', 'Rata-ratanya berubah'], answer: 1,
    why: 'Panjang batang dibaca sebagai besarnya nilai. Jika tidak mulai dari nol, perbandingan panjangnya menyesatkan.',
  },
  {
    id: 'c4', type: 'python', title: 'Kelompok Lama Keterlambatan',
    body: '<p>Lengkapi <code>kelompokkan(hari)</code> yang menerima satu kolom berisi <code>hari_terlambat</code>. Kembalikan kolom teks dengan tiga kelompok:</p><ul><li><code>"tepat waktu"</code>: 0 hari atau kurang</li><li><code>"1-3 hari"</code></li><li><code>"lebih dari 3 hari"</code></li></ul>',
    starter: `import pandas as pd


def kelompokkan(hari):
    # Tulis kodemu di sini
    return hari


print(kelompokkan(pd.Series([-8, 0, 1, 3, 4, 6])))
`,
    tests: [
      ['Batas setiap kelompok', 'kelompokkan(pd.Series([-8, 0, 1, 3, 4, 6])).astype(str).tolist()', "['tepat waktu', 'tepat waktu', '1-3 hari', '1-3 hari', 'lebih dari 3 hari', 'lebih dari 3 hari']"],
    ],
    setup: 'import pandas as pd\n',
    hints: ['<code>pd.cut</code> membagi angka menurut batas yang kamu tentukan.', '<code>pd.cut(hari, bins=[-float("inf"), 0, 3, float("inf")], labels=[...])</code>. Batas kanan ikut masuk ke kelompoknya.'],
    solution: `import pandas as pd

def kelompokkan(hari):
    batas = [-float("inf"), 0, 3, float("inf")]
    nama = ["tepat waktu", "1-3 hari", "lebih dari 3 hari"]
    return pd.cut(hari, bins=batas, labels=nama)
`,
  },
  {
    id: 'q2', type: 'quiz', title: 'Hubungan dan Sebab',
    question: 'Skor pesanan terlambat lebih rendah. Pernyataan mana yang didukung oleh data ini?',
    options: ['Mempercepat pengiriman pasti menaikkan skor', 'Keterlambatan adalah satu-satunya penyebab skor rendah', 'Di data ini, pesanan terlambat punya rata-rata skor lebih rendah', 'Pelanggan tidak peduli pada kualitas barang'], answer: 2,
    why: 'Datanya menunjukkan perbedaan antara dua kelompok. Untuk menyebut sebab, faktor lain seperti jarak dan jenis produk harus diperiksa dulu.',
  },
  {
    id: 'e1', type: 'essay', title: 'Menulis Temuan', question: 'Tulis satu temuan dari sesi ini dalam dua kalimat untuk manajer operasional. Sertakan angka dan batasannya.',
    key: 'Contoh: Tiga pesanan yang terlambat punya rata-rata skor 1,67, sedangkan delapan pesanan tepat waktu 4,38. Jumlah pesanannya masih sedikit dan faktor lain belum diperiksa, jadi hasil ini perlu dicek ulang di data lengkap.',
  },
  {
    id: 'x1', type: 'external', minutes: 80, title: 'Lima Grafik dari Olist Asli',
    body: '<p>Ulangi analisis ini pada dataset Olist asli. Setiap grafik harus menjawab satu pertanyaan dan punya satu temuan tertulis.</p>',
    tasks: ['Lima grafik selesai', 'Setiap grafik punya satu kalimat temuan', 'Jumlah data di setiap kelompok ikut ditulis'],
    links: [['Dataset Olist di Kaggle', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce']],
  },
  {
    id: 'c5', type: 'python', title: 'Persentase Skor Rendah',
    body: '<p>Rata-rata bisa menutupi pelanggan yang sangat kecewa. Lengkapi <code>persen_skor_rendah(pesanan, ulasan)</code>. Kembalikan dictionary dengan kunci <code>"tepat"</code> dan <code>"terlambat"</code>, berisi persentase ulasan yang skornya 1 atau 2, dibulatkan satu desimal.</p><p>Fungsi <code>tandai_terlambat</code> sudah tersedia.</p>',
    starter: `${LOAD}
def persen_skor_rendah(pesanan, ulasan):
    data = tandai_terlambat(pesanan).merge(ulasan, on="order_id")
    # Tulis kodemu di sini
    return {}


print(persen_skor_rendah(pesanan, ulasan))
`,
    setup: LOAD + MARK_LATE,
    tests: [
      ['Kelompok tepat waktu', "persen_skor_rendah(pesanan, ulasan)['tepat']", '0.0'],
      ['Kelompok terlambat', "persen_skor_rendah(pesanan, ulasan)['terlambat']", '100.0'],
    ],
    hints: ['Buat kolom benar atau salah: <code>data["rendah"] = data["score"] &lt;= 2</code>. Rata-ratanya adalah persentasenya.', 'Kelompokkan menurut <code>terlambat</code>, ambil <code>mean() * 100</code>, lalu susun dictionary dari hasil untuk <code>False</code> dan <code>True</code>.'],
    solution: `import pandas as pd

def persen_skor_rendah(pesanan, ulasan):
    data = tandai_terlambat(pesanan).merge(ulasan, on="order_id")
    data["rendah"] = data["score"] <= 2
    persen = data.groupby("terlambat")["rendah"].mean() * 100
    return {"tepat": round(float(persen[False]), 1), "terlambat": round(float(persen[True]), 1)}
`,
  },
];

export default arrangeSteps([lateDelivery, exercises], `
  r1 c1
  b1 c2
  b2 c3 q1 c4 c5
  b3 q2 e1 x1
`);
