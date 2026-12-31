import { toolButton } from './tool-button.js'
import { openPdf, parsePages, renderPage, pdfBlob } from './document.js'

const $ = selector => document.querySelector(selector)
const form = $('#pdf-form')
const input = $('#pdf-files')
const stack = $('#page-stack')
const status = $('#pdf-status')
const result = $('#pdf-download')
const action = $('#pdf-process')
const range = '<label>Halaman <input name="pages" placeholder="Semua halaman, atau 1-3, 5"></label>'
const languageOptions = '<option value="ind">Indonesia</option><option value="eng">Inggris</option>'
const language = '<label>Bahasa OCR <select name="language">' + languageOptions + '</select></label>'
const optionalOcr = '<label>OCR untuk halaman tanpa teks <select name="language"><option value="">Mati</option>' + languageOptions + '</select></label>'
const modes = {
  merge: ['Gabung PDF', 'Tambahkan beberapa PDF. Susun halaman sebelum menggabungkan.', '', 'edit'],
  split: ['Pisah & Ekstrak', 'Pilih halaman yang ingin disimpan.', range + '<label>Cara menyimpan <select name="split"><option value="extract">Gabung pilihan ke satu PDF</option><option value="separate">Satu file per halaman (ZIP jika lebih dari satu)</option></select></label>', 'edit'],
  organize: ['Atur Halaman', 'Gunakan panah untuk menyusun, Putar untuk rotasi, atau centang halaman yang ingin disimpan.', '', 'edit'],
  compress: ['Kompres', 'Cocok untuk hasil scan. Halaman dijadikan gambar sehingga teks dan tautan interaktif ikut diratakan.', '<label>Kualitas (1–100) <input type="number" name="quality" min="1" max="100" value="62" required></label>', 'edit'],
  annotate: ['Watermark & Nomor', 'Tambahkan watermark di tengah halaman atau nomor di bagian bawah.', range + '<label>Teks watermark <input name="text" maxlength="120"></label><label>Logo pengganti teks <input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label><label>Opasitas watermark <input type="number" name="opacity" min="1" max="100" value="25" required></label><label><input name="number" type="checkbox" checked> Tambahkan nomor halaman</label><label>Mulai dari <input name="start" type="number" min="1" max="99999" value="1" required></label>', 'edit'],
  ocr: ['OCR PDF', 'Tambahkan lapisan teks yang bisa dicari ke halaman hasil scan.', range + language, 'edit'],
  crop: ['Crop Halaman', 'Seret kotak untuk memilih area yang dipertahankan. Crop menyembunyikan bagian luar tanpa menghapus isinya.', '<div data-editor="crop"></div><label><input type="checkbox" name="all"> Terapkan potongan terakhir ke semua halaman</label>', 'edit'],
  redact: ['Sensor Permanen', 'Seret kotak hitam di atas informasi sensitif. Periksa semua halaman. Seluruh PDF hasil berupa gambar tanpa teks yang bisa disalin.', '<div data-editor="redact"></div>', 'edit'],
  bookmark: ['Bookmark', 'Tambahkan satu penanda per baris dengan nomor halaman diikuti judul.', '<label>Halaman dan judul<textarea name="marks" required rows="5" placeholder="1 Pendahuluan&#10;3 Daftar harga"></textarea></label>', 'edit'],
  sign: ['Tanda Tangan', 'Gambar atau unggah tanda tangan visual, lalu seret kotak pada halaman untuk mengatur posisi dan ukurannya.', '<div data-editor="sign"></div>', 'edit'],
  fill: ['Isi Formulir', 'Isi kolom interaktif yang tersedia. Formulir tetap dapat diedit setelah diunduh.', '<div data-editor="form"></div>', 'edit'],
  compare: ['Bandingkan PDF', 'Pilih versi kedua. Laporan menampilkan versi awal di kiri dan versi kedua di kanan. Merah menandai perbedaan visual per nomor halaman.', '<label>PDF versi kedua<input type="file" name="second" accept=".pdf,application/pdf" required></label>', 'edit'],
  image: ['Gambar', 'Simpan satu gambar per halaman. Beberapa gambar dikemas dalam ZIP.', range + '<label>Format <select name="format"><option>png</option><option>jpg</option><option>webp</option></select></label><label>Sisi terpanjang <select name="resolution"><option value="1200">1.200 px</option><option value="2000" selected>2.000 px</option><option value="3000">3.000 px</option></select></label>', 'export'],
  extract: ['Ekstrak Gambar', 'Ambil gambar yang tertanam sebagai JPEG atau PNG. Beberapa gambar disimpan dalam ZIP.', range, 'export'],
  text: ['Teks (TXT)', 'Ekspor teks dengan urutan baca perkiraan.', range + optionalOcr, 'export'],
  word: ['Word', 'Ekspor teks yang bisa diedit. Tata letak PDF bisa berubah.', range + optionalOcr, 'export'],
  table: ['Excel / CSV', 'Ambil baris dan kolom dari posisi teks di PDF. Periksa kembali hasil tabel kompleks.', range + '<label>Format <select name="tableFormat"><option value="xlsx">Excel (XLSX)</option><option value="csv">CSV</option></select></label>', 'export'],
  slides: ['PowerPoint', 'Setiap halaman menjadi satu slide berisi gambar.', range, 'export']
}

