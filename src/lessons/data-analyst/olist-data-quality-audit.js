// Sesi 9: Audit Kualitas Data Olist.
import { arrangeSteps } from '../arrange-steps.js';
import { audit } from '../theory/olist.js';
const LOAD = `import pandas as pd

pesanan = pd.read_csv("orders.csv", parse_dates=["purchase_date", "delivered_date", "estimated_date"])
barang = pd.read_csv("order_items.csv")
bayar = pd.read_csv("payments.csv")
ulasan = pd.read_csv("reviews.csv")
pelanggan = pd.read_csv("customers.csv")
`;

const exercises = [
  {
    id: 'c1', type: 'python', title: 'Memeriksa Kunci Unik',
    body: '<p>Lengkapi <code>kunci_ganda(df, kolom)</code>. Kembalikan list nilai kunci yang muncul lebih dari sekali, sudah diurutkan.</p><p><code>kolom</code> selalu berupa satu nama kolom.</p>',
    starter: `${LOAD}
def kunci_ganda(df, kolom):
    # Tulis kodemu di sini
    return []


print(kunci_ganda(pesanan, "order_id"))
print(kunci_ganda(bayar, "order_id"))
`,
    setup: LOAD,
    tests: [
      ['orders tidak punya kunci ganda', "kunci_ganda(pesanan, 'order_id')", '[]'],
      ['payments boleh punya beberapa baris', "kunci_ganda(bayar, 'order_id')", "['O02', 'O07']"],
      ['Setiap nilai ditulis sekali', "kunci_ganda(pd.DataFrame({'k': [3, 1, 3, 3, 1]}), 'k')", '[1, 3]'],
    ],
    hints: ['<code>df[kolom].duplicated()</code> menandai kemunculan kedua dan seterusnya.', 'Ambil nilai uniknya, urutkan, lalu ubah menjadi list: <code>sorted(....unique().tolist())</code>.'],
    solution: `import pandas as pd

def kunci_ganda(df, kolom):
    ganda = df.loc[df[kolom].duplicated(), kolom]
    return sorted(ganda.unique().tolist())
`,
  },
  {
    id: 'c2', type: 'python', title: 'Memeriksa Hubungan Antartabel',
    body: '<p>Lengkapi <code>tanpa_pasangan(kiri, kanan, kunci)</code>. Kembalikan list kunci di tabel <code>kiri</code> yang tidak ada di tabel <code>kanan</code>, sudah diurutkan dan tanpa ganda.</p>',
    starter: `${LOAD}
def tanpa_pasangan(kiri, kanan, kunci):
    # Tulis kodemu di sini
    return []


print("Pesanan tanpa barang:", tanpa_pasangan(pesanan, barang, "order_id"))
print("Pesanan tanpa ulasan:", tanpa_pasangan(pesanan, ulasan, "order_id"))
`,
    setup: LOAD,
    tests: [
      ['Pesanan tanpa barang', "tanpa_pasangan(pesanan, barang, 'order_id')", "['O13']"],
      ['Pesanan tanpa ulasan', "tanpa_pasangan(pesanan, ulasan, 'order_id')", "['O09', 'O13']"],
      ['Semua barang punya pesanan', "tanpa_pasangan(barang, pesanan, 'order_id')", '[]'],
      ['Pelanggan tanpa pesanan', "tanpa_pasangan(pelanggan, pesanan, 'customer_id')", "['C8']"],
    ],
    hints: ['<code>kiri[kunci].isin(kanan[kunci])</code> menghasilkan benar atau salah untuk setiap baris.', 'Balikkan dengan tanda <code>~</code>, lalu ambil nilai uniknya.'],
    solution: `import pandas as pd

def tanpa_pasangan(kiri, kanan, kunci):
    hilang = kiri.loc[~kiri[kunci].isin(kanan[kunci]), kunci]
    return sorted(hilang.unique().tolist())
`,
  },
  {
    id: 'c3', type: 'python', title: 'Memeriksa Urutan Tanggal',
    body: '<p>Lengkapi <code>tanggal_mustahil(df)</code>. Kembalikan list <code>order_id</code> yang <code>delivered_date</code>-nya lebih awal daripada <code>purchase_date</code>.</p><p>Tanggal kosong tidak dianggap salah.</p>',
    starter: `${LOAD}
def tanggal_mustahil(df):
    # Tulis kodemu di sini
    return []


print(tanggal_mustahil(pesanan))
`,
    setup: `${LOAD}
RUSAK = pesanan.copy()
RUSAK.loc[RUSAK["order_id"] == "O04", "delivered_date"] = pd.Timestamp("2018-01-30")
`,
    tests: [
      ['Data latihan bersih', 'tanggal_mustahil(pesanan)', '[]'],
      ['Menemukan tanggal yang dirusak', 'tanggal_mustahil(RUSAK)', "['O04']"],
    ],
    hints: ['Dua kolom tanggal bisa langsung dibandingkan dengan tanda <code>&lt;</code>.', 'Perbandingan dengan tanggal kosong selalu menghasilkan <code>False</code>, jadi tidak perlu ditangani khusus.'],
    solution: `import pandas as pd

def tanggal_mustahil(df):
    salah = df["delivered_date"] < df["purchase_date"]
    return df.loc[salah, "order_id"].tolist()
`,
  },
  {
    id: 'q1', type: 'quiz', title: 'Tanggal Terima yang Kosong',
    question: 'Tiga pesanan punya <code>delivered_date</code> kosong. Pemeriksaan apa yang paling tepat berikutnya?',
    options: ['Menghapus ketiga pesanan itu', 'Memeriksa status ketiganya, karena pesanan yang belum tiba memang wajar kosong', 'Mengisi dengan tanggal perkiraan tiba', 'Mengisi dengan tanggal hari ini'], answer: 1,
    why: 'Nilai kosong bisa punya arti. Masalah baru ada jika pesanan berstatus <code>delivered</code> tidak punya tanggal terima.',
  },
  {
    id: 'c4', type: 'python', title: 'Memeriksa Rentang Nilai',
    body: '<p>Lengkapi <code>di_luar_rentang(df, kolom, bawah, atas)</code>. Kembalikan jumlah baris yang nilainya di bawah <code>bawah</code> atau di atas <code>atas</code>. Nilai kosong tidak dihitung.</p>',
    starter: `${LOAD}
def di_luar_rentang(df, kolom, bawah, atas):
    # Tulis kodemu di sini
    return 0


print(di_luar_rentang(ulasan, "score", 1, 5))
print(di_luar_rentang(barang, "price", 1, 300))
`,
    setup: LOAD,
    tests: [
      ['Skor ulasan 1 sampai 5', "di_luar_rentang(ulasan, 'score', 1, 5)", '0'],
      ['Harga di atas 300', "di_luar_rentang(barang, 'price', 1, 300)", '3'],
      ['Batas ikut dianggap benar', "di_luar_rentang(pd.DataFrame({'x': [0, 1, 5, 6, None]}), 'x', 1, 5)", '2'],
    ],
    hints: ['Buat syarat untuk dua sisi, lalu gabungkan dengan tanda <code>|</code>. Setiap syarat harus di dalam kurung.', 'Jumlahkan nilai benar dengan <code>.sum()</code>, lalu ubah menjadi <code>int</code>.'],
    solution: `import pandas as pd

def di_luar_rentang(df, kolom, bawah, atas):
    nilai = df[kolom]
    return int(((nilai < bawah) | (nilai > atas)).sum())
`,
  },
  {
    id: 'c5', type: 'python', title: 'Laporan Audit',
    body: `<p>Lengkapi <code>laporan_audit(pesanan, barang, ulasan)</code>. Kembalikan dictionary dengan tiga isi:</p>
<ul><li><code>"baris"</code>: jumlah baris <code>pesanan</code>.</li><li><code>"terkirim_tanpa_tanggal"</code>: jumlah pesanan <code>delivered</code> yang <code>delivered_date</code>-nya kosong.</li><li><code>"persen_punya_ulasan"</code>: persentase pesanan yang punya ulasan, dibulatkan satu desimal.</li></ul>`,
    starter: `${LOAD}
def laporan_audit(pesanan, barang, ulasan):
    # Tulis kodemu di sini
    return {}


print(laporan_audit(pesanan, barang, ulasan))
`,
    setup: `${LOAD}
KURANG = pesanan.copy()
KURANG.loc[KURANG["order_id"].isin(["O01", "O02"]), "delivered_date"] = pd.NaT
`,
    tests: [
      ['Data latihan', 'laporan_audit(pesanan, barang, ulasan)', "{'baris': 14, 'terkirim_tanpa_tanggal': 0, 'persen_punya_ulasan': 85.7}"],
      ['Dua tanggal dihilangkan', "laporan_audit(KURANG, barang, ulasan)['terkirim_tanpa_tanggal']", '2'],
    ],
    hints: ['Rata-rata dari kolom benar atau salah sama dengan persentasenya: <code>syarat.mean() * 100</code>.', 'Gabungkan dua syarat dengan <code>&amp;</code>: status <code>delivered</code> dan tanggal kosong.'],
    solution: `import pandas as pd

def laporan_audit(pesanan, barang, ulasan):
    terkirim = pesanan["status"] == "delivered"
    tanpa_tanggal = pesanan["delivered_date"].isna()
    punya_ulasan = pesanan["order_id"].isin(ulasan["order_id"])
    return {
        "baris": len(pesanan),
        "terkirim_tanpa_tanggal": int((terkirim & tanpa_tanggal).sum()),
        "persen_punya_ulasan": round(float(punya_ulasan.mean() * 100), 1),
    }
`,
  },
  {
    id: 'e1', type: 'essay', title: 'Menentukan Prioritas', question: 'Audit menemukan 1 pesanan tanpa barang dan 2 pesanan tanpa ulasan. Mana yang kamu tangani lebih dulu jika laporannya tentang pendapatan? Jelaskan.',
    key: 'Pesanan tanpa barang, karena pendapatan dihitung dari tabel barang sehingga pesanan itu hilang dari total. Ulasan yang kosong tidak memengaruhi pendapatan, tetapi tetap dicatat karena berpengaruh pada analisis kepuasan.',
  },
  {
    id: 'x1', type: 'external', minutes: 40, title: 'Audit Data Olist Asli',
    body: '<p>Jalankan kelima fungsi tadi pada file Olist asli di laptopmu. Fungsinya bisa langsung disalin, karena bentuk tabelnya mirip.</p>',
    tasks: ['Lima pemeriksaan sudah dijalankan', 'Setiap temuan punya dampak dan tindakan', 'Hasilnya disimpan di <code>audit.ipynb</code>'],
    proof: 'Contoh: ... pesanan tidak punya data barang, dampaknya ...',
    links: [['Dataset Olist di Kaggle', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce']],
  },
];

export default arrangeSteps([audit, exercises], `
  r1 b1
  c1 c2 c3 q1 c4 c5
  e1 x1
`);
