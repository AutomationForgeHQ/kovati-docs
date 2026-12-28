'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { useDocsSearch } from 'fumadocs-core/search/client'
import { searchClient } from '@/lib/search-client'
import type { SharedProps } from 'fumadocs-ui/contexts/search'
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search'

/**
 * The search dialog, wired to two statically exported indexes.
 *
 * The site exports to plain files, so there is no server to answer a query.
 * `createSearchAPI(...).staticGET` writes each index out at build time and
 * `searchClient()` downloads one, searches in the browser and puts the
 * best page first.
 *
 * There are two because release notes grow without limit and the pages people
 * read do not, see `lib/search-index.ts`. Inside a family the search starts in
 * **that family**; everywhere else it starts in **All docs**. Both are the same
 * download, filtered by tag. **Changelogs** is every release note of every
 * plugin, and is only downloaded if somebody presses it.
 *
 * The dialog is assembled here rather than configured, because the built-in
 * one's `type: 'static'` shortcut is deprecated in this version — its own type
 * says "re-create the dialog instead for other clients". Building it is the
 * supported route and survives that option being removed.
 *
 * Note for anyone testing this: **search does not work against `next dev`
 * reached over `127.0.0.1`.** The dev server blocks cross-origin access to
 * `/_next/` resources, the dialog's chunk is one, and it fails silently with
 * nothing in the console. Test against `next build` + a static server.
 */

type Scope = 'family' | 'docs' | 'changelogs'

const INDEX: Record<Scope, string> = {
  family: '/api/search',
  docs: '/api/search',
  changelogs: '/api/search-changelogs',
}

/** `links` is every family, name and address. */
export default function KovatiSearchDialog({ links = [], ...props }: SharedProps & { links?: Array<[string, string]> }) {
  const id = usePathname().split('/')[2]
  const name = links.find(([, href]) => href === `/docs/${id}`)?.[0]
  const family = id && name ? { id, name } : undefined
  const [chosen, setChosen] = useState<{ scope: Scope; at?: string }>()
  const [text, setText] = useState('')
  // A choice holds until the reader walks into another family.
  const scope: Scope = chosen && chosen.at === family?.id ? chosen.scope : family ? 'family' : 'docs'

  return (
    <SearchDialogFor
      // Remounting is what swaps the index. The hook downloads its database
      // once and keeps it; handing the same hook a different client mid-life
      // leaves the old results on screen under the new label.
      key={scope + (scope === 'family' ? family?.id : '')}
      scope={scope}
      family={family}
      onScopeChange={(s) => setChosen({ scope: s, at: family?.id })}
      text={text}
      onTextChange={setText}
      {...props}
    />
  )
}

function SearchDialogFor({
  scope,
  family,
  onScopeChange,
  text,
  onTextChange,
  ...props
}: SharedProps & {
  scope: Scope
  family?: { id: string; name: string }
  onScopeChange: (s: Scope) => void
  /** Kept above the remount, so that changing the scope keeps what was typed. */
  text: string
  onTextChange: (s: string) => void
}) {
  const tag = scope === 'family' ? family?.id : undefined
  const client = useMemo(() => searchClient({ from: INDEX[scope], tag }), [scope, tag])
  const { search, setSearch, query } = useDocsSearch({ client })

  useEffect(() => {
    if (search !== text) setSearch(text)
  }, [search, text, setSearch])

  const scopes: Array<[Scope, string]> = [
    ...(family ? [['family', family.name] as [Scope, string]] : []),
    ['docs', 'All docs'],
    ['changelogs', 'Changelogs'],
  ]
  const nothing = scope === 'family' && Array.isArray(query.data) && query.data.length === 0

  return (
    <SearchDialog
      search={search}
      onSearchChange={(s) => {
        onTextChange(s)
        setSearch(s)
      }}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          {/* The placeholder is the theme's own translated string. */}
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>

        <div role="group" aria-label="Where to search" className="flex flex-wrap gap-1 border-b px-3 pb-2 not-prose">
          {scopes.map(([s, label]) => (
            <button
              key={s}
              type="button"
              onClick={() => onScopeChange(s)}
              aria-pressed={s === scope}
              className={
                'rounded-md px-2.5 py-1.5 text-xs transition-colors ' +
                (s === scope
                  ? 'bg-fd-primary/10 text-fd-primary'
                  : 'text-fd-muted-foreground hover:bg-fd-accent')
              }
            >
              {label}
            </button>
          ))}
        </div>

        <SearchDialogList items={query.data !== 'empty' ? query.data : null} />
        {nothing ? (
          <p className="px-4 pb-4 text-center text-sm">
            <button type="button" className="kv-link" onClick={() => onScopeChange('docs')}>
              Search all docs instead
            </button>
          </p>
        ) : null}
        <SearchDialogFooter>
          <p className="text-xs text-fd-muted-foreground">
            {scope === 'family'
              ? `${family?.name}, and what it needs from Automation Forge.`
              : scope === 'changelogs'
                ? 'Every release note of every plugin.'
                : 'Everything but the release notes. Those are under Changelogs.'}{' '}
            The search runs in your browser. Nothing is sent anywhere.
          </p>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  )
}
