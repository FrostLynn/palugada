import { OPS, ImageKind } from '/vendor/pdfjs/build/pdf.mjs'
import { PDFDocument, archive, toImage } from './document.js'

function originalJpeg(pdf, ref) {
  const match = /^(\d+)R(\d*)$/.exec(ref)
  if (!match) return
  const { PDFRef, PDFName } = window.PDFLib
  const stream = pdf.context.lookup(PDFRef.of(+match[1], Number(match[2])))
  if (!stream?.dict || stream.dict.has(PDFName.of('SMask'))) return
  if (stream.dict.get(PDFName.of('Filter'))?.toString() !== '/DCTDecode') return
  return new Blob([stream.getContents()], { type: 'image/jpeg' })
}

async function decodeImage(image) {
  const { width, height, data, bitmap, kind } = image
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (bitmap) ctx.drawImage(bitmap, 0, 0)
  else {
    const pixels = ctx.createImageData(width, height)
    if (kind === ImageKind.RGBA_32BPP) pixels.data.set(data)
    else {
      const stride = Math.ceil(width / 8)
      for (let i = 0; i < width * height; i++) {
        if (kind === ImageKind.GRAYSCALE_1BPP) {
          const column = i % width
          const byte = data[Math.floor(i / width) * stride + (column >> 3)]
          pixels.data.fill(byte & (128 >> (column % 8)) ? 255 : 0, i * 4, i * 4 + 3)
        } else {
          pixels.data[i * 4] = data[i * 3]
          pixels.data[i * 4 + 1] = data[i * 3 + 1]
          pixels.data[i * 4 + 2] = data[i * 3 + 2]
        }
        pixels.data[i * 4 + 3] = 255
      }
    }
    ctx.putImageData(pixels, 0, 0)
  }
  return toImage(canvas)
}

export async function processPdf(file, indices, _, progress) {
  const original = await PDFDocument.load(file.data)
  const seen = new Set()
  const images = []
  for (const index of indices) {
    progress(index)
    const page = await file.pdf.getPage(index + 1)
    const { fnArray, argsArray } = await page.getOperatorList()
    for (const [i, op] of fnArray.entries()) {
      if (![OPS.paintImageXObject, OPS.paintImageXObjectRepeat, OPS.paintInlineImageXObject].includes(op)) continue
      const [id] = argsArray[i]
      const image = typeof id === 'string'
        ? await new Promise(resolve => (id.startsWith('g_') ? page.commonObjs : page.objs).get(id, resolve))
        : id
      if (!image || seen.has(image.ref ?? image)) continue
      seen.add(image.ref ?? image)
      const blob = originalJpeg(original, image.ref) ?? await decodeImage(image)
      const extension = blob.type === 'image/jpeg' ? 'jpg' : 'png'
      images.push({ name: 'halaman-' + (index + 1) + '-gambar-' + (images.length + 1) + '.' + extension, blob, extension })
    }
  }
  if (!images.length) throw new Error('Tidak ditemukan gambar raster pada halaman yang dipilih.')
  if (images.length === 1) return images[0]
  return { blob: await archive(images), extension: 'zip' }
}
