import Link from 'next/link'
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { KovatiMark } from '@/components/KovatiMark'
import { families, groups, more, top, type Family } from '@/lib/lines'

/**
 * The shared chrome.
 *
 * The header has Automation Forge, one menu with every family, and the three
 * small lines. The menu has the order of the switcher and of the start page:
 * Automation Forge on top, then the two groups with their titles. The phone has
 * only the menu, so there Automation Forge is not listed twice. Resist adding a link per popular page: eight flat links is
 * a list, not a structure, and the marketing site already learned that lesson
 * the expensive way.
 *
 * Everything here is `on: 'nav'`, and that is load-bearing. Inside the docs
 * the sidebar already has the switcher with the same lines, and a link without
 * `on: 'nav'` renders in the header *and* in the sidebar. The start page has no
 * sidebar, so `homeOptions` puts them in its phone menu as well.
 *
 * Kovati Studio, Kovati Pro and any plugin without a release are deliberately
 * absent: an entry that points at an empty section promises documentation
 * that is not there. `lib/lines.ts` stops the build if one is added.
 */
const link = (l: { name: string; href: string; short: string }) => ({
  text: l.name,
  url: l.href,
  active: 'nested-url' as const,
  description: l.short,
  on: 'nav' as const,
})

function PluginMenu() {
  return (
    <div className="kv-menu">
      <Link href={top.href} className="kv-menu-item">
        <i className="kv-switch-top" aria-hidden="true" />
        <span>
          <b>{top.name}</b>
          <small>{top.short}</small>
        </span>
      </Link>
      {groups.map((g) => (
        <div key={g.id} role="group" aria-label={g.title}>
          <p>{g.title}</p>
          <div>
            {families
              .filter((f) => f.group === g.id)
              .map((f) => (
                <MenuItem key={f.id} family={f} />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function MenuItem({ family: f }: { family: Family }) {
  return (
    <Link href={f.href} className="kv-menu-item">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.image} alt="" width={80} height={50} loading="lazy" />
      <span>
        <b>{f.name}</b>
        <small>{f.short}</small>
      </span>
    </Link>
  )
}

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <>
        <KovatiMark className="h-5 w-5" />
        <span className="font-semibold tracking-tight">Kovati Docs</span>
      </>
    ),
    transparentMode: 'top',
  },
  links: [
    link(top),
    { type: 'menu', text: 'Plugins', on: 'nav', items: [{ type: 'custom', children: <PluginMenu /> }] },
    ...more.map(link),
  ],
  /** Renders its own icon button. Adding a second GitHub link duplicates it. */
  githubUrl: 'https://github.com/AutomationForgeHQ/kovati-docs',
}

export const homeOptions: BaseLayoutProps = {
  ...baseOptions,
  links: baseOptions.links?.map((l, i) => (i === 0 ? l : { ...l, on: 'all' as const })),
}
