function surface(width, height) {
  const canvas = document.createElement('canvas')
  if (width > 16384 || height > 16384 || width * height > 40000000) {
    throw new Error('Hasil terlalu besar. Kurangi ukuran atau jumlah gambar.')
  }
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  return ctx
}

function png(ctx) {
  return new Promise((resolve, reject) => {
    ctx.canvas.toBlob(blob => {
      ctx.canvas.width = 0
      if (blob) resolve(blob)
      else reject(new Error('Gagal menyimpan gambar. Kurangi ukuran hasil.'))
    })
  })
}

export async function merge(files, layout, gap) {
  const sizes = []
  for (const file of files) {
    const image = await createImageBitmap(file)
    sizes.push({ width: image.width, height: image.height })
    image.close()
  }
  const cols = layout === 'grid' ? Math.ceil(Math.sqrt(files.length)) : layout === 'row' ? files.length : 1
  const rows = Math.ceil(files.length / cols)
  const widths = Array(cols).fill(0)
  const heights = Array(rows).fill(0)
  sizes.forEach(({ width, height }, i) => {
    const row = Math.floor(i / cols)
    widths[i % cols] = Math.max(widths[i % cols], width)
    heights[row] = Math.max(heights[row], height)
  })
  const total = list => list.reduce((sum, n) => sum + n + gap, -gap)
  const ctx = surface(total(widths), total(heights))
  for (const [i, file] of files.entries()) {
    const image = await createImageBitmap(file)
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = total(widths.slice(0, col)) + gap + (widths[col] - image.width) / 2
    const y = total(heights.slice(0, row)) + gap + (heights[row] - image.height) / 2
    ctx.drawImage(image, Math.floor(x), Math.floor(y))
    image.close()
  }
  return png(ctx)
}

async function mark(ctx, options) {
  const { width, height } = ctx.canvas
  const scale = Number(options.size) / 100
  const margin = Math.min(width, height) * 0.04
  const center = options.position === 'center'
  const right = options.position.includes('right')
  const bottom = options.position.includes('bottom')
  const x = center ? width / 2 : right ? width - margin : margin
  const y = center ? height / 2 : bottom ? height - margin : margin
  ctx.globalAlpha = Number(options.opacity) / 100
  if (options.logo.size) {
    const logo = await createImageBitmap(options.logo)
    const ratio = Math.min(width * scale / logo.width, height * scale / logo.height)
    const w = logo.width * ratio
    const h = logo.height * ratio
    ctx.drawImage(logo, x - (center ? w / 2 : right ? w : 0), y - (center ? h / 2 : bottom ? h : 0), w, h)
    logo.close()
  } else {
    if (!options.text.trim()) throw new Error('Isi teks atau pilih logo.')
    ctx.fillStyle = options.color
    ctx.shadowColor = '#0009'
    ctx.shadowBlur = Math.max(2, width / 500)
    ctx.textAlign = center ? 'center' : right ? 'right' : 'left'
    ctx.textBaseline = center ? 'middle' : bottom ? 'bottom' : 'top'
    ctx.font = '800 ' + Math.min(width, height) * scale / 4 + 'px Jakarta, sans-serif'
    ctx.fillText(options.text, x, y, width - 2 * margin)
  }
}

export async function render(file, mode, options) {
  const image = await createImageBitmap(file)
  try {
    const { width, height } = image
    let ctx
    if (mode === 'resize') {
      const w = Number(options.width)
      const h = Number(options.height)
      if (options.preset) {
        ctx = surface(w, h)
        const scale = Math.max(w / width, h / height)
        const scaledWidth = width * scale
        const scaledHeight = height * scale
        ctx.drawImage(image, (w - scaledWidth) / 2, (h - scaledHeight) / 2, scaledWidth, scaledHeight)
        return png(ctx)
      }
      if (options.lock) {
        const ratio = Math.min(w / width, h / height)
        ctx = surface(width * ratio, height * ratio)
      } else ctx = surface(w, h)
      ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height)
    } else if (mode === 'crop') {
      const w = width * options.w / 100
      const h = height * options.h / 100
      const rotate = Number(options.rotate)
      ctx = rotate % 180 ? surface(h, w) : surface(w, h)
      ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2)
      ctx.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1)
      ctx.rotate(rotate * Math.PI / 180)
      ctx.drawImage(image, width * options.x / 100, height * options.y / 100, w, h, -w / 2, -h / 2, w, h)
    } else {
      ctx = surface(width, height)
      ctx.drawImage(image, 0, 0)
      await mark(ctx, options)
    }
    return png(ctx)
  } finally {
    image.close()
  }
}
