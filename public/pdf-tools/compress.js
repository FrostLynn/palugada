import { PDFDocument, pdfBlob, renderPage, toImage } from './document.js'

export async function compressPages(file, quality) {
  const result = await PDFDocument.create()
  const maxSide = Math.round(900 + quality * 13)
  for (let index = 0; index < file.pdf.numPages; index++) {
    const { canvas, width, height } = await renderPage(file.pdf, index, maxSide)
    const image = await result.embedJpg(await (await toImage(canvas, 'jpg', quality / 100)).arrayBuffer())
    result.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height })
    canvas.width = 0
  }
  const compressed = await pdfBlob(result)
  if (compressed.size >= file.data.byteLength) {
    throw new Error('Hasil lebih besar dari file asli. Coba turunkan kualitas.')
  }
  return compressed
}
