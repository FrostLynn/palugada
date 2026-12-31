import express from 'express'
import sharp from 'sharp'
import { createWorker } from 'tesseract.js'
import ind from '@tesseract.js-data/ind'
import eng from '@tesseract.js-data/eng'
import { resolve } from 'node:path'

const router = express.Router()
let session
async function removeBackground(image) {
  const { InferenceSession, Tensor } = await import('onnxruntime-node')
  session ??= await InferenceSession.create(resolve('node_modules/@rmbg/model-u2netp/u2netp.onnx'))
  const size = 320
  const pixels = size * size
  const rgb = await image.clone().removeAlpha().resize(size, size, { fit: 'fill' }).raw().toBuffer()
  const input = new Float32Array(pixels * 3)
  const mean = [0.485, 0.456, 0.406]
  const deviation = [0.229, 0.224, 0.225]
  for (let i = 0; i < rgb.length; i++) {
    const channel = i % 3
    input[channel * pixels + Math.floor(i / 3)] = (rgb[i] / 255 - mean[channel]) / deviation[channel]
  }
  const result = await session.run({ [session.inputNames[0]]: new Tensor('float32', input, [1, 3, size, size]) })
  const alpha = Buffer.from(result[session.outputNames[0]].data.map(v => Math.round(255 * Math.min(1, Math.max(0, v)))))
  const { width, height } = (await image.metadata()).autoOrient
  const mask = await sharp(alpha, { raw: { width: size, height: size, channels: 1 } })
    .resize(width, height, { fit: 'fill' }).greyscale().raw().toBuffer()
  const rgba = await image.ensureAlpha().raw().toBuffer()
  for (let i = 0; i < mask.length; i++) {
    rgba[i * 4 + 3] = Math.round(rgba[i * 4 + 3] * mask[i] / 255)
  }
  return sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer()
}

async function recognize(image, language, searchable = false) {
  const { code, langPath } = language === 'eng' ? eng : ind
  const worker = await createWorker(code, 1, { langPath, cacheMethod: 'none', errorHandler: () => {} })
  try {
    const { data } = await worker.recognize(
      await image.flatten({ background: 'white' }).png().toBuffer(), {}, { pdf: searchable, text: !searchable }
    )
    return searchable ? Buffer.from(data.pdf) : data.text.trim()
  } finally {
    await worker.terminate()
  }
}

router.get('/zip.js', (_, res) => res.sendFile(resolve('node_modules/fflate/esm/browser.js')))
router.post('/:operation', express.raw({ type: 'application/octet-stream', limit: '25mb' }), async (req, res) => {
  const { operation } = req.params
  const { format, language } = req.query
  res.set('Cache-Control', 'no-store')
  try {
    if (!req.body?.length) return res.sendStatus(400)
    const image = sharp(req.body, { limitInputPixels: 40000000 }).autoOrient().toColourspace('srgb')
    const { format: source } = await image.metadata()
    if (!['jpeg', 'png', 'webp', 'heif'].includes(source)) return res.sendStatus(415)
    if (operation === 'ocr') {
      const text = await recognize(image, language)
      return res.type('txt').send(text)
    }
    if (operation === 'searchable-pdf') {
      return res.type('pdf').send(await recognize(image, language, true))
    }
    if (operation === 'background') return res.type('png').send(await removeBackground(image))
    if (!['convert', 'compress', 'metadata'].includes(operation)) return res.sendStatus(404)
    const target = operation === 'metadata' ? (source === 'heif' ? 'avif' : source) : format
    if (!['jpeg', 'png', 'webp', 'avif'].includes(target)) return res.sendStatus(400)
    const quality = Number(req.query.quality || 85)
    if (!Number.isInteger(quality) || quality < 1 || quality > 100) return res.sendStatus(400)
    if (target === 'jpeg') image.flatten({ background: 'white' })
    const options = target === 'png' && operation !== 'compress' ? {} : { quality }
    const output = await image.toFormat(target, options).toBuffer()
    res.type('image/' + target).send(output)
  } catch {
    res.status(422).send('Gambar gagal diproses. Coba gambar lain atau kurangi resolusinya.')
  }
})

export default router
