# Palugada

> Apa lu mau, gua ada.

Palugada berangkat dari gagasan sederhana. Saat butuh alat untuk menyelesaikan tugas kecil, kita sering harus mencari ke beberapa situs. Palugada ingin menyediakan berbagai alat yang bisa ditemukan dan langsung dipakai dari satu tempat.

## PDF Tools

Gunakan Node.js 22+ dan LibreOffice. Pastikan perintah `soffice` tersedia di PATH atau atur variabel `SOFFICE` ke lokasi executable LibreOffice.

```sh
npm ci
npm start
```

Buka [Palugada](http://127.0.0.1:3000). Server hanya mendengarkan koneksi lokal.

- Pilih satu DOC, DOCX, PPT, PPTX, XLS atau XLSX. LibreOffice mengonversi dokumen di direktori sementara yang dihapus setelah pemrosesan.
- Pilih satu atau beberapa JPG, PNG atau WebP. Browser membuat satu halaman per gambar dengan latar putih dan sisi terpanjang maksimal 4096 piksel.

Batas ukuran total per konversi adalah 25 MB.

Di halaman PDF Tools, pilih **Ke PDF**, **Kelola PDF**, atau **Dari PDF**.

- **Kelola PDF** mendukung gabung, pisah, ekstrak, susun ulang, putar, pilih halaman, kompresi hasil scan, watermark teks atau logo, penomoran, dan OCR.
- **Dari PDF** mengekspor halaman ke JPG, PNG, WebP, TXT, DOCX, XLSX, CSV, atau PPTX. Ekspor Word mempertahankan teks yang bisa diedit. Ekspor tabel memperkirakan kolom dari posisi teks PDF. PowerPoint menampilkan tiap halaman sebagai gambar.
- Batas pengolahan PDF adalah 25 MB dan 100 halaman. Gabung mendukung hingga 10 file. Gunakan rentang seperti `1-3, 5` atau biarkan kosong untuk memproses semua halaman.
- Pengolahan PDF dilakukan di browser. Untuk OCR, gambar halaman dikirim ke server lokal dan diproses dalam memori. OCR dan kompresi merender ulang halaman yang diproses. PDF hasil OCR memiliki lapisan teks yang dapat dicari.

## AI Disclosure

Pengembangan Palugada menggunakan bantuan OpenAI Codex untuk merancang antarmuka, menulis dan memperbaiki kode, menguji fitur, serta menyusun dokumentasi.

Dua fitur Palugada menggunakan model yang berjalan di server lokal. OCR memakai Tesseract.js untuk mengenali teks dalam gambar dan PDF hasil pindai. Hapus Latar memakai U²-Net (u2netp) untuk memisahkan objek utama dari latar belakang.
