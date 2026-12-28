import { families, familyOf, top } from '@/lib/lines'
import { pagesAsText } from '@/lib/llms-text'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return families.map((f) => ({ file: `${f.id}.txt` }))
}

/** /llms/<family>.txt: one family as text, with the Automation Forge pages it relies on. */
export async function GET(_request: Request, props: { params: Promise<{ file: string }> }) {
  const family = familyOf((await props.params).file.replace(/\.txt$/, ''))!
  return pagesAsText(
    ([line]) => line === family.id || line === top.id,
    family.name,
    `Every ${family.name} page, and the ${top.name} pages about installing, accounts, keys and agents.`,
  )
}
