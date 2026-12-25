# Pantau Titik Nol

Prototipe dasbor pemantauan berjenjang sumur minyak masyarakat dan penyulingan ilegal terhadap registri titik nol (Peraturan Menteri ESDM Nomor 14 Tahun 2025).

![Tampilan dasbor Pantau Titik Nol](tampilan.jpg)

## Coba langsung

Buka **https://azharpy.github.io/pantau-titik-nol/**, atau unduh `index.html` lalu buka di browser. Halaman ini satu berkas dan berjalan tanpa internet, kecuali bagian Coba AI dan jawaban AI di kotak Tanya.

Yang bisa dilakukan di halaman:

- **Tanya.** Tekan **Tanya** di kanan atas, lalu tulis pertanyaan apa saja: cara memakai situs, isi karya tulis, atau hal umum. Jawabannya dapat disertai tombol yang membuka bagian yang dimaksud. Lima pertanyaan siap pakai dijawab langsung dari panduan situs.
- **Simulasi.** Peta memakai warna citra inframerah semu: vegetasi merah tua, tanah terbuka biru pucat, air gelap. Tekan **Putar** untuk menjalankan satu tahun: alarm bukaan lahan muncul, dipadankan dengan titik nol, dibaca pada citra resolusi tinggi bila tersedia, lalu dron menyapu 50 ha di sekitar kandidat teratas. Klik simbol atau baris antrean untuk melihat alasan prioritasnya. Perbesar dengan tombol atau Ctrl + gulir.
- **Cara kerja.** Jumlah alarm yang tersisa di tiap tier sampai bulan yang dipilih, dari bukaan yang ditandai satelit sampai pelanggaran yang ditemukan.
- **Skenario.** Ubah bagian wilayah yang punya citra resolusi tinggi, jumlah sumur dalam satu kelompok, penyangga titik nol, porsi audit acak, dan jumlah sorti.
- **300 tahun acak.** Ulangi skenario pada 300 wilayah acak dan bandingkan dengan patroli acak, lengkap dengan selang kepercayaan 95%.
- **Biaya operasi.** Hitung biaya per sorti dan per temuan dari harga dron, uang harian, dan jumlah petugas.
- **Pakai data sendiri.** Masukkan CSV titik nol dan alarm bukaan (kolom `baca_citra` boleh diisi `sumur` atau `kebun`), isi pergeseran koordinatnya bila titik nol terbukti bergeser dari citra, lalu unduh antrean sortinya. CSV dengan titik koma dan koma desimal (Excel Indonesia) juga terbaca. Data diolah di browser dan tidak dikirim.
- **Coba AI.** Masukkan satu koordinat; AI membaca petak 50 ha di sekitarnya pada citra resolusi tinggi dan menampilkan lima potongan yang paling mirip tapak sumur. Citra contoh tampil lebih dulu saat bagian ini dibuka. Berjalan di browser (WebGPU bila ada), memerlukan internet, dan mengunduh model DINOv2 kecil sekali saja.
- **Uji citra nyata.** Hasil uji pada citra Sentinel dan VIIRS di Kabupaten Musi Banyuasin, termasuk yang gagal.

## Cara kerja singkat

1. **Tier 1, satelit.** Kanal lahan (Sentinel-1 ΔVH dan Sentinel-2 ΔNDVI) menandai bukaan baru 0,05–1 ha. Kanal panas tidak menentukan antrean karena tungku tidak terbukti terlihat pada citra nyata.
2. **Tier 2, pemadanan.** Bukaan di luar penyangga sampai 2 km dari titik nol masuk P2, lebih jauh dari 2 km masuk P3, dan di dalam penyangga hanya disapu lewat audit acak atau bila antrean lain habis.
3. **Tier 3, baca citra lalu terbang.** Petak 50 ha di sekitar kandidat dibaca pada citra resolusi tinggi: kebun, jalan, dan tambang dicoret; yang tampak berisi tapak sumur di luar registri naik ke urutan teratas. Pembacaannya dilakukan AI (ciri DINOv2 dan regresi logistik), lalu petugas memeriksa lima potongan teratas. Setelah itu dron berkamera termal menyapu petaknya (radius 399 m).

## Kotak Tanya

Model bahasa lebih dulu memilah pertanyaan. Pertanyaan tentang situs dan sistemnya dijawab hanya dari 27 catatan di `tanya.js` dan keadaan halaman saat itu; pertanyaan umum dijawab dari pengetahuan modelnya. Layanannya gratis dan tanpa kunci: Solar Mini lewat Kilo Gateway untuk soal situs dan Qwen3.8-27B di OVHcloud untuk pertanyaan umum, dan keduanya saling menjadi cadangan. Pemakaiannya dibatasi per alamat IP. Bila semuanya tidak dapat dihubungi, catatan yang paling cocok ditampilkan. Layanannya diatur di daftar `LAYANAN` dan dapat diganti dengan layanan lain yang memakai format OpenAI.

