#!/usr/bin/env node
/**
 * Old addresses keep working. `data/redirects.json` is the only list.
 *
 *   node tools/redirects.mjs                  write the rows into firebase.json
 *   node tools/redirects.mjs --stubs [dir]    write a page at every old address into the export
 *                                             (part of `npm run build` and `npm run verify`)
 *   node tools/redirects.mjs --check [dir]    prove it: every address this site ever published
 *                                             opens a page, or leads to one in one step
 *   node tools/redirects.mjs --record [ref]   add the pages of a commit (origin/main) to
 *                                             data/published-addresses.json
 *
 * An address is served twice over. Firebase answers with a 301, which is what a
 * search engine wants. The page at the same address is for every other place
 * the export is served from, such as a local preview, and it is what is left
 * if a rule ever stops matching. A `#section` survives both.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pageUrl } from './lib/pages.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const at = (...p) => join(root, ...p)
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
const SITE = 'https://docs.kovati.dev'
/** `tools/check-links.mjs` looks for this too: nothing on the site may link to an old address. */
const MARK = 'name="kovati-moved"'

const args = process.argv.slice(2)
const mode = args.find((a) => a.startsWith('--')) ?? '--rows'
const value = args.find((a) => !a.startsWith('--'))

const table = json(at('data', 'redirects.json'))
const redirects = { ...table.moved, ...table.friendly }

/** One rule per address, with and without the slash at the end, so that it is always one step. */
const rows = Object.entries(redirects).map(([from, to]) => ({
  regex: `^${from}/?$`,
  destination: `${to}/`,
  type: 301,
}))

function exportDir() {
  const dirs = value ? [resolve(value)] : [at('out'), at('.next-verify')]
  const dir = dirs.find((d) => existsSync(join(d, 'index.html')))
  if (!dir) {
    console.error(`No exported site in ${dirs.join(' or ')}. Run \`npm run build\` or \`npm run verify\` first.`)
    process.exit(1)
  }
  return dir
}

const fileOf = (dir, address) => join(dir, ...address.split('/').filter(Boolean), 'index.html')

if (mode === '--rows') {
  const file = at('firebase.json')
  const config = json(file)
  const { headers, ...rest } = config.hosting[0]
  config.hosting[0] = { ...rest, redirects: rows, headers }
  writeFileSync(file, JSON.stringify(config, null, 2) + '\n')
  console.log(`${rows.length} redirects in firebase.json.`)
}

if (mode === '--stubs') {
  const dir = exportDir()
  let written = 0
  for (const [from, to] of Object.entries(redirects)) {
    const file = fileOf(dir, from)
    if (existsSync(file) && !readFileSync(file, 'utf8').includes(MARK)) {
      console.error(`${from} is a page and an old address at the same time. Take it out of data/redirects.json.`)
      process.exit(1)
    }
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(
      file,
      `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta ${MARK} content="${to}/">
<meta name="viewport" content="width=device-width">
<title>This page has moved</title>
<link rel="canonical" href="${SITE}${to}">
<script>location.replace(${JSON.stringify(`${to}/`)} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}/"></noscript>
<style>:root{color-scheme:light dark}body{font:16px/1.5 system-ui,sans-serif;margin:3rem 1.5rem}</style>
<p>This page has moved to <a href="${to}/">${to}</a>.</p>
</html>
`,
    )
    written++
  }
  console.log(`old addresses: ${written} pages written (${relative(root, dir) || '.'})`)
}

if (mode === '--record') {
  const file = at('data', 'published-addresses.json')
  const ref = value ?? 'origin/main'
  const pages = execFileSync('git', ['-C', root, 'ls-tree', '-r', '--name-only', ref, 'content/docs'], { encoding: 'utf8' })
    .split('\n')
    .filter((f) => f.endsWith('.mdx'))
    .map(pageUrl)
  const known = existsSync(file) ? json(file) : []
  const all = [...new Set([...known, ...pages])].sort()
  writeFileSync(file, JSON.stringify(all, null, 2) + '\n')
  console.log(`${pages.length} pages in ${ref}, ${all.length - known.length} new, ${all.length} addresses recorded.`)
}

if (mode === '--check') {
  const dir = exportDir()
  const problems = []
  const read = (address) => {
    const file = fileOf(dir, address)
    return existsSync(file) ? readFileSync(file, 'utf8') : null
  }
  const isPage = (address) => {
    const html = read(address)
    return html !== null && !html.includes(MARK)
  }

  // Older than this commit's own files, so an address cannot be lost by moving its page.
  const published = new Set(json(at('data', 'published-addresses.json')))
  try {
    const main = execFileSync('git', ['-C', root, 'ls-tree', '-r', '--name-only', 'origin/main', 'content/docs'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    for (const f of main.split('\n').filter((f) => f.endsWith('.mdx'))) published.add(pageUrl(f))
  } catch {
    // A shallow checkout has no origin/main. The recorded list is enough.
  }

  let same = 0
  let led = 0
  for (const address of published) {
    if (isPage(address)) same++
    else if (redirects[address]) led++
    else problems.push(`${address} was published and now leads nowhere`)
  }
  for (const [from, to] of Object.entries(redirects)) {
    if (isPage(from)) problems.push(`${from} is a page, so it cannot also be an old address`)
    if (redirects[to]) problems.push(`${from} leads to ${to}, which has moved too: give it the last address`)
    if (!isPage(to)) problems.push(`${from} leads to ${to}, which is not a page`)
    if (!read(from)?.includes(`${MARK} content="${to}/"`)) problems.push(`${from} has no page that leads to ${to}`)
    for (const form of [from, `${from}/`]) {
      const hit = (json(at('firebase.json')).hosting[0].redirects ?? []).find((r) => new RegExp(r.regex).test(form))
      if (hit?.destination !== `${to}/`) problems.push(`firebase.json does not send ${form} to ${to}: run \`node tools/redirects.mjs\``)
    }
  }
  for (const r of json(at('firebase.json')).hosting[0].redirects ?? []) {
    if (!rows.some((x) => x.regex === r.regex)) problems.push(`firebase.json has a rule that data/redirects.json does not have: ${r.regex}`)
  }

  console.log(
    `${published.size} published addresses: ${same} unchanged, ${led} lead to their new page. ` +
      `${Object.keys(redirects).length} redirects in all.`,
  )
  if (problems.length) {
    console.error(`\n${problems.length} problem(s):\n  ${problems.join('\n  ')}`)
    process.exit(1)
  }
  console.log('Every old address leads to a page.')
}
