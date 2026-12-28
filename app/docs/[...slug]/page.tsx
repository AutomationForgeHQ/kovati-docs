import { near, source } from '@/lib/source'
/**
 * `fumadocs-ui/page` rather than `fumadocs-ui/layouts/docs/page` — the former
 * wraps the latter and is the entry that carries `editOnGithub`, which is the
 * one prop this site genuinely wants: the wiki is public and every page should
 * be one click from the file that produced it.
 */
import { DocsPage, DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/page'
import { notFound } from 'next/navigation'
import { getMDXComponents } from '@/mdx-components'
import { Status, type StatusKind } from '@/components/Status'
import { MovedAnchors } from '@/components/MovedAnchors'
import { LineHero, ToolHero } from '@/components/LineStart'
import { familyOf, fullTitle, lineOf, toolOf, top } from '@/lib/lines'
import { address, site } from '@/lib/site'
import movedAnchors from '@/data/moved-anchors.json'
import type { Metadata } from 'next'

/** The start page of a family, or of Automation Forge. */
const startOf = (slugs: string[]) =>
  slugs.length === 1 && (slugs[0] === top.id || familyOf(slugs[0])) ? slugs[0] : undefined

/**
 * A start page used to be the long page that is now the line's overview, and
 * its sections are linked from everywhere. A `#section` never reaches the
 * server, so the start page sends it on.
 */
function sectionsOf(line: string): Record<string, string> {
  const overview = source.getPage([line, 'overview'])
  return Object.fromEntries((overview?.data.toc ?? []).map((t) => [t.url.slice(1), `${overview!.url}${t.url}`]))
}

export default async function Page(props: {
  params: Promise<{ slug: string[] }>
}) {
  const params = await props.params
  const page = source.getPage(params.slug)
  if (!page) notFound()

  const MDX = page.data.body
  const start = startOf(page.slugs)
  // `/docs/terrainforge/material`: the start page of one tool of a family.
  const tool = page.slugs.length === 2 ? toolOf(page.slugs) : undefined
  const moved = {
    ...(start ? sectionsOf(start) : {}),
    ...(movedAnchors as Record<string, Record<string, string>>)[page.url],
  }
  const data = page.data as typeof page.data & {
    status?: StatusKind
    plugins?: string[]
    tagline?: string
  }

  // Where the page is, for a search engine: the docs, the family, the tool, the page.
  const trail = [
    { name: site.name, url: address('/') },
    ...[lineOf(page.slugs[0]), toolOf(page.slugs)].flatMap((x) =>
      x && x.href !== page.url ? [{ name: x.name, url: address(x.href) }] : [],
    ),
    { name: page.data.title, url: address(page.url) },
  ]

  return (
    <DocsPage
      toc={start ? [] : page.data.toc}
      full={start ? true : page.data.full}
      footer={{ items: near(page), className: 'kv-near' }}
      breadcrumb={start ? { enabled: false } : { includeRoot: true }}
      editOnGithub={{
        owner: 'AutomationForgeHQ',
        repo: 'kovati-docs',
        sha: 'main',
        path: `content/docs/${page.path}`,
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: trail.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.url })),
          }).replaceAll('<', '\\u003c'),
        }}
      />
      {start ? (
        <LineHero id={start} />
      ) : tool?.action ? (
        <ToolHero tool={tool} />
      ) : (
        <>
          <DocsTitle>{page.data.title}</DocsTitle>
          {page.data.description ? (
            <DocsDescription>{page.data.description}</DocsDescription>
          ) : null}
          <Status kind={data.status} plugins={data.plugins} />
        </>
      )}
      {Object.keys(moved).length ? <MovedAnchors moved={moved} /> : null}
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  )
}

/** `/docs/` itself is `app/(home)/docs/page.tsx`. */
export function generateStaticParams() {
  return source.generateParams().filter((p) => p.slug.length > 0)
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const params = await props.params
  const page = source.getPage(params.slug)
  if (!page) notFound()

  // The card is generated per page by app/og/[...slug]/route.tsx. Naming it
  // here is what makes a shared link show this page's title rather than the
  // site's, or - before any of this existed - nothing at all.
  const card = `/og/${page.slugs.join('/')}.png`
  const title = fullTitle(page.slugs, page.data.title)

  return {
    title,
    description: page.data.description,
    alternates: { canonical: page.url, types: { 'text/markdown': `${page.url}.md` } },
    openGraph: {
      title,
      description: page.data.description,
      url: page.url,
      type: 'article',
      images: [{ url: card, width: 1200, height: 630, alt: page.data.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: page.data.description,
      images: [card],
    },
  }
}
