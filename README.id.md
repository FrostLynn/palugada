# <img src="public/logo.svg" width="36" height="36" alt="" align="absmiddle"> Palugada

## AI Disclosure

Pengembangan Palugada menggunakan bantuan OpenAI Codex untuk merancang antarmuka, menulis dan memperbaiki kode, menguji fitur, serta menyusun dokumentasi.

Dua fitur Palugada menggunakan model yang berjalan di server lokal. OCR memakai Tesseract.js untuk mengenali teks dalam gambar dan PDF hasil pindai. Hapus Latar memakai U²-Net (u2netp) untuk memisahkan objek utama dari latar belakang.

**Bahasa Indonesia** · [English](README.md)

## Tentang Palugada

> Apa lu mau, gua ada.

Palugada berangkat dari gagasan sederhana. Saat butuh alat untuk menyelesaikan tugas kecil, kita sering harus mencari ke beberapa situs. Palugada ingin menyediakan berbagai alat yang bisa ditemukan dan langsung dipakai dari satu tempat.

Palugada berjalan di komputer kamu. Pilih **PDF Tools** untuk mengolah dokumen atau **Image Tools** untuk mengedit gambar. Menu di kanan atas menyediakan pilihan Bahasa Indonesia dan English serta tema terang dan gelap. Browser menyimpan kedua preferensi ini di `localStorage`.

![Halaman utama Palugada dengan pilihan PDF Tools dan Image Tools](docs/screenshots/home-id.png)

