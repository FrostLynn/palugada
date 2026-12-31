import { PDFDocument, openPdf, renderPage, pdfBlob, toImage } from './document.js'

async function drawVersion(pdf, index, left, ctx) {
  if (index >= pdf.numPages) return
  const { canvas } = await renderPage(pdf, index, 1100)
  ctx.drawImage(canvas, left, 0)
  canvas.width = 0
}

export async function processPdf(file, _, { second }, progress) {
  if (second.size > 25 * 1024 ** 2) throw new Error('PDF kedua maksimal 25 MB.')
  const task = openPdf(new Uint8Array(await second.arrayBuffer()))
  try {
    const other = await task.promise
    if (other.numPages > 100) throw new Error('PDF kedua maksimal 100 halaman.')
    const result = await PDFDocument.create()
    const canvas = document.createElement('canvas')
    canvas.width = 2200
    canvas.height = 1100
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    for (let i = 0; i < Math.max(file.pdf.numPages, other.numPages); i++) {
      progress(i)
      ctx.fillStyle = '#dcd8ce'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      await drawVersion(file.pdf, i, 0, ctx)
      await drawVersion(other, i, 1100, ctx)
      const first = ctx.getImageData(0, 0, 1100, 1100)
      const next = ctx.getImageData(1100, 0, 1100, 1100)
      let changed = false
      for (let j = 0; j < next.data.length; j += 4) {
        const delta = Math.max(...[0, 1, 2].map(c => Math.abs(first.data[j + c] - next.data[j + c])))
        if (delta <= 20) continue
        changed = true
        next.data[j] = 255
        next.data[j + 1] *= .35
        next.data[j + 2] *= .35
      }
      ctx.putImageData(next, 1100, 0)
      const image = await result.embedPng(await (await toImage(canvas)).arrayBuffer())
      const page = result.addPage([1100, 590])
      page.drawImage(image, { width: 1100, height: 550 })
      const detail = i >= file.pdf.numPages ? 'Ditambahkan' : i >= other.numPages ? 'Dihapus' : changed ? 'Berubah' : 'Serupa'
      page.drawText('Halaman ' + (i + 1) + ' / Awal', { x: 16, y: 564, size: 15 })
      page.drawText('Versi kedua / ' + detail, { x: 566, y: 564, size: 15 })
    }
    return pdfBlob(result)
  } finally {
    await task.destroy()
  }
}
