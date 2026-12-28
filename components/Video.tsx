import Link from 'next/link'
import { Fragment } from 'react'
import { clock, embedUrl, video, videoGroups, videosIn, type VideoEntry } from '@/lib/videos'
import { VideoPlayer } from '@/components/VideoPlayer'

/**
 * Tutorial videos, by registry id.
 *
 *   <Video id="t2" />                    one video, above the steps it shows
 *   <VideoCourse />                      every video, grouped, in order
 *   <VideoCourse group="workflow" />     one group
 *   <VideoShelf page="..." />            how many each tool has, and where they are
 *
 * A video without an address yet renders nothing in a production build and a
 * marked placeholder in `next dev`. So a page can carry its `<Video>` from the
 * first day, and the video appears when its id is written into
 * `data/videos.json`.
 */
const showUnpublished = process.env.NODE_ENV === 'development'

const visible = (v: VideoEntry) => embedUrl(v) !== null || showUnpublished

export function Video({ id, caption }: { id: string; caption?: string }) {
  const v = video(id)
  if (!visible(v)) return null

  return (
    <figure className="not-prose my-6">
      <VideoPlayer title={v.title} poster={v.poster} src={embedUrl(v)} length={clock(v.seconds)} />
      <figcaption className="mt-2 text-sm text-fd-muted-foreground">
        {caption ?? v.summary}
      </figcaption>
    </figure>
  )
}

export function VideoCourse({
  group,
  heading = true,
  wide = false,
}: {
  /** A group id from data/videos.json. Leave it out for all of them. */
  group?: string
  /**
   * Off when the page has a heading above it. Prefer that: a heading in the MDX
   * is in "On this page", one drawn here is not.
   */
  heading?: boolean
  /** On a start page: three in a row, two on a phone, under a small heading. */
  wide?: boolean
}) {
  const groups = videoGroups
    .filter((g) => !group || g.id === group)
    .map((g) => ({ ...g, list: videosIn(g.id).filter(visible) }))
    .filter((g) => g.list.length > 0)

  if (groups.length === 0) {
    // One missing group is silent. The whole course missing is worth a sentence.
    return group ? null : (
      <p className="text-fd-muted-foreground">
        No video is published yet. Every task page has the same steps as text.
      </p>
    )
  }

  return (
    <>
      {groups.map((g) => (
        <section key={g.id} className={wide ? undefined : heading ? 'not-prose my-10 first:mt-6' : 'not-prose mb-10'}>
          {wide && heading ? (
            <h3 className="kv-shelf-title">{g.title}</h3>
          ) : heading ? (
            <h2 id={g.id} className="scroll-mt-24 text-xl font-semibold tracking-tight">
              {g.title}
            </h2>
          ) : null}
          <p className="mt-1 text-sm text-fd-muted-foreground">{g.intro}</p>
          <ol className={wide ? 'kv-course kv-play' : 'kv-play mt-4 grid list-none gap-x-4 gap-y-6 p-0 sm:grid-cols-2'}>
            {g.list.map((v) => (
              <li key={v.id}>
                <VideoPlayer
                  compact
                  title={v.title}
                  poster={v.poster}
                  src={embedUrl(v)}
                  length={clock(v.seconds)}
                />
                <p className="mt-2 text-sm font-semibold leading-snug">{v.title}</p>
                <p className="mt-1 text-sm text-fd-muted-foreground">
                  <span>{v.summary}</span>{' '}
                  <Link
                    href={v.page}
                    className="underline decoration-dotted underline-offset-4 hover:text-fd-primary"
                  >
                    Read the steps
                  </Link>
                  {v.also?.length ? (
                    <>
                      {'. Also: '}
                      {v.also.map((a, i) => (
                        <Fragment key={a.href}>
                          {i ? ', ' : null}
                          <Link
                            href={a.href}
                            className="underline decoration-dotted underline-offset-4 hover:text-fd-primary"
                          >
                            {a.title}
                          </Link>
                        </Fragment>
                      ))}
                    </>
                  ) : null}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  )
}

const TOOLS = [
  { tool: 'terrainforge', name: 'TerrainForge' },
  { tool: 'material', name: 'TerrainForge Material' },
  { tool: 'biomes', name: 'TerrainForge Biomes' },
] as const

/**
 * The way from a start page to the short videos: one row per tool, with the
 * first few titles. Everything is counted from the registry.
 */
export function VideoShelf({ page }: { page: string }) {
  const rows = TOOLS.map((t) => {
    const first = videoGroups.find((g) => g.tool === t.tool)
    const list = videoGroups
      .filter((g) => g.tool === t.tool)
      .flatMap((g) => videosIn(g.id))
      .filter(visible)
    return { ...t, href: `${page}#${first?.id}`, list }
  }).filter((r) => r.list.length)

  return (
    <>
      <h3 className="kv-shelf-title">Short videos, one question each</h3>
      <ul className="kv-tasks kv-shelf">
        {rows.map((r) => (
          <li key={r.tool}>
            <Link href={r.href}>
              <b>
                {r.name}: {r.list.length} videos
              </b>
              <span>
                {r.list
                  .slice(0, 3)
                  .map((v) => v.title)
                  .join('. ')}
                , and more.
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={page} className="kv-link mt-4 inline-block">
        All videos on one page
      </Link>
    </>
  )
}
