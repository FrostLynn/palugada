import './language.js'

const theme = document.querySelector('#theme')

function applyTheme(dark) {
  document.body.classList.toggle('dark', dark)
  theme.setAttribute('aria-pressed', String(dark))
}

function restoreTheme() {
  try {
    applyTheme(localStorage.getItem('theme') === 'dark')
  } catch {
    // Browsers can disable storage. Keep the current page usable.
  }
}

restoreTheme()
window.addEventListener('pageshow', restoreTheme)
theme.onclick = () => {
  const dark = !document.body.classList.contains('dark')
  applyTheme(dark)
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    // The preference only applies to this page when storage is disabled.
  }
}

document.querySelector('#help').onclick = () => document.querySelector('dialog').showModal()
