'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * The poster and the play button; the player itself only after a click.
 *
 * Used by `<Video>` and `<VideoCourse>`, which look the video up in the
 * registry. Nothing is requested from Vimeo or YouTube before the reader
 * presses play: the poster is our own file.
 */
export function VideoPlayer({
  title,
  poster,
  src,
  length,
  compact = false,
}: {
  title: string
  poster: string
  /** The player address. Null shows a marked placeholder (dev only). */
  src: string | null
  /** "1:49" */
  length: string
  /** In a grid the title stands under the picture, not on it. */
  compact?: boolean
}) {
  const [playing, setPlaying] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // In a grid the player grows to the whole width (`.kv-play`), and may move.
  useEffect(() => {
    if (playing && compact) box.current?.scrollIntoView({ block: 'center' })
  }, [playing, compact])

  return (
    <div ref={box} className="relative aspect-video w-full overflow-hidden rounded-lg border border-fd-border bg-black">
      {playing && src ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          // On a dark page a frame of the other colour scheme gets an opaque white canvas,
          // which shows as a thin line beside the picture.
          style={{ colorScheme: 'light' }}
        />
      ) : (
        <button
          type="button"
          disabled={!src}
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer disabled:cursor-default"
          aria-label={`Play: ${title} (${length})`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            loading="lazy"
            width={1280}
            height={720}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span
            className={
              compact
                ? 'absolute inset-0 bg-gradient-to-t from-black/60 to-transparent to-50%'
                : 'absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 via-45% to-transparent'
            }
          />
          <span
            className={`absolute inset-x-0 bottom-0 flex items-center gap-3 ${compact ? 'p-3' : 'p-4'}`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/40 backdrop-blur transition-colors group-hover:border-kv-amber ${compact ? 'h-8 w-8' : 'h-11 w-11'}`}
            >
              <svg
                width={compact ? 10 : 13}
                height={compact ? 12 : 15}
                viewBox="0 0 13 15"
                aria-hidden="true"
                className="ms-0.5 fill-white transition-colors group-hover:fill-kv-amber"
              >
                <path d="M12.5 7.5 0 15V0z" />
              </svg>
            </span>
            {compact ? null : (
              <span className="text-start text-sm font-medium text-white drop-shadow">{title}</span>
            )}
            <span className="ms-auto rounded bg-black/60 px-1.5 py-0.5 font-mono text-xs text-white">
              {length}
            </span>
          </span>
          {src ? null : (
            <span className="absolute left-3 top-3 rounded bg-kv-amber px-2 py-1 text-xs font-semibold text-black">
              Not uploaded yet: only shown in dev
            </span>
          )}
        </button>
      )}
    </div>
  )
}
