import Link from 'next/link'
import type { ReactNode } from 'react'
import { installOf, pluginName } from '@/lib/lines'

/**
 * The small pieces the TerrainForge section is built from. Documented with
 * examples in tools/TERRAIN_DOCS_BRIEF.md.
 *
 * Amber is not used here: on this site it marks a decision or a fact worth
 * stopping at, and a step number is neither.
 */

/** "What do you have already?" One row per answer, each with one place to go. */
export function StartHere({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-6 divide-y divide-fd-border overflow-hidden rounded-xl border border-fd-border">
      {children}
    </div>
  )
}

export function StartRow({
  have,
  href,
  go,
  children,
}: {
  /** What the reader has or wants, in their words. */
  have: string
  href: string
  /** The page it leads to, as link text. */
  go: string
  children?: ReactNode
}) {
  return (
    <Link
      href={href}
      className="group grid gap-1 px-4 py-3 transition-colors hover:bg-fd-accent sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6"
    >
      <span>
        <span className="block text-sm font-semibold">{have}</span>
        {children ? (
          <span className="block text-sm text-fd-muted-foreground">{children}</span>
        ) : null}
      </span>
      <span className="text-sm text-fd-primary group-hover:underline">{go} →</span>
    </Link>
  )
}

/** The two lines at the top of a task page: what you need, what you get. */
export function TaskInfo({
  plugin,
  need,
  get,
  lite,
}: {
  /** A plugin id, on the first page somebody opens: it has to be turned on, and this says where. */
  plugin?: string
  need: string
  get: string
  /** Only on TerrainForge pages, when Lite and Full differ for this task. */
  lite?: string
}) {
  const rows: Array<[string, ReactNode]> = [
    [
      'You need',
      plugin ? (
        <>
          {pluginName(plugin)},{' '}
          <Link
            href={installOf(plugin)}
            className="underline decoration-dotted underline-offset-4 hover:text-fd-primary"
          >
            turned on in your project
          </Link>
          . {need}
        </>
      ) : (
        need
      ),
    ],
    ['You get', get],
    ...(lite ? [['In Lite', lite] as [string, ReactNode]] : []),
  ]
  return (
    <dl className="not-prose my-6 grid gap-x-4 gap-y-2 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:grid-cols-[6rem_1fr]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-semibold">{k}</dt>
          <dd className="m-0 text-fd-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The same task as a request to an AI agent. Not on Biomes pages: there are no tools. */
export function AskAgent({
  children,
  howTo = true,
}: {
  children: ReactNode
  /** Off on the page that the link leads to. */
  howTo?: boolean
}) {
  return (
    <aside className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm">
      <p className="font-semibold">With an AI agent</p>
      <blockquote className="mt-2 border-s-2 border-fd-border ps-3 text-fd-muted-foreground">
        {children}
      </blockquote>
      {howTo ? (
        <p className="mt-2">
          <Link
            href="/docs/terrainforge/agents#connect-an-agent"
            className="text-fd-muted-foreground underline decoration-dotted underline-offset-4 hover:text-fd-primary"
          >
            How to connect an agent
          </Link>
        </p>
      ) : null}
    </aside>
  )
}
