# <img src="public/logo.svg" width="36" height="36" alt="" align="absmiddle"> Palugada

## AI Disclosure

The project uses OpenAI Codex to help design the interface, write and debug code, test features, and prepare documentation.

Two features use models running on your local server. OCR uses Tesseract.js to recognize text in images and scanned PDFs. Remove Background uses U²-Net (u2netp) to separate the main subject from the background.

**English** · [Bahasa Indonesia](README.id.md)

## About Palugada

> Apa lu mau, gua ada. — You need it, we’ve got it.

Palugada brings everyday tools together so you can finish a small task without searching across several websites.

Palugada runs on your computer. Choose **PDF Tools** to work with documents or **Image Tools** to edit images. Use the controls in the upper right to switch between Indonesian and English or choose a light or dark theme. Your browser saves both preferences in `localStorage`.

![Palugada home with PDF Tools and Image Tools](docs/screenshots/home-en.png)

[Installation](#installation) · [PDF Tools](#pdf-tools) · [Image Tools](#image-tools) · [Privacy](#privacy) · [Troubleshooting](#troubleshooting) · [Project structure](#project-structure)

## Installation

Install Git, Node.js 22.13.0 or later, and npm. To convert Word, PowerPoint, or Excel files to PDF, install LibreOffice and check that `soffice --version` works in the terminal you use to start the server.

```sh
git clone https://github.com/FrostLynn/palugada.git
cd palugada
npm ci
npm start
```

Open [Palugada](http://127.0.0.1:3000/) in your browser. Keep the terminal running while you use the app. Press `Ctrl+C` to stop the server.

### Configuration

The server listens on `127.0.0.1`. You can set these environment variables in your terminal before starting the app.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Local server port |
| `SOFFICE` | `soffice` | Command or full path to the LibreOffice executable |

For example, on macOS with LibreOffice installed in Applications, run the following command to use port 3001.

```sh
SOFFICE="/Applications/LibreOffice.app/Contents/MacOS/soffice" PORT=3001 npm start
```

Then open [127.0.0.1:3001](http://127.0.0.1:3001/).

## PDF Tools

Open [PDF Tools](http://127.0.0.1:3000/pdf-tools/), select a category and tool, then drag files into the upload area or click **Choose File**. Adjust the settings, process the files, and download the result.

![Manage PDF tools and file upload area](docs/screenshots/pdf-tools-en.png)

### To PDF

| Input | Output |
| --- | --- |
| Word (.doc, .docx), PowerPoint (.ppt, .pptx), Excel (.xls, .xlsx) | LibreOffice converts one document at a time to PDF. |
| JPG, JPEG, PNG, WebP | Combine images into one PDF in file order. Each image gets its own page with a white background and a maximum of 4,096 pixels on the longest side. |

The total input size is limited to **25 MB** per conversion.

### Manage PDF

| Tool | How to use it |
| --- | --- |
| Merge PDFs | Select at least two PDFs, use the arrows to reorder pages, and check the pages to keep. |
| Split & Extract | Save selected pages together or as individual PDFs. Multiple files are bundled in a ZIP archive. |
| Organize Pages | Move or rotate pages in the preview. Uncheck a page to exclude it from the output. |
| Compress | Adjust the image quality to reduce the size of scans. Each page becomes an image, so text selection and interactive links are lost. |
| Watermark & Number | Add centered text or a logo, adjust opacity, and choose the starting number for page numbering at the bottom. |
| OCR PDF | Select Indonesian or English to add searchable text to scanned pages. |
| Crop Pages | Drag a box around the area to keep. You can apply the last crop to every page. |
| Redact | Draw black boxes over sensitive information. Palugada creates a new PDF from images of all pages, removing the original text layer. |
| Bookmarks | Enter one page number and title per line, such as `1 Introduction` and `3 Price list`. |
| Sign PDF | Draw or upload a visual signature, then drag a box to set its position and size. |
| Fill Form | Fill in text fields, checkboxes, and choices in an AcroForm. The fields remain editable after download. |
| Compare PDFs | Select a second PDF to produce a side-by-side report. Red highlights visual differences between pages with the same number. |

**Cropping only hides content outside the visible area.** To remove sensitive information from an export, use **Redact** and review every page of the result.

### From PDF

| Tool | Output |
| --- | --- |
| Images | Export each page as JPG, PNG, or WebP. Choose 1,200, 2,000, or 3,000 pixels for the longest side. |
| Extract Images | Save embedded photos and raster illustrations as JPEG or PNG. |
| Text (TXT) | Extract text in approximate reading order. Enable OCR for pages without a text layer. |
| Word | Export editable text to DOCX. Layout may change. OCR is available for pages without text. |
| Excel / CSV | Detect columns from the positions of selectable text. Excel creates one sheet per page with detected tables. Check complex tables for errors. |
| PowerPoint | Export a PPTX presentation with one page image per slide. |

### Page selection and limits

- Where a **Pages** field is available, enter `1-3, 5` to select pages 1, 2, 3, and 5. Leave it blank to include all pages.
- **Manage PDF** and **From PDF** accept up to 25 MB and 100 pages. **Merge PDFs** applies these limits across up to 10 files combined. **Compare PDFs** applies them to each document separately.
- Watermark logos and signature images are limited to 10 MB each.

## Image Tools

Open [Image Tools](http://127.0.0.1:3000/image-tools/) and choose one or more still images in JPG, JPEG, PNG, WebP, or AVIF format. You can switch tools while keeping your images selected.

![Image Tools in dark mode](docs/screenshots/image-tools-en.png)

| Tool | Settings and output |
| --- | --- |
| Convert | Convert images to JPG, PNG, WebP, or AVIF. |
| Compress | Choose the output format and a quality level from 1 to 100. Compare the original and processed file sizes. |
| Resize | Set the width and height with an optional aspect ratio lock, or use center-cropped presets for profile photos, posts, and stories. |
| Crop & Rotate | Drag a crop area or enter percentages, rotate in 90° steps, and flip horizontally or vertically. |
| Watermark | Add text or a logo and adjust the position, size, text color, and opacity. |
| Combine | Arrange images vertically, horizontally, or in a grid. Set the spacing between images. |
| Color Picker | Tap or drag on an image to read HEX and RGB values. |
| Strip Metadata | Save an image in its original format with EXIF data removed, including GPS coordinates and camera details. |
| Remove Background | Isolate the main subject automatically and download a transparent PNG. |
| Read Text | Recognize Indonesian or English text and download it as a TXT file. |

Select up to **20 images** totaling **25 MB**, with a maximum of **40 megapixels per image**. Settings apply to all selected images. Download multiple results individually or choose **Download All (ZIP)**.

## Privacy

| Where files are processed | Operations |
| --- | --- |
| Browser | Image-to-PDF conversion, PDF editing and export except OCR, image resizing, cropping, rotation, watermarking, combining images, and color picking. |
| Local server memory | Image conversion and compression, metadata removal, background removal, and OCR. For PDF OCR, the browser sends images of the pages that need recognition. |
| Local server temporary directory | LibreOffice converts Office documents with a separate profile for each request. The server removes the working directory after each successful or failed conversion. |

## Troubleshooting

| Issue | What to try |
| --- | --- |
| Port already in use (`EADDRINUSE`) | Set `PORT` to another available port and open the address printed in the terminal. |
| LibreOffice unavailable | Run `soffice --version` or set `SOFFICE` to the executable path. |
| Office conversion fails | Check that the document opens without a password. Conversions time out after 90 seconds. |
| A scanned PDF produces empty text | Enable OCR and select the language used in the document. |
| The compressed PDF is larger | Lower the quality setting. Palugada offers a download only when the output is smaller. |

## Project structure

| Path | Contents |
| --- | --- |
| [server.js](server.js) | Express server, static assets, and Office conversion using LibreOffice. |
| [image-api.js](image-api.js) | Image processing with Sharp, OCR, and background removal. |
| [public/](public/) | Tool catalog, themes, language controls, and conversion to PDF. |
| [public/pdf-tools/](public/pdf-tools/) | PDF previews, editing, and export using PDF.js and pdf-lib. |
| [public/image-tools/](public/image-tools/) | Image editing interface and browser-based Canvas operations. |
