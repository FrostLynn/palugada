import { recognizePage } from './ocr.js'

export async function pageRows(pdf, index) {
  const page = await pdf.getPage(index + 1)
  const content = await page.getTextContent()
  const lines = []
  for (const item of content.items) {
    if (!item.str?.trim()) continue
    const [, , , , x, y] = item.transform
    const line = lines.find(row => Math.abs(row.y - y) < 3)
    const word = { text: item.str.trim(), x, end: x + item.width, height: item.height }
    if (line) line.words.push(word)
    else lines.push({ y, words: [word] })
  }
  return lines.sort((a, b) => b.y - a.y).map(({ words }) => words.sort((a, b) => a.x - b.x))
}

export async function extractLines(pdf, index, language) {
  const rows = await pageRows(pdf, index)
  if (rows.length) return rows.map(words => words.map(({ text }) => text).join(' '))
  return language ? (await recognizePage(pdf, index, language)).split(/\r?\n/) : []
}

export async function exportText(file, indices, { language }, progress) {
  const pages = []
  for (const index of indices) {
    progress(index)
    pages.push((await extractLines(file.pdf, index, language)).join('\n'))
  }
  if (!pages.some(page => page.trim())) throw new Error('Teks tidak ditemukan. Coba aktifkan OCR.')
  return new Blob([pages.join('\n\n\f\n\n')], { type: 'text/plain;charset=utf-8' })
}
