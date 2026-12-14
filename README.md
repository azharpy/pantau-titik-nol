# Pantau Titik Nol

Prototipe simulasi pemantauan berjenjang sumur minyak masyarakat dan penyulingan ilegal terhadap registri titik nol (Peraturan Menteri ESDM Nomor 14 Tahun 2025).

![Tampilan dasbor Pantau Titik Nol](tampilan.jpg)

## Coba langsung

Buka **https://azharpy.github.io/pantau-titik-nol/**, atau unduh `index.html` lalu buka di browser. Halaman ini butuh internet untuk memuat pustaka d3 dan font.

Yang bisa dilakukan di halaman:

- Tekan **Putar** untuk menjalankan simulasi satu tahun. Tiap bulan satelit melintas, kandidat baru muncul, lalu dron terbang ke kandidat teratas di antrean.
- Klik simbol di peta atau baris antrean untuk melihat sinyal satelit, alasan prioritas, dan hasil kunjungan.
- Ubah asumsi di bagian **Skenario**: laju alarm palsu, bukaan terkecil yang terdeteksi, penyangga titik nol, porsi audit acak, dan jumlah sorti dron.
- Bandingkan hasil triase berbasis pengecualian dengan patroli acak yang memakai jumlah sorti sama.

## Cara kerja singkat

1. **Tier 1, satelit.** Kanal termal (indeks TAI Sentinel-2) menapis klaster panas persisten; kanal lahan (Sentinel-1 ΔVH dan Sentinel-2 ΔNDVI) menapis bukaan baru.
2. **Tier 2, pemadanan.** Jarak kandidat ke sumur terdaftar terdekat menentukan prioritas: klaster panas P1, bukaan di luar penyangga dalam 2 km P2, lebih dari 2 km P3, di dalam penyangga masuk sampel audit acak.
3. **Tier 3, verifikasi.** Dron dikirim menurut antrean; sebagian sorti disisihkan untuk audit acak di dalam penyangga.

## Batasan

Semua titik, desa, dan kejadian di halaman ini **sintetis**, dibangkitkan dengan asumsi simulasi E7 dalam karya tulis (benih acak 20270101). Halaman ini bukan peta lokasi nyata dan belum diuji dengan citra atau data lapangan. Satu tahun di halaman adalah satu realisasi acak; angka kinerja dalam karya tulis berasal dari 300 ulangan.

## Tentang

Prototipe karya tulis LKTIN Polines Weekend Technology XIV 2027, subtema Teknologi dan Transformasi Digital Berkelanjutan.

Tim PAPER UHUY, Institut Teknologi Bandung: Azhar Fahmi Hasan (ketua), Revanza Raffy Setyawan, Akhmad Dhani Akhsan.

Dibuat dengan HTML, CSS, JavaScript, dan [d3](https://d3js.org) 7.8.5. Seluruh simulasi berjalan di browser; tidak ada server atau data yang dikirim ke mana pun.
