#!/usr/bin/env node
/**
 * Move the plugin families out of Automation Forge into lines of their own, and
 * rewrite every link that pointed at the old place.
 *
 *   node tools/move-lines.mjs                 do the move (safe to run again)
 *   node tools/move-lines.mjs --check         change nothing; fail if an old path is left
 *   node tools/move-lines.mjs --take <ref>    replace content/docs/terrainforge with the
 *                                             TerrainForge folder of <ref>, keep the moved
 *                                             sections of both sides, then do the move and
 *                                             point data/lines.json at the new pages
 *
 * Why it is a script and not one commit: other branches still write pages at
 * the old place (`content/docs/automation-forge/terrainforge`). After such a
 * branch is merged, run this again and the new pages end up where they belong,
 * with their links. Running it twice changes nothing.
 *
 * What it does, per family:
 *   automation-forge/<family>/...        -> <family>/...
 *   index                                -> overview, when the family has no overview yet
 *   toolset                              -> agent-tools
 *   automation-forge/surfaceforge        -> surfaceforge/overview
 *   automation-forge/montageforge        -> motionforge/montageforge
 * It then finishes each family's meta.json, rewrites links and file paths, and
 * adds a redirect for every page that is on origin/main today.
 *
 * It never edits generated changelogs, and it never writes prose.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pageUrl } from './lib/pages.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const docs = join(root, 'content', 'docs')
const at = (...p) => join(root, ...p)
const read = (f) => readFileSync(f, 'utf8')
const json = (f) => JSON.parse(read(f))
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 })
const args = process.argv.slice(2)
const check = args.includes('--check')
const take = args.includes('--take') ? args[args.indexOf('--take') + 1] : null

const lines = json(at('data', 'lines.json'))
const families = lines.families.map((f) => f.id)
const OLD = 'automation-forge'

/** Single pages that become part of a family. */
const SINGLE = { surfaceforge: 'surfaceforge/overview', montageforge: 'motionforge/montageforge' }

function walk(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )
}

/** `git mv` when git knows the file, so that a later merge follows the rename. */
function move(from, to) {
  if (existsSync(to)) throw new Error(`Both ${relative(root, from)} and ${relative(root, to)} exist. Keep one, then run this again.`)
  mkdirSync(dirname(to), { recursive: true })
  const tracked = git('ls-files', '--', relative(root, from).replaceAll('\\', '/')).trim()
  if (tracked) git('mv', '--', relative(root, from), relative(root, to))
  else renameSync(from, to)
}

function removeEmpty(dir) {
  if (!existsSync(dir)) return
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) removeEmpty(join(dir, e.name))
  if (readdirSync(dir).length === 0) rmdirSync(dir)
}

/* ------------------------------------------------------------------ links */

const names = [...new Set([...families, ...Object.keys(SINGLE)])].join('|')

/**
 * `automation-forge/<family>[/page][#section]`, in an address or a file path.
 * A section of a family's old index page now lives on its overview.
 */
const PATH = new RegExp(`(?<![\\w-])${OLD}/(${names})(?![\\w-])((?:/(?:[\\w-]+|\\([\\w-]+\\)))*)(\\.mdx)?(/)?(#[\\w-]+)?`, 'g')
/** `'automation-forge', 'terrainforge'` in a join(). On one line only: a list in meta.json is not a path. */
const JOINED = new RegExp(`(['"])${OLD}\\1,[ \\t]*(['"])(${names})\\2`, 'g')

const hasStartPage = (family) => {
  const f = join(docs, family, 'index.mdx')
  return existsSync(f) && read(f).includes('<LineStart')
}

function rewrite(text) {
  return text
    .replace(PATH, (_m, family, rest, ext = '', slash = '', hash = '') => {
      if (SINGLE[family]) {
        const to = family === 'surfaceforge' && !hash && !ext ? 'surfaceforge' : SINGLE[family]
        return `${to}${ext}${slash}${hash}`
      }
      let page = rest
      if (family !== 'terrainforge') page = page.replace(/^\/toolset$/, '/agent-tools')
      if (!page && hash && hasStartPage(family)) page = '/overview'
      return `${family}${page}${ext}${slash}${hash}`
    })
    .replace(JOINED, (_m, q, _q, family) => `${q}${family}${q}`)
}

/** Files that keep old addresses on purpose, or are generated. */
const KEEP = new Set(
  ['data/manifest.json', 'data/redirects.json', 'data/published-addresses.json', 'tools/move-lines.mjs', 'tools/redirects.mjs', 'firebase.json', 'tools/LINES.md'].map((f) => at(f)),
)
function linkFiles() {
  const roots = ['content', 'components', 'app', 'lib', 'data', 'tools'].flatMap((d) => walk(at(d)))
  const top = readdirSync(root).filter((f) => /\.(md|tsx|ts|mjs)$/.test(f)).map((f) => at(f))
  return [...roots, ...top].filter(
    (f) => /\.(mdx?|json|tsx?|mjs)$/.test(f) && !KEEP.has(f) && !f.startsWith(join(docs, 'releases')),
  )
}

