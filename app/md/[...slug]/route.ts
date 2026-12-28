import { pageText, textResponse } from '@/lib/llms-text'
import { source } from '@/lib/source'

export const dynamic = 'force-static'
export const dynamicParams = false

/**
 * Every page as Markdown. It is written to `/md/docs/<page>.md`, because Next allows no route
 * beside a page at the same address, and `tools/place-markdown.mjs` then moves it to where a
 * reader asks for it: `/docs/<page>.md`.
 */
const slugOf = (url: string) => `${url.slice(1)}.md`.split('/')

export function generateStaticParams() {
  return source.getPages().map((page) => ({ slug: slugOf(page.url) }))
}

export async function GET(_request: Request, props: { params: Promise<{ slug: string[] }> }) {
  const at = (await props.params).slug.join('/')
  const page = source.getPages().find((p) => slugOf(p.url).join('/') === at)!
  return textResponse(pageText(page), 'text/markdown')
}
