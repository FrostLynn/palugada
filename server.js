import imageApi from './image-api.js'
import express from 'express'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const run = promisify(execFile)
const app = express()
const port = Number(process.env.PORT || 3000)
const office = process.env.SOFFICE || 'soffice'
const legacy = Buffer.from('d0cf11e0a1b11ae1', 'hex')
const zip = Buffer.from('504b0304', 'hex')

app.use(express.static('public'))
for (const folder of ['build', 'cmaps', 'standard_fonts', 'wasm', 'iccs', 'image_decoders']) {
  app.use('/vendor/pdfjs/' + folder, express.static(resolve('node_modules/pdfjs-dist', folder)))
}
for (const [name, path] of Object.entries({
  docx: 'docx/dist/index.iife.js',
  excel: 'exceljs/dist/exceljs.min.js',
  pptx: 'pptxgenjs/dist/pptxgen.bundle.js'
})) {
  app.get('/vendor/' + name + '.js', (_, res) => res.sendFile(resolve('node_modules', path)))
}
app.use('/api/image', imageApi)
app.get('/font.woff2', (_, res) => res.sendFile(resolve(
  'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
)))
app.get('/pdf-lib.js', (_, res) => res.sendFile(resolve('node_modules/pdf-lib/dist/pdf-lib.min.js')))

app.post('/convert/:ext', express.raw({ type: 'application/octet-stream', limit: '25mb' }), async (req, res) => {
  const { ext } = req.params
  const signature = ext.endsWith('x') ? zip : legacy
  if (!/^(doc|ppt|xls)x?$/.test(ext) || !req.body?.subarray(0, signature.length).equals(signature)) {
    return res.status(400).send('Format file tidak sesuai. Pilih dokumen Office yang valid.')
  }

  const dir = await mkdtemp(join(tmpdir(), 'palugada-'))
  try {
    const input = join(dir, 'dokumen.' + ext)
    await writeFile(input, req.body)
    const profile = pathToFileURL(join(dir, 'profile'))
    await run(office, [
      '-env:UserInstallation=' + profile, '--headless', '--convert-to', 'pdf', '--outdir', dir, input
    ], { timeout: 90000, killSignal: 'SIGKILL' })
    const pdf = await readFile(join(dir, 'dokumen.pdf'))
    res.set('Cache-Control', 'no-store').type('pdf').send(pdf)
  } catch (error) {
    if (error.syscall?.startsWith('spawn')) {
      return res.status(503).send('LibreOffice belum tersedia. Periksa konfigurasi server.')
    }
    res.status(422).send('Konversi gagal. Pastikan file bisa dibuka tanpa kata sandi, lalu coba lagi.')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

app.use((error, req, res, next) => {
  if (error.status === 413) return res.status(413).send('Ukuran file melebihi 25 MB.')
  res.status(500).send('Server gagal memproses file. Coba lagi.')
})

app.listen(port, '127.0.0.1', () => console.log('Palugada http://127.0.0.1:' + port))
