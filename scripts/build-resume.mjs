// Rebuilds site/andrew-michael-resume.pdf from the Experience page's print styles.
// Run after editing site/experience/index.html: npm run resume (needs Playwright and Chromium).
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const root = new URL('../site/', import.meta.url).pathname
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp' }
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (p.endsWith('/')) p += 'index.html'
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(join(root, p))) }
  catch { res.writeHead(404); res.end() }
}).listen(0)
const { port } = server.address()
const browser = await chromium.launch()
const page = await browser.newPage()
await page.emulateMedia({ media: 'print', colorScheme: 'light' })
await page.goto(`http://localhost:${port}/experience/`)
await page.pdf({ path: join(root, 'andrew-michael-resume.pdf'), format: 'Letter', margin: { top: '0.6in', bottom: '0.6in', left: '0.7in', right: '0.7in' } })
await browser.close(); server.close()
console.log('Wrote site/andrew-michael-resume.pdf')
