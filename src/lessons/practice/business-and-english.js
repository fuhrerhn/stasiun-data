// Latihan kasus untuk sesi bisnis, bahasa Inggris, dan karier.
// Setiap soal: [judul, pertanyaan, pilihan, urutan jawaban benar, pembahasan]
import { quiz } from './task.js';

const CASES = {
  // Bahasa Inggris
  'm8-s4': [
    ['Kalimat Pembuka', 'Which sentence sounds natural for introducing your major?', ['I am take Information Systems.', 'I am majoring in Information Systems.', 'My major is take Information Systems.', 'I major at Information Systems.'], 1, 'Bentuk yang lazim: "I am majoring in..." atau "I major in...".'],
    ['Menyebut Proyek', 'Complete the sentence: "Last month I ___ a dashboard for an online store."', ['build', 'built', 'have build', 'was build'], 1, '"Last month" menunjukkan waktu lampau yang selesai, jadi memakai bentuk kedua: built.'],
  ],
  'm9-s4': [
    ['Kata yang Tepat', 'Our model ___ the baseline by 12 points.', ['outperforms', 'overcomes', 'passes away', 'overtakes to'], 0, '"Outperform" berarti berkinerja lebih baik daripada pembanding.'],
    ['Than atau From', 'Which sentence is correct?', ['The model is better from the baseline.', 'The model is better than the baseline.', 'The model is more better than the baseline.', 'The model is best than the baseline.'], 1, 'Perbandingan memakai "than". "Better" sudah bentuk perbandingan, jadi tidak ditambah "more".'],
  ],
  'm10-s4': [
    ['Potong Kalimatnya', 'Which version keeps the meaning with the fewest words?', ['Due to the fact that the data was limited in size', 'Because the data was small', 'In light of the smallness of the data', 'Owing to data size being small in nature'], 1, '"Because" menggantikan seluruh frasa panjang tanpa kehilangan makna.'],
    ['Bias atau Variance', 'A model gives very different answers each time it is trained on a new sample. This is high ___.', ['bias', 'variance', 'accuracy', 'recall'], 1, 'Hasil yang berubah-ubah menurut sampel adalah tanda variance tinggi.'],
  ],
  'm11-s4': [
    ['Ubah Menjadi Bahasa Manajer', 'Recall is 0.75. What do you tell the manager?', ['The recall metric equals 0.75.', 'We catch three out of every four fraud cases.', 'Our model is 75% correct.', 'We have 75 frauds.'], 1, 'Recall adalah bagian fraud yang tertangkap, jadi "three out of every four fraud cases". Itu bukan persentase jawaban yang benar.'],
    ['Memeriksa Pemahaman', 'You finished explaining. Which question is polite and useful?', ['Do you understand or not?', 'Does that make sense, or should I give an example?', 'It is easy, right?', 'Any problem with your understanding?'], 1, 'Menawarkan contoh memberi jalan bagi pendengar untuk bertanya tanpa merasa malu.'],
  ],
  'm12-s4': [
    ['Merujuk Tabel', 'Which sentence introduces a table correctly?', ['Table 1 show the results.', 'Table 1 shows the results of three models.', 'In the Table 1 is shows results.', 'The Table 1 shown results.'], 1, '"Table 1" adalah subjek tunggal, jadi kata kerjanya "shows". Nama tabel bernomor tidak memakai "the".'],
    ['Hati-Hati Menyimpulkan', 'The test covered only one month. Which conclusion is careful?', ['This proves the model always works.', 'This suggests the model works, at least in this month.', 'The model is perfect.', 'Everyone agrees it works.'], 1, '"Suggests" menunjukkan bukti yang belum pasti, dan batasannya disebutkan.'],
  ],
  'm14-s4': [
    ['Definisi Fitur', 'Which definition is complete?', ['avg_amount: average', 'avg_amount_7d: mean transfer amount of the sender over the previous 7 days, in rupiah', 'avg: amount feature', 'amount_mean: see the code'], 1, 'Ada apa yang dihitung, milik siapa, rentang waktunya, dan satuannya.'],
    ['Previous atau Next', 'A feature uses only data from before the transaction. Which phrase fits?', ['over the following 7 days', 'over the previous 7 days', 'over the next 7 days', 'since the next 7 days'], 1, '"Previous" berarti sebelumnya. "Following" dan "next" menunjuk ke masa depan, yang berarti bocor.'],
  ],
  'm15-s4': [
    ['Pindah Slide', 'Which phrase moves smoothly to the next slide?', ['Next slide, please, now.', 'Now that we know the problem, let us look at the options.', 'Okay. Slide.', 'I will read this one too.'], 1, 'Kalimat itu menghubungkan yang sudah dibahas dengan yang akan datang.'],
    ['Menyebut Trade-off', 'The model is accurate but slow. Which sentence is best?', ['It is slow but whatever.', 'It is more accurate; however, each prediction takes four times longer.', 'It is accurate and slow and accurate.', 'Slow is not a problem for me.'], 1, 'Kedua sisi disebutkan, dan kelemahannya punya ukuran.'],
  ],
  'm16-s4': [
    ['Baris Pertama Memo', 'Which first line works for a busy operations team?', ['This memo discusses various aspects of a transaction.', 'Please hold transfer T-104 and call the customer before 3 p.m.', 'As we all know, fraud is dangerous.', 'I am writing this memo to write about T-104.'], 1, 'Tindakan, objek, dan batas waktunya langsung terlihat.'],
    ['Should atau Must', 'Company policy requires a second approval. Which word fits: "A second person ___ approve the release."', ['might', 'must', 'could', 'would'], 1, '"Must" dipakai untuk kewajiban. "Might" dan "could" berarti boleh atau mungkin.'],
  ],
  'm17-s4': [
    ['Merangkum dengan Kata Sendiri', 'Original: "Criminals persuaded the victim to transfer her savings." Which paraphrase keeps the meaning?', ['Criminals stole her phone.', 'The victim was tricked into sending her savings to criminals.', 'The victim sent money to her friends.', 'Criminals saved the victim.'], 1, 'Pelaku, cara, dan akibatnya tetap sama walau kalimatnya berbeda.'],
    ['Fakta atau Dugaan', 'The article says police are still investigating. Which sentence is safe?', ['He is guilty.', 'He allegedly moved the money through three accounts.', 'He definitely did it.', 'Everyone knows he did it.'], 1, '"Allegedly" menandai tuduhan yang belum terbukti.'],
  ],
  'm18-s4': [
    ['Kata Penghubung', 'Complete: "Undersampling is fast. ___, it discards useful data."', ['Therefore', 'However', 'For example', 'Similarly'], 1, 'Kalimat kedua berlawanan dengan yang pertama, jadi "However".'],
    ['Bergantung pada', 'Which sentence is correct?', ['It depends of the cost.', 'It depends on the cost.', 'It is depend on the cost.', 'It depends from the cost.'], 1, 'Pasangan yang benar adalah "depend on".'],
  ],
  'm19-s4': [
    ['Aktif dan Singkat', 'Which edit improves "A decision was made by the team to close the account"?', ['The closing of the account was decided.', 'The team decided to close the account.', 'It was decided that closing happens.', 'A closing decision occurred.'], 1, 'Pelakunya jelas, dan kalimatnya lebih pendek.'],
    ['Buang yang Berlebih', 'Which phrase has a word that adds nothing?', ['final result', 'monthly report', 'blocked account', 'new receiver'], 0, '"Result" sudah berarti hasil akhir, jadi "final" sering tidak menambah makna.'],
  ],
  'm20-s4': [
    ['Usulan yang Sopan dan Tegas', 'Which sentence proposes a change well?', ['You must change the rule.', 'I suggest lowering the limit to 10 million, because most fraud starts there.', 'Maybe change something?', 'The rule is bad.'], 1, 'Usulannya spesifik dan disertai alasan.'],
    ['Setelah Suggest', 'Which sentence is grammatical?', ['I suggest to test it.', 'I suggest testing it for two weeks.', 'I suggest you to test it.', 'I am suggest testing.'], 1, 'Setelah "suggest" dipakai bentuk -ing atau "that we test".'],
  ],
  'm21-s4': [
    ['Bagian Action', 'Which sentence belongs to the Action part of STAR?', ['Our team had duplicate payment data.', 'I wrote a query that compared both totals and removed the duplicate join.', 'The report was correct again.', 'I was responsible for the monthly report.'], 1, 'Kalimat itu menjelaskan apa yang kamu lakukan. Yang lain adalah Situation, Result, dan Task.'],
    ['I atau We', 'The interviewer asks about your role. Which answer is clearer?', ['We did the analysis.', 'I cleaned the data and built the model; my teammate wrote the report.', 'The project was done.', 'Everybody did everything.'], 1, 'Peranmu terlihat jelas tanpa menghilangkan peran orang lain.'],
  ],
  'm22-s4': [
    ['Latihan yang Terarah', 'Your weak skill is listening. Which plan is the most realistic?', ['Watch movies whenever possible', 'Listen to one 6-minute episode every weekday and write three new words', 'Study everything on Sunday', 'Stop reading for a month'], 1, 'Kegiatannya jelas, durasinya pendek, dan waktunya tetap.'],
    ['Membandingkan Hasil', 'Which sentence describes progress correctly?', ['My score increased from 55 to 61.', 'My score is increase 6.', 'My score raised from 55 to 61.', 'My score was grow to 61.'], 0, '"Increase from ... to ..." menyebut titik awal dan akhir. "Raise" membutuhkan objek.'],
  ],
  'm23-s4': [
    ['Meminta Waktu', 'You need a moment to think. What do you say?', ['Wait.', 'That is a good question. Let me think for a moment.', 'I do not know.', 'Next question, please.'], 1, 'Pewawancara lebih menghargai jawaban yang dipikirkan daripada yang terburu-buru.'],
    ['Saat Tidak Tahu', 'You have never used Spark. Which answer is honest and strong?', ['I am an expert in Spark.', 'I have not used Spark yet, but I have processed 6 million rows with pandas and I am willing to learn it.', 'Spark is not important.', 'No.'], 1, 'Jujur, lalu menunjukkan pengalaman yang paling dekat. Sebutkan hanya angka yang memang kamu kerjakan.'],
  ],
  'm24-s4': [
    ['Menjelaskan Pembagian Acak', 'Which sentence explains randomization simply?', ['We used a stochastic allocation mechanism.', 'Each user has an equal chance of seeing the old or the new page.', 'Users choose the page they like.', 'We gave the new page to our best customers.'], 1, 'Kalimat itu bisa dipahami siapa pun. Dua pilihan terakhir bahkan bukan pembagian acak.'],
    ['Menjawab Langsung', '"How long will the test run?" Choose the best first sentence.', ['Well, there are many factors in statistics.', 'Two weeks.', 'It is difficult to say anything.', 'Let me explain power first.'], 1, 'Jawab dulu, baru jelaskan alasannya.'],
  ],
  'm25-s4': [
    ['Menyampaikan Hasil', 'Which opening is best for decision makers?', ['We recommend launching the new page.', 'First, let me explain the p-value.', 'The dataset has 16 columns.', 'Statistics is interesting.'], 0, 'Keputusan disebut lebih dulu. Rinciannya menyusul bagi yang membutuhkan.'],
    ['Belum Terbukti', 'The interval includes zero. What do you say?', ['The new page failed.', 'We did not find clear evidence of a difference.', 'The new page is worse.', 'The test is broken.'], 1, 'Tidak ada bukti yang jelas berbeda dengan terbukti gagal.'],
  ],
  'm26-s4': [
    ['Membaca MAE', 'MAE is 20 orders. Which explanation is correct?', ['We are wrong 20% of the time.', 'On average, our forecast is off by about 20 orders a day.', 'We always miss by exactly 20.', 'We sell 20 orders.'], 1, 'MAE memakai satuan aslinya, dan merupakan rata-rata.'],
    ['Off by', 'Complete: "Yesterday the forecast was ___ 15 orders."', ['off by', 'off from', 'wrong of', 'missed with'], 0, '"Off by" menyatakan besar selisihnya.'],
  ],
  'm27-s4': [
    ['Kalimat Pembuka Unggahan', 'Which first line makes a reader continue?', ['I am thrilled and humbled to share...', 'My first model scored 99%. It was useless.', 'Check out my project!', 'Hello LinkedIn.'], 1, 'Ada hal yang bertentangan dan membuat pembaca ingin tahu alasannya.'],
    ['Klaim yang Jujur', 'You used synthetic data. How do you write it?', ['I stopped real bank fraud.', 'I tested the idea on a public synthetic dataset.', 'I worked with a bank.', 'The data is secret.'], 1, 'Pembaca akan bertanya sumber datanya. Menyebutkannya sejak awal membangun kepercayaan.'],
  ],
  'm28-s4': [
    ['Merangkum Enam Bulan', 'Which sentence uses the right tense for work that continues until now?', ['I learn SQL for six months.', 'I have been learning SQL for six months.', 'I was learn SQL six months.', 'I am learned SQL since six months.'], 1, '"Have been learning" dipakai untuk kegiatan yang mulai di masa lalu dan masih berlangsung.'],
    ['For atau Since', 'Complete: "I have worked on this project ___ March."', ['for', 'since', 'from', 'during'], 1, '"Since" untuk titik awal, sedangkan "for" untuk lamanya waktu.'],
  ],
  'm29-s4': [
    ['Pilih Perumpamaan', 'Which analogy explains a random forest?', ['Asking one expert', 'Asking many people and following the majority', 'Rolling a die', 'Reading one long book'], 1, 'Banyak pohon memberi suara, dan jawaban terbanyak menang.'],
    ['Istilah yang Dihindari', 'Which word should you replace when speaking to a beginner?', ['question', 'hyperplane', 'average', 'group'], 1, 'Ganti dengan "a line that separates the two groups".'],
  ],
  'm30-s4': [
    ['Urutan Cerita', 'Which order explains training clearly?', ['Adjust, guess, measure', 'Guess, measure the error, adjust the weights', 'Measure, adjust, guess', 'Adjust, measure, stop'], 1, 'Menebak dulu, melihat seberapa salah, lalu memperbaiki.'],
    ['Kata Kerja yang Tepat', 'Complete: "The error is ___ backwards through the network."', ['propagated', 'produced', 'promoted', 'prepared'], 0, '"Propagate" berarti menyebarkan atau meneruskan.'],
  ],
  'm31-s4': [
    ['Angka dengan Pembanding', 'Which sentence gives the reader enough context?', ['F1 is 0.86.', 'F1 rose from 0.62 to 0.86 after we fixed the labels.', 'F1 is high.', 'F1 is good enough.'], 1, 'Ada titik awal, titik akhir, dan penyebabnya.'],
    ['Most of', 'Which sentence is correct?', ['Most of errors come from sarcasm.', 'Most errors come from sarcasm.', 'Most the errors comes from sarcasm.', 'The most errors comes from sarcasm.'], 1, 'Pakai "most errors" atau "most of the errors".'],
  ],
  'm32-s4': [
    ['Menggambarkan Aliran', 'Forty accounts send money to one account. Which sentence fits?', ['Money flows out of one account into forty.', 'Money flows from forty accounts into one.', 'Forty accounts are one account.', 'One account sends to forty.'], 1, 'Arahnya dari banyak ke satu: "from ... into ...".'],
    ['Tidak Menuduh', 'Which wording is safest in a report?', ['The criminal account', 'The account under review', 'The guilty customer', 'The thief'], 1, 'Statusnya masih diperiksa, dan kalimat itu menyampaikannya apa adanya.'],
  ],
  'm33-s4': [
    ['Judul PR', 'Which PR title follows good practice?', ['fixes', 'Add input validation to the score endpoint', 'I changed the code yesterday', 'Added, updated and fixed many things'], 1, 'Dimulai dengan kata kerja dan menyebut satu perubahan.'],
    ['Cara Menguji', 'What should the "How to test" section contain?', ['Trust me, it works', 'The command to run and the expected result', 'The history of the project', 'A list of emotions'], 1, 'Pemeriksa bisa mengulanginya tanpa bertanya.'],
  ],
  'm34-s4': [
    ['Menjelaskan Kolom', 'Which parameter description is the most helpful?', ['amount: number', 'amount (integer, required): transfer value in rupiah, must be greater than 0', 'amount: the amount', 'amount: see code'], 1, 'Jenis, kewajiban, satuan, dan batasnya tertulis.'],
    ['Menjelaskan Kesalahan', 'Complete: "The API ___ 422 if a required field is missing."', ['return', 'returns', 'returning', 'is return'], 1, 'Subjeknya tunggal, jadi "returns".'],
  ],
  'm35-s4': [
    ['Kalimat Perintah', 'Which step is written correctly?', ['You could maybe open the terminal.', 'Open a terminal in the project folder.', 'The terminal should be being opened.', 'Terminal.'], 1, 'Panduan memakai kalimat perintah yang langsung.'],
    ['Hasil yang Terlihat', 'Why add "You should see..." after each step?', ['To make it longer', 'So the reader knows the step worked before continuing', 'To test their memory', 'It is a rule of English'], 1, 'Pembaca bisa langsung tahu di langkah mana masalahnya muncul.'],
  ],
  'm36-s4': [
    ['Alasan yang Bisa Diperiksa', 'Which reason can be verified?', ['It feels better.', 'It responds in 20 ms, while the other model needs 300 ms.', 'Experts like it.', 'It is modern.'], 1, 'Angkanya bisa diukur ulang oleh siapa pun.'],
    ['Syarat Berubah Pikiran', 'Complete: "We would revisit this decision ___ the data doubled."', ['if', 'because', 'although', 'so'], 0, '"If" menyatakan syarat yang belum terjadi.'],
  ],
  'm37-s4': [
    ['Langkah Runbook', 'Which instruction can be followed at 2 a.m.?', ['Check whether everything is fine.', 'Run docker compose ps. If "api" is not healthy, restart it with the command below.', 'Think carefully.', 'Contact someone.'], 1, 'Ada perintah, keadaan yang diperiksa, dan tindakannya.'],
    ['Eskalasi', 'What must the escalation part include?', ['A joke', 'Who to contact, how, and after how many minutes', 'The full source code', 'The project history'], 1, 'Orang yang bertugas tidak perlu menebak kapan harus meminta bantuan.'],
  ],
  'm38-s4': [
    ['Tanpa Menyalahkan', 'Which sentence belongs in an incident report?', ['Dina forgot to check the file.', 'The job accepted an empty file because it had no row-count check.', 'Somebody made a silly mistake.', 'We were unlucky.'], 1, 'Kalimat itu menunjuk hal yang bisa diperbaiki.'],
    ['Garis Waktu', 'Which timeline entry is the most useful?', ['In the morning things broke.', '09:42 Alerts doubled. 09:50 On-call engineer rolled back to v2.', 'It took a while.', 'Later it was fixed.'], 1, 'Jam dan tindakannya tepat, sehingga lama gangguannya bisa dihitung.'],
  ],
  'm39-s4': [
    ['Pernyataan yang Seimbang', 'Which sentence describes a safeguard?', ['AI makes mistakes.', 'A reviewer checks every AI summary against the original case.', 'AI is fast.', 'We hope it is correct.'], 1, 'Safeguard adalah tindakan nyata yang mengurangi risiko.'],
    ['Pertanyaan Sulit', '"Why not automate everything?" Choose the best answer.', ['Because I said so.', 'Because a wrong block can freeze someone\'s salary, so a person must confirm high-impact cases.', 'Because AI is bad.', 'We will, soon.'], 1, 'Alasannya konkret dan menyebut siapa yang terdampak.'],
  ],

  // Bisnis dan analisis kebutuhan
  'm10-s2': [
    ['Pemangku Kepentingan yang Terlewat', 'Tim fraud ingin menahan lebih banyak transfer. Siapa yang paling mungkin terkena dampaknya tetapi belum diajak bicara?', ['Tim desain logo', 'Tim layanan pelanggan yang akan menerima keluhan', 'Vendor kantin', 'Pemegang domain'], 1, 'Setiap transfer yang ditahan bisa menjadi satu telepon keluhan.'],
    ['Solusi yang Menyamar', 'Mana yang sebenarnya solusi, bukan masalah?', ['Pemeriksaan memakan waktu 10 menit per kasus', 'Kita kekurangan dashboard', 'Sebanyak 40% alarm ternyata salah', 'Nasabah menunggu dua hari'], 1, '"Kekurangan dashboard" sudah menganggap dashboard sebagai jawabannya. Masalah sebenarnya mungkin informasi yang terlambat.'],
  ],
  'm11-s2': [
    ['Menggali Lebih Dalam', 'Narasumber berkata, "Aplikasinya ribet." Tanggapan mana yang paling berguna?', ['"Baik, saya catat."', '"Bisa ceritakan kapan terakhir kali terasa ribet, dan apa yang terjadi?"', '"Menurut saya tidak ribet."', '"Mau tombol lebih besar?"'], 1, 'Pertanyaan itu meminta kejadian nyata, bukan pendapat umum.'],
    ['Dari Ucapan ke Kebutuhan', 'Narasumber berkata, "Saya selalu tangkap layar bukti transfer karena takut hilang." Kebutuhannya apa?', ['Tombol tangkap layar', 'Yakin bukti transfernya bisa ditemukan lagi kapan pun', 'Layar lebih besar', 'Transfer lebih cepat'], 1, 'Kebutuhannya rasa aman terhadap bukti. Tombol hanyalah salah satu cara memenuhinya.'],
  ],
  'm12-s2': [
    ['User Story yang Utuh', 'Mana user story yang lengkap?', ['Buat halaman riwayat', 'Sebagai nasabah, saya ingin melihat alasan transfer ditahan, supaya tahu apa yang harus saya lakukan', 'Sebagai pengguna, saya ingin fitur', 'Sistem menampilkan pesan'], 1, 'Ada siapa, apa, dan mengapa.'],
    ['Bisa Diuji?', 'Kriteria mana yang tidak bisa diuji?', ['Pesan muncul dalam 1 menit', 'Tampilan harus nyaman', 'Kolom jumlah menolak angka negatif', 'Alasan penahanan tertulis di layar'], 1, '"Nyaman" berbeda bagi setiap orang. Ubah menjadi sesuatu yang bisa diperiksa.'],
  ],
  'm14-s2': [
    ['Sinyal atau Kebetulan', 'Seorang nasabah transfer besar ke penerima baru setiap awal tahun ajaran. Penjelasan wajarnya?', ['Pencucian uang', 'Membayar uang sekolah', 'Akun diambil alih', 'Kesalahan sistem'], 1, 'Sinyal yang sama bisa punya alasan wajar. Riwayat tahun sebelumnya membantu membedakannya.'],
    ['Sinyal yang Bisa Dihitung', 'Sinyal mana yang bisa langsung dihitung dari data transaksi?', ['Nasabah terlihat gugup', 'Lima transfer dalam 10 menit', 'Niat pelaku', 'Nada bicara di telepon'], 1, 'Waktu dan pengirim tersedia di data, jadi frekuensinya bisa dihitung.'],
  ],
  'm15-s2': [
    ['Pecah Angkanya', 'Jumlah pesanan turun, padahal pelanggan baru tetap. Cabang KPI tree mana yang diperiksa?', ['Harga rata-rata', 'Pesanan dari pelanggan lama', 'Jumlah gudang', 'Warna aplikasi'], 1, 'Pesanan berasal dari pelanggan baru dan lama. Jika yang baru tetap, penurunannya ada di pelanggan lama.'],
    ['Rumus Bersyarat', 'Kamu ingin total penjualan untuk kota Surabaya di bulan Maret. Fungsi Google Sheets mana yang cocok?', ['XLOOKUP', 'SUMIFS', 'COUNTA', 'CONCATENATE'], 1, 'SUMIFS menjumlahkan baris yang memenuhi beberapa syarat sekaligus.'],
  ],
  'm16-s2': [
    ['Tujuan yang Jelas', 'Data nomor telepon dikumpulkan untuk verifikasi, lalu dipakai untuk iklan. Masalah utamanya?', ['Nomornya terlalu panjang', 'Dipakai untuk tujuan yang berbeda dari yang disampaikan', 'Iklannya mahal', 'Tidak ada'], 1, 'Data pribadi hanya boleh diproses sesuai tujuan yang diberitahukan kepada pemiliknya.'],
    ['Data Seperlunya', 'Model fraud hanya membutuhkan rentang umur. Apa yang sebaiknya disimpan?', ['Tanggal lahir lengkap', 'Rentang umurnya saja', 'Foto KTP', 'Semua data di KTP'], 1, 'Semakin sedikit data yang disimpan, semakin kecil kerugian jika bocor.'],
  ],
  'm17-s2': [
    ['Jenis Kontrol', 'Setiap pagi, total transaksi di aplikasi dicocokkan dengan mutasi bank. Kontrol apa ini?', ['Pencegahan', 'Deteksi', 'Bukan kontrol', 'Pemasaran'], 1, 'Selisih ditemukan setelah transaksi terjadi, jadi termasuk deteksi.'],
    ['Pemisahan Tugas', 'Satu orang bisa membuat vendor baru, menyetujui tagihan, dan membayar. Risikonya?', ['Terlalu lambat', 'Ia bisa membayar vendor fiktif tanpa diketahui', 'Terlalu banyak laporan', 'Tidak ada'], 1, 'Memisahkan ketiga tugas membuat penipuan membutuhkan kerja sama beberapa orang.'],
  ],
  'm18-s2': [
    ['Titik Terburuk', 'Nasabah menunggu 20 menit tanpa kabar, lalu menelepon. Perbaikan yang paling murah dan berdampak?', ['Menambah 50 staf', 'Pesan otomatis berisi alasan dan perkiraan waktu', 'Mengganti nama aplikasi', 'Menonaktifkan telepon'], 1, 'Ketidakpastian mendorong orang menelepon. Satu pesan mengurangi keduanya.'],
    ['Ukuran Pengalaman', 'Angka mana yang paling menunjukkan bahwa penahanan membingungkan nasabah?', ['Jumlah transaksi harian', 'Persentase nasabah yang menelepon setelah ditahan', 'Jumlah karyawan', 'Harga saham'], 1, 'Telepon setelah penahanan menunjukkan informasinya belum cukup jelas.'],
  ],
  'm19-s2': [
    ['Bentuk yang Tepat', 'Di BPMN, "Apakah transaksi terbukti fraud?" digambar sebagai apa?', ['Lingkaran', 'Belah ketupat', 'Kotak', 'Panah putus-putus'], 1, 'Pertanyaan dengan beberapa jalan keluar adalah gateway, digambar belah ketupat.'],
    ['Mencari Hambatan', 'Kasus menunggu 6 jam di meja penyelia, padahal pemeriksaannya hanya 5 menit. Di mana perbaikannya?', ['Mempercepat pemeriksaan', 'Mengurangi waktu tunggu persetujuan penyelia', 'Menambah formulir', 'Mengganti warna diagram'], 1, 'Memotong 5 menit menjadi 4 menit hampir tidak terasa. Yang menghabiskan waktu adalah antreannya.'],
  ],
  'm21-s2': [
    ['Kebutuhan atau Solusi', 'Mana kebutuhan bisnis, bukan rancangan teknis?', ['Pakai Redis untuk antrean', 'Nasabah mengetahui alasan penahanan dalam 1 menit', 'Buat tabel holds', 'Pakai tombol biru'], 1, 'Kebutuhan menyebut hasil bagi pengguna, dan tim teknis memilih caranya.'],
    ['Dua Kepentingan', 'Tim risiko ingin menahan 5% transaksi, tim produk maksimal 0,2%. Cara terbaik memutuskan?', ['Ambil tengahnya', 'Hitung kerugian dan pelanggan terganggu di beberapa batas, lalu putuskan bersama', 'Ikuti yang paling senior', 'Menunda selamanya'], 1, 'Angka yang sama-sama dilihat mengubah perdebatan pendapat menjadi pilihan yang terukur.'],
  ],
  'm22-s2': [
    ['Bukti yang Diminta', 'Bukti mana yang wajib ada sebelum model dirilis?', ['Tangkapan layar kode', 'Hasil uji pada data yang belum pernah dilihat model', 'Foto tim', 'Daftar lagu'], 1, 'Tanpa itu, tidak ada dasar untuk percaya pada skornya.'],
    ['Siapa Memutuskan', 'Model baru menaikkan jumlah salah blokir. Siapa yang menyetujui risikonya?', ['Pembuat model sendiri', 'Pemilik bisnis yang menanggung akibatnya', 'Anak magang', 'Vendor laptop'], 1, 'Penanggung akibat harus menjadi pihak yang menyetujui.'],
  ],
  'm30-s2': [
    ['Pilih Alatnya', 'Kamu perlu mengenali KTP dari foto. Pilihan awal yang masuk akal?', ['Regresi linear', 'Deep learning yang sudah dilatih, karena masukannya gambar', 'Pivot table', 'K-Means'], 1, 'Untuk gambar, model yang sudah dilatih pada jutaan foto menghemat banyak data dan waktu.'],
    ['Biaya Tersembunyi', 'Model deep learning unggul 0,5% tetapi membutuhkan server GPU sepanjang hari. Apa yang ditanyakan lebih dulu?', ['Merek GPU-nya', 'Berapa rupiah nilai 0,5% itu dibanding biaya servernya', 'Jumlah lapisannya', 'Warna grafiknya'], 1, 'Perbaikan skor baru berarti setelah dibandingkan dengan biayanya.'],
  ],
  'm31-s2': [
    ['Tingkat Darurat', 'Keluhan mana yang ditangani lebih dulu?', ['"Warna aplikasinya kurang bagus"', '"Ada transfer yang tidak saya lakukan"', '"Fitur baru kapan?"', '"Terima kasih"'], 1, 'Uang nasabah mungkin sedang berpindah. Setiap menit berpengaruh.'],
    ['Saat Model Ragu', 'Model memberi peluang 52% keluhan, 48% pertanyaan. Apa yang dilakukan?', ['Pilih keluhan dan selesai', 'Serahkan ke manusia', 'Hapus pesannya', 'Pilih acak'], 1, 'Skor yang hampir seimbang berarti model tidak yakin. Kasus seperti ini layak dibaca orang.'],
  ],
  'm32-s2': [
    ['Kenali Bentuknya', 'Lima akun saling mengirim uang berputar dan kembali ke akun pertama. Pola apa ini?', ['Pembayaran gaji', 'Transaksi melingkar yang bisa menyamarkan asal uang', 'Belanja biasa', 'Kesalahan data'], 1, 'Uang yang berputar tanpa tujuan jelas patut diperiksa, walau belum tentu melanggar.'],
    ['Penghubung yang Kuat', 'Kesamaan mana yang paling lemah sebagai bukti dua akun milik orang yang sama?', ['Rekening penarikan yang sama', 'Tinggal di kota yang sama', 'Perangkat yang sama', 'Nomor telepon yang sama'], 1, 'Jutaan orang tinggal di kota yang sama.'],
  ],
  'm33-s2': [
    ['Isi Issue', 'Issue mana yang paling mudah dikerjakan orang lain?', ['Dashboard error', 'Total penjualan Januari dua kali lipat di dashboard. Seharusnya 560, tampil 1.120. Langkah: buka halaman Ringkasan.', 'Tolong perbaiki', 'Penting!!!'], 1, 'Ada masalah, angka yang diharapkan, angka yang muncul, dan cara mengulanginya.'],
    ['Komentar Review', 'Komentar mana yang paling membantu pembuat PR?', ['Jelek', 'JOIN ini menggandakan baris jika satu pesanan punya dua pembayaran. Bagaimana kalau dijumlahkan dulu?', 'Kenapa begini?', 'Oke'], 1, 'Komentar itu menunjuk masalah, menjelaskan akibatnya, dan menawarkan jalan keluar.'],
  ],
  'm36-s2': [
    ['Jalur yang Sebanding', 'Perubahan mana yang cukup lewat jalur cepat?', ['Mengganti seluruh model', 'Memperbaiki salah ketik di pesan alasan', 'Menurunkan batas penahanan', 'Menambah data pribadi baru'], 1, 'Risikonya kecil dan mudah dikembalikan. Yang lain mengubah keputusan terhadap nasabah.'],
    ['Jalur Darurat', 'Rilis darurat dilakukan tanpa persetujuan lengkap. Apa yang wajib menyusul?', ['Tidak ada', 'Catatan alasan dan pemeriksaan setelah kejadian', 'Pesta', 'Menghapus log'], 1, 'Jalur darurat menunda pemeriksaan, tidak menghapusnya.'],
  ],

  // Peraturan, proyek, dan karier
  'm17-s5': [
    ['Membaca Peraturan', 'Sebuah pasal berbunyi "Bank wajib menyampaikan laporan paling lambat 3 hari". Tiga hal apa yang dicatat?', ['Judul, warna, halaman', 'Siapa yang wajib, apa kewajibannya, dan batas waktunya', 'Nama menteri, tahun, kertas', 'Jumlah pasal saja'], 1, 'Ketiganya menentukan tindakan yang harus dilakukan. Kalimat di soal ini hanya contoh, jadi periksa bunyi aslinya di dokumen resmi.'],
    ['Sumber yang Tepat', 'Ringkasan di blog berbeda dengan teks di situs OJK. Mana yang dipakai?', ['Blog, karena lebih mudah', 'Teks resmi di situs OJK', 'Rata-rata keduanya', 'Yang lebih baru diunggah'], 1, 'Ringkasan bisa salah atau usang. Kutip selalu dari teks resminya.'],
  ],
  'm17-s6': [
    ['Ruang Lingkup', 'Mengapa bagian "yang tidak dikerjakan" perlu ditulis?', ['Supaya terlihat jujur saja', 'Supaya pembaca tidak mengharapkan hal di luar proyek', 'Supaya lebih panjang', 'Karena diminta GitHub'], 1, 'Batas yang jelas mencegah salah paham dan menunjukkan pilihanmu disengaja.'],
    ['Hubungkan ke Keputusan', 'Kalimat mana yang menghubungkan model dengan keputusan?', ['Model memakai 12 fitur', 'Setiap pagi, tim memeriksa 500 transaksi dengan skor tertinggi', 'Model dilatih 3 jam', 'Akurasinya bagus'], 1, 'Pembaca tahu siapa memakai hasilnya, kapan, dan untuk apa.'],
  ],
  'm21-s5': [
    ['Sanggahan tentang Data', '"Datamu buatan. Apa gunanya?" Jawaban mana yang paling kuat?', ['Datanya sama saja', 'Benar, angkanya belum tentu berlaku di dunia nyata. Yang bisa dipakai ulang adalah cara menilai dan memilih batasnya.', 'Tidak ada data lain', 'Pertanyaannya salah'], 1, 'Mengakui batasannya, lalu menunjukkan bagian yang tetap bernilai.'],
    ['Sanggahan tentang Biaya', '"Dari mana angka biaya Rp50.000 itu?" Bagaimana menjawabnya?', ['Dari perasaan', 'Itu asumsi dari perkiraan waktu layanan pelanggan. Hasilnya tetap sama untuk Rp20.000 sampai Rp100.000.', 'Rahasia', 'Lupa'], 1, 'Asal asumsinya disebut, dan pengaruh perubahannya sudah diperiksa. Pakai angka dari analisismu sendiri.'],
  ],
  'm22-s6': [
    ['Kapan Selesai', 'Mana tanda bahwa proyek siap dibagikan?', ['Kodenya 2.000 baris', 'Orang lain bisa menjalankannya dari README tanpa bertanya', 'Skornya 100%', 'Semua ide sudah dicoba'], 1, 'Proyek yang bisa diulang orang lain sudah memenuhi tujuan portofolio.'],
    ['Batasan yang Berguna', 'Kalimat batasan mana yang paling informatif?', ['Masih banyak kekurangan', 'Model diuji pada data simulasi 30 hari, jadi pola musiman belum terlihat', 'Mohon maklum', 'Tidak ada batasan'], 1, 'Pembaca tahu apa yang belum diuji dan mengapa itu penting.'],
  ],
  'm23-s1': [
    ['Versi 30 Detik', 'Apa yang harus tetap ada di versi 30 detik?', ['Semua alat yang dipakai', 'Masalah, tindakanmu, dan hasilnya', 'Riwayat hidup', 'Nama semua anggota tim'], 1, 'Tiga hal itu cukup untuk membuat orang bertanya lebih lanjut.'],
    ['Titik Balik', 'Mengapa kesulitan perlu diceritakan?', ['Supaya dikasihani', 'Karena di sanalah cara berpikirmu terlihat', 'Supaya lama', 'Karena semua orang begitu'], 1, 'Pewawancara ingin tahu apa yang kamu lakukan saat rencana pertama gagal.'],
  ],
  'm23-s2': [
    ['Sumber yang Kuat', 'Kamu ingin tahu cara perusahaan mendapat uang. Sumber mana yang paling bisa dipercaya?', ['Komentar media sosial', 'Laporan tahunan perusahaan', 'Tebakan teman', 'Logo perusahaan'], 1, 'Laporan tahunan memuat sumber pendapatan dan risikonya.'],
    ['Menghubungkan Diri', 'Kalimat mana yang paling meyakinkan?', ['Saya cocok di mana saja', 'Tim Anda menangani pembayaran, dan proyek saya membahas cara memilih batas penahanan transaksi', 'Saya butuh pekerjaan', 'Saya cepat belajar'], 1, 'Ada kaitan langsung antara kebutuhan mereka dan bukti yang kamu punya.'],
  ],
  'm23-s3': [
    ['Satu Slide, Satu Pesan', 'Slide berisi tiga grafik dengan pesan berbeda. Apa perbaikannya?', ['Kecilkan hurufnya', 'Pecah menjadi tiga slide, atau pilih satu yang terpenting', 'Tambah grafik keempat', 'Bicara lebih cepat'], 1, 'Pendengar hanya bisa mengikuti satu pesan setiap saat.'],
    ['Slide Cadangan', 'Rincian parameter model sebaiknya ditaruh di mana?', ['Slide pertama', 'Slide cadangan setelah penutup', 'Judul', 'Tidak perlu disiapkan'], 1, 'Tersedia saat ditanya, tanpa mengganggu alur cerita.'],
  ],
  'm23-s6': [
    ['Meminta Masukan', 'Pertanyaan mana yang menghasilkan masukan paling berguna?', ['Bagus, kan?', 'Di bagian mana kamu mulai kehilangan alurnya?', 'Suka tidak?', 'Ada komentar?'], 1, 'Pertanyaan itu menunjuk tempat yang bisa langsung diperbaiki.'],
    ['Menerima Kritik', 'Pendengar salah memahami grafikmu. Reaksi terbaik?', ['Menjelaskan bahwa ia keliru', 'Mencatat, lalu mencari apa yang membuat grafiknya mudah disalahpahami', 'Menghapus grafiknya', 'Mengabaikan'], 1, 'Kalau satu orang salah membaca, yang lain mungkin juga begitu.'],
  ],
  'm24-s6': [
    ['Hipotesis yang Lengkap', 'Mana hipotesis yang bisa diuji?', ['Halaman baru lebih bagus', 'Jika alasan penahanan ditampilkan, telepon keluhan turun karena nasabah tahu harus berbuat apa', 'Pengguna akan senang', 'Fitur ini penting'], 1, 'Ada perubahan, metrik yang bergerak, dan alasannya.'],
    ['Unit Pembagian', 'Mengapa pembagian acak dilakukan per pengguna, bukan per kunjungan?', ['Lebih mudah ditulis', 'Supaya satu orang selalu melihat versi yang sama', 'Supaya datanya sedikit', 'Karena SQL memintanya'], 1, 'Orang yang melihat dua versi bergantian akan bingung, dan hasilnya tercampur.'],
  ],
  'm26-s2': [
    ['Skenario yang Jelas', 'Mana langkah uji yang bisa diikuti siapa pun?', ['Coba transfernya', 'Isi jumlah 15.000.000, pilih penerima baru, tekan Kirim. Hasil: muncul pesan penahanan beserta alasannya.', 'Pastikan lancar', 'Tes seperti biasa'], 1, 'Masukan, tindakan, dan hasil yang diharapkan tertulis.'],
    ['Jalur Gagal', 'Skenario mana yang menguji jalur gagal?', ['Transfer berhasil dengan saldo cukup', 'Koneksi terputus tepat setelah tombol Kirim ditekan', 'Membuka beranda', 'Melihat riwayat'], 1, 'Yang diperiksa adalah apakah uangnya terkirim dua kali atau statusnya membingungkan.'],
  ],
  'm27-s1': [
    ['Susunan Studi Kasus', 'Bagian mana yang ditaruh paling atas?', ['Cara instalasi', 'Masalah dan hasil utamanya', 'Lisensi', 'Daftar pustaka'], 1, 'Pembaca memutuskan di sana apakah akan melanjutkan.'],
    ['Peranmu', 'Proyek ini dikerjakan bertiga. Bagaimana menulis peranmu?', ['Tidak perlu disebut', '"Saya membersihkan data dan membuat model. Dashboard dikerjakan rekan saya."', '"Kami mengerjakan semuanya"', '"Saya ketuanya"'], 1, 'Jujur dan bisa dibuktikan saat ditanya.'],
  ],
  'm27-s2': [
    ['Pesan yang Dibalas', 'Pesan mana yang paling mungkin dibalas praktisi?', ['"Kak, tolong cek proyek saya ya"', '"Boleh minta pendapat Kakak tentang cara saya memilih batas skor? Ada di satu halaman ini, sekitar 3 menit."', '"P"', 'Pesan suara 7 menit'], 1, 'Permintaannya sempit, bahannya jelas, dan waktunya disebutkan.'],
    ['Setelah Dibantu', 'Praktisi memberi masukan. Apa langkah berikutnya?', ['Diam', 'Terapkan, lalu kabari apa yang berubah', 'Langsung minta pekerjaan', 'Membantah semuanya'], 1, 'Kabar singkat menunjukkan waktunya dihargai, dan membuka percakapan berikutnya.'],
  ],
  'm27-s6': [
    ['Urutan Proyek', 'Proyek mana yang ditaruh pertama di profil?', ['Yang paling baru', 'Yang paling relevan dengan pekerjaan yang dilamar dan paling selesai', 'Yang paling panjang', 'Yang paling lama dikerjakan'], 1, 'Banyak perekrut hanya membuka satu proyek.'],
    ['Proyek Setengah Jadi', 'Ada tiga repositori yang belum selesai. Apa yang dilakukan?', ['Biarkan supaya terlihat aktif', 'Sembunyikan sampai layak dilihat', 'Tulis "coming soon"', 'Hapus akun'], 1, 'Yang terlihat menjadi ukuran kualitasmu.'],
  ],
  'm28-s2': [
    ['Bukti Minat', 'Bukti mana yang paling kuat bahwa kamu cocok di bidang fraud?', ['Gajinya tinggi', 'Kamu berkali-kali melewati jam belajar karena penasaran dengan kasusnya', 'Temanmu di sana', 'Namanya keren'], 1, 'Perilaku yang berulang lebih jujur daripada rencana.'],
    ['Keputusan yang Bisa Ditinjau', 'Mengapa tanggal peninjauan perlu ditulis?', ['Supaya terikat selamanya', 'Supaya kamu bisa berganti arah berdasarkan bukti baru', 'Karena formalitas', 'Supaya lupa'], 1, 'Memilih menjadi lebih ringan ketika kamu tahu kapan akan menilainya lagi.'],
  ],
  'm28-s5': [
    ['Kelayakan Topik', 'Apa yang dipastikan pertama untuk topik tugas akhir?', ['Judulnya menarik', 'Datanya benar-benar bisa didapat', 'Jumlah halamannya', 'Warna sampulnya'], 1, 'Tanpa data, metode sebaik apa pun tidak bisa dijalankan.'],
    ['Mempersempit', '"Deteksi fraud dengan AI" terlalu luas. Mana versi yang lebih baik?', ['AI untuk semua kejahatan', 'Perbandingan tiga cara menangani data tidak seimbang pada dataset transaksi publik', 'Fraud di Indonesia', 'Masa depan fraud'], 1, 'Data, metode, dan pembandingnya sudah jelas.'],
  ],
  'm28-s6': [
    ['Tujuan yang Terbukti', 'Mana tujuan yang bisa dibuktikan selesai?', ['Belajar deployment', 'API model fraud bisa dipanggil orang lain dari internet', 'Lebih rajin', 'Paham Docker'], 1, 'Orang lain bisa memeriksanya sendiri.'],
    ['Ruang Kosong', 'Rencana mingguanmu terisi 100%. Apa risikonya?', ['Tidak ada', 'Satu hari sakit membuat semuanya tertunda', 'Terlalu santai', 'Belajarnya terlalu dalam'], 1, 'Sisakan waktu untuk hal yang tidak terduga.'],
  ],
  'm30-s6': [
    ['Perbandingan yang Seimbang', 'Boosting memakai bawaan, sedangkan MLP di-tuning semalaman. Apa masalahnya?', ['Tidak ada', 'Usahanya tidak seimbang, jadi hasilnya tidak adil', 'MLP pasti kalah', 'Datanya habis'], 1, 'Beri waktu tuning yang setara, atau pakai bawaan untuk keduanya.'],
    ['Melaporkan Kekalahan', 'MLP kalah. Bagaimana menuliskannya?', ['Hapus dari laporan', 'Tulis hasilnya beserta kemungkinan alasannya', 'Ulangi sampai menang', 'Ganti metriknya'], 1, 'Hasil yang tidak sesuai harapan tetap memberi pengetahuan.'],
  ],
  'm35-s6': [
    ['Uji Paling Jujur', 'Cara mana yang paling membuktikan proyekmu bisa dijalankan orang lain?', ['Menjalankannya lagi di folder yang sama', 'Clone ke folder baru dan mengikuti README apa adanya', 'Membaca ulang kodenya', 'Bertanya pada diri sendiri'], 1, 'Folder baru tidak punya file sisa yang diam-diam membantu.'],
    ['File yang Terlupa', 'Clone bersih gagal karena tidak ada <code>.env</code>. Perbaikan yang benar?', ['Masukkan .env asli ke Git', 'Sediakan .env.example dan jelaskan di README', 'Hapus semua pengaturan', 'Kirim lewat chat'], 1, 'Orang lain tahu apa yang harus diisi, dan rahasiamu tetap aman.'],
  ],
  'm37-s3': [
    ['Membaca Kegagalan', 'Workflow gagal dengan <code>ModuleNotFoundError: pandas</code>. Apa penyebabnya?', ['Tesnya salah', 'Pustakanya belum dipasang di langkah sebelumnya', 'Python tidak ada', 'Branch-nya salah'], 1, 'Runner mulai dari komputer kosong. Tambahkan langkah pip install dari requirements.txt.'],
    ['Pemicu Workflow', 'Bagian YAML mana yang membuat workflow berjalan saat PR dibuka?', ['<code>runs-on: ubuntu-latest</code>', '<code>on: pull_request</code>', '<code>uses: actions/checkout</code>', '<code>name: tests</code>'], 1, '"on" menentukan kapan workflow berjalan, sedangkan "runs-on" menentukan di komputer apa.'],
  ],
  'm40-s1': [
    ['Titik Gagal Tunggal', 'Semua keputusan bergantung pada satu database tanpa cadangan. Apa risikonya?', ['Terlalu cepat', 'Jika database mati, seluruh sistem berhenti', 'Datanya terlalu rapi', 'Tidak ada'], 1, 'Tulis risikonya dan rencana saat itu terjadi, misalnya aturan sederhana yang tetap berjalan.'],
    ['Alasan Pilihan', 'Kalimat mana yang menjelaskan trade-off dengan baik?', ['Kami memakai PostgreSQL', 'Kami memakai PostgreSQL karena datanya sedikit dan timnya sudah menguasai; kalau transaksinya naik 100 kali, pilihan ini ditinjau lagi', 'PostgreSQL paling bagus', 'Semua orang memakainya'], 1, 'Ada alasan dan syarat yang membuat keputusannya berubah.'],
  ],
  'm40-s4': [
    ['Pembagian Waktu', 'Presentasi 10 menit sudah berjalan 8 menit, dan demo belum mulai. Apa yang dilakukan?', ['Bicara dua kali lebih cepat', 'Tunjukkan bagian demo terpenting, lalu tutup dengan rekomendasi', 'Lewati kesimpulan', 'Minta tambahan 20 menit'], 1, 'Pendengar harus pulang dengan membawa rekomendasi, walaupun demonya dipotong.'],
    ['Menutup Presentasi', 'Which closing is the strongest?', ['That is all, thank you.', 'We recommend starting with a two-week pilot for transfers above ten million.', 'Sorry for the long talk.', 'Any questions? No? Okay.'], 1, 'Penutup berisi langkah nyata yang bisa langsung diputuskan.'],
  ],
  'm40-s6': [
    ['Sebelum Dibuka untuk Umum', 'Apa yang diperiksa terakhir sebelum demo dibagikan?', ['Jumlah pengikut', 'Tidak ada kunci rahasia, data pribadi, atau biaya tanpa batas', 'Nama variabel', 'Musik latar'], 1, 'Kesalahan di sini sulit ditarik kembali.'],
    ['Catatan Rilis', 'Apa isi catatan rilis yang baik?', ['Semua commit', 'Yang bisa dilakukan versi ini, batasannya, dan cara mencobanya', 'Ucapan terima kasih saja', 'Nomor versi saja'], 1, 'Pembaca langsung tahu apa yang bisa diharapkan.'],
  ],
};

export default Object.fromEntries(Object.entries(CASES).map(([id, cases]) =>
  [id, { tasks: cases.map(([title, question, options, answer, why], i) => quiz(`k${i + 1}`, title, question, options, answer, why)) }]));
