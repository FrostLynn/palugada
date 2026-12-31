import { PDFDocument, StandardFonts, rgb, degrees, pdfBlob, toImage } from './document.js'

async function embedLogo(pdf, file) {
  if (!file?.size) return null
  if (file.size > 10 * 1024 * 1024) throw new Error('Logo maksimal 10 MB.')
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return pdf.embedPng(await (await toImage(canvas)).arrayBuffer())
}

export async function annotate(file, indices, options) {
  const pdf = await PDFDocument.load(file.data)
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const logo = await embedLogo(pdf, options.logo)
  const text = options.text?.trim()
  if (!logo && !text && !options.number) throw new Error('Isi teks, pilih logo, atau aktifkan nomor halaman.')
  indices.forEach((index, i) => {
    const page = pdf.getPage(index)
    const { x, y, width, height } = page.getCropBox()
    const angle = page.getRotation().angle
    const sideways = angle % 180 !== 0
    const viewWidth = sideways ? height : width
    const viewHeight = sideways ? width : height
    const origin = ({90: [x + width, y], 180: [x + width, y + height], 270: [x, y + height]})[angle] ?? [x, y]
    const radians = angle * Math.PI / 180
    const point = (left, bottom) => ({
      x: origin[0] + left * Math.cos(radians) - bottom * Math.sin(radians),
      y: origin[1] + left * Math.sin(radians) + bottom * Math.cos(radians),
      rotate: degrees(angle)
    })
    if (logo) {
      const size = logo.scaleToFit(viewWidth * .4, viewHeight * .4)
      page.drawImage(logo, { ...size, ...point((viewWidth - size.width) / 2, (viewHeight - size.height) / 2), opacity: +options.opacity / 100 })
    } else if (text) {
      let size = Math.min(viewWidth, viewHeight) * .10
      let length
      try {
        length = font.widthOfTextAtSize(text, size)
      } catch {
        throw new Error('Watermark teks mendukung karakter Latin. Gunakan logo untuk karakter lain.')
      }
      size *= Math.min(1, viewWidth * .9 / length)
      const start = (viewWidth - font.widthOfTextAtSize(text, size)) / 2
      page.drawText(text, { ...point(start, (viewHeight - size) / 2), font, size, opacity: +options.opacity / 100, color: rgb(.1, .1, .1) })
    }
    if (options.number) {
      const label = String(Number(options.start) + i)
      const size = Math.min(12, viewHeight / 10)
      const textWidth = font.widthOfTextAtSize(label, size)
      const left = (viewWidth - textWidth) / 2
      const bottom = Math.min(18, viewHeight / 9)
      page.drawRectangle({ ...point(left - 4, bottom - 3), width: textWidth + 8, height: size + 4, color: rgb(1, 1, 1) })
      page.drawText(label, { ...point(left, bottom), font, size })
    }
  })
  return pdfBlob(pdf)
}
