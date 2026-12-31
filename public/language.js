import { english } from './english.js'

const picker = document.createElement('div')
picker.className = 'language-picker'
picker.translate = false
const switcher = document.createElement('select')
switcher.id = 'language'
for (const [code, name] of [['id', 'Bahasa Indonesia'], ['en', 'English']]) {
  const option = new Option(name, code)
  option.lang = code
  switcher.add(option)
}
const caption = document.createElement('span')
caption.setAttribute('aria-hidden', 'true')
picker.append(switcher, caption)
document.querySelector('#theme').before(picker)

const dynamic = [
  [/^Seret & lepas file gambar di sini$/, 'Drag & drop images here'],
  [/^Seret & lepas file (Word|PPT|Excel) di sini$/, 'Drag & drop a $1 file here'],
  [/^(.+ • +)Maks\. 25 MB$/, '$1Max. 25 MB'],
  [/^(\d+) gambar dipilih$/, '$1 images selected'],
  [/^Memproses halaman (\d+)…$/, 'Processing page $1…'],
  [/^Memproses (\d+ \/ \d+)…$/, 'Processing $1…'],
  [/^(.+ KB) · Siap diunduh$/, '$1 · Ready to download'],
  [/^(\d+) area di halaman ini · (\d+) total$/, 'Selections on this page: $1 · Total: $2'],
  [/^Gagal memproses (.+)\. Periksa gambar lalu coba lagi\.$/, 'Could not process $1. Check the image and try again.'],
  [/^Periksa nomor halaman dan judul pada baris “(.+)”\.$/, 'Check the page number and title on line “$1”.'],
  [/^OCR gagal pada halaman (\d+)\.$/, 'OCR failed on page $1.'],
  [/^Hasil (.+)$/, 'Result: $1'],
  [/^(.+) · Hal\. (\d+)$/, '$1 · Page $2']
]

function translate(text) {
  if (Object.hasOwn(english, text)) return english[text]
  for (const [pattern, replacement] of dynamic) {
    if (pattern.test(text)) return text.replace(pattern, replacement)
  }
  return text
}

export function t(text) {
  return document.documentElement.lang === 'en' ? translate(text) : text
}

// Keep the original UI copy per node so changing languages preserves live form state.
const originals = new WeakMap()
function localize(element) {
  if (element.closest('svg,script,style,[translate=no],#order,#source')) return
  if (element.matches('[data-editor=form] label')) {
    const placeholder = element.querySelector('option[value=""]')
    if (placeholder?.firstChild) update(placeholder.firstChild)
    return
  }
  for (const attr of ['aria-label', 'placeholder', 'alt']) {
    const node = element.getAttributeNode(attr)
    if (node) update(node)
  }
  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) update(node)
    else if (node.nodeType === Node.ELEMENT_NODE) localize(node)
  }
}

function update(node) {
  const source = originals.get(node) ?? node.nodeValue
  const key = source.trim()
  if (!key) return
  const translated = node.parentElement?.id === 'pdf-filenames' && document.documentElement.lang === 'en'
    ? key.replace(/(\d+) hal\.\)/g, '$1 pp.)') : t(key)
  const value = translated === key ? source : source.replace(key, () => translated)
  if (value === node.nodeValue) return
  originals.set(node, source)
  node.nodeValue = value
}

function applyLanguage(language) {
  document.documentElement.lang = language
  switcher.value = language
  switcher.setAttribute('aria-label', language === 'en' ? 'Language' : 'Bahasa')
  caption.textContent = language.toUpperCase()
  localize(document.querySelector('title'))
  localize(document.body)
}

function restore() {
  try {
    applyLanguage(localStorage.getItem('language') === 'en' ? 'en' : 'id')
  } catch {
    applyLanguage(document.documentElement.lang)
  }
}

switcher.onchange = () => {
  const language = switcher.value
  applyLanguage(language)
  try {
    localStorage.setItem('language', language)
  } catch {
    // The active page can still switch languages with storage disabled.
  }
}
restore()
window.addEventListener('pageshow', restore)

new MutationObserver(records => {
  if (document.documentElement.lang !== 'en') return
  const parents = new Set()
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (node.isConnected) parents.add(node.nodeType === Node.TEXT_NODE ? record.target : node)
    }
  }
  for (const element of parents) localize(element)
}).observe(document.body, { childList: true, subtree: true })
