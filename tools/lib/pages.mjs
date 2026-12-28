import { existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

/**
 * The exported site: the folder that was asked for, or the newest build. `npm run build`
 * writes `out`, `npm run verify` writes `.next-verify`, and an old copy of the other one
 * is often still there.
 */
export function exportDir(root, asked) {
  const dirs = asked ? [resolve(asked)] : [join(root, 'out'), join(root, '.next-verify')]
  const built = (d) => statSync(join(d, 'index.html')).mtimeMs
  const dir = dirs.filter((d) => existsSync(join(d, 'index.html'))).sort((a, b) => built(b) - built(a))[0]
  if (!dir) {
    console.error(`No exported site in ${dirs.join(' or ')}. Run \`npm run build\` or \`npm run verify\` first.`)
    process.exit(1)
  }
  return dir
}

/**
 * The address of a page, from its file: `content/docs/a/(group)/b.mdx` is `/docs/a/b`.
 * `index` and `(group)` folders are not part of an address.
 */
export function pageUrl(file) {
  const parts = file
    .replaceAll('\\', '/')
    .replace(/^.*content\/docs\/?/, '')
    .replace(/\.mdx$/, '')
    .split('/')
    .filter((p) => p && !/^\(.*\)$/.test(p))
  if (parts.at(-1) === 'index') parts.pop()
  return ['/docs', ...parts].join('/')
}