/* ------------------------------------------------------------------- check */

if (check) {
  const left = linkFiles().filter((f) => rewrite(read(f)) !== read(f))
  const pages = families.flatMap((f) => walk(join(docs, OLD, f)))
  for (const s of Object.keys(SINGLE)) if (existsSync(join(docs, OLD, `${s}.mdx`))) pages.push(join(docs, OLD, `${s}.mdx`))
  for (const f of [...pages, ...left]) console.error(`  old path: ${relative(root, f)}`)
  if (pages.length || left.length) {
    console.error('Run `node tools/move-lines.mjs`.')
    process.exit(1)
  }

  // A page shows the first sidebar that has it, so a family's sidebar may lead
  // to its own pages and to Automation Forge, which comes first, and nowhere else.
  let lost = 0
  const order = json(join(docs, 'meta.json')).pages.filter((p) => p !== 'index')
  if (order[0] !== OLD) {
    console.error(`  content/docs/meta.json must have "${OLD}" before every family, or its pages open with a family's sidebar`)
    lost++
  }
  for (const f of families) {
    for (const file of walk(join(docs, f)).filter((x) => /[\\/]meta\.json$/.test(x))) {
      for (const p of json(file).pages ?? []) {
        const to = /\]\((\/docs\/([\w-]+)[^)]*)\)$/.exec(p)
        if (!to || to[2] === f || to[2] === OLD) continue
        console.error(`  ${relative(root, file)} links to ${to[1]}, so that page would open with the wrong sidebar`)
        lost++
      }
    }
  }
  if (lost) process.exit(1)
  console.log('No old family path is left, and every sidebar stays in its line.')
  process.exit(0)
}

/* -------------------------------------------------------------------- take */

if (take) {
  git('rev-parse', '--verify', `${take}^{commit}`)
  const mine = 'content/docs/terrainforge'
  const theirs = `content/docs/${OLD}/terrainforge`
  if (git('ls-files', '--', mine).trim()) git('rm', '-rqf', '--', mine)
  rmSync(at(mine), { recursive: true, force: true })
  if (git('ls-files', '--', theirs).trim()) git('rm', '-rqf', '--', theirs)
  rmSync(at(theirs), { recursive: true, force: true })
  git('checkout', take, '--', theirs)
  const file = 'data/moved-anchors.json'
  const at_ = (ref) => {
    try {
      return JSON.parse(git('show', `${ref}:${file}`))
    } catch {
      return {}
    }
  }
  writeFileSync(at(file), JSON.stringify({ ...at_('HEAD'), ...at_(take) }, null, 2) + '\n')
  console.log(`Took the TerrainForge pages of ${take}.`)
}

/* -------------------------------------------------------------------- move */

let moved = 0
for (const family of families) {
  const from = join(docs, OLD, family)
  const to = join(docs, family)
  const files = walk(from)
  const ownOverview = files.some((f) => /[\\/]overview\.mdx$/.test(f)) || walk(to).some((f) => /[\\/]overview\.mdx$/.test(f))
  for (const file of files) {
    let rel = relative(from, file).replaceAll('\\', '/')
    if (rel === 'index.mdx' && !ownOverview) rel = 'overview.mdx'
    if (rel === 'toolset.mdx' && family !== 'terrainforge') rel = 'agent-tools.mdx'
    move(file, join(to, rel))
    if (rel === 'overview.mdx' && /index\.mdx$/.test(file)) {
      // The start page has the family's name now, so this page says what it is.
      const page = join(to, rel)
      writeFileSync(page, read(page).replace(/^title: (\w+)\s*$/m, 'title: $1 overview'))
    }
    moved++
  }
  removeEmpty(from)
}
for (const [name, to] of Object.entries(SINGLE)) {
  const file = join(docs, OLD, `${name}.mdx`)
  if (!existsSync(file)) continue
  move(file, join(docs, `${to}.mdx`))
  moved++
}

/* ------------------------------------------- start page, news page, sidebar */

const LOOK_UP = '---Look something up---'
const HELP = [
  '---Automation Forge---',
  `[The hub](/docs/${OLD}/hub)`,
  `[Account](/docs/${OLD}/accounts)`,
  `[Keys and runners](/docs/${OLD}/keys)`,
  `[Install and sign-in problems](/docs/${OLD}/troubleshooting)`,
]

