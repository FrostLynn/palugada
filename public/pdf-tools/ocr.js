import { PDFDocument, pdfBlob, renderPage, toImage } from './document.js'

export async function recognizePage(pdf, index, language, searchable = false) {
  const { canvas, width, height } = await renderPage(pdf, index, 2400)
  const body = await toImage(canvas)
  canvas.width = 0
  const response = await fetch('/api/image/' + (searchable ? 'searchable-pdf' : 'ocr') + '?language=' + language, {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body
  })
  if (!response.ok) throw new Error('OCR gagal pada halaman ' + (index + 1) + '.')
  if (!searchable) return response.text()
  const result = await PDFDocument.load(await response.arrayBuffer())
  return { result, width, height }
}

export async function searchablePdf(file, indices, language, progress) {
  const pdf = await PDFDocument.load(file.data)
  const result = await PDFDocument.create()
  const selection = new Set(indices)
  for (const index of pdf.getPageIndices()) {
    if (!selection.has(index)) {
      const [page] = await result.copyPages(pdf, [index])
      result.addPage(page)
      continue
    }
    progress(index)
    const recognized = await recognizePage(file.pdf, index, language, true)
    const embedded = await result.embedPage(recognized.result.getPage(0))
    result.addPage([recognized.width, recognized.height]).drawPage(embedded, {
      x: 0, y: 0, width: recognized.width, height: recognized.height
    })
  }
  return pdfBlob(result)
}
