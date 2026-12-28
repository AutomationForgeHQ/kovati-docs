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
