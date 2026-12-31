import '/pdf-lib.js'
import { getDocument, GlobalWorkerOptions } from '/vendor/pdfjs/build/pdf.mjs'

GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/build/pdf.worker.mjs'
const assets = '/vendor/pdfjs/'
export const { PDFDocument, StandardFonts, degrees, rgb } = window.PDFLib

export function openPdf(data) {
  return getDocument({
    data: data.slice(), cMapUrl: assets + 'cmaps/', cMapPacked: true,
    standardFontDataUrl: assets + 'standard_fonts/', wasmUrl: assets + 'wasm/',
    iccUrl: assets + 'iccs/', imageResourcesPath: assets + 'image_decoders/'
  })
}

export function parsePages(input, total) {
  if (!input.trim()) return Array.from({ length: total }, (_, i) => i)
  const pages = new Set()
  for (const part of input.split(',')) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!match) throw new Error('Masukkan halaman seperti 1–3, 5 (gunakan tanda hubung biasa).')
    const first = Number(match[1])
    const last = Number(match[2] ?? first)
    if (first < 1 || last > total || first > last) throw new Error('Rentang halaman di luar dokumen.')
    for (let page = first; page <= last; page++) pages.add(page - 1)
  }
  return [...pages]
}

export async function renderPage(pdf, number, maxSide) {
  const page = await pdf.getPage(number + 1)
  const base = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: maxSide / Math.max(base.width, base.height) })
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(viewport.width))
  canvas.height = Math.max(1, Math.ceil(viewport.height))
  await page.render({ canvas, viewport }).promise
  return { canvas, width: base.width, height: base.height }
}

export function toImage(canvas, format = 'png', quality) {
  const type = 'image/' + (format === 'jpg' ? 'jpeg' : format)
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob?.type === type) resolve(blob)
    else reject(new Error('Browser tidak mendukung format gambar ini.'))
  }, type, quality))
}

export const pdfBlob = async pdf => new Blob([await pdf.save()], { type: 'application/pdf' })

export async function archive(files) {
  const { zipSync } = await import('/api/image/zip.js')
  const entries = await Promise.all(files.map(async ({ name, blob }) => [name, new Uint8Array(await blob.arrayBuffer())]))
  return new Blob([zipSync(Object.fromEntries(entries), { level: 0 })], { type: 'application/zip' })
}
