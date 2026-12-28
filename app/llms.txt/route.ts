import { pagesInOrder } from '@/lib/source'
import { address, site, counts } from '@/lib/site'
import { manifest } from '@/lib/manifest'
import { allLines, families, groups, top, type Line } from '@/lib/lines'

// A static export emits this as a file rather than resolving it per request.
export const dynamic = 'force-static'

/**
 * /llms.txt — the wiki as an index a model can read in one request.
 *
 * The convention (llmstxt.org) is young and nobody is obliged to honour it.
 * It is here for a reason particular to this product: we sell an agent-native
 * suite, and an assistant asked "how do I fit a garment to a character in
 * Unreal?" should be able to find the page without crawling all of them. Documentation agents cannot read would be an odd thing for us to ship.
 *
 * It is grouped like the site: Automation Forge first, then a section per
 * family, and the changelogs last under "Optional".
 *
 * An index, not the text. `/llms-full.txt` is the whole corpus for anything
 * that wants it; this one stays small enough to be worth fetching first.
 *
 * Generated from the same loader the sidebar is built from, so it cannot list
 * a page that does not exist or miss one that does.
 */

export function GET() {
  const { plugins, versions, sets } = counts()

  const section = (l: Line, title = l.name) => {
    const list = pagesInOrder(l.id)
    const lines = list.map((p) => {
      const desc = p.data.description ? `: ${p.data.description}` : ''
      return `- [${p.data.title}](${address(p.url)})${desc}`
    })
    const whole = families.some((f) => f.id === l.id)
      ? `- [All of ${l.name} as text](${site.url}/llms/${l.id}.txt)\n`
      : ''
    return `## ${title}\n\n${l.line}\n\n${whole}${lines.join('\n')}\n`
  }

  const releases = allLines.find((l) => l.id === 'releases')!
  const sections = allLines.filter((l) => l !== releases).map((l) => section(l))

  const body = `# ${site.name}

> ${site.description}

${site.claim} Every guide and reference page states how far to trust it: *documented in depth* means
written against the code and used in production, *overview* means what it is and
what it does. No page contains a hand-typed version number, date or file size —
those are read from the release manifest CI generates from the git tags and the
published releases, so this wiki cannot disagree with what shipped.

Scope today: ${sets} sets, ${plugins} plugins, ${versions} released versions.

The software documented here is a set of plugins for the Unreal **editor**, in
families. A family is one tool with its add-ons, and has its own section below.
${top.name} is the line that connects them: the hub that installs them, the
account, the keys and the agents. The plugins work in the editor and do not go into a
packaged game. The one exception is TerrainForge Biomes, which puts two small parts
into it: ${address('/docs/terrainforge/biomes/save-and-ship')}

Every page is also Markdown, at its address with .md at the end instead of the slash:
${site.url}/docs/terrainforge/install.md. The text of a whole family is one file,
named in its section.

${groups.map((g) => `- ${g.title}: ${families.filter((f) => f.group === g.id).map((f) => f.name).join(', ')}`).join('\n')}

Until December 2026 the families were under /docs/automation-forge/<family>.
Those addresses lead to the new ones.

Two terms are used throughout and are not general industry vocabulary:

- **Graduation** — the moment automation stops owning a target. When a person
  records the final voice, hand-fixes the motion or rebuilds a mesh, that result
  is marked owned and no pipeline overwrites it again.
- **PlayableOps** — the discipline of turning creative intent into content that
  is playable, reviewable, traceable and replaceable.

${sections.join('\n')}
## Elsewhere

- [The full text of this wiki](${site.url}/llms-full.txt): every page as one document.
- [kovati.dev](${site.www}): the product site, the whitepaper and the downloads.
- [The account app](${site.app}): where plugins are added and bought.
- [Source of this wiki](${site.repo}).

${section(releases, 'Optional')}
-- Generated ${manifest.generatedAt.slice(0, 10)} from the release manifest.
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
