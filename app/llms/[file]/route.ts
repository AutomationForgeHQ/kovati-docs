import { families, familyOf, top } from '@/lib/lines'
import { pagesAsText } from '@/lib/llms-text'
import { address } from '@/lib/site'
import { pagesInOrder } from '@/lib/source'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return families.map((f) => ({ file: `${f.id}.txt` }))
}

/** The Automation Forge pages that every family relies on. The others are one request away. */
const SHARED = ['getting-started', 'accounts', 'keys', 'agents', 'troubleshooting']
/** Long lists that a reader looks things up in. They are named with their address instead. */
const APART = ['/docs/terrainforge/nodes']

/** /llms/<family>.txt: one family as text, its start page first, then the shared pages it relies on. */
export async function GET(_request: Request, props: { params: Promise<{ file: string }> }) {
  const family = familyOf((await props.params).file.replace(/\.txt$/, ''))!
  const own = pagesInOrder(family.id)
  const apart = own.filter((p) => APART.includes(p.url))
  return pagesAsText(
    [...own.filter((p) => !apart.includes(p)), ...pagesInOrder(top.id).filter((p) => SHARED.includes(p.slugs[1]))],
    family.name,
    `The ${family.name} pages, in the order of the site, and after them the ${top.name} pages about ` +
      `installing, accounts, keys, agents and problems.` +
      apart.map((p) => ` Not in here because of its size: ${p.data.title}, ${address(p.url).replace(/\/$/, '')}.md.`).join(''),
  )
}