const icons = {
  merge: { color: '#94c6ff', symbol: '<path d="M16 15v14m-7-7h14"/>' },
  split: { color: '#ffab87', symbol: '<path d="M8 22h2m5 0h2m5 0h2"/>' },
  organize: { color: '#8ee3af', symbol: '<path d="M11 28V15l-4 4m4-4 4 4m6-4v13l-4-4m4 4 4-4"/>' },
  compress: { color: '#d2b5ff', symbol: '<path d="m9 15 5 5m0-5v5H9m14 9-5-5m0 5v-5h5"/>' },
  annotate: { color: '#ffdf58', letter: '#' },
  ocr: { color: '#94c6ff', symbol: '<path d="M9 19v-4h4m6 0h4v4m0 6v4h-4m-6 0H9v-4m4-3h6"/>' },
  crop: { color: '#8ee3af', symbol: '<path d="M10 14v13h13M7 17h13v13"/>' },
  redact: { color: '#ffab87', symbol: '<path stroke-width="5" d="M10 19h12M10 27h8"/>' },
  bookmark: { color: '#ffdf58', symbol: '<path d="M10 15h12v15l-6-5-6 5z"/>' },
  sign: { color: '#d2b5ff', symbol: '<path d="M8 28q10-21 9-11t7 5M9 31h14"/>' },
  fill: { color: '#94c6ff', symbol: '<path d="m9 21 5 6 9-12"/>' },
  compare: { color: '#ffab87', symbol: '<path d="M16 15v15m-6-11h3m6 6h3"/>' },
  extract: { color: '#8ee3af', images: true },
  image: { color: '#d2b5ff', images: true },
  text: { color: '#ffdf58', letter: 'T' },
  word: { color: '#94c6ff', letter: 'W' },
  table: { color: '#8ee3af', letter: 'X' },
  slides: { color: '#ffab87', letter: 'P' }
}

$('#pdf-drop').prepend($('#drop .folder').cloneNode(true))
$('#upload-pdf').prepend($('#choose svg').cloneNode(true))
$('#pdf-note').prepend($('.note svg').cloneNode(true))

let mode = 'merge'
let files = []
let entries = []
let busy = false
let url
const editPages = () => ['merge', 'organize', 'split'].includes(mode)
const thumbnails = new WeakMap()

function message(text = '', error = false) {
  status.textContent = text
  status.classList.toggle('problem', error)
}

function clearResult() {
  if (url) URL.revokeObjectURL(url)
  url = null
  result.hidden = true
  result.removeAttribute('href')
  message()
}

function setBusy(value) {
  busy = value
  for (const control of document.querySelectorAll('#pdf-workspace button, #pdf-workspace input, #pdf-workspace select, #pdf-workspace textarea, [data-group]')) {
    control.disabled = value
  }
  if (!value) {
    stack.querySelector('li:first-child [data-action=left]')?.setAttribute('disabled', '')
    stack.querySelector('li:last-child [data-action=right]')?.setAttribute('disabled', '')
  }
  action.disabled = value || !files.length
}

function thumbnail(entry) {
  if (!thumbnails.has(entry)) {
    thumbnails.set(entry, renderPage(entry.file.pdf, entry.index, 176).then(({ canvas }) => {
      return canvas.toDataURL('image/png')
    }).catch(() => ''))
  }
  return thumbnails.get(entry)
}

