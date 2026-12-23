# Pantau Titik Nol

Prototipe dasbor pemantauan berjenjang sumur minyak masyarakat dan penyulingan ilegal terhadap registri titik nol (Peraturan Menteri ESDM Nomor 14 Tahun 2025).

![Tampilan dasbor Pantau Titik Nol](tampilan.jpg)

## Coba langsung

Buka **https://azharpy.github.io/pantau-titik-nol/**, atau unduh `index.html` lalu buka di browser. Halaman ini satu berkas dan tidak perlu internet.

Yang bisa dilakukan di halaman:

- **Peta simulasi.** Tekan **Putar** untuk menjalankan satu tahun: alarm bukaan lahan muncul, dipadankan dengan titik nol, dibaca pada citra resolusi tinggi bila tersedia, lalu dron menyapu 50 ha di sekitar kandidat teratas. Klik simbol atau baris antrean untuk melihat alasan prioritasnya.
- **Skenario.** Ubah bagian wilayah yang punya citra resolusi tinggi, jumlah sumur dalam satu kelompok, penyangga titik nol, porsi audit acak, dan jumlah sorti.
- **300 tahun acak.** Ulangi skenario pada 300 wilayah acak dan bandingkan dengan patroli acak, lengkap dengan selang kepercayaan 95%.
- **Biaya operasi.** Hitung biaya per sorti dan per temuan dari harga dron, uang harian, dan jumlah petugas.
- **Pakai data sendiri.** Masukkan CSV titik nol dan alarm bukaan (kolom `baca_citra` boleh diisi `sumur` atau `kebun`), lalu unduh antrean sortinya. CSV dengan titik koma dan koma desimal (Excel Indonesia) juga terbaca. Data diolah di browser dan tidak dikirim.
- **Uji citra nyata.** Hasil uji pada citra Sentinel dan VIIRS di Kabupaten Musi Banyuasin, termasuk yang gagal.

## Cara kerja singkat

1. **Tier 1, satelit.** Kanal lahan (Sentinel-1 ΔVH dan Sentinel-2 ΔNDVI) menandai bukaan baru 0,05–1 ha. Kanal panas tidak menentukan antrean karena tungku tidak terbukti terlihat pada citra nyata.
2. **Tier 2, pemadanan.** Bukaan di luar penyangga sampai 2 km dari titik nol masuk P2, lebih jauh dari 2 km masuk P3, dan di dalam penyangga hanya disapu lewat audit acak atau bila antrean lain habis.
3. **Tier 3, baca citra lalu terbang.** Petak 50 ha di sekitar kandidat dibaca pada citra resolusi tinggi: kebun, jalan, dan tambang dicoret; yang tampak berisi tapak sumur di luar registri naik ke urutan teratas. Setelah itu dron berkamera termal menyapu petaknya (radius 399 m).

## Berkas

| Berkas | Isi |
|---|---|
| `index.html` | Halaman jadi, hasil `python3 bangun.py` |
| `sumber.html`, `tambahan.js`, `huruf.css`, `data.json`, `ukur.json` | Sumber tampilan dan data hasil ukur |
| `mesin.js`, `uji_mesin.js`, `acuan.json` | Mesin simulasi dan uji silangnya terhadap skrip Python E7c: `node uji_mesin.js` |
| `pemadan.js`, `uji_pemadan.js` | Pemadanan data sendiri dan ujinya: `node uji_pemadan.js` |

## Batasan

Titik nol, desa, dan pelanggaran pada peta simulasi **sintetis**. Yang diukur dari citra nyata adalah letak dan jumlah alarm bukaan (di halaman ini sudah diputar dan dicerminkan), peluang satu tapak memicu alarm, bagian petak yang punya citra resolusi tinggi, peluang langit cerah, dan isi bagian uji citra nyata. Kepekaan pembaca citra (80%) dan jeda citra (3 bulan) adalah asumsi. Halaman ini belum memakai registri resmi dan belum diuji di lapangan. Alarm adalah dasar kunjungan, bukan bukti pelanggaran.

## Tentang

Prototipe karya tulis LKTIN Polines Weekend Technology XIV 2027, subtema Teknologi dan Transformasi Digital Berkelanjutan.

Tim PAPER UHUY, Institut Teknologi Bandung: Azhar Fahmi Hasan (ketua), Revanza Raffy Setyawan, Akhmad Dhani Akhsan.

Memuat data Copernicus Sentinel 2024–2026 yang telah diolah dan data NASA FIRMS. Dibuat dengan HTML, CSS, JavaScript, dan [d3](https://d3js.org) 7.8.5; huruf Barlow (SIL Open Font License).
