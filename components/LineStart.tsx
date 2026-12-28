import Link from 'next/link'
import type { ReactNode } from 'react'
import { Download } from 'lucide-react'
import { costOf, families, familyOf, line, news, pluginName, stageOf, top, type Family, type Part as LinePart, type StepGo, type Tool } from '@/lib/lines'
import { FamilyTile } from '@/components/LineHome'
import { VideoCourse, VideoShelf } from '@/components/Video'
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
 * A part without data draws nothing. What stands between the tags of
 * `<LineStart>` is ordinary page text and comes before "Look something up".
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
    <Hero
      name={family.name}
      chips={[stageOf(family)]}
      text={[family.line]}
      action={family.action}
      links={[
        { title: 'Install it', href: family.install },
        ...(video ? [{ title: family.videosPage ? 'All videos' : 'Watch the video', href: video }] : []),
      ]}
      image={family.image}
      imageAlt={family.imageAlt}
    />
  )
}

/** The same top for one tool of a family, such as TerrainForge Material. */
export function ToolHero({ tool }: { tool: Tool }) {
  return (
    <Hero
      name={tool.name}
      chips={[costOf(tool.plugin)]}
      text={[tool.text, ...(tool.alone ? [tool.alone] : [])]}
      action={tool.action!}
      links={[
        ...(tool.install ? [{ title: 'Install it', href: tool.install }] : []),
        ...(tool.videos ? [{ title: 'Its videos', href: tool.videos }] : []),
      ]}
      image={tool.image!}
      imageAlt={tool.imageAlt ?? ''}
    />
  )
}

function Hero({
  name,
  chips,
  text,
  action,
  links,
  image,
  imageAlt,
}: {
  name: string
  chips: string[]
  text: string[]
  action: StepGo
  links: StepGo[]
  image: string
  imageAlt: string
}) {
  return (
    <header className="kv-hero not-prose">
      <div className="kv-hero-in">
        <div>
          <h1 className="kv-wide">{name}</h1>
          {chips.map((c) => (
            <span key={c} className="kv-stage">
              {c}
            </span>
          ))}
          {text.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <div className="kv-hero-go">
            <Link href={action.href} className="kv-button">
              {action.title}
            </Link>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="kv-link">
                {l.title}
              </Link>
            ))}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={imageAlt} width={1120} height={700} />
      </div>
    </header>
  )
}

export function LineStart({ line: id, children }: { line: string; children?: ReactNode }) {
  const l = line(id) as Family
  const isTop = id === top.id
  const steps: StepGo[] = [
    ...(isTop
      ? []
      : [{ title: 'Install it', text: `Add ${l.name} in the hub, then turn it on in your project.`, href: l.install }]),
    ...(l.steps ?? []),
  ]

  const pictures = steps.some((s) => s.image)

  return (
    <>
    <div className="kv-start not-prose">
      <Part title="Start here" id="start-here">
        <ol className="kv-steps" data-pictures={pictures ? '' : undefined}>
          {steps.map((s, i) => (
            <li key={s.href + s.title}>
              <Link href={s.href}>
                {pictures ? (
                  <i>
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.image} alt="" width={560} height={350} />
                    ) : (
                      <Download aria-hidden="true" />
                    )}
                  </i>
                ) : null}
                <b>
                  {i + 1}. {s.title}
                </b>
                {s.plugin ? (
                  <small>
                    {pluginName(s.plugin)}. {costOf(s.plugin)}.
                  </small>
                ) : null}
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

      {l.tools ? (
        <Part title={`${NUMBER[l.tools.length] ?? 'Its'} tools`} id="tools">
          <ul className="kv-tools">
            {l.tools.map((t) => (
              <li key={t.id}>
                <Link href={t.href}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.image} alt="" width={560} height={350} loading="lazy" />
                  <b>{t.name}</b>
                  <small>{costOf(t.plugin)}</small>
                  <span>
                    {t.text} {t.alone}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Part>
      ) : null}

      {l.videosPage ? (
        <Part title="Videos" id="videos">
          <VideoCourse group="workflow" wide />
          <VideoShelf page={l.videosPage} />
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

    </div>

    {children ? <div className="kv-start-text">{children}</div> : null}

    <div className="kv-start not-prose">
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
    </>
  )
}

const NUMBER: Record<number, string> = { 2: 'Two', 3: 'Three', 4: 'Four' }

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
