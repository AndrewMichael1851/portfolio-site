// Identity ideas preview: moons orbit, and the page transition demo plays on request.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const moons = [...document.querySelectorAll('[data-moon]')].map((el) => {
    const [rx, ry, period, phase] = el.dataset.moon.split(' ').map(Number)
    return { el, rx, ry, period, phase }
  })
  const place = (s) => {
    for (const m of moons) {
      const a = (s / m.period + m.phase) * Math.PI * 2
      m.el.setAttribute('cx', (m.rx * Math.cos(a)).toFixed(2))
      m.el.setAttribute('cy', (m.ry * Math.sin(a)).toFixed(2))
    }
  }
  place(0)
  if (!reduce) {
    const tick = (now) => { place(now / 1000); requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
  }
  const warp = document.querySelector('[data-warp]')
  const play = document.querySelector('[data-warp-play]')
  const label = document.querySelector('[data-warp-label]')
  const pages = ['Home', 'AI in marketing', 'Design system', 'Experience']
  let i = 0
  if (warp && play) {
    play.addEventListener('click', () => {
      warp.classList.add('is-warping')
      setTimeout(() => {
        i = (i + 1) % pages.length
        label.textContent = pages[i]
        warp.classList.remove('is-warping')
      }, reduce ? 250 : 800)
    })
  }
})()
