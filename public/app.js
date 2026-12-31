const formats = [
  { name: 'Word', extensions: ['doc', 'docx'], color: '#94c6ff', letter: 'W' },
  { name: 'PPT', extensions: ['ppt', 'pptx'], color: '#ffab87', letter: 'P' },
  { name: 'Excel', extensions: ['xls', 'xlsx'], color: '#8ee3af', letter: 'X' },
  { name: 'Gambar', extensions: ['jpg', 'jpeg', 'png', 'webp'], color: '#d2b5ff', images: true }
]
const $ = selector => document.querySelector(selector)
const input = $('#file')
const drop = $('#drop')
let current
let files = []
let busy = false

for (const format of formats) {
  const button = document.createElement('button')
  button.style.setProperty('--tab', format.color)
  const symbol = format.images
    ? '<circle cx="11" cy="16" r="2"/><path d="M4 29l8-7 4 3 6-6 6 7"/>'
    : `<text x="16" y="28" text-anchor="middle" fill="black" stroke="none" font-size="16">${format.letter}</text>`
  button.innerHTML = `<svg viewBox="0 0 32 38" aria-hidden="true">
    <path fill="white" d="M4 2h15l9 9v25H4Z"/><path fill="${format.color}" d="M19 2v9h9"/> ${symbol}
    </svg>${format.name} ke PDF
    <svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12l4 4 8-8"/></svg>`
  button.onclick = () => {
    if (current !== format) reset(format)
  }
  $('#tools').append(button)
}

function reset(format) {
  current = format
  files = []
  input.value = ''
  input.multiple = !!format.images
  input.accept = format.extensions.map(ext => '.' + ext).join(',')
  Array.from($('#tools').children).forEach((button, i) => {
    button.setAttribute('aria-pressed', formats[i] === current)
  })
  URL.revokeObjectURL($('#download').href)
  $('#download').removeAttribute('href')
  $('#selection').hidden = $('#download').hidden = true
  $('#choose').hidden = $('#convert').hidden = false
  $('#prompt').textContent = `Seret & lepas file ${format.images ? 'gambar' : format.name} di sini`
  $('#formats').textContent = format.extensions.join(', ').toUpperCase() + '  •  Maks. 25 MB'
  $('#privacy').textContent = format.images
    ? 'Gambar diproses langsung di browser kamu.'
    : 'File dihapus otomatis dari server setelah diproses.'
  $('#error').textContent = ''
}

function select(list) {
  if (busy || !list.length) return
  const items = Array.from(list)
  const error = $('#error')
  if (!current.images && items.length > 1) {
    error.textContent = 'Pilih satu dokumen saja.'
    return
  }
  if (items.some(file => !file.size || !input.accept.split(',').includes(file.name.slice(file.name.lastIndexOf('.')).toLowerCase()))) {
    error.textContent = 'Periksa format dan isi file, atau pilih alat yang sesuai.'
    return
  }
  if (items.reduce((sum, file) => sum + file.size, 0) > 25 * 1024 ** 2) {
    error.textContent = 'Ukuran total melebihi 25 MB. Pilih file yang lebih kecil.'
    return
  }
  reset(current)
  files = items
  $('#choose').hidden = true
  $('#selection').hidden = false
  $('#prompt').textContent = files.length > 1 ? files.length + ' gambar dipilih' : files[0].name
  $('#formats').textContent = files.length > 1
    ? files.map((file, i) => (i + 1) + '. ' + file.name).join('\n')
    : Math.ceil(files[0].size / 1024) + ' KB'
  $('#convert').focus()
}

async function officePdf(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  const response = await fetch('/convert/' + ext, {
    method: 'POST', body: file, headers: { 'Content-Type': 'application/octet-stream' }
  })
  if (!response.ok) throw new Error(await response.text())
  return response.blob()
}

$('#convert').onclick = async () => {
  busy = true
  const controls = document.querySelectorAll('main button')
  controls.forEach(button => button.disabled = true)
  $('#error').textContent = ''
  $('#convert').textContent = 'Memproses…'
  try {
    const result = current.images ? await (await import('./images.js')).imagePdf(files) : await officePdf(files[0])
    const link = $('#download')
    link.href = URL.createObjectURL(result)
    link.download = files[0].name.replace(/\.[^.]+$/, '.pdf')
    $('#prompt').textContent = 'PDF siap diunduh!'
    $('#formats').textContent = link.download
    $('#convert').hidden = true
    link.hidden = false
    link.focus()
  } catch (error) {
    $('#error').textContent = current.images || error instanceof TypeError
      ? 'Konversi gagal. Periksa file dan koneksi, lalu coba lagi.' : error.message
  } finally {
    busy = false
    controls.forEach(button => button.disabled = false)
    $('#convert').textContent = 'Konversi ke PDF'
  }
}

$('#choose').onclick = () => input.click()
input.onchange = () => select(input.files)
$('#reset').onclick = () => {
  reset(current)
  $('#choose').focus()
}
window.ondragover = event => event.preventDefault()
window.ondrop = event => event.preventDefault()
drop.ondragover = () => drop.classList.toggle('over', !busy)
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = event => {
  drop.classList.remove('over')
  select(event.dataTransfer.files)
}
$('#help').onclick = () => $('dialog').showModal()
$('#theme').onclick = () => $('#theme').setAttribute('aria-pressed', document.body.classList.toggle('dark'))
reset(formats[0])
