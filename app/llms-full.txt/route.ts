import { allLines } from '@/lib/lines'
import { pagesAsText } from '@/lib/llms-text'
import { site } from '@/lib/site'
import { pagesInOrder, source } from '@/lib/source'

export const dynamic = 'force-static'

/** /llms-full.txt: every page as one document, line by line. See `lib/llms-text.ts`. */
export function GET() {
  const inLines = allLines.flatMap((l) => pagesInOrder(l.id))
  const rest = source.getPages().filter((p) => !inLines.includes(p))
  return pagesAsText([...rest, ...inLines], 'full text', `Every page of ${site.domain} as one document, newest build.`)
}
