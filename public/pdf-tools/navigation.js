const office = document.querySelector('#office-panel')
const workspace = document.querySelector('#pdf-workspace')
const toPdf = document.querySelector('#to-pdf')
const groups = [...document.querySelectorAll('[data-group]')]
let loading
let requested

toPdf.onclick = () => {
  requested = null
  office.hidden = false
  workspace.hidden = true
  toPdf.setAttribute('aria-pressed', 'true')
  groups.forEach(button => button.setAttribute('aria-pressed', 'false'))
}

for (const button of groups) {
  button.addEventListener('click', async () => {
    const group = button.dataset.group
    requested = group
    office.hidden = true
    workspace.hidden = false
    toPdf.setAttribute('aria-pressed', 'false')
    try {
      loading ??= import('./workspace.js').then(module => {
        module.setMode('merge')
        return module
      })
      const module = await loading
      if (requested === group) module.selectGroup(group)
      else if (requested === null) toPdf.onclick()
    } catch {
      loading = null
      document.querySelector('#pdf-status').textContent = 'Alat gagal dimuat. Coba klik menu lagi.'
    }
  })
}