[Instalasi](#instalasi) · [PDF Tools](#pdf-tools) · [Image Tools](#image-tools) · [Privasi](#privasi) · [Pemecahan masalah](#pemecahan-masalah) · [Struktur proyek](#struktur-proyek)

## Instalasi

Siapkan Git, Node.js 22.13.0 atau lebih baru, dan npm. Untuk mengonversi Word, PowerPoint, atau Excel ke PDF, pasang juga LibreOffice. Pastikan perintah `soffice --version` dapat dijalankan dari terminal yang sama dengan server.

```sh
git clone https://github.com/FrostLynn/palugada.git
cd palugada
npm ci
npm start
```

Buka [Palugada](http://127.0.0.1:3000/) di browser. Biarkan terminal tetap berjalan selama menggunakan aplikasi. Tekan `Ctrl+C` untuk menghentikan server.

### Konfigurasi

Server mendengarkan koneksi di `127.0.0.1`. Atur variabel berikut di terminal sebelum menjalankan aplikasi jika diperlukan.

| Variabel | Nilai bawaan | Kegunaan |
| --- | --- | --- |
| `PORT` | `3000` | Port server lokal |
| `SOFFICE` | `soffice` | Perintah atau jalur lengkap ke executable LibreOffice |

Contoh di macOS dengan LibreOffice terpasang di folder Applications dan port 3001.

```sh
SOFFICE="/Applications/LibreOffice.app/Contents/MacOS/soffice" PORT=3001 npm start
```

Dengan pengaturan ini, buka [127.0.0.1:3001](http://127.0.0.1:3001/).

## PDF Tools

Buka [PDF Tools](http://127.0.0.1:3000/pdf-tools/), pilih kategori dan alat, lalu seret file ke area unggah atau klik **Pilih File**. Atur pilihan, proses, lalu unduh hasilnya.

![Menu Kelola PDF dan area unggah file](docs/screenshots/pdf-tools-id.png)

### Ke PDF

| Sumber | Hasil |
| --- | --- |
| Word (.doc, .docx), PowerPoint (.ppt, .pptx), Excel (.xls, .xlsx) | Satu dokumen dikonversi oleh LibreOffice menjadi satu PDF. |
| JPG, JPEG, PNG, WebP | Satu atau beberapa gambar menjadi satu PDF sesuai urutan file. Tiap gambar menempati satu halaman dengan latar putih dan sisi terpanjang maksimal 4.096 piksel. |

Ukuran total file per konversi maksimal **25 MB**.

### Kelola PDF

| Alat | Cara pakai |
| --- | --- |
| Gabung PDF | Pilih minimal dua PDF, atur urutan halaman dengan panah, lalu centang halaman yang ingin disimpan. |
| Pisah & Ekstrak | Simpan halaman terpilih dalam satu PDF atau pecah menjadi file per halaman. Beberapa file dikemas dalam ZIP. |
| Atur Halaman | Geser atau putar halaman pada pratinjau. Hilangkan centang untuk mengeluarkan halaman dari hasil. |
| Kompres | Atur kualitas untuk memperkecil hasil scan. Halaman diubah menjadi gambar sehingga teks dan tautan kehilangan fungsi interaktifnya. |
| Watermark & Nomor | Tambahkan teks atau logo di tengah halaman, atur opasitas, dan pilih nomor awal untuk penomoran di bagian bawah. |
| OCR PDF | Pilih bahasa Indonesia atau Inggris untuk menambahkan lapisan teks yang dapat dicari pada halaman hasil pindai. |
| Crop Halaman | Seret kotak untuk menentukan area tampilan. Potongan terakhir dapat diterapkan ke seluruh halaman. |
| Sensor Permanen | Tutup area sensitif dengan kotak hitam. Aplikasi membuat PDF baru dari gambar semua halaman sehingga teks asli tidak dapat disalin. |
| Bookmark | Masukkan satu nomor halaman dan judul per baris, misalnya `1 Pendahuluan` dan `3 Daftar harga`. |
| Tanda Tangan | Gambar atau unggah tanda tangan visual, lalu seret kotak untuk menentukan posisi dan ukurannya. |
| Isi Formulir | Isi kolom teks, kotak centang, dan pilihan pada formulir AcroForm. Kolom tetap dapat diedit setelah diunduh. |
| Bandingkan PDF | Pilih PDF kedua untuk membuat laporan berdampingan. Warna merah menandai perbedaan visual pada nomor halaman yang sama. |

**Crop hanya menyembunyikan bagian di luar area tampilan.** Untuk menghapus informasi sensitif dari hasil ekspor, gunakan **Sensor Permanen** dan periksa kembali semua halaman hasilnya.

### Dari PDF

| Alat | Format dan karakteristik hasil |
| --- | --- |
| Gambar | JPG, PNG, atau WebP per halaman, dengan pilihan sisi terpanjang 1.200, 2.000, atau 3.000 piksel. |
| Ekstrak Gambar | Foto dan ilustrasi raster yang tertanam di PDF disimpan sebagai JPEG atau PNG. |
| Teks (TXT) | Teks disusun mengikuti perkiraan urutan baca. Aktifkan OCR untuk halaman tanpa teks. |
| Word | DOCX berisi teks yang dapat diedit. Tata letak dapat berubah. OCR tersedia untuk halaman tanpa teks. |
| Excel / CSV | Kolom diperkirakan dari posisi teks yang dapat disalin. Excel menggunakan satu lembar per halaman yang memiliki tabel terdeteksi. Periksa kembali tabel kompleks. |
| PowerPoint | PPTX dengan satu gambar halaman per slide. |

### Pemilihan dan batas halaman

- Pada alat yang menyediakan kolom **Halaman**, ketik `1-3, 5` untuk memilih halaman 1, 2, 3, dan 5. Kosongkan kolom untuk memilih semua halaman.
- **Kelola PDF** dan **Dari PDF** menerima maksimal 25 MB dan 100 halaman. **Gabung PDF** menerapkan batas tersebut pada gabungan hingga 10 file. **Bandingkan PDF** menerapkannya per dokumen.
- Logo watermark dan gambar tanda tangan masing-masing dibatasi hingga 10 MB.

## Image Tools

Buka [Image Tools](http://127.0.0.1:3000/image-tools/) dan pilih satu atau beberapa gambar diam berformat JPG, JPEG, PNG, WebP, atau AVIF. Kamu bisa berpindah alat sambil mempertahankan pilihan gambar.

![Image Tools dalam tema gelap](docs/screenshots/image-tools-id.png)

| Alat | Pengaturan dan hasil |
| --- | --- |
| Ubah Format | Konversi ke JPG, PNG, WebP, atau AVIF. |
| Kompres | Pilih format hasil dan kualitas dari 1 sampai 100. Bandingkan ukuran sebelum dan sesudah proses. |
| Ubah Ukuran | Tentukan lebar dan tinggi dengan opsi kunci rasio, atau gunakan preset foto profil, feed, dan story yang memotong dari tengah. |
| Potong & Putar | Seret area potong atau masukkan persentase, putar dalam kelipatan 90°, dan balik gambar secara horizontal atau vertikal. |
| Watermark | Gunakan teks atau logo, lalu atur posisi, ukuran, warna teks, dan opasitas. |
| Gabungkan | Susun gambar secara vertikal, horizontal, atau dalam grid. Atur jarak antargambar. |
| Pilih Warna | Ketuk atau seret penunjuk pada gambar untuk membaca nilai HEX dan RGB. |
| Hapus Metadata | Simpan ulang gambar dalam format asal untuk menghapus EXIF, termasuk lokasi GPS dan informasi kamera. |
| Hapus Latar | Pisahkan objek utama secara otomatis dan unduh PNG transparan. |
| Baca Teks | Kenali teks bahasa Indonesia atau Inggris dan unduh hasilnya sebagai TXT. |

Pilih hingga **20 gambar** dengan ukuran total maksimal **25 MB** dan resolusi maksimal **40 megapiksel per gambar**. Pengaturan berlaku untuk semua gambar yang dipilih. Jika ada beberapa hasil, unduh satu per satu atau pilih **Unduh Semua (ZIP)**.

## Privasi

| Lokasi pemrosesan | Operasi |
| --- | --- |
| Browser | Gambar ke PDF, pengelolaan dan ekspor PDF di luar tahap OCR, ubah ukuran, potong, putar, watermark gambar, gabung gambar, dan pilih warna. |
| Server lokal di memori | Konversi dan kompresi gambar, hapus metadata, hapus latar, serta OCR. Untuk OCR PDF, browser mengirim gambar halaman yang perlu dikenali. |
| Server lokal di direktori sementara | LibreOffice mengonversi dokumen Office dengan profil terpisah untuk setiap permintaan. Server menghapus direktori kerja setelah pemrosesan selesai atau gagal. |

## Pemecahan masalah

| Kendala | Langkah yang bisa dicoba |
| --- | --- |
| Port sudah digunakan (`EADDRINUSE`) | Jalankan dengan port lain melalui `PORT`, lalu buka alamat yang tercetak di terminal. |
| LibreOffice belum tersedia | Periksa `soffice --version` atau atur `SOFFICE` sesuai lokasi instalasi. |
| Konversi Office gagal | Pastikan dokumen bisa dibuka tanpa kata sandi. Konversi memiliki batas waktu 90 detik. |
| PDF hasil scan menghasilkan teks kosong | Aktifkan OCR dan pilih bahasa yang sesuai dengan dokumen. |
| Hasil kompresi PDF lebih besar | Turunkan kualitas. Aplikasi hanya menyediakan unduhan jika ukuran hasil lebih kecil. |

## Struktur proyek

| Lokasi | Isi |
| --- | --- |
| [server.js](server.js) | Server Express, penyajian aset, dan konversi Office melalui LibreOffice. |
| [image-api.js](image-api.js) | Pemrosesan gambar dengan Sharp, OCR, dan penghapusan latar. |
| [public/](public/) | Katalog alat, tema, pilihan bahasa, dan konversi ke PDF. |
| [public/pdf-tools/](public/pdf-tools/) | Pratinjau, editor, dan ekspor PDF menggunakan PDF.js dan pdf-lib. |
| [public/image-tools/](public/image-tools/) | Antarmuka pengolahan gambar dan operasi Canvas di browser. |