for (const f of lines.families) {
  const dir = join(docs, f.id)
  mkdirSync(dir, { recursive: true })

  const index = join(dir, 'index.mdx')
  if (!existsSync(index)) {
    writeFileSync(index, `---\ntitle: ${f.name}\ndescription: ${f.line}\nicon: House\n---\n\n<LineStart line="${f.id}" />\n`)
  }
  const news = join(dir, 'whats-new.mdx')
  if (!existsSync(news)) {
    writeFileSync(
      news,
      `---\ntitle: What is new\ndescription: Every ${f.name} plugin with its current version, and what was released last.\nicon: ScrollText\n---\n\n<LineNews line="${f.id}" />\n`,
    )
  }

  const metaFile = join(dir, 'meta.json')
  const meta = existsSync(metaFile) ? json(metaFile) : {}
  const pages = (meta.pages ?? []).map((p) => (p === 'toolset' ? 'agent-tools' : p))
  const own = pages.filter((p) => p !== 'index' && !HELP.includes(p))
  if (!own.includes('whats-new')) {
    // The last group may be about something else, for example AI agents.
    const last = own.findLast((p) => p.startsWith('---'))
    if (last && last !== LOOK_UP) own.push(LOOK_UP)
    own.push('whats-new')
  }
  const next = {
    title: f.name,
    description: f.line,
    icon: f.icon,
    root: true,
    pages: ['index', ...own, ...HELP],
  }
  const text = JSON.stringify(next, null, 2) + '\n'
  if (!existsSync(metaFile) || read(metaFile).replaceAll('\r\n', '\n') !== text) writeFileSync(metaFile, text)
}

// Automation Forge keeps its own pages and no family.
{
  const file = join(docs, OLD, 'meta.json')
  const meta = json(file)
  const gone = new Set([...families, ...Object.keys(SINGLE), '---The sets---'])
  const pages = meta.pages.filter((p) => !gone.has(p))
  if (pages.length !== meta.pages.length) writeFileSync(file, JSON.stringify({ ...meta, pages }, null, 2) + '\n')
}

// A family that has a page with its videos, or an install page, uses it.
{
  const file = at('data', 'lines.json')
  const now = json(file)
  for (const f of now.families) {
    const own = (name) => walk(join(docs, f.id)).some((p) => p === join(docs, f.id, `${name}.mdx`))
    if (own('videos')) {
      f.videosPage = `/docs/${f.id}/videos`
      delete f.videos
    }
    if (own('install') && f.install) f.install = `/docs/${f.id}/install`
  }
  const text = JSON.stringify(now, null, 2) + '\n'
  if (read(file).replaceAll('\r\n', '\n') !== text) writeFileSync(file, text)
}

/* ----------------------------------------------------------------- rewrite */

let changed = 0
for (const f of linkFiles()) {
  const before = read(f)
  const after = rewrite(before)
  if (after !== before) {
    writeFileSync(f, after)
    changed++
  }
}

// A section that moved to another page: data/lines.json goes straight there.
{
  const file = at('data', 'lines.json')
  const sections = json(at('data', 'moved-anchors.json'))
  const before = read(file)
  const after = before.replace(/"(\/docs\/[\w/-]+)#([\w-]+)"/g, (all, page, id) => {
    const to = sections[page]?.[id]
    return to ? `"${to}"` : all
  })
  if (after !== before) {
    writeFileSync(file, after)
    changed++
  }
}

// The terrain checker knows only the TerrainForge pages, and this table has other pages too.
{
  const file = at('tools', 'check-terrain-docs.mjs')
  if (existsSync(file)) {
    const before = read(file)
    const after = before.replace(
      "for (const [from, map] of Object.entries(json('data/moved-anchors.json'))) {",
      "for (const [from, map] of Object.entries(json('data/moved-anchors.json')).filter(([f]) => f.startsWith('/docs/terrainforge'))) {",
    )
    if (after !== before) {
      writeFileSync(file, after)
      changed++
    }
  }
}

/* --------------------------------------------------------------- redirects */

const table = json(at('data', 'redirects.json'))
let rows = 0
let published = ''
try {
  published = git('ls-tree', '-r', '--name-only', 'origin/main', 'content/docs')
} catch {
  console.warn('origin/main is not available, so no redirect was added.')
}
for (const file of published.split('\n').filter((f) => f.endsWith('.mdx'))) {
  const from = pageUrl(file)
  const to = `/${rewrite(from.slice(1))}`
  if (from === to || table.moved[from] === to) continue
  table.moved[from] = to
  rows++
}
if (rows) {
  table.moved = Object.fromEntries(Object.entries(table.moved).sort(([a], [b]) => (a < b ? -1 : 1)))
  writeFileSync(at('data', 'redirects.json'), JSON.stringify(table, null, 2) + '\n')
}

console.log(`${moved} files moved, ${changed} files with new links, ${rows} redirects added.`)
if (rows) console.log('Now run `node tools/redirects.mjs` to write them into firebase.json.')
