import Link from 'next/link'
import { formatDate, membersOf } from '@/lib/manifest'
import { pluginName } from '@/lib/lines'
import { inline, parseNotes } from '@/lib/notes'

/**
 * What the last releases of a line changed, in the first words of their notes.
 *
 * The notes come from the manifest. A release that only follows another one (a
 * rebuild, a new licence text, a packaging fix) and the toolsets are listed in
 * one line each below, because nobody opens "What is new" to read them.
 */
const SHOW = 5
const POINTS = 4

const SMALL = /^(\*\*)?(copyright|the licence now|rebuilt for|packaging fix|for .* and unreal engine)/i
const anchor = (version: string) => version.replace(/\./g, '')

/** The first sentence of a note, with its bold start. Links become their words. */
function first(text: string): string {
  const plain = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  const bold = /^\*\*[^*]+\*\*\s*/.exec(plain)?.[0] ?? ''
  const rest = plain.slice(bold.length)
  const sentence = /^.*?[.!?](?=\s|$)/.exec(rest)?.[0] ?? rest
  // A bold sentence says it all. A bold word or two needs the sentence after it.
  return bold && /[.!?]\*\*\s*$/.test(bold) && bold.length > 40 ? bold.trim() : (bold + sentence).trim()
}

/** What changed, without the parts that say what it needs and how it was tested. */
const ASIDE = /require|compatib|verified|tested|known|need/i
function pointsOf(body: string): string[] {
  let aside = false
  const all: string[] = []
  const main: string[] = []
  for (const b of parseNotes(body)) {
    if (b.kind === 'heading') aside = ASIDE.test(b.text)
    else {
      all.push(...b.items)
      if (!aside) main.push(...b.items)
    }
  }
  return main.length ? main : all
}

export function WhatChanged({ sets }: { sets: string[] }) {
  const all = sets
    .flatMap(membersOf)
    .flatMap((p) =>
      p.changelog.map((c) => {
        const points = pointsOf(c.body)
        return {
          id: p.id,
          version: c.version,
          date: c.date,
          href: `/docs/releases/${p.id.toLowerCase()}#${anchor(c.version)}`,
          points,
          small: p.role === 'toolset' || points.length === 0 || points.every((x) => SMALL.test(x)),
        }
      }),
    )
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

  const big = all.filter((r) => !r.small).slice(0, SHOW)
  const since = big.at(-1)?.date ?? ''
  const small = all.filter((r) => r.small && Date.parse(r.date) >= Date.parse(since || r.date)).slice(0, 6)

  return (
    <>
      {big.map((r) => (
        <section key={r.id + r.version} className="kv-news">
          <h2 id={`${r.id.toLowerCase()}-${anchor(r.version)}`}>
            {pluginName(r.id)} {r.version}
          </h2>
          <p className="kv-news-date">{formatDate(r.date)}</p>
          <ul>
            {r.points.slice(0, POINTS).map((x, i) => (
              <li key={i}>{inline(first(x))}</li>
            ))}
          </ul>
          <p>
            <Link href={r.href}>{r.points.length > POINTS ? 'All changes' : 'The full notes'}</Link>
          </p>
        </section>
      ))}
      {small.length ? (
        <>
          <h2 id="small-releases">Small releases</h2>
          <p>Rebuilds, licence texts, and the plugins for AI agents.</p>
          <ul className="kv-list not-prose">
            {small.map((r) => (
              <li key={r.id + r.version}>
                <Link href={r.href}>
                  <span className="kv-strong">
                    {pluginName(r.id)} {r.version}
                  </span>
                  <span>{formatDate(r.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  )
}
