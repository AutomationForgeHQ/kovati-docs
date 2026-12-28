'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronsUpDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover'

/**
 * The switcher at the top of the sidebar: which family am I in, and where else
 * can I go.
 *
 * Ours instead of the theme's, for two reasons. The theme shows one flat list,
 * and twelve entries need their groups. And the theme finds the current line by
 * looking for the page in every sidebar, so a family that links to the hub page
 * would look like the current line on the hub page. This one reads the address.
 */
export type SwitcherLine = { id: string; name: string; short: string; href: string; image?: string }
export type SwitcherGroup = { title?: string; lines: SwitcherLine[] }

export function LineSwitcher({ groups }: { groups: SwitcherGroup[] }) {
  const [open, setOpen] = useState(false)
  const id = usePathname().split('/')[2]
  const current = groups.flatMap((g) => g.lines).find((l) => l.id === id)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="kv-switch" aria-label={`${current?.name ?? 'Kovati Docs'}. Change family`}>
        <Face line={current} />
        <span>
          <b>{current?.name ?? 'Choose a family'}</b>
          <small>Change family</small>
        </span>
        <ChevronsUpDown className="ms-auto size-4 shrink-0 text-fd-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" className="kv-switch-list">
        {groups.map((g, i) => (
          <div key={g.title ?? i} role="group" aria-label={g.title}>
            {g.title ? <p>{g.title}</p> : null}
            {g.lines.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={l.id === id ? 'true' : undefined}
              >
                <Face line={l} />
                <span>
                  <b>{l.name}</b>
                  <small>{l.short}</small>
                </span>
              </Link>
            ))}
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}

/** The family's picture, or the amber line for Automation Forge. The rest has neither. */
function Face({ line }: { line?: SwitcherLine }) {
  if (line?.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={line.image} alt="" width={44} height={28} />
  }
  return line?.id === 'automation-forge' ? <i className="kv-switch-top" aria-hidden="true" /> : null
}
