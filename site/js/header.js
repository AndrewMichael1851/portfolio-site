// The header slides away while you scroll down and comes back as soon as you scroll up,
// so the menu is always one small scroll away.
(() => {
  const header = document.querySelector('.site-header')
  if (!header) return
  let last = scrollY
  let queued = false
  const update = () => {
    queued = false
    const y = scrollY
    const delta = y - last
    if (y <= header.offsetHeight) header.classList.remove('is-hidden')
    else if (delta > 6) header.classList.add('is-hidden')
    else if (delta < -6) header.classList.remove('is-hidden')
    if (Math.abs(delta) > 6 || y <= header.offsetHeight) last = y
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update) } }, { passive: true })
})()
