// Home page journey: drives the background orrery from the scroll position,
// and marks which stop (section) is in view so its orbit lights up.
// Without this script the page still reads top to bottom; with reduced motion
// the CSS ignores the zoom and turn, and only the highlight changes.
(() => {
  const root = document.documentElement
  let queued = false
  const update = () => {
    const max = root.scrollHeight - innerHeight
    root.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : '1')
    queued = false
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update) } }, { passive: true })
  addEventListener('resize', update, { passive: true })
  update()

  const links = document.querySelectorAll('[data-stop-link]')
  const setStop = (name) => {
    if (name) document.body.dataset.stop = name
    else delete document.body.dataset.stop
    links.forEach((a) => {
      if (a.dataset.stopLink === name) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) setStop(e.target.dataset.stop)
      else if (document.body.dataset.stop === e.target.dataset.stop) setStop(null)
    }
  }, { rootMargin: '-45% 0px -45% 0px' })
  document.querySelectorAll('section[data-stop]').forEach((s) => seen.observe(s))
})()