function showPages() {
  stack.hidden = !editPages()
  stack.replaceChildren()
  if (!editPages()) return
  for (const [position, entry] of entries.entries()) {
    const card = document.createElement('li')
    const label = document.createElement('label')
    label.className = 'check-page'
    const check = document.createElement('input')
    check.type = 'checkbox'
    check.checked = entry.keep
    check.onchange = () => { entry.keep = check.checked }
    const number = document.createElement('span')
    number.textContent = entry.file.name + ' · Hal. ' + (entry.index + 1)
    label.append(check, number)
    const frame = document.createElement('div')
    frame.className = 'pdf-thumb'
    const image = document.createElement('img')
    image.alt = ''
    image.style.transform = 'rotate(' + entry.rotation + 'deg)'
    frame.append(image)
    thumbnail(entry).then(src => { if (src) image.src = src })
    card.append(frame, label)
    if (mode !== 'split') {
      const controls = document.createElement('div')
      controls.className = 'page-actions'
      for (const [text, type] of [['←', 'left'], ['→', 'right'], ['Putar', 'rotate']]) {
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = text
        button.dataset.action = type
        button.setAttribute('aria-label', { left: 'Geser halaman ke kiri', right: 'Geser halaman ke kanan', rotate: 'Putar halaman 90 derajat' }[type])
        const next = position + (type === 'left' ? -1 : 1)
        button.disabled = type !== 'rotate' && (next < 0 || next >= entries.length)
        button.onclick = () => {
          if (type === 'rotate') entry.rotation = (entry.rotation + 90) % 360
          else [entries[position], entries[next]] = [entries[next], entry]
          clearResult()
          showPages()
          const target = stack.children[type === 'rotate' ? position : next]
          const same = target.querySelector('[data-action="' + type + '"]')
          ;(same.disabled ? target.querySelector('input') : same).focus()
        }
        controls.append(button)
      }
      card.append(controls)
    }
    stack.append(card)
  }
}

function fileEntries(file) {
  return Array.from({ length: file.pdf.numPages }, (_, index) => ({ file, index, rotation: 0, keep: true }))
}

export function setMode(next, pageEntries) {
  const changingSourceCount = next !== 'merge' && files.length > 1
  mode = next
  if (changingSourceCount) {
    files.slice(1).forEach(file => file.task.destroy())
    files = files.slice(0, 1)
  }
  entries = pageEntries ?? files.flatMap(fileEntries)
  const [name, info, controls, group] = modes[mode]
  $('#pdf-task').textContent = files.length ? name : mode === 'merge'
    ? 'Seret & lepas 2 PDF atau lebih' : 'Seret & lepas file PDF di sini'
  $('#pdf-drop').classList.toggle('loaded', files.length > 0)
  $('#pdf-info').hidden = !files.length
  $('#pdf-note span').textContent = ['ocr', 'text', 'word'].includes(mode)
    ? 'OCR memproses gambar halaman di server lokal.' : 'PDF diproses di browser kamu.'
  $('#pdf-info').textContent = info
  $('#pdf-options').innerHTML = controls
  $('#upload-pdf span').textContent = mode === 'merge' && files.length ? 'Tambah PDF' : 'Pilih File'
  $('#clear-pdf').hidden = !files.length
  $('#pdf-filenames').textContent = files.map(file => file.name + ' (' + file.pdf.numPages + ' hal.)').join(', ')
  $('#pdf-settings').hidden = !files.length
  input.multiple = mode === 'merge'
  for (const button of document.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === mode)
  for (const button of document.querySelectorAll('[data-group]')) button.setAttribute('aria-pressed', button.dataset.group === group)
  $('#pdf-edit-tools').hidden = group !== 'edit'
  $('#pdf-export-tools').hidden = group !== 'export'
  action.disabled = !files.length
  clearResult()
  showPages()
  const editor = $('#pdf-options [data-editor]')
  if (editor && files.length) {
    const file = files[0]
    const module = editor.dataset.editor === 'form' ? import('./fill.js') : import('./placement.js')
    module.then(tool => tool.mount(editor, file, clearResult)).catch(error => {
      if (editor.isConnected) message(error.message, true)
    })
  }
}

async function addFiles(list) {
  if (busy || !list.length) return
  const previous = files
  const next = []
  clearResult()
  setBusy(true)
  message('Membuka PDF…')
  try {
    if (mode !== 'merge' && list.length !== 1) throw new Error('Pilih satu PDF untuk alat ini.')
    const existing = mode === 'merge' ? files : []
    const bytes = existing.reduce((sum, file) => sum + file.data.byteLength, 0)
    if (list.length + existing.length > 10 || [...list].reduce((sum, file) => sum + file.size, bytes) > 25 * 1024 ** 2) {
      throw new Error('Batas gabungan adalah 10 file dan 25 MB.')
    }
    for (const selected of list) {
      const data = new Uint8Array(await selected.arrayBuffer())
      const task = openPdf(data)
      try {
        next.push({ name: selected.name, data, task, pdf: await task.promise })
      } catch {
        await task.destroy()
        throw new Error('PDF rusak atau dilindungi kata sandi.')
      }
    }
    const combined = [...existing, ...next]
    if (combined.reduce((sum, file) => sum + file.pdf.numPages, 0) > 100) throw new Error('Pilih maksimal 100 halaman.')
    files = combined
    if (mode !== 'merge') for (const file of previous) await file.task.destroy()
    setMode(mode, mode === 'merge' ? [...entries, ...next.flatMap(fileEntries)] : undefined)
  } catch (error) {
    for (const file of next) await file.task.destroy()
    message(error.message, true)
  } finally {
    input.value = ''
    setBusy(false)
  }
}

