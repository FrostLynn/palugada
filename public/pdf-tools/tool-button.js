export function toolButton(label, format) {
  const button = document.createElement('button')
  button.style.setProperty('--tab', format.color)
  const symbol = format.images
    ? '<circle cx="11" cy="16" r="2"/><path d="M4 29l8-7 4 3 6-6 6 7"/>'
    : format.symbol ?? `<text x="16" y="28" text-anchor="middle" fill="black" stroke="none" font-size="16">${format.letter}</text>`
  button.innerHTML = `<svg viewBox="0 0 32 38" aria-hidden="true">
    <path fill="white" d="M4 2h15l9 9v25H4Z"/><path fill="${format.color}" d="M19 2v9h9"/> ${symbol}
    </svg>${label}
    <svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12l4 4 8-8"/></svg>`
  return button
}