Yang dikirim ke layanan AI hanya pertanyaan, beberapa tanya jawab terakhir, dan angka simulasi yang sedang tampil. Isi CSV tidak ikut dikirim. Jangan menulis data pribadi atau koordinat sumur.

Uji fungsi 26 Desember 2026 (`uji_tanya.json`): dari 35 pertanyaan yang dikunci sebelum catatannya ditulis, 32 terjawab benar. Setelah catatannya diperbaiki, 14 dari 15 pertanyaan baru terjawab benar. Saat jatah layanan utama habis, cadangannya sempat mengarang menu; setelah bekalnya diperbaiki, 10 dari 12 pertanyaan lain terjawab benar di situs yang tayang. Pertanyaan disusun dan dinilai asisten AI, jadi ini bukan uji pemakai. Jawabannya bisa keliru.

## Berkas

| Berkas | Isi |
|---|---|
| `index.html` | Halaman jadi, hasil `python3 bangun.py` |
| `sumber.html`, `gaya.css`, `tambahan.js`, `huruf.css`, `data.json`, `ukur.json` | Sumber tampilan dan data hasil ukur |
| `uji_tampilan.py` | Uji semua kendali halaman lewat Chrome: `python3 uji_tampilan.py` |
| `mesin.js`, `uji_mesin.js`, `acuan.json` | Mesin simulasi dan uji silangnya terhadap skrip Python E7c: `node uji_mesin.js` |
| `ai.js`, `ai_bobot.json`, `uji_ai.js` | Pengenal tapak, bobotnya (1 KB), dan ujinya: `node uji_ai.js` |
| `tanya.js`, `uji_tanya.js`, `uji_tanya.json` | Kotak Tanya, ujinya, dan pertanyaan ujinya: `node uji_tanya.js` |
| `pemadan.js`, `uji_pemadan.js` | Pemadanan data sendiri dan ujinya: `node uji_pemadan.js` |

## Hasil uji AI

Dilatih pada 95 tapak di satu ladang, ambang dikunci dengan validasi silang, lalu diuji sekali pada 111 tapak di tiga area lain sejauh 0,5–2,2 km: 87 dikenali (78%), 46 salah tunjuk dari 1.320 potongan latar (3,5%). Tapak terpencil di hutan karet: 26 dari 42. Di Desa Bungku, Jambi, tanpa pelatihan ulang: 27 dari 69 tapak melewati ambang (39%), 21 salah tunjuk dari 336 (6,3%), dan lima potongan teratas memuat tapak pada 9 dari 9 petak. Label dibuat asisten AI atas arahan penulis. Pada uji buta 80 potongan, seorang penulis yang tidak membuat label sepakat pada 69 dari 70 jawaban tegas dan ragu pada 10. Belum ada pemeriksaan ahli atau lapangan. Citra Esri dipakai hanya untuk penelitian dan demonstrasi.

## Uji dengan letak sumur resmi

Daftar titik nol belum terbuka, jadi Tier 2 diuji dengan 1.036 letak sumur hulu resmi dari ESDM One Map. Semua 206 tapak rakyat di Sungai Dawas berjarak 3,3–4,6 km dari sumur resmi. Tumpukan citra di sekitar 380 sumur zona timur menunjukkan koordinatnya bergeser 218 m (215 m ke timur, 35 m ke selatan). Bila tidak dibetulkan, 34% sorti simulasi mendarat di sumur legal, dibanding 0,2% bila koordinatnya benar. Penyebabnya diduga datum lama dan perlu dipastikan pengelola datanya.

## Batasan

Titik nol, desa, dan pelanggaran pada peta simulasi **sintetis**. Yang diukur dari citra nyata adalah letak dan jumlah alarm bukaan (di halaman ini sudah diputar dan dicerminkan), peluang satu tapak memicu alarm, bagian petak yang punya citra resolusi tinggi, peluang langit cerah, dan isi bagian uji citra nyata. Kepekaan pembaca citra pada simulasi (80%) mendekati hasil ukur AI (78% per tapak); jeda citra (3 bulan) adalah asumsi. Simulasi di halaman ini belum memakai daftar titik nol resmi dan belum diuji di lapangan. Alarm adalah dasar kunjungan, bukan bukti pelanggaran.

## Tentang

Prototipe karya tulis LKTIN Polines Weekend Technology XIV 2027, subtema Teknologi dan Transformasi Digital Berkelanjutan.

Tim PAPER UHUY, Institut Teknologi Bandung: Azhar Fahmi Hasan (ketua), Revanza Raffy Setyawan, Akhmad Dhani Akhsan.

Memuat data Copernicus Sentinel 2024–2026 yang telah diolah dan data NASA FIRMS. Dibuat dengan HTML, CSS, JavaScript, dan [d3](https://d3js.org) 7.8.5; huruf Archivo (SIL Open Font License).