async function process(options) {
  const file = files[0]
  const indices = parsePages(options.pages || '', file.pdf.numPages)
  const progress = index => message('Memproses halaman ' + (index + 1) + '…')
  if (editPages()) {
    const selected = mode === 'split' && options.pages.trim()
      ? indices.map(index => entries.find(entry => entry.index === index)).filter(entry => entry?.keep)
      : entries.filter(entry => entry.keep)
    if (!selected.length) throw new Error('Pilih minimal satu halaman.')
    if (mode === 'merge' && new Set(selected.map(entry => entry.file)).size < 2) throw new Error('Pilih halaman dari minimal dua PDF.')
    const { composePages, separatePages } = await import('./pages.js')
    if (mode === 'split' && options.split === 'separate') return separatePages(selected)
    return { blob: await pdfBlob(await composePages(selected)), extension: 'pdf' }
  }
  const editor = $('#pdf-options [data-editor]')
  if (editor) {
    if (!editor.read) throw new Error('Tunggu hingga editor selesai dimuat.')
    options.edit = editor.read()
  }
  const run = {
    extract: async () => (await import('./extract.js')).processPdf(file, indices, options, progress),
    compare: async () => (await import('./compare.js')).processPdf(file, indices, options, progress),
    fill: async () => (await import('./fill.js')).processPdf(file, indices, options, progress),
    sign: async () => (await import('./sign.js')).processPdf(file, indices, options, progress),
    bookmark: async () => (await import('./bookmark.js')).processPdf(file, indices, options, progress),
    redact: async () => (await import('./redact.js')).processPdf(file, indices, options, progress),
    crop: async () => (await import('./crop.js')).processPdf(file, indices, options, progress),
    compress: async () => (await import('./compress.js')).compressPages(file, Number(options.quality)),
    annotate: async () => (await import('./annotate.js')).annotate(file, indices, options),
    ocr: async () => (await import('./ocr.js')).searchablePdf(file, indices, options.language, progress),
    image: async () => (await import('./export-images.js')).exportImages(file, indices, options, progress),
    text: async () => (await import('./text.js')).exportText(file, indices, options, progress),
    word: async () => (await import('./export-office.js')).exportWord(file, indices, options, progress),
    table: async () => (await import('./export-office.js')).exportTables(file, indices, options, progress),
    slides: async () => (await import('./export-office.js')).exportPresentation(file, indices, options, progress)
  }
  const output = await run[mode]()
  return output instanceof Blob ? {
    blob: output, extension: { text: 'txt', word: 'docx', table: options.tableFormat, slides: 'pptx' }[mode] ?? 'pdf'
  } : output
}

for (const [key, [label, , , group]] of Object.entries(modes)) {
  const button = toolButton(label, icons[key])
  button.type = 'button'
  button.dataset.mode = key
  button.onclick = () => { if (mode !== key) setMode(key) }
  $('#pdf-' + group + '-tools').append(button)
}

export function selectGroup(group) {
  if (modes[mode][3] === group) {
    for (const button of document.querySelectorAll('[data-group]')) button.setAttribute('aria-pressed', button.dataset.group === group)
  } else setMode(group === 'edit' ? 'merge' : 'image')
}
$('#upload-pdf').onclick = () => input.click()
input.onchange = () => addFiles(input.files)
$('#clear-pdf').onclick = () => {
  for (const file of files) file.task.destroy()
  files = []
  setMode(mode)
  $('#upload-pdf').focus()
}
const drop = $('#pdf-drop')
drop.ondragover = event => {
  event.preventDefault()
  drop.classList.toggle('over', !busy)
}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = event => {
  event.preventDefault()
  drop.classList.remove('over')
  addFiles(event.dataTransfer.files)
}
form.oninput = clearResult
form.onsubmit = async event => {
  event.preventDefault()
  if (busy || !files.length) return
  clearResult()
  const options = Object.fromEntries(new FormData(form))
  setBusy(true)
  message('Memproses PDF…')
  try {
    const { blob, extension } = await process(options)
    url = URL.createObjectURL(blob)
    result.href = url
    result.download = (mode === 'merge' ? 'gabungan' : files[0].name.replace(/\.pdf$/i, '') + '-' + mode) + '.' + extension
    result.hidden = false
    message((mode === 'compress' ? Math.ceil(files[0].data.byteLength / 1024) + ' KB → ' : '') + Math.ceil(blob.size / 1024) + ' KB · Siap diunduh')
    result.focus()
  } catch (error) {
    message(error.message, true)
  } finally {
    setBusy(false)
  }
}
