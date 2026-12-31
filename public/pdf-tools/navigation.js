const office = document.querySelector('#office-panel')
const workspace = document.querySelector('#pdf-workspace')
const toPdf = document.querySelector('#to-pdf')
const groups = [...document.querySelectorAll('[data-group]')]
let loading

toPdf.onclick = () => {
  office.hidden = false
  workspace.hidden = true
  toPdf.setAttribute('aria-pressed', 'true')
  groups.forEach(button => button.setAttribute('aria-pressed', 'false'))
}

for (const button of groups) {
  button.addEventListener('click', async () => {
    office.hidden = true
    workspace.hidden = false
    toPdf.setAttribute('aria-pressed', 'false')
    try {
      if (!loading) {
        loading = import('./workspace.js')
        await loading
        if (button.dataset.group === 'export') button.onclick()
      }
    } catch {
      loading = null
      document.querySelector('#pdf-status').textContent = 'Alat gagal dimuat. Coba klik menu lagi.'
    }
  })
}
