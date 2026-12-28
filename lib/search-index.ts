import { source } from '@/lib/source'
import { families, familyOf, lineOf, toolOf, top } from '@/lib/lines'

/**
 * Two search indexes, because one of them grows without limit.
 *
 * The site exports to plain files, so search is a whole index downloaded into
 * the browser. That is a fine trade for a wiki — until the changelogs are in
 * it. Every release adds a page, releases never stop, and at the rate this
 * family ships the index would pass ten megabytes inside a year. A reader
 * looking up how garment fit works should not download four years of patch
 * notes to do it.
 *
 * So the prose index holds everything a person reads, and the changelog index
 * holds the release notes. The dialog fetches the second one only when the
 * reader asks for it, which most never will.
 *
 * The prose index also knows families. A family's pages carry its id as a tag,
 * and the Automation Forge pages carry every id: somebody searching inside
 * MeshForge for "key" or "install" needs the page about keys, and it is there.
 *
 * The split is by URL rather than by a frontmatter flag on purpose: the
 * changelog pages are generated, and a generator that has to remember to set a
 * flag is a generator that will one day forget.
 */

const CHANGELOG_PREFIX = 'releases'

export type IndexEntry = {
  id: string
  title: string
  description?: string
  url: string
  structuredData: unknown
  tag: string[]
}

const everyFamily = families.map((f) => f.id)

function tagsOf(slugs: string[]): string[] {
  if (slugs[0] === top.id) return everyFamily
  return familyOf(slugs[0]) ? [slugs[0]] : []
}

/**
 * "MotionForge › What is new". Eight families have a page with that title, so a
 * result has to say whose it is, and "motionforge new" has to find it. In a
 * family with several tools it says which one: "TerrainForge Biomes › ...".
 */
function titleOf(slugs: string[], title: string): string {
  const name = slugs[0] === CHANGELOG_PREFIX ? undefined : (toolOf(slugs)?.name ?? lineOf(slugs[0])?.name)
  return !name || title.toLowerCase().includes(name.toLowerCase()) ? title : `${name} › ${title}`
}

/**
 * Without what nobody searches for: the cards, which are only links to other
 * pages, table cells such as "0.5", and text that stands on the page already.
 * The dialog shows one of those anyway. In a page of tables like the node
 * reference that is half of all rows, and the reader downloads every one.
 */
function textOf<T extends { contents: Array<{ content: string }> }>(data: T): T {
  const seen = new Set<string>()
  return {
    ...data,
    contents: data.contents.filter(({ content }) => {
      if (/^<Card\b/.test(content) || !/\p{L}{2}/u.test(content) || seen.has(content)) return false
      seen.add(content)
      return true
    }),
  }
}

function entriesWhere(keep: (slugs: string[]) => boolean): IndexEntry[] {
  return source.getPages().reduce<IndexEntry[]>((acc, page) => {
    if (!keep(page.slugs)) return acc
    acc.push({
      id: page.url,
      title: titleOf(page.slugs, page.data.title),
      description: page.data.description,
      url: page.url,
      structuredData: textOf(page.data.structuredData),
      tag: tagsOf(page.slugs),
    })
    return acc
  }, [])
}

const isChangelog = (slugs: string[]) => slugs[0] === CHANGELOG_PREFIX

/** Everything a person reads. What the search box searches by default. */
export const proseIndex = () => entriesWhere((s) => !isChangelog(s))

/** Release notes only. Fetched when the reader switches to Changelogs. */
export const changelogIndex = () => entriesWhere(isChangelog)
