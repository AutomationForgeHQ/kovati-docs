#!/usr/bin/env node
/**
 * Look at the exported site on this computer.
 *
 *   node tools/preview.mjs [dir] [--port 4173]
 *
 * It serves a copy in the system's temporary folder. A server that holds the
 * export open makes the next build fail, and a build pulls the pages away from
 * under whoever is reading them. The copy is deleted when the server stops.
 */
import { cpSync, createReadStream, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const p = args.indexOf('--port')
const port = p >= 0 ? Number(args.splice(p, 2)[1]) : 4173
const newest = [args[0] && resolve(args[0]), join(root, 'out'), join(root, '.next-verify')]
  .filter((d) => d && existsSync(join(d, 'index.html')))
  .sort((a, b) => (args[0] ? 0 : statSync(join(b, 'index.html')).mtimeMs - statSync(join(a, 'index.html')).mtimeMs))[0]
if (!newest) {
  console.error('Nothing to show yet. Run `npm run verify` first.')
  process.exit(1)
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
}

const site = mkdtempSync(join(tmpdir(), 'kovati-docs-'))
cpSync(newest, site, { recursive: true })
const clean = () => rmSync(site, { recursive: true, force: true })
process.on('exit', clean)
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit())

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  let file = resolve(join(site, decodeURIComponent(url.pathname)))
  if (file !== site && !file.startsWith(site + sep)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith('/')) return res.writeHead(301, { location: `${url.pathname}/${url.search}` }).end()
    file = join(file, 'index.html')
  }
  if (!existsSync(file)) {
    return res.writeHead(404, { 'content-type': TYPES['.html'] }).end(readFileSync(join(site, '404.html')))
  }
  // `/api/search` is a JSON file without an extension.
  const type = TYPES[extname(file)] ?? (url.pathname.startsWith('/api/') ? TYPES['.json'] : 'application/octet-stream')
  res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' })
  createReadStream(file).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`The docs are at http://127.0.0.1:${port}  (Ctrl+C stops it)`))
