import Link from 'next/link'
import type { ReactNode } from 'react'
import { families, familyOf, line, news, stageOf, top, type Family, type Go, type Part as LinePart } from '@/lib/lines'
import { FamilyTile } from '@/components/LineHome'
import { YouTube } from '@/components/YouTube'

/**
 * The start page of a line, drawn from `data/lines.json`.
 *
 * `LineHero` is the top of the page and is put there by the page itself, so
 * that every family opens with the picture and the sentence the reader just
 * clicked. `<LineStart line="..." />` is the rest, and is what an `index.mdx`
 * contains. A family that has more to say writes its own `index.mdx` instead
 * and keeps the hero.
 *
 * A part without data draws nothing.
 */
export function LineHero({ id }: { id: string }) {
  const family = familyOf(id)
  if (!family) {
    const l = line(id)
    return (
      <header className="kv-band kv-band-hero not-prose">
        <div>
          <h1 className="kv-wide">{l.name}</h1>
          <p>{l.line.replace('everything below', 'every family')}</p>
        </div>
      </header>
    )
  }
  const video = family.videosPage ?? (family.videos?.length ? '#videos' : undefined)
  return (
    <header className="kv-hero not-prose">
      <div className="kv-hero-in">
        <div>
          <h1 className="kv-wide">{family.name}</h1>
          <span className="kv-stage">{stageOf(family)}</span>
          <p>{family.line}</p>
          <div className="kv-hero-go">
            <Link href={family.action.href} className="kv-button">
              {family.action.title}
            </Link>
            <Link href={family.install} className="kv-link">
              Install it
            </Link>
            {video ? (
              <Link href={video} className="kv-link">
                {family.videosPage ? 'All videos' : 'Watch the video'}
              </Link>
            ) : null}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={family.image} alt={family.imageAlt} width={1120} height={700} />
      </div>
    </header>
  )
}

export function LineStart({ line: id }: { line: string }) {
  const l = line(id) as Family
  const isTop = id === top.id
  const steps: Go[] = [
    ...(isTop
      ? []
      : [{ title: 'Install it', text: `Add ${l.name} in the hub, then turn it on in your project.`, href: l.install }]),
    ...(l.steps ?? []),
  ]

  return (
    <div className="kv-start not-prose">
      <Part title="Start here" id="start-here">
        <ol className="kv-steps">
          {steps.map((s, i) => (
            <li key={s.href + s.title}>
              <Link href={s.href}>
                <b>
                  {i + 1}. {s.title}
                </b>
                <span>{s.text}</span>
              </Link>
            </li>
          ))}
        </ol>
      </Part>

      {isTop ? (
        <Part title="The families" id="families">
          <ul className="kv-minis">
            {families.map((f) => (
              <li key={f.id}>
                <FamilyTile family={f} small />
              </li>
            ))}
          </ul>
        </Part>
      ) : null}

      <Part title="What do you want to do?" id="tasks">
        <ul className="kv-tasks">
          {l.tasks?.map((t) => (
            <li key={t.want}>
              <Link href={t.href}>
                <span>{t.want}</span>
                <b>{t.go}</b>
              </Link>
            </li>
          ))}
        </ul>
      </Part>

      {l.addons ? (
        <Part title="Add-ons" id="add-ons">
          <Parts parts={l.addons} />
        </Part>
      ) : null}

      {l.engines ? (
        <Part title={l.engines.length > 1 ? 'Engines you can choose' : 'The engine behind it'} id="engines">
          <ul className="kv-tasks kv-engines">
            {l.engines.map((e) => (
              <li key={e.name}>
                <Link href={e.href}>
                  <b>{e.name}</b>
                  <span>{e.runs}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Part>
      ) : null}

      {l.works ? (
        <Part title="Works with" id="works-with">
          <Parts parts={l.works.map((w) => ({ ...w, image: `/shots/families/${w.href.split('/').pop()}.jpg` }))} />
        </Part>
      ) : null}

      {l.videos?.length ? (
        <Part title={l.videos.length > 1 ? 'Videos' : 'Video'} id="videos">
          <div className="kv-videos">
            {l.videos.map((v) => (
              <YouTube key={v.youtube} id={v.youtube} title={v.title} />
            ))}
          </div>
        </Part>
      ) : null}

      <div className="kv-two">
        <Part title="Look something up" id="look-up">
          <ul className="kv-list">
            {l.reference?.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>
                  <span className="kv-strong">{r.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Part>
        <Part title="What changed" id="what-changed">
          <ul className="kv-list">
            {news(l.sets).map((n) => (
              <li key={n.id}>
                <Link href={n.href}>
                  <span className="kv-strong">{n.name}</span>
                  <span>{n.date}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Part>
      </div>
    </div>
  )
}

function Part({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="kv-wide">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Parts({ parts }: { parts: LinePart[] }) {
  return (
    <ul className="kv-parts">
      {parts.map((p) => (
        <li key={p.name}>
          <Link href={p.href} data-picture={p.image ? '' : undefined}>
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" width={560} height={350} loading="lazy" />
            ) : null}
            <span>
              <b>{p.name}</b>
              <span>{p.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
