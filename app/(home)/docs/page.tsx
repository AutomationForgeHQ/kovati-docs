import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocsBody } from 'fumadocs-ui/page'
import { LineHome } from '@/components/LineHome'
import { getMDXComponents } from '@/mdx-components'
import { site } from '@/lib/site'
import { source } from '@/lib/source'

/**
 * `/docs/` is the same chooser as `/`, with "how to read these docs" under it.
 *
 * It is outside the docs layout on purpose. This page belongs to no line, so a
 * sidebar beside it could only repeat the list of lines the page itself is.
 */
export const metadata: Metadata = {
  title: { absolute: 'Kovati Docs: plugins for Unreal Engine' },
  description: site.description,
  alternates: { canonical: '/' },
}

export default function DocsHome() {
  const page = source.getPage([])
  if (!page) notFound()
  const MDX = page.data.body
  return (
    <main className="kv-home">
      <LineHome />
      <DocsBody className="mt-16 max-w-2xl border-t pt-10">
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </main>
  )
}
