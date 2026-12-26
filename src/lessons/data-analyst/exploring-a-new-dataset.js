// Sesi 13: Eksplorasi Dataset Baru. Datanya public/data/coffee_sales.csv.
import { arrangeSteps } from '../arrange-steps.js';
import { exploring } from '../theory/pandas.js';
const LOAD = `import pandas as pd

kopi = pd.read_csv("coffee_sales.csv")
`;
const CLEAN = `def bersihkan(df):
    hasil = df.drop_duplicates()
    hasil = hasil[hasil["quantity"] <= 20].copy()
    hasil["date"] = pd.to_datetime(hasil["date"])
    hasil["pendapatan"] = hasil["quantity"] * hasil["unit_price"]
    return hasil
`;

const exercises = [
  {
    id: 'c1', type: 'python', title: 'Profil Setiap Kolom',
    body: '<p>Lengkapi <code>profil(df)</code>. Kembalikan DataFrame dengan indeks nama kolom dan dua kolom: <code>kosong</code> (jumlah nilai kosong) dan <code>unik</code> (jumlah nilai berbeda).</p>',
    starter: `${LOAD}
def profil(df):
    # Tulis kodemu di sini
    return df


print(kopi.head())
print(profil(kopi))
`,
    setup: LOAD.replace('kopi =', 'KOPI ='),
    tests: [
      ['Cara bayar kosong 12 baris', "profil(KOPI).loc['payment', 'kosong']", '12'],
      ['Tujuh produk', "profil(KOPI).loc['product', 'unik']", '7'],
      ['Semua kolom ada', 'len(profil(KOPI))', '9'],
    ],
    hints: ['<code>df.isna().sum()</code> dan <code>df.nunique()</code> sama-sama memakai nama kolom sebagai indeks.', 'Gabungkan: <code>pd.DataFrame({"kosong": ..., "unik": ...})</code>.'],
    solution: `import pandas as pd

def profil(df):
    return pd.DataFrame({"kosong": df.isna().sum(), "unik": df.nunique()})
`,
  },
  {
    id: 'c2', type: 'python', title: 'Menemukan Baris yang Janggal',
    body: `<p>Ada baris yang tercatat dua kali dan satu <code>quantity</code> yang tidak masuk akal. Lengkapi <code>bersihkan(df)</code>:</p>
<ol><li>Buang baris yang seluruh isinya ganda.</li><li>Buang baris dengan <code>quantity</code> lebih dari 20.</li><li>Ubah <code>date</code> menjadi tanggal.</li><li>Tambahkan kolom <code>pendapatan</code>, yaitu jumlah dikali harga satuan.</li></ol>`,
    starter: `${LOAD}
print(kopi["quantity"].describe())


def bersihkan(df):
    hasil = df.copy()
    # Tulis kodemu di sini

    return hasil


print(len(kopi), "menjadi", len(bersihkan(kopi)))
`,
    setup: LOAD.replace('kopi =', 'KOPI ='),
    tests: [
      ['Tersisa 236 baris', 'len(bersihkan(KOPI))', '236'],
      ['Jumlah terbesar 4', "int(bersihkan(KOPI)['quantity'].max())", '4'],
      ['Total pendapatan', "int(bersihkan(KOPI)['pendapatan'].sum())", '8008000'],
      ['Kolom date berjenis tanggal', "pd.api.types.is_datetime64_any_dtype(bersihkan(KOPI)['date'])", 'True'],
    ],
    hints: ['Baris ganda dibuang dengan <code>drop_duplicates()</code>.', 'Setelah menyaring, panggil <code>.copy()</code> sebelum menambah kolom.'],
    solution: `import pandas as pd

${CLEAN}`,
  },
  {
    id: 'q1', type: 'quiz', title: 'Jumlah 120 dalam Satu Transaksi',
    question: 'Satu transaksi berisi 120 gelas, sedangkan transaksi lain paling banyak 4. Apa yang sebaiknya kamu lakukan di pekerjaan nyata?',
    options: ['Langsung menghapusnya tanpa catatan', 'Membiarkannya, karena semua data pasti benar', 'Menanyakan ke pemilik data, lalu mencatat keputusan dan dampaknya', 'Mengubahnya menjadi 12'], answer: 2,
    why: 'Bisa jadi salah ketik, bisa juga pesanan kantor. Selama belum jelas, laporkan hasil dengan dan tanpa baris itu.',
  },
  {
    id: 'c3', type: 'python', title: 'Pendapatan per Hari yang Adil',
    body: `<p>Data ini mencakup 1 sampai 24 Maret 2024, jadi ada empat hari Jumat tetapi hanya tiga hari Senin. Membandingkan totalnya tidak adil.</p>
<p>Lengkapi <code>rata_per_hari(df)</code>. Jumlahkan pendapatan setiap tanggal, lalu hitung rata-ratanya untuk setiap hari dalam pekan. Kembalikan Series dengan indeks 0 (Senin) sampai 6 (Minggu).</p>`,
    starter: `${LOAD}
def rata_per_hari(df):
    data = bersihkan(df)  # fungsi dari soal sebelumnya
    # Tulis kodemu di sini

    return data


print(rata_per_hari(kopi))
`,
    setup: LOAD.replace('kopi =', 'KOPI =') + CLEAN,
    tests: [
      ['Tujuh hari', 'len(rata_per_hari(KOPI))', '7'],
      ['Rata-rata hari Minggu', 'round(float(rata_per_hari(KOPI)[6]))', '436750'],
      ['Rata-rata hari Jumat', 'round(float(rata_per_hari(KOPI)[4]))', '348500'],
    ],
    hints: ['Langkah pertama: <code>harian = data.groupby("date")["pendapatan"].sum()</code>.', 'Langkah kedua: <code>harian.groupby(harian.index.dayofweek).mean()</code>.'],
    solution: `import pandas as pd

def rata_per_hari(df):
    data = bersihkan(df)
    harian = data.groupby("date")["pendapatan"].sum()
    return harian.groupby(harian.index.dayofweek).mean()
`,
  },
  {
    id: 'c4', type: 'python', title: 'Dua Produk Teratas di Setiap Cabang',
    body: '<p>Lengkapi <code>produk_teratas(df)</code>. Kembalikan dictionary berisi nama cabang dan list dua produk dengan pendapatan terbesar di cabang itu, dari yang terbesar.</p>',
    starter: `${LOAD}
def produk_teratas(df):
    data = bersihkan(df)
    # Tulis kodemu di sini
    return {}


print(produk_teratas(kopi))
`,
    setup: LOAD.replace('kopi =', 'KOPI =') + CLEAN,
    tests: [
      ['Cabang Keputih', "produk_teratas(KOPI)['Keputih']", "['Kopi Susu', 'Americano']"],
      ['Cabang Gubeng', "produk_teratas(KOPI)['Gubeng']", "['Kopi Susu', 'Cappuccino']"],
      ['Tiga cabang', 'len(produk_teratas(KOPI))', '3'],
    ],
    hints: ['Hitung pendapatan per cabang dan produk: <code>data.groupby(["store", "product"])["pendapatan"].sum()</code>.', 'Loop setiap cabang, lalu ambil dua teratas dengan <code>.nlargest(2).index.tolist()</code>.'],
    solution: `import pandas as pd

def produk_teratas(df):
    data = bersihkan(df)
    hasil = {}
    for cabang, isi in data.groupby("store"):
        per_produk = isi.groupby("product")["pendapatan"].sum()
        hasil[cabang] = per_produk.nlargest(2).index.tolist()
    return hasil
`,
  },
  {
    id: 'c5', type: 'python', title: 'Grafik Jam Tersibuk',
    body: '<p>Lengkapi <code>grafik_jam(df)</code>. Buat grafik batang jumlah transaksi per jam, beri judul dan nama kedua sumbu, lalu kembalikan <code>ax</code>.</p>',
    starter: `import matplotlib.pyplot as plt
${LOAD}
def grafik_jam(df):
    data = bersihkan(df)
    fig, ax = plt.subplots(figsize=(7, 4))
    # Tulis kodemu di sini

    return ax


grafik_jam(kopi)
`,
    setup: `import matplotlib.pyplot as plt\n${LOAD.replace('kopi =', 'KOPI =')}${CLEAN}`,
    tests: [
      ['14 batang, satu untuk setiap jam', 'len(grafik_jam(KOPI).patches)', '14'],
      ['Batang tertinggi sesuai data', 'int(max(b.get_height() for b in grafik_jam(KOPI).patches))', "int(bersihkan(KOPI).groupby('hour').size().max())"],
      ['Judul dan nama sumbu terisi', '(lambda ax: all([ax.get_title(), ax.get_xlabel(), ax.get_ylabel()]))(grafik_jam(KOPI))', 'True'],
    ],
    hints: ['Hitung dulu: <code>per_jam = data.groupby("hour").size()</code>.', '<code>ax.bar(per_jam.index, per_jam.values)</code>, lalu <code>set_title</code>, <code>set_xlabel</code>, dan <code>set_ylabel</code>.'],
    solution: `import matplotlib.pyplot as plt

def grafik_jam(df):
    data = bersihkan(df)
    per_jam = data.groupby("hour").size()
    fig, ax = plt.subplots(figsize=(7, 4))
    ax.bar(per_jam.index, per_jam.values, color="#b87a00")
    ax.set_title("Transaksi paling ramai di pagi hari")
    ax.set_xlabel("Jam")
    ax.set_ylabel("Jumlah transaksi")
    return ax
`,
  },
  {
    id: 'e1', type: 'essay', title: 'Lima Temuan', question: 'Tulis lima temuan dari data ini. Setiap temuan berisi satu angka dan satu kemungkinan tindakan.',
    key: 'Temuan yang baik menyebut angka, pembanding, dan tindakan yang masuk akal. Contoh: rata-rata pendapatan hari Minggu Rp436.750, lebih tinggi daripada Jumat yang Rp348.500, jadi jadwal pegawai akhir pekan bisa ditambah.',
  },
  {
    id: 'e2', type: 'essay', title: 'Batasan Data', question: 'Pertanyaan apa yang tidak bisa dijawab oleh data ini, dan data apa yang kamu butuhkan?',
    key: 'Contoh: keuntungan tidak bisa dihitung karena tidak ada biaya bahan. Pelanggan yang datang lagi tidak bisa dilacak karena tidak ada kode pelanggan. Datanya kurang dari satu bulan, jadi pola musiman belum terlihat.',
  },
  {
    id: 'c6', type: 'python', title: 'Cara Bayar yang Paling Sering',
    body: '<p>Lengkapi <code>persen_cara_bayar(df)</code>. Kembalikan dictionary berisi setiap cara bayar dan persentasenya dari transaksi yang cara bayarnya tercatat, dibulatkan satu desimal.</p>',
    starter: `${LOAD}
def persen_cara_bayar(df):
    # Tulis kodemu di sini
    return {}


print(persen_cara_bayar(kopi))
`,
    setup: LOAD.replace('kopi =', 'KOPI ='),
    tests: [
      ['Tiga cara bayar', 'sorted(persen_cara_bayar(KOPI))', "['Kartu', 'QRIS', 'Tunai']"],
      ['Jumlahnya sekitar 100', 'abs(sum(persen_cara_bayar(KOPI).values()) - 100) < 0.2', 'True'],
      ['Contoh kecil', "persen_cara_bayar(pd.DataFrame({'payment': ['QRIS', 'QRIS', 'Tunai', None]}))", "{'QRIS': 66.7, 'Tunai': 33.3}"],
    ],
    hints: ['<code>value_counts(normalize=True)</code> menghitung bagian dari keseluruhan, dan melewati nilai kosong.', 'Kalikan dengan 100, bulatkan dengan <code>.round(1)</code>, lalu <code>.to_dict()</code>.'],
    solution: `import pandas as pd

def persen_cara_bayar(df):
    bagian = df["payment"].value_counts(normalize=True)
    return (bagian * 100).round(1).to_dict()
`,
  },
  {
    id: 'c7', type: 'python', title: 'Rata-Rata Belanja per Cabang',
    body: '<p>Lengkapi <code>rata_belanja(df)</code>. Setelah data dibersihkan, kembalikan Series berisi rata-rata <code>pendapatan</code> per transaksi di setiap cabang, diurutkan dari yang terbesar dan dibulatkan ke bilangan bulat.</p>',
    starter: `${LOAD}
def rata_belanja(df):
    data = bersihkan(df)
    # Tulis kodemu di sini
    return data


print(rata_belanja(kopi))
`,
    setup: LOAD.replace('kopi =', 'KOPI =') + CLEAN,
    tests: [
      ['Tiga cabang', 'len(rata_belanja(KOPI))', '3'],
      ['Urut dari yang terbesar', 'rata_belanja(KOPI).is_monotonic_decreasing', 'True'],
      ['Rata-rata cabang Keputih', "int(rata_belanja(KOPI)['Keputih'])", "round(bersihkan(KOPI).query('store == \"Keputih\"')['pendapatan'].mean())"],
    ],
    hints: ['Kelompokkan menurut <code>store</code>, lalu ambil <code>mean()</code> dari kolom pendapatan.', 'Tambahkan <code>.sort_values(ascending=False).round().astype(int)</code>.'],
    solution: `import pandas as pd

def rata_belanja(df):
    data = bersihkan(df)
    rata = data.groupby("store")["pendapatan"].mean()
    return rata.sort_values(ascending=False).round().astype(int)
`,
  },
  {
    id: 'x1', type: 'external', minutes: 60, title: 'Eksplorasi Dataset Pilihanmu',
    body: '<p>Pilih satu dataset yang belum pernah kamu pakai, lalu jalankan rencana yang sama dari awal: kenali, periksa, lihat, bandingkan, dan tulis.</p><p>Pilih yang bertipe CSV dan berisi 1.000 sampai 100.000 baris, supaya laptopmu tidak berat.</p>',
    tasks: ['Arti satu baris sudah ditulis', 'Nilai kosong, baris ganda, dan angka janggal sudah diperiksa', 'Lima temuan sudah ditulis, masing-masing dengan angka dan pembanding', 'Notebook disimpan di folder <code>notebooks/</code>'],
    proof: 'Tulis nama dataset, tautannya, dan lima temuanmu.',
    links: [['Mencari dataset di Kaggle', 'https://www.kaggle.com/datasets']],
  },
];

export default arrangeSteps([exploring, exercises], `
  r1 c1 b1 c6
  b2 c2 q1
  b3 c4 c7
  b4 c3
  b5 c5
  b6 e1 e2 x1
`);
