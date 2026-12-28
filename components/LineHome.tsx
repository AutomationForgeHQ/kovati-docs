import Link from 'next/link'
import { families, familyCount, groups, more, news, stageOf, top, unplacedSets, type Family } from '@/lib/lines'
import { SearchButton } from '@/components/SearchButton'

/**
 * The front door: choose what you want to make.
 *
 * The amber line is the idea of the page. It starts at Automation Forge, runs
 * down the edge and branches into every group of families, because that is
 * what Automation Forge is: the line that connects everything. It is the only
 * ornament here. See "Product lines" in README.md before adding a second one.
 */

export function FamilyTile({ family, small = false }: { family: Family; small?: boolean }) {
  return (
    <Link href={family.href} className="kv-tile group">
      <span className="kv-pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={family.image} alt="" width={1120} height={700} />
      </span>
      <h3 className="kv-wide">{family.name}</h3>
      {small ? null : <span className="kv-tile-line">{family.line}</span>}
      {small ? null : (
        <span className="kv-tile-parts">
          <b>{stageOf(family)}</b>
          <span>{family.belongs}</span>
        </span>
      )}
    </Link>
  )
}

export function LineHome() {
  return (
    <>
      <div className="kv-top" id="start-here">
        <div>
          <h1 className="kv-wide">What do you want to make?</h1>
          <p>Plugins for Unreal Engine, in {familyCount} families. Choose yours.</p>
        </div>
        <SearchButton />
      </div>

      <section className="kv-band" aria-labelledby="automation-forge">
        <div>
          <h2 id="automation-forge" className="kv-wide">
            <Link href={top.href}>{top.name}</Link>
          </h2>
          <p>{top.line}</p>
        </div>
        <ul>
          {top.doors.map((d) => (
            <li key={d.href}>
              <Link href={d.href}>
                <b>{d.title}</b>
                <span>{d.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div>
        {groups.map((g) => (
          <section key={g.id} className="kv-row" aria-labelledby={`group-${g.id}`}>
            <h2 id={`group-${g.id}`}>{g.title}</h2>
            <ul>
              {families
                .filter((f) => f.group === g.id)
                .map((f) => (
                  <li key={f.id}>
                    <FamilyTile family={f} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="kv-more">
        <div>
          <h2 className="kv-wide">What changed</h2>
          <ul className="kv-list">
            {news(null).map((n) => (
              <li key={n.id}>
                <Link href={n.href}>
                  <b>{n.name}</b>
                  <span>{n.date}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/docs/releases" className="kv-link mt-4 inline-block">
            All changelogs
          </Link>
        </div>
        <div>
          <h2 className="kv-wide">Also here</h2>
          <ul className="kv-also">
            <Also title="Tools" href="/docs/tools" text={more.find((m) => m.id === 'tools')?.line} />
            <Also
              title="Something is wrong"
              href={`${top.href}/troubleshooting`}
              text="Fixes for installing, for signing in and for a missing key."
            />
            {unplacedSets.map((s) => (
              <Also
                key={s.id}
                title={s.name}
                href={`/docs/releases/${s.members[0].toLowerCase()}`}
                text="New. Its changelog is here."
              />
            ))}
            <Also title="Company" href="/docs/company" text={more.find((m) => m.id === 'company')?.line} />
          </ul>
        </div>
      </section>
    </>
  )
}

function Also({ title, href, text }: { title: string; href: string; text?: string }) {
  return (
    <li>
      <Link href={href}>
        <b>{title}</b>
        <span>{text}</span>
      </Link>
    </li>
  )
}
