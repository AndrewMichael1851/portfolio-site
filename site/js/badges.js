// Project card badges: each planet rides the horizon arc from left to right, slips off the
// right edge, and comes back from the left after a short pause. Its moon keeps circling it.
// With reduced motion, everything stays where the page draws it.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const travel = 22 // seconds to cross the arc
  const pause = 1.6 // seconds out of view before it reappears
  const from = -0.08 // start just past the left edge
  const to = 1.08 // finish just past the right edge
  const onArc = (t) => [2 * (1 - t) * t * 150 + t * t * 300, (1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * -6 + t * t * 34]
  const planets = [...document.querySelectorAll('[data-travel]')].map((el) => {
    const t0 = Number(el.dataset.travel)
    return { el, offset: ((t0 - from) / (to - from)) * travel }
  })
  const moons = [...document.querySelectorAll('[data-moon]')].map((el) => {
    const [rx, ry, period, phase] = el.dataset.moon.split(' ').map(Number)
    return { el, rx, ry, period, phase }
  })
  const start = performance.now()
  const tick = (now) => {
    const s = (now - start) / 1000
    for (const p of planets) {
      const c = (s + p.offset) % (travel + pause)
      const t = c < travel ? from + (to - from) * (c / travel) : to + 1
      const [x, y] = onArc(t)
      p.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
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
