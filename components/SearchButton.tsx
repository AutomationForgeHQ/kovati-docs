'use client'

import { Search } from 'lucide-react'
import { useSearchContext } from 'fumadocs-ui/contexts/search'

/** Looks like a search field, opens the search dialog. */
export function SearchButton() {
  const { setOpenSearch } = useSearchContext()
  return (
    <button type="button" className="kv-search" onClick={() => setOpenSearch(true)}>
      <Search className="size-4" aria-hidden="true" />
      Search all docs
    </button>
  )
}
