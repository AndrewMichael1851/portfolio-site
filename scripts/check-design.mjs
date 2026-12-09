// Design-system check (run by `npm run build` and CI). Every colour, type size, space, corner and
// shadow must come from site/css/tokens.css. Fails with file:line when a stylesheet or page adds its own.
// Adapted from the AEC Showbook repo.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../site/', import.meta.url).pathname
const files = []
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(css|html)$/.test(e.name) && !p.endsWith('css/tokens.css')) files.push(p)
  }
}
walk(root)

const colour = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\(|\b(white|black)\b/
// A raw length is a number with a unit that isn't inside var()/env()/calc().
const rawLength = /(^|[\s(,])-?\d*\.?\d+(px|rem|em)\b/
const stripVars = (v) => v.replace(/(var|env)\([^)]*\)/g, '')
const rules = [
  { prop: /^(color|background|background-color|border-color|outline-color|fill|stroke)$/, bad: (v) => colour.test(v), why: 'colour not from tokens' },
  { prop: /^(border|border-(top|bottom|left|right)|outline|box-shadow)$/, bad: (v) => colour.test(v), why: 'colour not from tokens' },
  { prop: /^font-size$/, bad: (v) => !/^var\(--fs-[0-9a-z]+\)$|^inherit$|^100%$/.test(v), why: 'font size not one of the 6 type steps' },
  { prop: /^font-weight$/, bad: (v) => !/^var\(--fw-[a-z]+\)$|^inherit$/.test(v), why: 'font weight not from tokens' },
  { prop: /^line-height$/, bad: (v) => !/^var\(--lh-[a-z]+\)$|^inherit$/.test(v), why: 'line height not from tokens' },
  { prop: /^(margin|padding|gap|row-gap|column-gap|top|left|right|bottom)(-(top|bottom|left|right|inline|block))?$/, bad: (v) => rawLength.test(stripVars(v)), why: 'spacing not from --s1..--s6' },
  { prop: /^border-radius$/, bad: (v) => !/^(0|50%|var\(--r-[a-z]+\)|inherit)$/.test(v), why: 'corner not from --r-control/--r-card' },
  { prop: /^box-shadow$/, bad: (v) => !/^(none|var\(--shadow(-glow)?\))$/.test(v), why: 'shadow other than --shadow or --shadow-glow' },
]

const problems = []
const checkCss = (css, rel, lineOffset = 0) => {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
  const decl = /([a-z-]+)\s*:\s*([^;{}]+)[;}]/g
  let m
  while ((m = decl.exec(clean))) {
    const [, prop, value] = m
    const v = value.trim()
    for (const r of rules) {
      if (r.prop.test(prop) && r.bad(v)) {
        const line = lineOffset + clean.slice(0, m.index).split('\n').length
        problems.push(`${rel}:${line}  ${prop}: ${v}  (${r.why})`)
      }
    }
  }
}

for (const f of files) {
  const text = readFileSync(f, 'utf8')
  const rel = f.slice(root.length)
  if (f.endsWith('.css')) {
    checkCss(text, rel)
  } else {
    // Pages: no inline styles or <style> blocks; use classes from components.css.
    text.split('\n').forEach((l, i) => {
      if (/\sstyle\s*=/.test(l)) problems.push(`${rel}:${i + 1}  inline style (use a class from components.css)`)
      if (/<style[\s>]/i.test(l)) problems.push(`${rel}:${i + 1}  <style> block (put styles in components.css)`)
    })
  }
}

if (problems.length) {
  console.error(`Design check: ${problems.length} value(s) outside the design system:\n  ` + problems.join('\n  '))
  process.exit(1)
}
console.log(`Design check: ${files.length} files use only design tokens.`)
