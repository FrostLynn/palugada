import { PDFDocument, pdfBlob } from './document.js'

export async function processPdf(file, _, { marks }) {
  const { PDFName, PDFHexString, PDFNumber } = window.PDFLib
  const pdf = await PDFDocument.load(file.data)
  const { catalog, context } = pdf
  const name = PDFName.of
  const key = name('Outlines')
  let root = catalog.lookup(key)
  if (!root) {
    root = context.obj({ Type: 'Outlines' })
    catalog.set(key, context.register(root))
  }
  const parent = catalog.get(key)
  const lines = marks.trim().split(/\r?\n/).filter(line => line.trim())
  if (!lines.length) throw new Error('Masukkan nomor halaman dan judul.')
  for (const line of lines) {
    const match = line.trim().match(/^(\d+)\s+(.+)$/)
    if (!match || +match[1] < 1 || +match[1] > pdf.getPageCount()) {
      throw new Error('Periksa nomor halaman dan judul pada baris “' + line + '”.')
    }
    const previous = root.get(name('Last'))
    const item = context.obj({
      Title: PDFHexString.fromText(match[2]), Parent: parent,
      Dest: [pdf.getPage(+match[1] - 1).ref, 'Fit']
    })
    const ref = context.register(item)
    if (previous) {
      item.set(name('Prev'), previous)
      context.lookup(previous).set(name('Next'), ref)
    } else root.set(name('First'), ref)
    root.set(name('Last'), ref)
  }
  const count = root.lookup(name('Count'))?.asNumber() ?? 0
  root.set(name('Count'), PDFNumber.of(count + lines.length))
  catalog.set(name('PageMode'), name('UseOutlines'))
  return pdfBlob(pdf)
}
