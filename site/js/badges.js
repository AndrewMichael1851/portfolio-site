// Badge options: planets drift along the horizon arc, and moons circle their planets.
// Nothing moves when the device asks for reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const onArc = (t) => [2 * (1 - t) * t * 150 + t * t * 300, (1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * -6 + t * t * 34]
  const drifters = [...document.querySelectorAll('[data-drift]')].map((el) => {
    const [t0, amp, period] = el.dataset.drift.split(' ').map(Number)
    return { el, t0, amp, period }
  })
  const moons = [...document.querySelectorAll('[data-moon]')].map((el) => {
    const [rx, ry, period, phase] = el.dataset.moon.split(' ').map(Number)
    return { el, rx, ry, period, phase }
  })
  const tick = (now) => {
    const s = now / 1000
    for (const d of drifters) {
      const [x, y] = onArc(d.t0 + d.amp * Math.sin((s / d.period) * Math.PI * 2))
      d.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
    }
    for (const m of moons) {
      const a = (s / m.period + m.phase) * Math.PI * 2
      m.el.setAttribute('cx', (m.rx * Math.cos(a)).toFixed(2))
      m.el.setAttribute('cy', (m.ry * Math.sin(a)).toFixed(2))
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
})()
