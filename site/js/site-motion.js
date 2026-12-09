// Site-wide motion: the logo's orange dot takes one lap around the "A" when a page opens
// and when you point at the logo, and internal links leave with a quick zoom through the stars.
// Both are skipped when the device asks for reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // The logo orbit.
  const logo = document.querySelector('.site-header__name')
  const dot = logo && logo.querySelector('.logo__dot')
  if (dot) {
    const cx = 250
    const cy = 240
    const r = Math.hypot(361 - cx, 127 - cy)
    const rest = Math.atan2(127 - cy, 361 - cx)
    let running = false
    const lap = () => {
      if (running) return
      running = true
      const start = performance.now()
      const length = 1800
      const step = (now) => {
        const t = Math.min(1, (now - start) / length)
        const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
        const a = rest + eased * Math.PI * 2
        dot.setAttribute('cx', (cx + r * Math.cos(a)).toFixed(1))
        dot.setAttribute('cy', (cy + r * Math.sin(a)).toFixed(1))
        if (t < 1) requestAnimationFrame(step)
        else running = false
      }
      requestAnimationFrame(step)
    }
    setTimeout(lap, 400)
    logo.addEventListener('mouseenter', lap)
    logo.addEventListener('focus', lap)
  }

  // The page warp.
  const ns = 'http://www.w3.org/2000/svg'
  const warp = document.createElement('div')
  warp.className = 'warp'
  warp.setAttribute('aria-hidden', 'true')
  const stars = document.createElementNS(ns, 'svg')
  stars.setAttribute('class', 'warp__stars')
  stars.setAttribute('viewBox', '-300 -150 600 300')
  stars.setAttribute('preserveAspectRatio', 'xMidYMid slice')
  for (let i = 0; i < 90; i++) {
    const c = document.createElementNS(ns, 'circle')
    c.setAttribute('cx', String(((i * 137) % 600) - 300))
    c.setAttribute('cy', String(((i * 71) % 300) - 150))
    c.setAttribute('r', String(0.5 + (i % 3) * 0.45))
    stars.append(c)
  }
  warp.append(stars)
  document.body.append(warp)

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target.closest && e.target.closest('a[href]')
    if (!a || a.target || a.hasAttribute('download')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    if (url.pathname === location.pathname && url.search === location.search) return // same page, e.g. #projects
    e.preventDefault()
    warp.classList.add('is-on')
    setTimeout(() => { location.href = url.href }, 380)
  })
  // Coming back with the back button restores the page from memory: clear the warp.
  addEventListener('pageshow', () => warp.classList.remove('is-on'))
})()
