import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import type { ReactNode } from 'react'
import { baseOptions } from '@/app/layout.config'
import { LineSwitcher, type SwitcherLine } from '@/components/LineSwitcher'
import { families, groups, more, top, type Line } from '@/lib/lines'
import { source } from '@/lib/source'

/**
 * Each product line has a sidebar of its own, because its `meta.json` says
 * `"root": true`. The switcher above it is ours (`tabs={false}` turns the
 * theme's off) and reads `data/lines.json`.
 */
const entry = (l: Line & { image?: string }): SwitcherLine => ({
  id: l.id,
  name: l.name,
  short: l.short,
  href: l.href,
  image: l.image,
})

const switcher = [
  { lines: [entry(top)] },
  ...groups.map((g) => ({ title: g.title, lines: families.filter((f) => f.group === g.id).map(entry) })),
  { title: 'Also here', lines: more.map(entry) },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.pageTree}
      {...baseOptions}
      tabs={false}
      sidebar={{ banner: <LineSwitcher groups={switcher} /> }}
    >
      {children}
    </DocsLayout>
  )
}
