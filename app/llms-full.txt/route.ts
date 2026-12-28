import { pagesAsText } from '@/lib/llms-text'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

/** /llms-full.txt: every page as one document. See `lib/llms-text.ts`. */
export function GET() {
  return pagesAsText(() => true, 'full text', `Every page of ${site.domain} as one document, newest build.`)
}
