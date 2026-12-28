import data from '@/data/videos.json'

/**
 * The video registry: every tutorial video the docs can show, in course order.
 *
 * `data/videos.json` is the only place a video's address is written. A page
 * says `<Video id="t2" />` and nothing else, so a video that moves from Vimeo
 * to YouTube, or is replaced by a newer cut, is one edit in one file.
 *
 * A video whose id is still null is *not published yet*. It renders nothing in
 * a production build (see `components/Video.tsx`), which is what lets pages be
 * written before their video is uploaded.
 */
export type VideoEntry = {
  id: string
  title: string
  tool: 'all' | 'terrainforge' | 'material' | 'biomes'
  group: string
  /** Position inside its group. */
  order: number
  seconds: number
  summary: string
  /** The docs page with the same steps as text. */
  page: string
  /** When it shows the steps of more than one page: the others. */
  also?: Array<{ title: string; href: string }>
  poster: string
  /** Which of the two addresses below is used. */
  host: 'vimeo' | 'youtube'
  /** `hash` is the second part of an unlisted link: vimeo.com/<id>/<hash>. */
  vimeo: { id: string; hash: string | null } | null
  youtube: string | null
}

export type VideoGroup = {
  id: string
  title: string
  tool: VideoEntry['tool']
  intro: string
  href: string
}

export const videoGroups = data.groups as VideoGroup[]
export const videos = data.videos as VideoEntry[]

/** Throws on an unknown id, so a typo stops the build instead of hiding a video. */
export function video(id: string): VideoEntry {
  const v = videos.find((x) => x.id === id)
  if (!v) throw new Error(`<Video id="${id}">: no such video in data/videos.json`)
  return v
}

export function videosIn(group: string): VideoEntry[] {
  if (!videoGroups.some((g) => g.id === group)) {
    throw new Error(`No video group "${group}" in data/videos.json`)
  }
  return videos.filter((v) => v.group === group).sort((a, b) => a.order - b.order)
}

/** The player address, or null while the video is not published. */
export function embedUrl(v: VideoEntry): string | null {
  if (v.host === 'youtube') {
    return v.youtube
      ? `https://www.youtube-nocookie.com/embed/${v.youtube}?rel=0&modestbranding=1&autoplay=1`
      : null
  }
  if (!v.vimeo) return null
  const hash = v.vimeo.hash ? `h=${v.vimeo.hash}&` : ''
  return `https://player.vimeo.com/video/${v.vimeo.id}?${hash}dnt=1&autoplay=1`
}

/** The address a person can open, for llms-full.txt. */
export function watchUrl(v: VideoEntry): string | null {
  if (v.host === 'youtube') return v.youtube ? `https://youtu.be/${v.youtube}` : null
  if (!v.vimeo) return null
  return `https://vimeo.com/${v.vimeo.id}${v.vimeo.hash ? `/${v.vimeo.hash}` : ''}`
}

/** 109 -> "1:49" */
export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
