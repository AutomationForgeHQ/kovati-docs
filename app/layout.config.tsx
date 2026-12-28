import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { KovatiMark } from '@/components/KovatiMark'
import { families, more, top } from '@/lib/lines'

/**
 * The shared chrome.
 *
 * The header has one menu with every family, then Automation Forge, then the
 * three small lines. Resist adding a link per popular page: eight flat links is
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
    {
      type: 'menu',
      text: 'Plugins',
      on: 'nav',
      items: families.map((f) => ({
        ...link(f),
        menu: {
          className: 'kv-menu-item',
          children: (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.image} alt="" width={80} height={50} loading="lazy" />
              <span>
                <b>{f.name}</b>
                <small>{f.short}</small>
              </span>
            </>
          ),
        },
      })),
    },
    link(top),
    ...more.map(link),
  ],
  /** Renders its own icon button. Adding a second GitHub link duplicates it. */
  githubUrl: 'https://github.com/AutomationForgeHQ/kovati-docs',
}

export const homeOptions: BaseLayoutProps = {
  ...baseOptions,
  links: baseOptions.links?.map((l) => ({ ...l, on: 'all' as const })),
}
