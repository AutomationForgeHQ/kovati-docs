#!/usr/bin/env node
/**
 * Put the Markdown of every page beside the page: `/docs/x/` is also `/docs/x.md`.
 *
 * The route `app/md` writes it to `md/docs/x.md`. This moves the files and removes `md`.
 * Part of `npm run build` and `npm run verify`.
 *
 * Usage: node tools/place-markdown.mjs <export>
 */
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const out = resolve(process.argv[2] ?? 'out')
const from = join(out, 'md')
if (!existsSync(from)) {
  console.error(`No ${from}. Run \`next build\` first.`)
  process.exit(1)
}
const files = readdirSync(from, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.md'))
  .map((e) => join(e.parentPath, e.name))
for (const f of files) {
  const to = join(out, relative(from, f))
  mkdirSync(dirname(to), { recursive: true })
  renameSync(f, to)
}
rmSync(from, { recursive: true, force: true })
console.log(`markdown: ${files.length} pages beside their page`)
