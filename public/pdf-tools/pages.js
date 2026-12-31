import { PDFDocument, degrees, pdfBlob, archive } from './document.js'

export async function composePages(entries) {
  const pdf = await PDFDocument.create()
  const sources = new Map()
  for (const { file, index, rotation } of entries) {
    if (!sources.has(file)) sources.set(file, await PDFDocument.load(file.data))
    const [page] = await pdf.copyPages(sources.get(file), [index])
    page.setRotation(degrees((page.getRotation().angle + rotation + 360) % 360))
    pdf.addPage(page)
  }
  return pdf
}

export async function separatePages(entries) {
  if (entries.length === 1) return { blob: await pdfBlob(await composePages(entries)), extension: 'pdf' }
  const files = []
  for (const entry of entries) {
    files.push({ name: 'halaman-' + (entry.index + 1) + '.pdf', blob: await pdfBlob(await composePages([entry])) })
  }
  return { blob: await archive(files), extension: 'zip' }
}
