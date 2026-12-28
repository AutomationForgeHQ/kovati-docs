import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * The small pieces the TerrainForge section is built from. Documented with
 * examples in tools/TERRAIN_DOCS_BRIEF.md.
 *
 * Amber is not used here: on this site it marks a decision or a fact worth
 * stopping at, and a step number is neither.
 */

const card =
  'group block overflow-hidden rounded-xl border border-fd-border bg-fd-card transition-colors hover:border-fd-primary/50 hover:bg-fd-accent'

/** The steps from an empty project to a planted level, as picture cards. */
export function Pipeline({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">{children}</div>
}

export function PipelineStep({
  step,
  title,
  tool,
  tag,
  href,
  image,
  children,
}: {
  step: number
  title: string
  /** The plugin that does this step. */
  tool: string
  /** A few words on what it needs, e.g. "Free" or "Lite is free". */
  tag?: string
  href: string
  /** 16:9, decorative: the title says what it is. */
  image: string
  children: ReactNode
}) {
  return (
    <Link href={href} className={card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
        className="aspect-video w-full border-b border-fd-border object-cover"
      />
      <span className="block p-4">
        <span className="flex items-baseline gap-2">
          <span className="font-mono text-sm text-fd-muted-foreground">{step}</span>
          <span className="text-base font-semibold tracking-tight group-hover:text-fd-primary">
            {title}
          </span>
        </span>
        <span className="mt-1 block text-xs font-medium text-fd-muted-foreground">
          {tool}
          {tag ? ` · ${tag}` : ''}
        </span>
        <span className="mt-2 block text-sm leading-relaxed text-fd-muted-foreground">
          {children}
        </span>
      </span>
    </Link>
  )
}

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
  need,
  get,
  lite,
}: {
  need: string
  get: string
  /** Only on TerrainForge pages, when Lite and Full differ for this task. */
  lite?: string
}) {
  const rows = [
    ['You need', need],
    ['You get', get],
    ...(lite ? [['In Lite', lite]] : []),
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
            href="/docs/automation-forge/terrainforge/agents#connect-an-agent"
            className="text-fd-muted-foreground underline decoration-dotted underline-offset-4 hover:text-fd-primary"
          >
            How to connect an agent
          </Link>
        </p>
      ) : null}
    </aside>
  )
}
