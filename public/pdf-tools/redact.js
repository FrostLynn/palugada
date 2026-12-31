import { PDFDocument, renderPage, pdfBlob, toImage } from './document.js'

export async function processPdf(file, indices, { edit }, progress) {
  // Rebuild from opaque pixels so source streams, annotations, metadata and OCR layers stay out.
  const result = await PDFDocument.create()
  for (const index of indices) {
    progress(index)
    const { canvas, width, height } = await renderPage(file.pdf, index, 2200)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#000'
    for (const box of edit.filter(item => item.index === index)) {
      const left = Math.floor(box.x * canvas.width)
      const top = Math.floor(box.y * canvas.height)
      const right = Math.ceil((box.x + box.w) * canvas.width)
      const bottom = Math.ceil((box.y + box.h) * canvas.height)
      ctx.fillRect(left - 1, top - 1, right - left + 2, bottom - top + 2)
    }
    const image = await result.embedPng(await (await toImage(canvas)).arrayBuffer())
    result.addPage([width, height]).drawImage(image, { width, height })
    canvas.width = 0
  }
  return pdfBlob(result)
}
