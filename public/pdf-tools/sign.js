import { PDFDocument, degrees, pdfBlob, toImage } from './document.js'
import { pdfPoint } from './placement.js'

export async function processPdf(file, _, { edit }) {
  const pdf = await PDFDocument.load(file.data)
  let canvas = edit.signature
  if (canvas instanceof File) {
    if (canvas.size > 10 * 1024 ** 2) throw new Error('Ukuran tanda tangan maksimal 10 MB.')
    const bitmap = await createImageBitmap(canvas)
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
  }
  const image = await pdf.embedPng(await (await toImage(canvas)).arrayBuffer())
  for (const box of edit.boxes) {
    const page = await file.pdf.getPage(box.index + 1)
    const view = page.getViewport({ scale: 1 })
    const w = view.width / page.userUnit
    const h = view.height / page.userUnit
    const size = image.scaleToFit(w * box.w, h * box.h)
    const [x, y] = pdfPoint(page, box.x + (box.w - size.width / w) / 2, box.y + (box.h + size.height / h) / 2)
    pdf.getPage(box.index).drawImage(image, { x, y, ...size, rotate: degrees(page.rotate) })
  }
  return pdfBlob(pdf)
}
