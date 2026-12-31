---
name: "Palugada PDF Tools"
description: "Meja konversi dokumen dan gambar ke PDF"
colors:
  primary: "#ffdb46"
  sticker: "#bda1ff"
  theme: "#ffdf58"
  word: "#94c6ff"
  ppt: "#ffab87"
  excel: "#8ee3af"
  image: "#d2b5ff"
  paper: "#fffcf3"
  surface: "#ffffff"
  ink: "#161519"
  outline: "#131217"
  dot: "#dcd8ce"
  dark-paper: "#23212c"
  dark-surface: "#34313f"
  dark-dot: "#47434f"
  error: "#bd1933"
  dark-error: "#ffb9c3"
  focus: "#7651ff"
typography:
  display:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "clamp(52px, 7vw, 84px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
  action:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1.5
  tool:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.5
  note:
    fontFamily: "Jakarta, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.5
rounded:
  control: "10px"
  panel: "18px"
spacing:
  compact: "10px"
  grid: "18px"
  section: "28px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "13px 32px"
    typography: "{typography.action}"
  button-reset:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "14px"
  tool-word:
    backgroundColor: "{colors.word}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "20px 0"
    typography: "{typography.tool}"
  tool-ppt:
    backgroundColor: "{colors.ppt}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "20px 0"
    typography: "{typography.tool}"
  tool-excel:
    backgroundColor: "{colors.excel}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "20px 0"
    typography: "{typography.tool}"
  tool-image:
    backgroundColor: "{colors.image}"
    textColor: "{colors.outline}"
    rounded: "{rounded.control}"
    padding: "20px 0"
    typography: "{typography.tool}"
---
# PDF Tools

## Overview

**Meja konversi**

PDF Tools memakai gaya Neo-Brutalism. Di atas latar kertas bertitik, empat tombol pastel menunjukkan format sumber. Tanda centang menunjukkan alat yang dipilih.

Panel unggah menampilkan satu tindakan utama berwarna kuning pada setiap tahap. Setelah pengguna memilih file, nama file dan ukurannya atau daftar gambar muncul di tempat petunjuk unggah.

- Garis hitam tebal dan bayangan tegas memberi bentuk pada tombol.
- Stiker ungu miring menonjolkan kata Tools.

## Colors

- Kuning untuk aksi utama, kuning muda untuk tema.
- Word biru, PPT persik, Excel mint, gambar ungu muda.
- Mode terang memakai kertas krem dan panel putih. Mode gelap memakai ungu gelap dan teks krem. Teks tombol tetap hitam.
- Fokus ungu. Galat merah tua atau merah muda dalam mode gelap.

## Typography

Plus Jakarta Sans (Jakarta, sans-serif). Isi 600, judul dan tombol 800.

| Peran | Desktop | ≤550 px |
| --- | --- | --- |
| Judul | 52–84 px | 12vw |
| Subjudul | 26 px | 20 px |
| Pengantar | 18 px | 15 px |
| Aksi | 18 px | 18 px |
| Format | 17 px | 3.55vw |
| Detail dan catatan | 15 dan 14 px | 13 px |

## Layout

Lebar 90%, maksimum 920 px, rata tengah. Titik tiap 20 px. Empat kolom bersela 18 px. Hingga 800 px, dua kolom bersela 14 px dengan label 15 px. Hingga 550 px, padding panel turun dari 18 ke 10 px.

## Elevation & Depth

Bayangan hitam tanpa blur ke kanan bawah. Offset kedua sumbu 3 px untuk tombol header, 4 px untuk tombol biasa, 5 px untuk stiker dan alat aktif, 7 px untuk panel dan dialog.

## Shapes

Garis solid 3 px, radius tombol 10 px dan panel 18 px. Garis putus-putus 2 px untuk unggahan. Stiker miring −3°.

## Components

- **Pilihan format.** Pasangkan ikon dokumen dengan nama alat. Gunakan aria-pressed dan tampilkan centang 26 px di kanan atas saat dipilih.
- **Area unggah.** Saat file diseret masuk, beri lapisan ungu transparan (#bda1ff55). Bungkus nama panjang ke baris berikutnya. Tampilkan kesalahan di bawah kontrol dengan role alert.
- **Tombol utama.** Ganti label dari Pilih File ke Konversi ke PDF, kemudian Unduh PDF. Nonaktifkan tombol area kerja selama pemrosesan dan tampilkan Memproses….
- **Tombol sekunder.** Pilih ulang dan Cara Pakai memakai latar putih. Tombol tema menampilkan ikon bulan terisi ketika mode gelap aktif.
- **Interaksi.** Tombol biasa naik 2 px dengan bayangan 6 px saat ditunjuk dan turun 3 px dengan bayangan 1 px saat ditekan. Transisi 140 ms mengikuti preferensi pengurangan gerak. Garis fokus 3 px berjarak 6 px dari kontrol.
- **Dialog bantuan.** Batasi lebar hingga 440 px atau 90% layar. Gunakan ruang dalam 28 px, daftar langkah dan tombol Tutup.

## Do's and Don'ts

### Do

- **Do** tampilkan tanda centang pada format aktif.
- **Do** gunakan satu tombol kuning untuk langkah utama di panel.

### Don't

- **Don’t** mengandalkan warna saja untuk menandai pilihan.
- **Don’t** mengaburkan bayangan atau menghilangkan garis fokus.

## Direction contract

- THESIS — Meja konversi Neo-Brutalism dengan pilihan format langsung di atas area kerja.
- OWN-WORLD — Plus Jakarta Sans, tinta hitam, kertas bertitik, stiker kuning, ungu dan warna format pastel. Garis 3 px dan bayangan tegas.
- STORY — Pilih alat, periksa file, konversi lalu unduh.
- FIRST VIEWPORT — Judul di tengah, empat tombol format, panel unggah dengan satu tombol utama.
- FORM — Operate, pilihan format horizontal yang menjadi dua kolom di ponsel. seed: none (unavailable)
- FINISH — unreviewed and undocumented is unfinished.
