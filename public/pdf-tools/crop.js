import { PDFDocument, pdfBlob } from './document.js'
import { pdfPoint } from './placement.js'

export async function processPdf(file, indices, { edit, all }) {
  const pdf = await PDFDocument.load(file.data)
  for (const index of indices) {
    const box = all ? edit.at(-1) : edit.find(item => item.index === index)
    if (!box) continue
    const page = await file.pdf.getPage(index + 1)
    const [x, y] = pdfPoint(page, box.x, box.y)
    const [right, bottom] = pdfPoint(page, box.x + box.w, box.y + box.h)
    pdf.getPage(index).setCropBox(Math.min(x, right), Math.min(y, bottom), Math.abs(right - x), Math.abs(bottom - y))
  }
  return pdfBlob(pdf)
}
