// Badge option E: planets slowly circle their sun. Skipped with reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const planets = [...document.querySelectorAll('[data-orbit]')].map((el) => {
    const [rx, ry, period, phase] = el.dataset.orbit.split(' ').map(Number)
    return { el, rx, ry, period, phase }
  })
  const tick = (now) => {
    for (const p of planets) {
      const a = (now / 1000 / p.period + p.phase) * Math.PI * 2
      p.el.setAttribute('cx', (p.rx * Math.cos(a)).toFixed(2))
      p.el.setAttribute('cy', (p.ry * Math.sin(a)).toFixed(2))
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})()
