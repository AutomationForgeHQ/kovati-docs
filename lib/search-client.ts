import { staticClient } from 'fumadocs-core/search/client/orama-static'

/**
 * The theme's search, put in a better order.
 *
 * The index finds the right pages and sorts them by how often a word appears.
 * For documentation that is the wrong way round: "api key" put a table with six
 * cells that say "An API key" before the page called Keys. So this asks for
 * more results than it shows and sorts the pages again: a word in the title
 * counts most, then one in a heading, then one in the text.
 *
 * It also drops rows that say the same thing twice on one page.
 */

const ASK = 600
const PAGES = 12
const ROWS = 4

/** Words that say nothing about the page somebody wants. */
const EMPTY = new Set(
  'a an and are can do does for from get how i in is it my of on or that the this to what whats where which with'.split(' '),
)

const clean = (s: string) => s.replace(/<\/?mark>/g, '')
const words = (s: string) => clean(s).toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? []
/** "keys" and "key" are the same word here, and so are "installing" and "install". */
const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ed)$/, '') : w).replace(/(?<=\w{2}[^s])s$/, '')

export function wanted(query: string): string[] {
  const all = words(query)
  const useful = all.filter((w) => !EMPTY.has(w))
  return [...new Set((useful.length ? useful : all).map(stem))]
}

/** How well a text has a word: whole, or as the start of one while somebody still types. */
function hit(text: string, word: string): number {
  let best = 0
  for (const w of words(text)) {
    if (stem(w) === word) return 1
    if (word.length > 2 && w.startsWith(word)) best = 0.7
  }
  return best
}

type Row = { id: string; type: 'page' | 'heading' | 'text'; content: string; url: string }

export function rank<T extends Row>(rows: T[], query: string): T[] {
  const want = wanted(query)
  if (!want.length) return rows.slice(0, 60)

  const pages: Array<{ page: T; rows: T[] }> = []
  for (const r of rows) {
    if (r.type === 'page') pages.push({ page: r, rows: [] })
    else pages.at(-1)?.rows.push(r)
  }

  return pages
    .map(({ page, rows: under }, at) => {
      const seen = new Set<string>()
      const kept = under
        .filter((r) => {
          const text = clean(r.content).trim().toLowerCase()
          return seen.has(text) ? false : seen.add(text)
        })
        .map((row) => {
          const found = want.reduce((n, w) => n + hit(row.content, w), 0)
          return { row, found, value: found * (row.type === 'heading' ? 6 : 2) }
        })
        .sort((a, b) => b.value - a.value)

      let score = 0
      let covered = 0
      for (const w of want) {
        const best = Math.max(
          hit(page.content, w) * 10,
          ...kept.map(({ row }) => hit(row.content, w) * (row.type === 'heading' ? 6 : 2)),
        )
        score += best
        if (best) covered++
      }
      if (covered === want.length) score += 6
      // All the words in one title or heading is what somebody is looking for.
      if (want.every((w) => hit(page.content, w))) score += 8
      else if (kept.some(({ row, found }) => row.type === 'heading' && found >= want.length)) score += 6

      return { score: score - at * 0.02, rows: [page, ...kept.filter((k) => k.found > 0).slice(0, ROWS).map((k) => k.row)] }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, PAGES)
    .flatMap((p) => p.rows)
}

export function searchClient({ from, tag }: { from: string; tag?: string }) {
  const client = staticClient({ from, tag, search: { limit: ASK, groupBy: { properties: ['page_id'], maxResult: 40 } } as never })
  return {
    deps: client.deps,
    async search(query: string) {
      return rank(await client.search(query), query)
    },
  }
}
