import { merge, render } from './render.js'

const $ = selector => document.querySelector(selector)
const form = $('#settings')
const preview = $('#preview')
const source = $('#source')
const input = $('#files')
const format = '<label>Format hasil<select name="format"><option value="webp">WebP</option><option value="jpeg">JPG</option><option value="png">PNG</option><option value="avif">AVIF</option></select></label>'
const modes = {
  convert: ['Ubah Format', 'M3 7h18l-5-5M21 17H3l5 5', format],
  compress: ['Kompres', 'M3 9h6V3M9 9 2 2m19 13h-6v6m0-6 7 7', format + '<label>Kualitas <output>70%</output><input name="quality" type="range" min="1" max="100" value="70"></label>'],
  resize: ['Ubah Ukuran', 'M3 10V3h7M3 3l7 7m11 4v7h-7m7 0-7-7', `
    <label>Preset<select name="preset">
      <option value="">Ukuran khusus</option>
      <option value="400x400">Foto profil · 400 × 400</option>
      <option value="1080x1080">Feed persegi · 1080 × 1080</option>
      <option value="1080x1350">Feed potret · 1080 × 1350</option>
      <option value="1080x1920">Story · 1080 × 1920</option>
    </select></label>
    <div class="pair"><label>Lebar (px)<input type="number" name="width" min="1" max="16384" required></label>
    <label>Tinggi (px)<input type="number" name="height" min="1" max="16384" required></label></div>
    <label><input type="checkbox" name="lock" checked> Pertahankan rasio</label>
    <p>Preset memotong gambar dari tengah. Ukuran khusus dengan rasio terkunci menyesuaikan gambar agar muat.</p>`],
  crop: ['Potong & Putar', 'M6 2v16h16M2 6h16v16', `
    <p>Seret pada gambar untuk memotong atau isi persentase area.</p>
    <div class="pair">${['Kiri','Atas','Lebar','Tinggi'].map((label,i) => `<label>${label} (%)<input type="number" name="${'xywh'[i]}" min="${i<2?0:1}" max="100" value="${i<2?0:100}" required></label>`).join('')}</div>
    <label>Putar searah jarum jam<select name="rotate"><option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>
    <label><input name="flipX" type="checkbox"> Balik horizontal</label>
    <label><input name="flipY" type="checkbox"> Balik vertikal</label>`],
  watermark: ['Watermark', 'M4 8V4h16v4M12 4v16m-4 0h8', `
    <label>Teks<input name="text" value="Palugada" maxlength="120"></label>
    <label>Warna teks <input name="color" type="color" value="#ffffff"></label>
    <label>Logo pengganti teks<input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/avif"></label>
    <label>Posisi<select name="position"><option value="bottom-right">Kanan bawah</option><option value="bottom-left">Kiri bawah</option><option value="center">Tengah</option><option value="top-left">Kiri atas</option><option value="top-right">Kanan atas</option></select></label>
    <label>Ukuran <output>30%</output><input name="size" type="range" min="5" max="90" value="30"></label>
    <label>Opasitas <output>80%</output><input name="opacity" type="range" min="5" max="100" value="80"></label>`],
  merge: ['Gabungkan', 'M3 3h18v18H3zM12 3v18M12 12h9', `
    <label>Susunan<select name="layout"><option value="column">Vertikal</option><option value="row">Horizontal</option><option value="grid">Grid</option></select></label>
    <label>Jarak (px)<input name="gap" type="number" min="0" max="500" value="0" required></label><ol id="order"></ol>`],
  picker: ['Pilih Warna', 'M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1zM11 5l8 8', '<p>Ketuk gambar atau geser penunjuk untuk mengambil warna.</p><div id="swatch"></div><label>HEX<input readonly id="hex"></label><label>RGB<input readonly id="rgb"></label>'],
  metadata: ['Hapus Metadata', 'M5 3h10l4 4v5M5 3v18h6M9 8h4m2 7 6 6m0-6-6 6', '<p>Hapus EXIF, lokasi GPS dan informasi kamera. Gambar disimpan ulang dalam format asal.</p>'],
  background: ['Hapus Latar', 'M12 2 9 9l-7 3 7 3 3 7 3-7 7-3-7-3z', '<p>Pisahkan objek utama secara otomatis dan simpan sebagai PNG transparan.</p>'],
  ocr: ['Baca Teks', 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 10h10M7 14h7', '<label>Bahasa OCR<select name="language"><option value="ind">Indonesia</option><option value="eng">Inggris</option></select></label>']
}
const colors = ['#94c6ff','#ffab87','#8ee3af','#d2b5ff','#ffdf58']
let mode
let files = []
let busy = false
const urls = []
const kb = size => Math.ceil(size / 1024) + ' KB'

function clearResults() {
  for (const url of urls) URL.revokeObjectURL(url)
  urls.length = 0
  $('#results').replaceChildren()
  $('#error').textContent = ''
}

function processLabel() {
  return files.length > 1 && mode !== 'merge' ? 'Proses Semua' : 'Proses Gambar'
}

function chooseMode(key) {
  mode = key
  clearResults()
  for (const button of $('#modes').children) button.setAttribute('aria-pressed', button.value === mode)
  $('#title').textContent = modes[key][0]
  $('#controls').innerHTML = modes[key][2]
  $('#process').hidden = key === 'picker'
  $('#process').textContent = processLabel()
  $('#box').hidden = mode !== 'crop'
  $('#privacy').textContent = ['resize','crop','watermark','merge','picker'].includes(key)
    ? 'Gambar diproses di browser kamu.' : 'Gambar diproses di memori server lokal.'
  if (key === 'merge') {
    for (const file of files) {
      const item = document.createElement('li')
      item.textContent = file.name
      $('#order').append(item)
    }
  }
  if (files.length) {
    if (key === 'resize') {
      form.elements.width.value = preview.width
      form.elements.height.value = preview.height
    }
    updatePreview()
  }
}

for (const [i, [key, [label, path]]] of Object.entries(modes).entries()) {
  const button = document.createElement('button')
  button.style.background = colors[(i + Math.floor(i / 5) * 2) % 5]
  button.value = key
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}`
  button.onclick = () => { if (mode !== key) chooseMode(key) }
  $('#modes').append(button)
}

async function showSource() {
  const file = files[source.selectedIndex]
  const bitmap = await createImageBitmap(file)
  if (file !== files[source.selectedIndex]) {
    bitmap.close()
    return
  }
  preview.width = bitmap.width
  preview.height = bitmap.height
  preview.getContext('2d').drawImage(bitmap, 0, 0)
  bitmap.close()
  $('#dimensions').textContent = `${preview.width} × ${preview.height} px · ${kb(file.size)}`
  updatePreview()
}

function updatePreview() {
  if (mode === 'picker') sample(.5, .5)
  if (mode !== 'crop') return
  const { x, y, w, h } = Object.fromEntries(new FormData(form))
  Object.assign($('#box').style, { left: x+'%', top: y+'%', width: w+'%', height: h+'%' })
}

function sample(x, y) {
  const [r,g,b] = preview.getContext('2d').getImageData(Math.floor(x * preview.width), Math.floor(y * preview.height), 1, 1).data
  $('#hex').value = '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('').toUpperCase()
  $('#rgb').value = `rgb(${r}, ${g}, ${b})`
  $('#swatch').style.background = $('#hex').value
}

let start
function point(event) {
  const rect = preview.getBoundingClientRect()
  const clamp = n => Math.max(0, Math.min(.999999, n))
  return [clamp((event.clientX - rect.left) / rect.width), clamp((event.clientY - rect.top) / rect.height)]
}
preview.onpointerdown = event => {
  if (busy) return
  if (mode === 'picker') sample(...point(event))
  if (mode !== 'crop') return
  start = point(event)
  preview.setPointerCapture(event.pointerId)
}
preview.onlostpointercapture = () => { start = null }
preview.onpointermove = event => {
  if (busy) return
  if (mode === 'picker' && event.buttons) sample(...point(event))
  if (!start || mode !== 'crop') return
  const end = point(event)
  for (const i of [0,1]) {
    const min = Math.floor(Math.min(start[i], end[i]) * 100)
    form.elements['xy'[i]].value = min
    form.elements['wh'[i]].value = Math.max(1, Math.ceil(Math.max(start[i], end[i]) * 100) - min)
  }
  clearResults()
  updatePreview()
}

function lock(state) {
  busy = state
  for (const control of document.querySelectorAll('main button,main input,main select')) control.disabled = state
}

async function select(list) {
  if (!list.length || busy) return
  lock(true)
  clearResults()
  try {
    const next = Array.from(list)
    if (next.length > 20 || next.reduce((sum, file) => sum + file.size, 0) > 25 * 1024 ** 2) {
      throw new Error('Pilih hingga 20 gambar dengan total maksimal 25 MB.')
    }
    for (const file of next) {
      if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error('Pilih JPG, PNG, WebP atau AVIF.')
      const bitmap = await createImageBitmap(file)
      const pixels = bitmap.width * bitmap.height
      bitmap.close()
      if (pixels > 40000000) throw new Error('Resolusi maksimal 40 megapiksel.')
    }
    files = next
    source.replaceChildren(...files.map((file, i) => new Option((i+1) + '. ' + file.name, i)))
    $('#drop').hidden = true
    $('#editor').hidden = false
    await showSource()
    chooseMode(mode)
  } catch (error) {
    $('#error').textContent = error instanceof DOMException ? 'Gambar tidak dapat dibuka.' : error.message
  } finally {
    lock(false)
    input.value = ''
  }
}

source.onchange = showSource
$('#choose').onclick = $('#replace').onclick = () => input.click()
input.onchange = () => select(input.files)
window.ondragover = event => event.preventDefault()
window.ondrop = event => {
  event.preventDefault()
  select(event.dataTransfer.files)
}
form.oninput = ({target}) => {
  clearResults()
  if (target.type === 'range') target.previousElementSibling.textContent = target.value + '%'
  if (mode === 'resize' && target.name === 'preset') {
    if (target.value) {
      const [width, height] = target.value.split('x')
      form.elements.width.value = width
      form.elements.height.value = height
      form.elements.lock.checked = true
    }
  } else if (mode === 'resize') {
    form.elements.preset.value = ''
    if (!form.elements.lock.checked || !target.valueAsNumber) return
    const ratio = preview.width / preview.height
    if (target.name === 'width') form.elements.height.value = Math.max(1, Math.round(target.valueAsNumber / ratio))
    if (target.name === 'height') form.elements.width.value = Math.max(1, Math.round(target.valueAsNumber * ratio))
  }
  updatePreview()
}
async function processFile(file, options) {
  if (['resize','crop','watermark'].includes(mode)) return render(file, mode, options)
  const response = await fetch('/api/image/' + mode + '?' + new URLSearchParams(options), {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file
  })
  if (!response.ok) throw new Error('Gagal memproses ' + file.name + '. Periksa gambar lalu coba lagi.')
  return response.blob()
}

function downloadLink(blob, filename, title) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  urls.push(link.href)
  link.download = filename
  link.className = 'primary'
  link.textContent = title
  return link
}

async function display(blob, name, original) {
  const link = downloadLink(blob, name, 'Unduh')
  const row = document.createElement('div')
  row.className = 'result'
  const caption = document.createElement('p')
  caption.textContent = name + ' · ' + (original ? kb(original.size) + ' → ' : '') + kb(blob.size)
  if (mode === 'ocr') {
    const area = document.createElement('textarea')
    area.readOnly = true
    area.setAttribute('aria-label', 'Hasil OCR')
    area.value = await blob.text()
    area.placeholder = 'Teks tidak terdeteksi. Coba gambar yang lebih jelas.'
    row.append(area)
  } else {
    const image = new Image()
    image.src = link.href
    image.alt = 'Hasil ' + name
    row.append(image)
  }
  row.append(caption, link)
  $('#results').append(row)
}

form.onsubmit = async event => {
  event.preventDefault()
  if (busy) return
  clearResults()
  const options = Object.fromEntries(new FormData(form))
  const button = $('#process')
  const label = processLabel()
  lock(true)
  try {
    if (mode === 'crop' && (+options.x + +options.w > 100 || +options.y + +options.h > 100)) {
      throw new Error('Area potong melewati tepi gambar. Kurangi lebar atau tinggi.')
    }
    if (mode === 'merge') {
      if (files.length < 2) throw new Error('Pilih minimal dua gambar untuk digabungkan.')
      button.textContent = 'Menggabungkan…'
      await display(await merge(files, options.layout, Number(options.gap)), 'gabungan.png')
    } else {
      const archive = {}
      for (const [i, file] of files.entries()) {
        button.textContent = `Memproses ${i+1} / ${files.length}…`
        const blob = await processFile(file, options)
        const ext = mode === 'ocr' ? 'txt' : blob.type.split('/')[1].replace('jpeg','jpg')
        const prefix = files.length > 1 ? (i+1) + '-' : ''
        const name = prefix + file.name.replace(/\.[^.]+$/, '') + '-' + mode + '.' + ext
        await display(blob, name, file)
        if (files.length > 1) archive[name] = new Uint8Array(await blob.arrayBuffer())
      }
      if (files.length > 1) {
        const { zipSync } = await import('/api/image/zip.js')
        const zip = new Blob([zipSync(archive, { level: 0 })], { type: 'application/zip' })
        $('#results').prepend(downloadLink(zip, 'palugada.zip', 'Unduh Semua (ZIP)'))
      }
    }
    $('#results').scrollIntoView({ block: 'nearest' })
  } catch (error) {
    $('#error').textContent = error instanceof TypeError || error instanceof DOMException
      ? 'Gagal memproses gambar. Periksa file dan koneksi server.' : error.message
  } finally {
    lock(false)
    button.textContent = label
  }
}

chooseMode('convert')
