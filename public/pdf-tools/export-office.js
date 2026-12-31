import { t } from '../language.js'
import { renderPage } from './document.js'
import { extractLines, pageRows } from './text.js'

const scripts = new Map()
function loadScript(name) {
  if (!scripts.has(name)) {
    scripts.set(name, new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = '/vendor/' + name + '.js'
      script.onload = resolve
      script.onerror = () => {
        scripts.delete(name)
        script.remove()
        reject(new Error('Modul ekspor gagal dimuat. Coba lagi.'))
      }
      document.head.append(script)
    }))
  }
  return scripts.get(name)
}

export async function exportWord(file, indices, { language }, progress) {
  await loadScript('docx')
  const { Document, Paragraph, Packer } = window.docx
  const sections = []
  let hasText = false
  for (const index of indices) {
    progress(index)
    const lines = await extractLines(file.pdf, index, language)
    hasText ||= lines.some(line => line.trim())
    sections.push({ children: (lines.length ? lines : ['']).map(text => new Paragraph(text)) })
  }
  if (!hasText) throw new Error('Teks tidak ditemukan. Aktifkan OCR untuk PDF hasil scan.')
  return Packer.toBlob(new Document({ sections }))
}

function cellsByGap(words) {
  const cells = []
  for (const word of words) {
    const cell = cells.at(-1)
    if (cell && word.x - cell.end < Math.max(8, word.height * .75)) {
      cell.text += ' ' + word.text
      cell.end = Math.max(cell.end, word.end)
    } else cells.push({ ...word })
  }
  return cells
}

function alignedRows(rows) {
  const columns = []
  for (const row of rows) {
    for (const cell of row) {
      if (!columns.some(x => Math.abs(cell.x - x) < 12)) columns.push(cell.x)
    }
  }
  columns.sort((a, b) => a - b)
  return rows.map(row => {
    const result = Array(columns.length).fill('')
    for (const cell of row) {
      const index = columns.findIndex(x => Math.abs(cell.x - x) < 12)
      result[index] = (result[index] + ' ' + cell.text).trim()
    }
    return result
  })
}

function csvLine(row) {
  return row.map(value => {
    const literal = /^[=+\-@\t\r\n]/.test(value.trimStart()) ? "'" + value : value
    return '"' + literal.replaceAll('"', '""') + '"'
  }).join(',')
}

export async function exportTables(file, indices, { tableFormat }, progress) {
  const pages = []
  for (const index of indices) {
    progress(index)
    const rows = (await pageRows(file.pdf, index)).map(cellsByGap).filter(row => row.length > 1)
    if (rows.length) pages.push({ index, rows: alignedRows(rows) })
  }
  if (!pages.length) throw new Error('Tabel berbasis teks tidak ditemukan. Gunakan PDF dengan kolom teks yang dapat disalin.')
  if (tableFormat === 'csv') {
    const text = pages.map(({ rows }) => rows.map(csvLine).join('\r\n')).join('\r\n\r\n')
    return new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' })
  }
  await loadScript('excel')
  const workbook = new window.ExcelJS.Workbook()
  for (const { index, rows } of pages) workbook.addWorksheet(t('Halaman ') + (index + 1)).addRows(rows)
  return new Blob([await workbook.xlsx.writeBuffer()], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
}

export async function exportPresentation(file, indices, _, progress) {
  await loadScript('pptx')
  const pptx = new window.PptxGenJS()
  const first = (await file.pdf.getPage(indices[0] + 1)).getViewport({ scale: 1 })
  const width = 10 * Math.min(1, first.width / first.height)
  const height = 10 * Math.min(1, first.height / first.width)
  pptx.defineLayout({ name: 'PDF', width, height })
  pptx.layout = 'PDF'
  for (const index of indices) {
    progress(index)
    const { canvas } = await renderPage(file.pdf, index, 1800)
    const scale = Math.min(width / canvas.width, height / canvas.height)
    const w = canvas.width * scale
    const h = canvas.height * scale
    pptx.addSlide().addImage({ data: canvas.toDataURL('image/png'), x: (width - w) / 2, y: (height - h) / 2, w, h })
    canvas.width = 0
  }
  return new Blob([await pptx.write({ outputType: 'arraybuffer' })], {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  })
}
