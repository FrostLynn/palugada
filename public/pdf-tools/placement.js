import { renderPage } from './document.js'

export function pdfPoint(page, x, y) {
  const view = page.getViewport({ scale: 1 })
  return view.convertToPdfPoint(x * view.width, y * view.height)
}

function position(canvas, event) {
  const rect = canvas.getBoundingClientRect()
  const clamp = value => Math.max(0, Math.min(1, value))
  return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) }
}

export async function mount(root, file, invalidate) {
  const mode = root.dataset.editor
  root.innerHTML = '<label>Halaman<select></select></label><canvas class="pdf-stage" aria-label="Pratinjau halaman"></canvas><span role="status"></span><button type="button">Urungkan area terakhir</button>'
  const picker = root.querySelector('select')
  const canvas = root.querySelector('canvas')
  const context = canvas.getContext('2d')
  const count = root.querySelector('span')
  const signature = mode === 'sign' ? createSignature(root, invalidate) : null
  const boxes = []
  let background
  let start
  for (let i = 0; i < file.pdf.numPages; i++) picker.add(new Option(i + 1, i))

  function paint(draft) {
    if (!background) return
    context.drawImage(background, 0, 0)
    const current = boxes.filter(box => box.index === picker.selectedIndex)
    const selected = mode === 'crop' ? current.slice(-1) : current
    count.textContent = selected.length + ' area di halaman ini · ' + boxes.length + ' total'
    if (draft) selected.push(draft)
    for (const box of selected) {
      const x = box.x * canvas.width
      const y = box.y * canvas.height
      const w = box.w * canvas.width
      const h = box.h * canvas.height
      context.fillStyle = mode === 'redact' ? 'black' : '#7651ff40'
      context.fillRect(x, y, w, h)
      context.lineWidth = 4
      context.strokeStyle = '#7651ff'
      context.strokeRect(x, y, w, h)
    }
  }

  async function display() {
    const index = picker.selectedIndex
    start = null
    background = null
    canvas.width = 0
    const rendered = await renderPage(file.pdf, index, 1400)
    if (index !== picker.selectedIndex) return
    background = rendered.canvas
    canvas.width = background.width
    canvas.height = background.height
    paint()
  }

  function rectangle(event) {
    const end = position(canvas, event)
    return {
      index: picker.selectedIndex, x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
      w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y)
    }
  }
  canvas.onpointerdown = event => {
    if (!background || picker.disabled || !event.isPrimary) return
    start = position(canvas, event)
    canvas.setPointerCapture(event.pointerId)
  }
  canvas.onpointermove = event => {
    if (start && event.isPrimary) paint(rectangle(event))
  }
  canvas.onpointerup = event => {
    if (!start || !event.isPrimary) return
    const box = rectangle(event)
    start = null
    if (box.w * canvas.width > 2 && box.h * canvas.height > 2) {
      boxes.push(box)
      invalidate()
    }
    paint()
  }
  canvas.onpointercancel = () => {
    start = null
    paint()
  }
  root.lastElementChild.onclick = () => {
    const index = boxes.findLastIndex(box => box.index === picker.selectedIndex)
    if (index >= 0) boxes.splice(index, 1)
    invalidate()
    paint()
  }
  picker.onchange = () => display().catch(() => { count.textContent = 'Halaman gagal dimuat.' })
  await display()
  root.read = () => {
    if (!boxes.length) throw new Error('Seret kotak pada pratinjau terlebih dahulu.')
    if (signature) return { boxes: boxes.slice(), signature: signature() }
    return mode === 'crop' ? boxes.filter((box, i) => boxes.findLastIndex(other => other.index === box.index) === i) : boxes.slice()
  }
}

function createSignature(root, invalidate) {
  const panel = document.createElement('div')
  panel.innerHTML = '<label>Unggah tanda tangan atau gambar di bawah ini<input type="file" accept="image/png,image/jpeg,image/webp" name="signature"></label><canvas class="signature-pad" width="800" height="260"></canvas><button type="button">Bersihkan tanda tangan</button>'
  root.prepend(panel)
  const pad = panel.querySelector('canvas')
  const input = panel.querySelector('input')
  const ctx = pad.getContext('2d')
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  let drawing = false
  let signed = false
  pad.onpointerdown = event => {
    if (!event.isPrimary || input.disabled) return
    drawing = true
    pad.setPointerCapture(event.pointerId)
    const { x, y } = position(pad, event)
    ctx.beginPath()
    ctx.moveTo(x * pad.width, y * pad.height)
  }
  pad.onpointermove = event => {
    if (!drawing || !event.isPrimary) return
    input.value = ''
    const { x, y } = position(pad, event)
    ctx.lineTo(x * pad.width, y * pad.height)
    ctx.stroke()
    signed = true
    invalidate()
  }
  pad.onlostpointercapture = () => { drawing = false }
  panel.querySelector('button').onclick = () => {
    ctx.clearRect(0, 0, pad.width, pad.height)
    input.value = ''
    signed = false
    invalidate()
  }
  return () => {
    if (input.files.length) return input.files[0]
    if (!signed) throw new Error('Gambar atau unggah tanda tangan terlebih dahulu.')
    return pad
  }
}
