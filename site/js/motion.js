// Motion test for the home page: clickable planets and sun, counting stats, shooting stars,
// cursor parallax, gentle section reveals, and a comet that marks where you are on the journey.
// Button glow and arrow nudge are CSS only. With reduced motion, only the quiet parts run:
// planets still link to their sections, stats show their final values, and the comet jumps
// between orbits instead of gliding.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const root = document.documentElement
  const svg = document.querySelector('.orrery')
  if (!svg) return
  if (!reduce) root.classList.add('motion')

  // 1 and 2. Planets fly to their sections; the sun speeds the system up for a moment.
  const stops = [
    { name: 'about', label: 'About', r: 60 },
    { name: 'experience', label: 'Experience', r: 100 },
    { name: 'projects', label: 'Projects', r: 145 },
    { name: 'contact', label: 'Contact', r: 195 },
  ]
  const targets = stops.map((s) => ({ ...s, el: svg.querySelector(`.orrery__planet--${s.name}`), pad: 16 }))
  const sun = { name: 'sun', label: 'Click to speed up', el: svg.querySelector('.orrery__sun'), pad: 10 }
  const all = [...targets, sun].filter((t) => t.el)
  const tip = document.createElement('div')
  tip.className = 'planet-tip'
  tip.setAttribute('aria-hidden', 'true')
  document.body.append(tip)

  const busy = 'a, button, input, textarea, select, label, summary, [tabindex], .card, .highlights-scroller, p, h1, h2, h3, li, dt, dd, img, .site-header'
  const hit = (x, y, target) => {
    if (target && target.closest && target.closest(busy)) return null
    for (const t of all) {
      const b = t.el.getBoundingClientRect()
      if (x >= b.left - t.pad && x <= b.right + t.pad && y >= b.top - t.pad && y <= b.bottom + t.pad) return t
    }
    return null
  }

  let over = null
  const setOver = (t, x, y) => {
    if (over && over !== t) over.el.classList.remove('is-hover')
    over = t
    document.body.classList.toggle('is-over-orrery', !!t)
    if (t) {
      t.el.classList.add('is-hover')
      tip.textContent = t === sun ? t.label : `Go to ${t.label}`
      tip.style.left = `${x + 14}px`
      tip.style.top = `${y + 14}px`
      tip.classList.add('is-shown')
    } else tip.classList.remove('is-shown')
  }

  const speedUp = () => {
    if (reduce) return
    const anims = document.getAnimations().filter((a) => a.animationName === 'orbit')
    const start = performance.now()
    const peak = 14
    const length = 2600
    const step = (now) => {
      const t = Math.min(1, (now - start) / length)
      const rate = 1 + (peak - 1) * (1 - t) ** 2
      anims.forEach((a) => { a.playbackRate = rate })
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  document.addEventListener('click', (e) => {
    const t = hit(e.clientX, e.clientY, e.target)
    if (!t) return
    if (t === sun) { speedUp(); return }
    const section = document.getElementById(t.name)
    if (section) {
      section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
      history.replaceState(null, '', `#${t.name}`)
    }
  })

  // 5. Cursor parallax on desktop, plus hover labels for the planets.
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  if (fine) {
    let px = 0
    let py = 0
    let queued = false
    let last = null
    document.addEventListener('pointermove', (e) => {
      last = e
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        if (!reduce) {
          px = (last.clientX / innerWidth) * 2 - 1
          py = (last.clientY / innerHeight) * 2 - 1
          root.style.setProperty('--px', (-px).toFixed(3))
          root.style.setProperty('--py', (-py).toFixed(3))
        }
        setOver(hit(last.clientX, last.clientY, last.target), last.clientX, last.clientY)
      })
    }, { passive: true })
    document.addEventListener('pointerleave', () => setOver(null))
    addEventListener('scroll', () => setOver(null), { passive: true })
  }

  // 8. The comet: a "you are here" marker that rides out from the sun, orbit to orbit, as you scroll.
  const ns = 'http://www.w3.org/2000/svg'
  const plane = svg.querySelector('.orrery__zoom > g')
  const comet = document.createElementNS(ns, 'g')
  comet.setAttribute('class', 'orrery__comet')
  const tail = document.createElementNS(ns, 'polyline')
  tail.setAttribute('class', 'orrery__comet-tail')
  const glow = document.createElementNS(ns, 'circle')
  glow.setAttribute('class', 'orrery__comet-glow')
  glow.setAttribute('r', '6')
  const head = document.createElementNS(ns, 'circle')
  head.setAttribute('class', 'orrery__comet-head')
  head.setAttribute('r', '2.5')
  comet.append(tail, glow, head)
  plane.append(comet)

  const sections = [document.querySelector('.hero'), ...stops.map((s) => document.getElementById(s.name))]
  const radii = [28, ...stops.map((s) => s.r)]
  const place = () => {
    const mid = scrollY + innerHeight / 2
    const centres = sections.map((el) => (el ? el.offsetTop + el.offsetHeight / 2 : 0))
    let i = 0
    while (i < centres.length - 1 && mid > centres[i + 1]) i++
    const span = (centres[i + 1] ?? centres[i]) - centres[i]
    const f = span > 0 ? Math.max(0, Math.min(1, (mid - centres[i]) / span)) : 0
    let r
    let deg
    if (reduce) {
      const n = f > 0.5 ? Math.min(i + 1, radii.length - 1) : i
      r = radii[n]
      deg = -40 - n * 70
    } else {
      const ease = f * f * (3 - 2 * f)
      r = radii[i] + ((radii[i + 1] ?? radii[i]) - radii[i]) * ease
      deg = -40 - (i + f) * 150
    }
    const at = (d, rad) => {
      const a = (d * Math.PI) / 180
      return [rad * Math.cos(a), rad * Math.sin(a)]
    }
    const [x, y] = at(deg, r)
    head.setAttribute('cx', x.toFixed(2))
    head.setAttribute('cy', y.toFixed(2))
    glow.setAttribute('cx', x.toFixed(2))
    glow.setAttribute('cy', y.toFixed(2))
    const pts = []
    for (let k = 0; k <= 16; k++) pts.push(at(deg + k * 2.5, r).map((v) => v.toFixed(2)).join(','))
    tail.setAttribute('points', pts.join(' '))
  }
  let cq = false
  addEventListener('scroll', () => { if (!cq) { cq = true; requestAnimationFrame(() => { cq = false; place() }) } }, { passive: true })
  addEventListener('resize', place, { passive: true })
  addEventListener('load', place)
  place()

  // 3. Stats count up as they come into view.
  const stats = document.querySelectorAll('.highlights dt')
  // Count every stat in a row together once the row is on screen, so cards that start
  // off to the side of the scrolling row still finish at their real values.
  const countIn = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      countIn.unobserve(e.target)
      const start = performance.now()
      const nums = [...e.target.querySelectorAll('[data-count]')]
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1400)
        for (const shown of nums) shown.textContent = Math.round(Number(shown.dataset.count) * (1 - (1 - t) ** 3))
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  }, { threshold: 0.3 })
  if (!reduce) {
    document.querySelectorAll('.highlights').forEach((row) => countIn.observe(row))
    stats.forEach((dt) => {
      const text = dt.textContent.trim()
      const m = text.match(/^(\D*)(\d+)(.*)$/)
      if (!m) return
      dt.textContent = ''
      const live = document.createElement('span')
      live.setAttribute('aria-hidden', 'true')
      live.append(m[1])
      const num = document.createElement('span')
      num.dataset.count = m[2]
      num.textContent = '0'
      live.append(num, m[3])
      const said = document.createElement('span')
      said.className = 'visually-hidden'
      said.textContent = text
      dt.append(live, said)
    })
  }

  if (reduce) return

  // 6. Sections reveal gently as you reach them.
  const reveal = document.querySelectorAll('.stop .stop__panel > :not(.card-grid), .stop .card-grid > *')
  const showIn = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); showIn.unobserve(e.target) }
    }
  }, { rootMargin: '0px 0px -10% 0px' })
  reveal.forEach((el) => { el.classList.add('reveal'); showIn.observe(el) })

  // 4. An occasional shooting star.
  const sky = document.createElement('div')
  sky.className = 'sky'
  sky.setAttribute('aria-hidden', 'true')
  document.body.prepend(sky)
  const shoot = () => {
    if (!document.hidden) {
      const m = document.createElement('span')
      m.className = 'meteor'
      m.style.setProperty('--x', `${30 + Math.random() * 65}%`)
      m.style.setProperty('--y', `${Math.random() * 40}%`)
      m.style.setProperty('--angle', '-24deg')
      m.style.setProperty('--travel', `${25 + Math.random() * 20}vw`)
      m.addEventListener('animationend', () => m.remove())
      sky.append(m)
    }
    setTimeout(shoot, 6000 + Math.random() * 9000)
  }
  setTimeout(shoot, 2500)
})()

// The stats row fades at its right edge while there are more cards to scroll to.
document.querySelectorAll('.highlights-scroller').forEach((el) => {
  const check = () => el.classList.toggle('is-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  el.addEventListener('scroll', check, { passive: true })
  addEventListener('resize', check, { passive: true })
  check()
})
