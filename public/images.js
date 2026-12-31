import '/pdf-lib.js'

export async function imagePdf(files) {
  const pdf = await window.PDFLib.PDFDocument.create()
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { alpha: false })
  for (const file of files) {
    const image = await createImageBitmap(file)
    const scale = Math.min(1, 4096 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()
    const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95))
    const embedded = await pdf.embedJpg(await jpeg.arrayBuffer())
    const { width, height } = embedded.scale(0.75)
    pdf.addPage([width, height]).drawImage(embedded, { width, height })
  }
  return new Blob([await pdf.save()], { type: 'application/pdf' })
}
