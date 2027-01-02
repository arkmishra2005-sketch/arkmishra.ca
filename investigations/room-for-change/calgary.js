(() => {
  const study = document.getElementById('research')
  const atlas = study.querySelector('.atlas')
  const canvas = atlas.querySelector('.map-canvas')
  const note = atlas.querySelector('#building-note')
  const locations = [...atlas.querySelectorAll('[data-pin]')]
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = window.matchMedia('(max-width: 860px)')

  function select(button) {
    const key = button.dataset.pin
    for (const other of locations) other.setAttribute('aria-pressed', String(other.dataset.pin === key))
    for (const entry of note.children) entry.hidden = entry.id !== 'building-' + key
    const fromList = button.classList.contains('site-row')
    if (mobile.matches && fromList && canvas.getBoundingClientRect().top < 0) {
      const target = locations.find(b => b.dataset.pin === key && b.classList.contains('pin'))
      target.focus({ preventScroll: true })
      const above = canvas.getBoundingClientRect().top
      const below = note.getBoundingClientRect().bottom
      const delta = below - above < innerHeight - 40 ? above - 16 : below - innerHeight + 16
      window.scrollBy({ top: delta, behavior: motion.matches ? 'instant' : 'smooth' })
    } else if (note.getBoundingClientRect().bottom > innerHeight && canvas.getBoundingClientRect().height + note.offsetHeight + 70 < innerHeight) {
      note.scrollIntoView({block: 'nearest', behavior: motion.matches ? 'instant' : 'smooth'})
    }
  }
  for (const button of locations) {
    button.addEventListener('click', () => select(button))
    button.addEventListener('keydown', event => {
      const direction = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key]
      if (!direction) return
      event.preventDefault()
      const group = locations.filter(b => b.className.split(' ')[0] === button.className.split(' ')[0])
      const next = group[(group.indexOf(button) + direction + group.length) % group.length]
      next.focus({ preventScroll: true })
      select(next)
    })
  }
  for (const controls of study.querySelectorAll('.toggle')) {
    const figure = controls.closest('figure')
    const buttons = controls.querySelectorAll('button')
    for (const button of buttons) {
      button.addEventListener('click', () => {
        figure.dataset.mode = button.dataset.mode
        for (const other of buttons) other.setAttribute('aria-pressed', String(button === other))
        const title = figure.querySelector('svg title')
        if (!title.dataset.original) title.dataset.original = title.textContent
        title.textContent = {
          office: 'An open office with desks sharing a continuous window wall.',
          surface: 'A solid concrete floor with a proposed opening marked on the surface. Internal cables are concealed.'
        }[button.dataset.mode] || title.dataset.original
      })
    }
    controls.hidden = false
  }
})()
