// Contoh dan soal kode A/B Testing, Forecasting, dan Portofolio (minggu 24 sampai 28).
import { demo, sqlTask, task } from './task.js';

const NUMPY = 'import numpy as np';

export default {
  'm24-s1': {
    demo: demo('simulasi-power', `
import numpy as np
rng = np.random.default_rng(0)

def seberapa_sering_ketemu(pengguna):
    ketemu = 0
    for tes in range(2000):
        # Konversi sebenarnya: A 5%, B 6%
        a = rng.binomial(pengguna, 0.05) / pengguna
        b = rng.binomial(pengguna, 0.06) / pengguna
        gabungan = (a + b) / 2
        variansi = gabungan * (1 - gabungan) * 2 / pengguna
        batas = 1.96 * variansi ** 0.5
        if abs(b - a) > batas:
            ketemu = ketemu + 1
    return ketemu / 2000

for pengguna in [1000, 4000, 8000]:
    persen = seberapa_sering_ketemu(pengguna) * 100
    print(pengguna, "per kelompok -> ketemu", round(persen), "%")
`, 'B memang lebih baik, tetapi dengan 1.000 pengguna per kelompok perbedaannya hampir selalu terlewat. Baru di sekitar 8.000 pengguna kita menemukannya kira-kira 8 dari 10 kali. Angka itulah yang disebut power 80%.'),
    tasks: [
      task('c1', 'Perkiraan Cepat Jumlah Sampel', `<p>Untuk alpha 5% dan power 80%, ada rumus praktis per kelompok.</p><p class="formula">n = 16 × p × (1 − p) ÷ MDE²</p><p><code>p</code> adalah konversi sekarang. Bulatkan ke bilangan bulat terdekat.</p>`,
        'perkiraan_sampel(p, mde)', 'perkiraan_sampel(0.05, 0.01)',
        [['MDE 1 poin persen', 'perkiraan_sampel(0.05, 0.01)', '7600'], ['MDE separuhnya, sampel 4 kali', 'perkiraan_sampel(0.05, 0.005)', '30400'], ['Konversi 50%', 'perkiraan_sampel(0.5, 0.1)', '400']],
        ['Pakai <code>round(...)</code> tanpa angka desimal.'], `
return round(16 * p * (1 - p) / mde ** 2)`),
      task('c2', 'Nama Kesalahannya', 'Kembalikan <code>"false positive"</code> jika tes menyatakan ada perbedaan padahal tidak ada, <code>"false negative"</code> jika melewatkan perbedaan yang ada, dan <code>"tepat"</code> selain itu.',
        'hasil_tes(ada_perbedaan, dinyatakan_ada)', 'hasil_tes(False, True)',
        [['Salah lapor', 'hasil_tes(False, True)', "'false positive'"], ['Terlewat', 'hasil_tes(True, False)', "'false negative'"], ['Benar', 'hasil_tes(True, True)', "'tepat'"]],
        ['Jika keduanya sama, jawabannya tepat.'], `
if ada_perbedaan == dinyatakan_ada:
    return "tepat"
if dinyatakan_ada:
    return "false positive"
return "false negative"`),
    ],
  },

  'm24-s2': {
    demo: demo('funnel-pertama', `
SELECT event,
       COUNT(DISTINCT user_id) AS pengguna
FROM app_events
GROUP BY event
ORDER BY pengguna DESC;
`, 'Dari 6 orang yang membuka aplikasi, 4 memasukkan barang ke keranjang, dan 3 membayar. <code>COUNT(DISTINCT user_id)</code> penting, karena satu orang bisa membuka aplikasi berkali-kali.', 'sql'),
    tasks: [
      sqlTask('q1', 'Konversi Setiap Langkah', 'Dalam satu baris, tampilkan persentase pengguna yang membuka aplikasi lalu memasukkan ke keranjang, dan persentase yang memasukkan ke keranjang lalu membayar. Bulatkan 1 angka.', ['app_events'], 'SELECT *\nFROM app_events;',
        ['Hitung pengguna setiap langkah dengan <code>COUNT(DISTINCT user_id) FILTER (WHERE event = \'cart\')</code>.', 'Kalikan 100.0 sebelum membagi supaya hasilnya desimal.'], `
WITH langkah AS (
  SELECT COUNT(DISTINCT user_id) FILTER (WHERE event = 'open') AS buka,
         COUNT(DISTINCT user_id) FILTER (WHERE event = 'cart') AS keranjang,
         COUNT(DISTINCT user_id) FILTER (WHERE event = 'pay') AS bayar
  FROM app_events
)
SELECT ROUND(100.0 * keranjang / buka, 1) AS buka_ke_keranjang,
       ROUND(100.0 * bayar / keranjang, 1) AS keranjang_ke_bayar
FROM langkah;`, false),
      sqlTask('q2', 'Siapa yang Kembali?', 'Tampilkan <code>user_id</code> yang membuka aplikasi lagi tepat 7 hari setelah tanggal pertamanya. Urutkan menurut <code>user_id</code>.', ['app_events'], 'SELECT *\nFROM app_events;',
        ['Cari tanggal pertama setiap pengguna dengan <code>MIN(event_time)::date</code> di dalam CTE.', 'Gabungkan lagi dengan tabel aslinya, lalu cari <code>event_time::date = pertama + 7</code>.'], `
WITH awal AS (
  SELECT user_id, MIN(event_time)::date AS pertama
  FROM app_events
  GROUP BY user_id
)
SELECT DISTINCT e.user_id
FROM app_events e
JOIN awal a ON a.user_id = e.user_id
WHERE e.event = 'open' AND e.event_time::date = a.pertama + 7
ORDER BY e.user_id;`),
    ],
  },

  'm24-s3': {
    demo: demo('hitung-sampel', `
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

alat = NormalIndPower()
for baru in [0.06, 0.055, 0.0525]:
    efek = proportion_effectsize(baru, 0.05)
    n = alat.solve_power(effect_size=efek, alpha=0.05, power=0.8)
    persen = round(baru * 100, 2)
    print("5% ke", persen, "% ->", round(n), "per kelompok")
`, 'Setiap kali MDE dibagi dua, kebutuhan sampelnya sekitar empat kali lipat. Kalau penggunanya sedikit, kejar perubahan yang besar.'),
    tasks: [
      task('c1', 'Hitung dengan statsmodels', 'Kembalikan jumlah sampel per kelompok untuk alpha 0,05 dan power 0,8, dibulatkan ke atas.',
        'sampel(konversi_lama, konversi_baru)', 'sampel(0.05, 0.06)',
        [['5% ke 6%', '8100 < sampel(0.05, 0.06) < 8200', 'True'], ['Perbedaan lebih besar, sampel lebih sedikit', 'sampel(0.05, 0.08) < 1100', 'True'], ['Bilangan bulat', 'type(sampel(0.05, 0.06)).__name__', "'int'"]],
        ['Ukuran efek: <code>proportion_effectsize(konversi_baru, konversi_lama)</code>.', 'Bulatkan ke atas dengan <code>math.ceil()</code>.'], `
efek = proportion_effectsize(konversi_baru, konversi_lama)
n = NormalIndPower().solve_power(effect_size=efek, alpha=0.05, power=0.8)
return math.ceil(n)`, { top: `import math
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize` }),
      task('c2', 'Lama Tes dalam Pekan Utuh', 'Hitung lama tes dalam hari untuk dua kelompok. Bulatkan ke atas, lalu genapkan ke kelipatan 7 supaya setiap hari dalam pekan terwakili.',
        'lama_tes(sampel_per_kelompok, pengguna_per_hari)', 'lama_tes(8150, 2000)',
        [['9 hari menjadi 14', 'lama_tes(8150, 2000)', '14'], ['Pas satu pekan', 'lama_tes(3500, 1000)', '7'], ['Lalu lintas sedikit', 'lama_tes(8150, 200)', '84']],
        ['Total sampel adalah dua kali sampel per kelompok.', 'Jumlah pekan: <code>math.ceil(hari / 7)</code>.'], `
hari = math.ceil(2 * sampel_per_kelompok / pengguna_per_hari)
return math.ceil(hari / 7) * 7`, { top: 'import math' }),
    ],
  },

  'm24-s5': {
    tasks: [
      task('c1', 'Aturan Keputusan', `<p>Tulis aturan sebelum tes dimulai:</p><ul><li>Jika ada penjaga (guardrail) yang turun melewati batasnya, <code>"tahan"</code>.</li><li>Jika metrik utama naik dan signifikan, <code>"rilis"</code>.</li><li>Selain itu, <code>"belum cukup bukti"</code>.</li></ul><p>Setiap penjaga berupa pasangan <code>(perubahan, batas_turun)</code>, misalnya <code>(-0.02, -0.01)</code>.</p>`,
        'keputusan(perubahan_utama, signifikan, penjaga)', 'keputusan(0.03, True, [(-0.02, -0.01)])',
        [['Penjaga rusak', 'keputusan(0.03, True, [(-0.02, -0.01)])', "'tahan'"], ['Semua sehat', 'keputusan(0.03, True, [(-0.005, -0.01)])', "'rilis'"], ['Tidak signifikan', 'keputusan(0.03, False, [])', "'belum cukup bukti'"], ['Signifikan tetapi turun', 'keputusan(-0.03, True, [])', "'belum cukup bukti'"]],
        ['Periksa penjaga dulu, baru metrik utama.', 'Penjaga rusak jika <code>perubahan &lt; batas</code>.'], `
for perubahan, batas in penjaga:
    if perubahan < batas:
        return "tahan"
if perubahan_utama > 0 and signifikan:
    return "rilis"
return "belum cukup bukti"`),
    ],
  },

  'm25-s1': {
    demo: demo('periksa-srm', `
from scipy import stats

# Rencananya 50:50. Apakah pembagiannya sehat?
for jumlah in [(5030, 4970), (5200, 4800)]:
    harapan = [sum(jumlah) / 2, sum(jumlah) / 2]
    p = stats.chisquare(jumlah, harapan).pvalue
    kesimpulan = "curiga" if p < 0.001 else "wajar"
    print(jumlah, "p-value", round(p, 5), "->", kesimpulan)
`, 'Selisih 60 orang masih wajar, sedangkan selisih 400 orang hampir mustahil terjadi karena kebetulan. Batas SRM dibuat ketat, 0,001, supaya alarmnya jarang salah.'),
    tasks: [
      task('c1', 'Deteksi SRM', 'Kembalikan <code>True</code> jika pembagian dua kelompok mencurigakan, yaitu p-value chi-square terhadap rencana 50:50 di bawah 0,001.',
        'ada_srm(jumlah_a, jumlah_b)', 'ada_srm(5200, 4800)',
        [['Timpang', 'ada_srm(5200, 4800)', 'True'], ['Wajar', 'ada_srm(5030, 4970)', 'False'], ['Data sedikit', 'ada_srm(52, 48)', 'False']],
        ['Harapannya separuh dari total untuk setiap kelompok.', 'Bungkus hasil perbandingan dengan <code>bool()</code>.'], `
separuh = (jumlah_a + jumlah_b) / 2
p = stats.chisquare([jumlah_a, jumlah_b], [separuh, separuh]).pvalue
return bool(p < 0.001)`, { top: 'from scipy import stats' }),
      task('c2', 'Interval Selisih Konversi', `<p>Kembalikan <code>(selisih, bawah, atas)</code> untuk konversi B dikurangi A, masing-masing dibulatkan 4 angka.</p><p class="formula">jarak = 1,96 × √( p_a(1−p_a)/n_a + p_b(1−p_b)/n_b )</p>`,
        'selisih_konversi(bayar_a, n_a, bayar_b, n_b)', 'selisih_konversi(50, 1000, 70, 1000)',
        [['Intervalnya masih memuat nol', 'selisih_konversi(50, 1000, 70, 1000)', '(0.02, -0.0008, 0.0408)'], ['Sampel 10 kali lebih banyak', 'selisih_konversi(500, 10000, 700, 10000)[1] > 0', 'True']],
        ['Hitung <code>p_a</code> dan <code>p_b</code> dulu.', 'Kalau interval memuat 0, perbedaannya belum meyakinkan.'], `
p_a = bayar_a / n_a
p_b = bayar_b / n_b
selisih = p_b - p_a
jarak = 1.96 * (p_a * (1 - p_a) / n_a + p_b * (1 - p_b) / n_b) ** 0.5
return (round(selisih, 4), round(selisih - jarak, 4), round(selisih + jarak, 4))`),
      sqlTask('q1', 'Ringkas Eksperimen di SQL', 'Untuk setiap varian, tampilkan jumlah pengguna, jumlah yang membayar, dan konversinya dalam persen (1 angka desimal). Urutkan menurut varian.', ['experiment'], 'SELECT *\nFROM experiment;',
        ['Kolom <code>paid</code> berisi 0 atau 1, jadi <code>SUM(paid)</code> adalah jumlah pembayar.', 'Konversi: <code>100.0 * SUM(paid) / COUNT(*)</code>.'], `
SELECT variant,
       COUNT(*) AS pengguna,
       SUM(paid) AS membayar,
       ROUND(100.0 * SUM(paid) / COUNT(*), 1) AS konversi
FROM experiment
GROUP BY variant
ORDER BY variant;`),
    ],
  },

  'm25-s2': {
    tasks: [
      task('c1', 'Kapan Balik Modal?', 'Hitung bulan ke berapa manfaat yang terkumpul menutup biaya awal. Setiap bulan ada manfaat dan biaya berulang. Kembalikan <code>None</code> jika tidak pernah balik modal.',
        'balik_modal(biaya_awal, manfaat, biaya_bulanan)', 'balik_modal(60, 8, 3)',
        [['Untung 5 per bulan', 'balik_modal(60, 8, 3)', '12'], ['Tidak habis dibagi', 'balik_modal(10, 5, 1)', '3'], ['Selalu rugi', 'balik_modal(10, 2, 3)', 'None']],
        ['Untung bersih per bulan: <code>manfaat - biaya_bulanan</code>.', 'Bulatkan ke atas dengan <code>math.ceil()</code>.'], `
bersih = manfaat - biaya_bulanan
if bersih <= 0:
    return None
return math.ceil(biaya_awal / bersih)`, { top: 'import math' }),
    ],
  },

  'm25-s3': {
    demo: demo('simulasi-aa', `
import numpy as np
from scipy import stats
rng = np.random.default_rng(5)

# Dua kelompok yang SAMA persis: konversinya sama-sama 10%
terlihat_beda = 0
for tes in range(1000):
    a = rng.random(500) < 0.10
    b = rng.random(500) < 0.10
    p_value = stats.ttest_ind(a * 1.0, b * 1.0).pvalue
    if p_value < 0.05:
        terlihat_beda = terlihat_beda + 1

print("Terlihat berbeda:", terlihat_beda, "dari 1000 tes")
`, 'Tidak ada perbedaan apa pun, tetapi sekitar 50 dari 1.000 tes tetap terlihat signifikan. Itulah arti alpha 5%: harga yang kita bayar setiap kali menguji.'),
    tasks: [
      task('c1', 'Buat Data A/B', 'Kembalikan dua daftar berisi 0 dan 1: kelompok A dengan peluang <code>p_a</code> dan kelompok B dengan peluang <code>p_b</code>, masing-masing <code>n</code> orang. Pakai <code>np.random.default_rng(1)</code>.',
        'buat_data(n, p_a, p_b)', '[len(k) for k in buat_data(1000, 0.05, 0.10)] if buat_data(1000, 0.05, 0.10) else None',
        [['Jumlah orang', '[len(k) for k in buat_data(1000, 0.05, 0.10)]', '[1000, 1000]'], ['Konversi A sekitar 5%', 'abs(np.mean(buat_data(20000, 0.05, 0.10)[0]) - 0.05) < 0.01', 'True'], ['Konversi B sekitar 10%', 'abs(np.mean(buat_data(20000, 0.05, 0.10)[1]) - 0.10) < 0.01', 'True']],
        ['<code>rng.random(n) &lt; p_a</code> menghasilkan benar dengan peluang p_a.', 'Ubah menjadi 0 dan 1 dengan <code>.astype(int)</code>.'], `
rng = np.random.default_rng(1)
a = (rng.random(n) < p_a).astype(int)
b = (rng.random(n) < p_b).astype(int)
return a, b`, { top: NUMPY }),
      task('c2', 'Bahaya Mengintip', 'Kamu melihat p-value setiap hari. Kembalikan hari pertama (mulai dari 1) saat p-value di bawah 0,05, atau <code>None</code> jika tidak pernah. Bandingkan dengan kesimpulan di hari terakhir: kembalikan <code>(hari_pertama, signifikan_di_akhir)</code>.',
        'mengintip(p_harian)', 'mengintip([0.4, 0.04, 0.2, 0.3])',
        [['Sempat signifikan, lalu hilang', 'mengintip([0.4, 0.04, 0.2, 0.3])', '(2, False)'], ['Tidak pernah', 'mengintip([0.4, 0.3])', '(None, False)'], ['Di akhir memang signifikan', 'mengintip([0.4, 0.03])', '(2, True)']],
        ['Pakai <code>enumerate(p_harian, start=1)</code>.', 'Kesimpulan akhir hanya melihat <code>p_harian[-1]</code>.'], `
pertama = None
for hari, p in enumerate(p_harian, start=1):
    if p < 0.05 and pertama is None:
        pertama = hari
return (pertama, p_harian[-1] < 0.05)`),
    ],
  },

  'm25-s5': {
    demo: demo('dua-puluh-metrik', `
import numpy as np
from scipy import stats
rng = np.random.default_rng(3)

# 20 metrik acak. Tidak ada satu pun yang benar-benar berubah.
p_value = []
for metrik in range(20):
    a = rng.normal(size=200)
    b = rng.normal(size=200)
    p_value.append(stats.ttest_ind(a, b).pvalue)

tanpa = sum(p < 0.05 for p in p_value)
dengan = sum(p < 0.05 / 20 for p in p_value)
print("Signifikan tanpa koreksi :", tanpa)
print("Signifikan dengan koreksi:", dengan)
print("Peluang minimal satu salah:", round(1 - 0.95 ** 20, 2))
`, 'Dengan 20 metrik, peluang menemukan minimal satu "keajaiban" palsu adalah 64%. Bonferroni membagi batasnya dengan jumlah uji, sehingga temuan kebetulan tersaring.'),
    tasks: [
      task('c1', 'Koreksi Bonferroni', 'Kembalikan nama metrik yang masih signifikan setelah alpha dibagi jumlah metrik.',
        'lolos_bonferroni(p_value, alpha)', 'lolos_bonferroni({"klik": 0.03, "bayar": 0.001}, 0.05)',
        [['Hanya yang kuat', 'lolos_bonferroni({"klik": 0.03, "bayar": 0.001}, 0.05)', "['bayar']"], ['Satu metrik, tanpa koreksi berarti', 'lolos_bonferroni({"klik": 0.03}, 0.05)', "['klik']"]],
        ['Batas baru: <code>alpha / len(p_value)</code>.'], `
batas = alpha / len(p_value)
hasil = []
for nama, p in p_value.items():
    if p < batas:
        hasil.append(nama)
return hasil`),
      task('c2', 'Peluang Minimal Satu Salah', 'Hitung peluang menemukan minimal satu hasil palsu jika melakukan <code>banyak</code> uji dengan <code>alpha</code> tertentu. Bulatkan 2 angka.',
        'peluang_palsu(banyak, alpha)', 'peluang_palsu(20, 0.05)',
        [['20 uji', 'peluang_palsu(20, 0.05)', '0.64'], ['1 uji', 'peluang_palsu(1, 0.05)', '0.05'], ['Setelah koreksi', 'peluang_palsu(20, 0.05 / 20)', '0.05']],
        ['Peluang semuanya benar: <code>(1 - alpha) ** banyak</code>.'], `
return round(1 - (1 - alpha) ** banyak, 2)`),
    ],
  },

  'm25-s6': {
    tasks: [
      task('c1', 'Ringkasan Satu Kalimat', 'Susun kalimat hasil dengan format persis seperti contoh: <code>"Konversi naik 2.0 poin (0.4 sampai 3.6)."</code> Jika selisihnya negatif, pakai kata <code>turun</code> dan tampilkan nilai positif untuk selisihnya. Semua angka satu desimal.',
        'kalimat_hasil(selisih, bawah, atas)', 'kalimat_hasil(2, 0.4, 3.6)',
        [['Naik', 'kalimat_hasil(2, 0.4, 3.6)', "'Konversi naik 2.0 poin (0.4 sampai 3.6).'"], ['Turun', 'kalimat_hasil(-1.5, -2.8, -0.2)', "'Konversi turun 1.5 poin (-2.8 sampai -0.2).'"]],
        ['Satu desimal di f-string ditulis <code>{angka:.1f}</code>.', 'Pilih katanya dulu: <code>arah = "naik" if selisih &gt;= 0 else "turun"</code>.'], `
arah = "naik" if selisih >= 0 else "turun"
return f"Konversi {arah} {abs(selisih):.1f} poin ({bawah:.1f} sampai {atas:.1f})."`),
    ],
  },

  'm26-s1': {
    demo: demo('naive-musiman', `
# Pesanan dua pekan, Senin sampai Minggu
pesanan = [20, 22, 21, 25, 30, 45, 50,
           22, 23, 24, 26, 33, 47, 52]

pekan_depan = pesanan[-7:]          # sama dengan pekan terakhir
print("Ramalan musiman:", pekan_depan)
print("Ramalan naive  :", [pesanan[-1]] * 7)
`, 'Ramalan naive mengira setiap hari akan seramai hari Minggu terakhir. Versi musiman tahu bahwa hari kerja lebih sepi, hanya dengan menyalin pekan lalu.'),
    tasks: [
      task('c1', 'Ramalan Musiman', 'Ramal <code>hari</code> hari ke depan dengan mengulang <code>musim</code> data terakhir.',
        'ramal_musiman(data, musim, hari)', 'ramal_musiman([1, 2, 3, 4, 5, 6], 3, 5)',
        [['Lebih panjang dari musimnya', 'ramal_musiman([1, 2, 3, 4, 5, 6], 3, 5)', '[4, 5, 6, 4, 5]'], ['Tepat satu musim', 'ramal_musiman([9, 1, 2], 2, 2)', '[1, 2]']],
        ['Ambil pola terakhir: <code>data[-musim:]</code>.', 'Nomor yang berputar: <code>pola[i % musim]</code>.'], `
pola = data[-musim:]
hasil = []
for i in range(hari):
    hasil.append(pola[i % musim])
return hasil`),
      task('c2', 'Pola Hari dalam Pekan', 'Data harian dimulai dari hari Senin. Kembalikan daftar rata-rata untuk setiap hari, dari Senin sampai Minggu.',
        'rata_per_hari(data)', 'rata_per_hari([1, 2, 3, 4, 5, 6, 7, 3, 4, 5, 6, 7, 8, 9])',
        [['Dua pekan', 'rata_per_hari([1, 2, 3, 4, 5, 6, 7, 3, 4, 5, 6, 7, 8, 9])', '[2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]']],
        ['Semua hari Senin: <code>data[0::7]</code>. Hari berikutnya <code>data[1::7]</code>, dan seterusnya.'], `
hasil = []
for hari in range(7):
    nilai = data[hari::7]
    hasil.append(sum(nilai) / len(nilai))
return hasil`),
    ],
  },

  'm26-s3': {
    demo: demo('tanggal-lengkap', `
import pandas as pd

pesanan = pd.DataFrame({
    "tanggal": ["2018-01-01", "2018-01-01", "2018-01-04"],
    "id": ["O1", "O2", "O3"],
})
pesanan["tanggal"] = pd.to_datetime(pesanan["tanggal"])
harian = pesanan.groupby("tanggal").size()
print("Sebelum:", harian.tolist())

semua = pd.date_range("2018-01-01", "2018-01-04")
harian = harian.reindex(semua, fill_value=0)
print("Sesudah:", harian.tolist())
`, 'Tanggal 2 dan 3 tidak punya pesanan, jadi hilang dari hasil <code>groupby</code>. Setelah dilengkapi, urutannya kembali benar: satu baris untuk satu hari.'),
    tasks: [
      task('c1', 'Hitung MAE', 'Hitung rata-rata selisih mutlak antara nilai sebenarnya dan ramalan. Bulatkan 2 angka.',
        'mae(asli, ramalan)', 'mae([10, 20, 30], [12, 18, 33])',
        [['Meleset 2, 2, dan 3', 'mae([10, 20, 30], [12, 18, 33])', '2.33'], ['Tepat', 'mae([5, 5], [5, 5])', '0.0']],
        ['Untuk satu hari: <code>abs(a - r)</code>.'], `
jumlah = 0
for a, r in zip(asli, ramalan):
    jumlah = jumlah + abs(a - r)
return round(jumlah / len(asli), 2)`),
      task('c2', 'Lengkapi Tanggal', 'Kembalikan daftar jumlah pesanan harian dari tanggal pertama sampai terakhir. Hari tanpa pesanan bernilai 0.',
        'pesanan_harian(tanggal)', 'pesanan_harian(["2018-01-01", "2018-01-03", "2018-01-03"])',
        [['Satu hari kosong', 'pesanan_harian(["2018-01-01", "2018-01-03", "2018-01-03"])', '[1, 0, 2]'], ['Melewati akhir bulan', 'pesanan_harian(["2018-01-31", "2018-02-02"])', '[1, 0, 1]']],
        ['Ubah ke tanggal, lalu hitung dengan <code>pd.Series(pd.to_datetime(tanggal)).value_counts()</code>.', 'Lengkapi dengan <code>reindex(pd.date_range(awal, akhir), fill_value=0)</code>.'], `
hari = pd.Series(pd.to_datetime(tanggal))
semua = pd.date_range(hari.min(), hari.max())
return hari.value_counts().reindex(semua, fill_value=0).tolist()`, { top: 'import pandas as pd' }),
      task('c3', 'Pilih Baseline Terbaik', 'Setiap cara punya daftar ramalan. Kembalikan nama cara dengan MAE terkecil.',
        'baseline_terbaik(asli, cara)', 'baseline_terbaik([10, 20], {"naive": [15, 15], "musiman": [11, 19]})',
        [['Musiman menang', 'baseline_terbaik([10, 20], {"naive": [15, 15], "musiman": [11, 19]})', "'musiman'"], ['Naive menang', 'baseline_terbaik([5, 5], {"naive": [5, 5], "musiman": [0, 9]})', "'naive'"]],
        ['Hitung MAE setiap cara ke dalam dictionary, lalu <code>min(hasil, key=hasil.get)</code>.'], `
hasil = {}
for nama, ramalan in cara.items():
    selisih = [abs(a - r) for a, r in zip(asli, ramalan)]
    hasil[nama] = sum(selisih) / len(selisih)
return min(hasil, key=hasil.get)`),
    ],
  },

  'm26-s5': {
    demo: demo('fitur-lag', `
import pandas as pd

pesanan = [20, 22, 21, 25, 30, 45, 50, 22, 23]
data = pd.DataFrame({"pesanan": pesanan})
# Meramal 7 hari ke depan, jadi pakai data berumur minimal 7 hari
data["lag_7"] = data["pesanan"].shift(7)
data["rata_2_hari"] = data["pesanan"].shift(7).rolling(2).mean()
print(data.tail(3))
`, 'Baris paling bawah hanya memakai pesanan dari 7 hari sebelumnya atau lebih lama. Kalau memakai <code>shift(1)</code>, model tampak hebat saat diuji, tetapi datanya belum ada saat ramalan sungguhan dibuat.'),
    tasks: [
      task('c1', 'Buat Lag yang Aman', 'Kembalikan daftar nilai lag. Jika <code>lag</code> lebih pendek dari <code>horizon</code>, pakai <code>horizon</code> sebagai gantinya. Posisi tanpa data berisi <code>None</code>.',
        'lag_aman(data, lag, horizon)', 'lag_aman([1, 2, 3, 4], 1, 2)',
        [['Lag terlalu pendek', 'lag_aman([1, 2, 3, 4], 1, 2)', '[None, None, 1, 2]'], ['Lag sudah aman', 'lag_aman([1, 2, 3, 4], 3, 2)', '[None, None, None, 1]']],
        ['Geserannya: <code>max(lag, horizon)</code>.', 'Awal daftar diisi <code>[None] * geser</code>, lanjutannya <code>data[:-geser]</code>.'], `
geser = max(lag, horizon)
return [None] * geser + data[:-geser]`),
      task('c2', 'Titik Uji yang Bergeser', 'Data punya <code>n</code> hari. Buat <code>banyak</code> pengujian, masing-masing sepanjang <code>horizon</code> hari, dan yang terakhir berakhir di hari ke-n. Kembalikan daftar <code>(akhir_latih, akhir_uji)</code> dari yang paling awal.',
        'titik_uji(n, horizon, banyak)', 'titik_uji(100, 7, 3)',
        [['Tiga pengujian', 'titik_uji(100, 7, 3)', '[(79, 86), (86, 93), (93, 100)]'], ['Satu pengujian', 'titik_uji(30, 10, 1)', '[(20, 30)]']],
        ['Pengujian terakhir: <code>(n - horizon, n)</code>. Yang sebelumnya mundur satu horizon.', 'Ulangi <code>for i in range(banyak, 0, -1)</code>.'], `
hasil = []
for i in range(banyak, 0, -1):
    akhir_latih = n - i * horizon
    hasil.append((akhir_latih, akhir_latih + horizon))
return hasil`),
    ],
  },

  'm26-s6': {
    tasks: [
      task('c1', 'Apakah Model Layak Dipakai?', 'Hitung berapa persen MAE model lebih kecil daripada baseline. Kembalikan <code>(persen, keputusan)</code>. Keputusannya <code>"pakai model"</code> jika perbaikannya minimal 5%, selain itu <code>"pakai baseline"</code>. Bulatkan persen 1 angka.',
        'bandingkan_model(mae_baseline, mae_model)', 'bandingkan_model(20, 19.8)',
        [['Perbaikan 1%', 'bandingkan_model(20, 19.8)', "(1.0, 'pakai baseline')"], ['Perbaikan 20%', 'bandingkan_model(20, 16)', "(20.0, 'pakai model')"], ['Lebih buruk', 'bandingkan_model(20, 25)', "(-25.0, 'pakai baseline')"]],
        ['Perbaikan: <code>(mae_baseline - mae_model) / mae_baseline * 100</code>.'], `
persen = round((mae_baseline - mae_model) / mae_baseline * 100, 1)
if persen >= 5:
    return (persen, "pakai model")
return (persen, "pakai baseline")`),
      task('c2', 'Hari yang Paling Meleset', 'Kembalikan nama hari dengan kesalahan mutlak terbesar beserta selisihnya (asli dikurangi ramalan).',
        'paling_meleset(asli, ramalan)', 'paling_meleset({"Kamis": 30, "Jumat": 240}, {"Kamis": 28, "Jumat": 60})',
        [['Black Friday', 'paling_meleset({"Kamis": 30, "Jumat": 240}, {"Kamis": 28, "Jumat": 60})', "('Jumat', 180)"], ['Ramalan terlalu tinggi', 'paling_meleset({"Senin": 10, "Selasa": 11}, {"Senin": 30, "Selasa": 12})', "('Senin', -20)"]],
        ['Hitung selisih setiap hari ke dictionary.', 'Cari yang terbesar dengan <code>key=lambda hari: abs(selisih[hari])</code>.'], `
selisih = {hari: asli[hari] - ramalan[hari] for hari in asli}
terbesar = max(selisih, key=lambda hari: abs(selisih[hari]))
return (terbesar, selisih[terbesar])`),
    ],
  },

  'm27-s3': {
    tasks: [
      task('c1', 'Cari Alamat yang Hanya Ada di Laptopmu', 'Dari daftar baris kode, kembalikan nomor baris (mulai dari 1) yang memuat alamat file lokal, yaitu <code>C:/</code>, <code>C:\\\\</code>, atau <code>/Users/</code>.',
        'alamat_lokal(baris_kode)', "alamat_lokal(['import pandas', 'read(\"C:/data.csv\")'])",
        [['Satu temuan', "alamat_lokal(['import pandas', 'read(\"C:/data.csv\")'])", '[2]'], ['Alamat relatif aman', "alamat_lokal(['read(\"data/orders.csv\")'])", '[]'], ['Mac', "alamat_lokal(['open(\"/Users/ani/x.csv\")', 'print(1)'])", '[1]']],
        ['Pakai <code>any(tanda in baris for tanda in tanda_lokal)</code>.'], `
hasil = []
for nomor, baris in enumerate(baris_kode, start=1):
    if any(tanda in baris for tanda in tanda_lokal):
        hasil.append(nomor)
return hasil`, { top: 'tanda_lokal = ["C:/", "C:\\\\", "/Users/"]' }),
      task('c2', 'Bandingkan Isi Folder', 'Kembalikan daftar file yang disebut di README tetapi tidak ada di repositori, diurutkan.',
        'file_hilang(disebut, tersedia)', 'file_hilang(["data/orders.csv", "main.py"], ["main.py"])',
        [['Data lupa disertakan', 'file_hilang(["data/orders.csv", "main.py"], ["main.py"])', "['data/orders.csv']"], ['Lengkap', 'file_hilang(["a.py"], ["a.py", "b.py"])', '[]']],
        ['Selisih dua set: <code>set(disebut) - set(tersedia)</code>.'], `
return sorted(set(disebut) - set(tersedia))`),
    ],
  },

  'm27-s5': {
    tasks: [
      task('c1', 'Cari Rahasia yang Tertinggal', 'Kembalikan nomor baris yang tampak menyimpan rahasia: memuat salah satu kata di <code>kata_rahasia</code> (huruf besar atau kecil) dan tanda <code>=</code> yang diikuti teks dalam kutip.',
        'cari_rahasia(baris_kode)', "cari_rahasia(['API_KEY = \"abc123\"', 'x = 1'])",
        [['Kunci di dalam kode', "cari_rahasia(['API_KEY = \"abc123\"', 'x = 1'])", '[1]'], ['Dibaca dari luar, aman', "cari_rahasia(['password = os.environ[\"DB\"]'])", '[]'], ['Kutip tunggal', 'cari_rahasia(["x = 1", "db_password=\'rahasia\'"])', '[2]']],
        ['Ubah barisnya menjadi huruf kecil dengan <code>.lower()</code>.', 'Ambil bagian setelah <code>=</code>: <code>baris.split("=", 1)[1].strip()</code>, lalu periksa apakah diawali tanda kutip.'], `
hasil = []
for nomor, baris in enumerate(baris_kode, start=1):
    kecil = baris.lower()
    if "=" not in kecil or not any(kata in kecil for kata in kata_rahasia):
        continue
    isi = kecil.split("=", 1)[1].strip()
    if isi.startswith('"') or isi.startswith("'"):
        hasil.append(nomor)
return hasil`, { top: 'kata_rahasia = ["password", "api_key", "secret", "token"]' }),
    ],
  },

  'm28-s1': {
    tasks: [
      task('c1', 'Jam Banyak, Nilai Rendah', 'Setiap kategori punya <code>(jam, nilai)</code>. Kembalikan kategori yang jamnya di atas rata-rata tetapi nilainya di bawah 70, diurutkan menurut abjad.',
        'perlu_cara_baru(kategori)', 'perlu_cara_baru({"SQL": (40, 60), "Python": (20, 85), "Statistik": (15, 55)})',
        [['Hanya SQL', 'perlu_cara_baru({"SQL": (40, 60), "Python": (20, 85), "Statistik": (15, 55)})', "['SQL']"], ['Semua baik', 'perlu_cara_baru({"SQL": (10, 90), "Python": (10, 80)})', '[]']],
        ['Rata-rata jam dihitung dari semua kategori lebih dulu.'], `
semua_jam = [jam for jam, nilai in kategori.values()]
rata = sum(semua_jam) / len(semua_jam)
hasil = []
for nama, (jam, nilai) in kategori.items():
    if jam > rata and nilai < 70:
        hasil.append(nama)
return sorted(hasil)`),
    ],
  },
  'm28-s3': {
    borrow: ['m2-s4/s3', 'm3-s2/s5', 'm2-s2/s5'],
    tasks: [{ id: 'a1', type: 'adaptive', title: 'Statistik dan Machine Learning', bank: 'statistics', count: 6 }],
  },
};
