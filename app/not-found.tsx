import type { Metadata } from 'next'
import Link from 'next/link'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import { homeOptions } from '@/app/layout.config'
import { FamilyTile } from '@/components/LineHome'
import { SearchButton } from '@/components/SearchButton'
import { families, top } from '@/lib/lines'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

/** The export writes this as `404.html`, which Firebase shows for every unknown address. */
export default function NotFound() {
  return (
    <HomeLayout {...homeOptions}>
      <main className="kv-home">
        <div className="kv-top">
          <div>
            <h1 className="kv-wide">This page is not here</h1>
            <p>It may have moved. Search for it, or choose your family.</p>
          </div>
          <SearchButton />
        </div>
        <ul className="kv-minis !mt-9">
          {families.map((f) => (
            <li key={f.id}>
              <FamilyTile family={f} small />
            </li>
          ))}
        </ul>
        <p className="mt-10">
          For the hub, your account and keys, go to{' '}
          <Link href={top.href} className="kv-link">
            {top.name}
          </Link>
          .
        </p>
      </main>
    </HomeLayout>
  )
}
