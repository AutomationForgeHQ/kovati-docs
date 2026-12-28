#!/usr/bin/env node
/**
 * Check, in the exported site, that every page opens inside its own line.
 *
 * The theme picks the sidebar by looking for the page in every tree and taking
 * the first that has it. Every family's sidebar links to Automation Forge, so
 * for a while the page about keys opened with TerrainForge's sidebar, under
 * the label "TerrainForge". Nothing was broken, so no link check could see it.
 *
 * For every page under `/docs/<line>/` this compares three things with the
 * address: the label above the title, the first link of the sidebar, and the
 * previous and next cards.
 *
 * It also checks every address in `data/lines.json`. A family with a start page
 * of its own does not draw its steps, but the llms files still do.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = (process.argv[2] ? [resolve(process.argv[2])] : [join(root, 'out'), join(root, '.next-verify')]).find((d) =>
  existsSync(join(d, 'index.html')),
)
if (!out) {
  console.error('No exported site found. Run `npm run build` (or `npm run verify`) first.')
  process.exit(1)
}

const data = JSON.parse(readFileSync(join(root, 'data', 'lines.json'), 'utf8'))
const lines = new Map([data.top, ...data.families, ...data.more].map((l) => [l.id, l.name]))
const wrong = []
let checked = 0

const text = (html) => html.replace(/<[^>]*>/g, '').trim()
const between = (html, from, to) => {
  const a = html.indexOf(from)
  return a < 0 ? '' : html.slice(a, html.indexOf(to, a))
}

function visit(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, e.name)
    if (e.isDirectory()) visit(path)
    else if (e.name === 'index.html') look(path)
  }
}

function look(file) {
  const url = '/' + relative(out, dirname(file)).replaceAll('\\', '/')
  const [, , id, ...rest] = url.split('/')
  if (!lines.has(id)) return
  const html = readFileSync(file, 'utf8')
  if (html.includes('name="kovati-moved"')) return
  checked++
  const own = (href) => href === `/docs/${id}/` || href.startsWith(`/docs/${id}/`)

  const side = between(html, 'id="nd-sidebar"', '</aside>')
  const first = [...side.matchAll(/href="(\/docs\/[^"#]*)"/g)].map((m) => m[1])[0]
  if (!first) wrong.push(`${url} has no sidebar`)
  else if (!own(first)) wrong.push(`${url} has the sidebar that starts with ${first}`)

  const article = html.slice(html.indexOf('id="nd-page"'))
  if (rest.length) {
    const label = text(article.slice(article.indexOf('>') + 1, article.indexOf('<h1')))
    if (!label.startsWith(lines.get(id))) wrong.push(`${url} is labelled "${label.slice(0, 60)}", not "${lines.get(id)}"`)
  }
  const near = [...between(article, 'kv-near', '</article>').matchAll(/href="([^"]*)"/g)].map((m) => m[1])
  if (!near.length) wrong.push(`${url} has no previous or next page`)
  for (const href of near) if (!own(href)) wrong.push(`${url} has ${href} as its previous or next page`)
}
visit(join(out, 'docs'))

/* ------------------------------------------------------ data/lines.json */

const pages = new Map()
function has(href) {
  const [path, id] = href.split('#')
  const file = join(out, path, 'index.html')
  if (!pages.has(file)) pages.set(file, existsSync(file) ? readFileSync(file, 'utf8') : '')
  const html = pages.get(file)
  return html && !html.includes('name="kovati-moved"') && (!id || html.includes(` id="${id}"`))
}
const seen = new Set()
JSON.stringify(data, (_k, v) => {
  if (typeof v === 'string' && v.startsWith('/docs') && !seen.has(v)) {
    seen.add(v)
    if (!has(v)) wrong.push(`data/lines.json leads to ${v}, which is not there`)
  }
  return v
})

if (wrong.length) {
  console.error(`${wrong.length} problem(s) with the product lines:\n`)
  for (const w of wrong) console.error(`  ${w}`)
  process.exit(1)
}
console.log(`${checked} pages open in their own line, and ${seen.size} addresses in data/lines.json exist.`)
