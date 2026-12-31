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
