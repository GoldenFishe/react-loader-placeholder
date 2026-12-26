const notice = document.getElementById('notice')
let timer
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy)
    try {
      await navigator.clipboard.writeText(source.textContent)
      notice.textContent = button.dataset.copy === 'install' ? 'Install command copied' : 'Code copied'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(source)
      notice.textContent = 'Text selected. Use your copy shortcut.'
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      notice.textContent = ''
    }, 2400)
  })
}
