import { archive, renderPage, toImage } from './document.js'

export async function exportImages(file, indices, { format, resolution }, progress) {
  const files = []
  for (const index of indices) {
    progress(index)
    const { canvas } = await renderPage(file.pdf, index, Number(resolution))
    const blob = await toImage(canvas, format, .92)
    canvas.width = 0
    files.push({ name: 'halaman-' + (index + 1) + '.' + format, blob })
  }
  return files.length === 1
    ? { blob: files[0].blob, extension: format }
    : { blob: await archive(files), extension: 'zip' }
}
