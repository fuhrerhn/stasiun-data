// Sesi 8: Pembersihan Data dengan Pandas. Data latihannya public/data/orders_raw.csv.
import { arrangeSteps } from '../arrange-steps.js';
import { cleaning } from '../theory/pandas.js';
const LOAD = `import pandas as pd

mentah = pd.read_csv("orders_raw.csv")
`;
const DATE_PARSER = `def ubah_tanggal(kolom):
    iso = pd.to_datetime(kolom, format="%Y-%m-%d", errors="coerce")
    harian = pd.to_datetime(kolom, format="%d/%m/%Y", errors="coerce")
    return iso.fillna(harian)
`;

const exercises = [
  {
    id: 'c1', type: 'python', title: 'Menghitung Nilai Kosong',
    body: '<p>Lengkapi <code>hitung_kosong(df)</code>. Kembalikan dictionary berisi nama kolom dan jumlah nilai kosongnya, hanya untuk kolom yang punya nilai kosong.</p>',
    starter: `${LOAD}
def hitung_kosong(df):
    # Tulis kodemu di sini
    return {}


print(mentah.head())
print(hitung_kosong(mentah))
`,
    setup: LOAD.replace('mentah', 'MENTAH'),
    tests: [
      ['Data pesanan mentah', 'hitung_kosong(MENTAH)', "{'city': 2, 'total': 1}"],
      ['Tidak ada yang kosong', "hitung_kosong(pd.DataFrame({'a': [1, 2]}))", '{}'],
    ],
    hints: ['<code>df.isna().sum()</code> memberi jumlah nilai kosong untuk setiap kolom.', 'Saring yang lebih dari 0, lalu ubah dengan <code>.to_dict()</code>.'],
    solution: `import pandas as pd

def hitung_kosong(df):
    kosong = df.isna().sum()
    return kosong[kosong > 0].to_dict()
`,
  },
  {
    id: 'c2', type: 'python', title: 'Menyeragamkan Status',
    body: '<p>Lengkapi <code>rapikan_status(kolom)</code>. Hilangkan spasi di awal dan akhir, lalu ubah menjadi huruf kecil.</p><p>Setelah dirapikan, seharusnya hanya tersisa tiga status.</p>',
    starter: `${LOAD}
def rapikan_status(kolom):
    # Tulis kodemu di sini
    return kolom


print(mentah["status"].unique())
print(rapikan_status(mentah["status"]).unique())
`,
    setup: LOAD.replace('mentah', 'MENTAH'),
    tests: [
      ['Tersisa tiga status', "sorted(rapikan_status(MENTAH['status']).unique().tolist())", "['canceled', 'delivered', 'shipped']"],
      ['Spasi di dua sisi', "rapikan_status(pd.Series(['  Delivered ', 'SHIPPED'])).tolist()", "['delivered', 'shipped']"],
      ['Nilai kosong tetap kosong', "int(rapikan_status(pd.Series(['Shipped', None])).isna().sum())", '1'],
    ],
    hints: ['Fungsi teks pada kolom pandas dipanggil lewat <code>.str</code>.', '<code>kolom.str.strip().str.lower()</code>.'],
    solution: `import pandas as pd

def rapikan_status(kolom):
    return kolom.str.strip().str.lower()
`,
  },
  {
    id: 'c3', type: 'python', title: 'Membuang Pesanan Ganda',
    body: '<p>Pesanan A03 dan A10 tercatat dua kali dengan status berbeda. Lengkapi <code>buang_ganda(df)</code> supaya setiap <code>order_id</code> tersisa satu baris, yaitu yang <code>updated_at</code>-nya paling baru.</p><p>Urutkan hasilnya menurut <code>order_id</code>.</p>',
    starter: `${LOAD}
def buang_ganda(df):
    # Tulis kodemu di sini
    return df


hasil = buang_ganda(mentah)
print(len(mentah), "menjadi", len(hasil))
`,
    setup: LOAD.replace('mentah', 'MENTAH'),
    tests: [
      ['Tersisa 14 pesanan', 'len(buang_ganda(MENTAH))', '14'],
      ['A03 memakai status terbaru', "buang_ganda(MENTAH).set_index('order_id').loc['A03', 'status']", "'delivered'"],
      ['A10 memakai status terbaru', "buang_ganda(MENTAH).set_index('order_id').loc['A10', 'status']", "'delivered'"],
      ['Urut menurut order_id', "buang_ganda(MENTAH)['order_id'].is_monotonic_increasing", 'True'],
    ],
    hints: ['Urutkan dulu menurut <code>updated_at</code>, supaya baris terbaru berada paling akhir.', '<code>drop_duplicates("order_id", keep="last")</code>, lalu urutkan lagi menurut <code>order_id</code>.'],
    solution: `import pandas as pd

def buang_ganda(df):
    urut = df.sort_values("updated_at")
    return urut.drop_duplicates("order_id", keep="last").sort_values("order_id")
`,
  },
  {
    id: 'q1', type: 'quiz', title: 'Membuang Baris Kosong',
    question: 'Kolom <code>city</code> kosong di 2 dari 16 baris. Kamu diminta menghitung total penjualan. Apa yang paling tepat?',
    options: ['Hapus semua baris yang punya nilai kosong dengan <code>dropna()</code>', 'Biarkan barisnya, karena <code>city</code> tidak dipakai untuk menghitung total', 'Isi <code>city</code> dengan kota yang paling sering muncul', 'Isi <code>city</code> dengan 0'], answer: 1,
    why: 'Menghapus baris itu ikut membuang penjualannya, padahal kolom kota tidak dipakai. Tangani nilai kosong hanya jika memengaruhi pertanyaan yang sedang dijawab.',
  },
  {
    id: 'c4', type: 'python', title: 'Menyatukan Dua Format Tanggal',
    body: '<p>Sebagian tanggal ditulis <code>2024-01-05</code>, sebagian <code>09/01/2024</code> (tanggal, bulan, tahun). Lengkapi <code>ubah_tanggal(kolom)</code> supaya semuanya menjadi tanggal.</p><p>Teks yang bukan tanggal menjadi nilai kosong.</p>',
    starter: `${LOAD}
def ubah_tanggal(kolom):
    # Tulis kodemu di sini
    return kolom


print(ubah_tanggal(mentah["purchase_date"]))
`,
    setup: LOAD.replace('mentah', 'MENTAH'),
    tests: [
      ['Format tahun di depan', "ubah_tanggal(pd.Series(['2024-01-05']))[0]", "pd.Timestamp('2024-01-05')"],
      ['09/01/2024 berarti 9 Januari', "ubah_tanggal(pd.Series(['09/01/2024']))[0]", "pd.Timestamp('2024-01-09')"],
      ['Teks biasa menjadi kosong', "bool(ubah_tanggal(pd.Series(['tidak ada'])).isna()[0])", 'True'],
      ['Hanya satu tanggal yang gagal', "int(ubah_tanggal(MENTAH['purchase_date']).isna().sum())", '1'],
    ],
    hints: ['Ubah dua kali, masing-masing dengan <code>format</code> yang berbeda dan <code>errors="coerce"</code>.', 'Gabungkan hasilnya: <code>pertama.fillna(kedua)</code>.'],
    solution: `import pandas as pd

${DATE_PARSER}`,
  },
  {
    id: 'c5', type: 'python', title: 'Pesanan dengan Nama Kota',
    body: '<p>Lengkapi <code>tambah_kota(pesanan, pelanggan)</code>. Hasilnya berisi semua pesanan dengan tambahan kolom <code>city</code>. Jumlah baris tidak boleh bertambah.</p><p>Jika <code>customer_id</code> di tabel pelanggan ganda, fungsi harus memunculkan error.</p>',
    starter: `import pandas as pd

pesanan = pd.read_csv("orders.csv")
pelanggan = pd.read_csv("customers.csv")


def tambah_kota(pesanan, pelanggan):
    # Tulis kodemu di sini
    return pesanan


print(tambah_kota(pesanan, pelanggan).head())
`,
    setup: `import pandas as pd
PESANAN = pd.read_csv("orders.csv")
PELANGGAN = pd.read_csv("customers.csv")
def _menolak(fungsi):
    ganda = pd.concat([PELANGGAN, PELANGGAN.head(1)])
    try:
        fungsi(PESANAN, ganda)
    except pd.errors.MergeError:
        return True
    return False
`,
    tests: [
      ['Jumlah baris tetap 14', 'len(tambah_kota(PESANAN, PELANGGAN))', '14'],
      ['Kota pesanan O02', "tambah_kota(PESANAN, PELANGGAN).set_index('order_id').loc['O02', 'city']", "'Campinas'"],
      ['Menolak pelanggan ganda', '_menolak(tambah_kota)', 'True'],
    ],
    hints: ['Pakai <code>how="left"</code> supaya semua pesanan tetap ada.', 'Tambahkan <code>validate="many_to_one"</code>, dan ambil kolom <code>["customer_id", "city"]</code> saja dari tabel pelanggan.'],
    solution: `import pandas as pd

def tambah_kota(pesanan, pelanggan):
    return pesanan.merge(
        pelanggan[["customer_id", "city"]],
        on="customer_id",
        how="left",
        validate="many_to_one",
    )
`,
  },
  {
    id: 'c6', type: 'python', title: 'Satu Fungsi Pembersih',
    body: `<p>Gabungkan semua langkah ke dalam <code>bersihkan(df)</code>. Hasilnya harus memenuhi aturan ini:</p>
<ol><li>Satu baris per <code>order_id</code>, memakai <code>updated_at</code> terbaru.</li><li><code>status</code> berhuruf kecil tanpa spasi berlebih.</li><li><code>purchase_date</code> berjenis tanggal. Fungsi <code>ubah_tanggal</code> sudah tersedia.</li><li><code>total</code> berupa angka. <code>"Rp230.000"</code> menjadi 230000, dan nilai kosong tetap kosong.</li></ol>`,
    starter: `${LOAD}
def bersihkan(df):
    hasil = df.copy()
    # Tulis kodemu di sini

    return hasil


bersih = bersihkan(mentah)
print(bersih)
`,
    setup: LOAD.replace('mentah', 'MENTAH') + DATE_PARSER,
    tests: [
      ['14 baris', 'len(bersihkan(MENTAH))', '14'],
      ['Tiga status', "bersihkan(MENTAH)['status'].nunique()", '3'],
      ['Tanggal berjenis tanggal', "pd.api.types.is_datetime64_any_dtype(bersihkan(MENTAH)['purchase_date'])", 'True'],
      ['Total A13 menjadi 1250000', "bersihkan(MENTAH).set_index('order_id').loc['A13', 'total']", '1250000'],
      ['Jumlah semua total', "bersihkan(MENTAH)['total'].sum()", '2744500'],
      ['Total A06 tetap kosong', "bool(pd.isna(bersihkan(MENTAH).set_index('order_id').loc['A06', 'total']))", 'True'],
      ['Data asli tidak berubah', "(bersihkan(MENTAH), MENTAH['status'].nunique())[1]", '8'],
    ],
    hints: ['Kerjakan satu aturan, jalankan, lalu lanjut ke aturan berikutnya.', 'Untuk <code>total</code>: <code>pd.to_numeric(kolom.astype("string").str.replace("Rp", "").str.replace(".", "", regex=False))</code>.'],
    solution: `import pandas as pd

def bersihkan(df):
    hasil = df.sort_values("updated_at").drop_duplicates("order_id", keep="last")
    hasil = hasil.sort_values("order_id").copy()
    hasil["status"] = hasil["status"].str.strip().str.lower()
    hasil["purchase_date"] = ubah_tanggal(hasil["purchase_date"])
    teks = hasil["total"].astype("string").str.replace("Rp", "").str.replace(".", "", regex=False)
    hasil["total"] = pd.to_numeric(teks)
    return hasil
`,
  },
  { id: 'a1', type: 'adaptive', title: 'Latihan Pandas', bank: 'pandas', count: 4 },
];

export default arrangeSteps([cleaning, exercises], `
  b1 b2 r1 c1
  b3 q1
  b4 c2
  b5 c3
  b6 c4
  r2 c5
  c6 a1
`);
