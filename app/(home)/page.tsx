import { LineHome } from '@/components/LineHome'
import { site } from '@/lib/site'

/**
 * The front door. A wiki's landing page has one job: get someone into the
 * right section in one click. It is not a pitch, kovati.dev is the pitch.
 */
export const metadata = {
  /**
   * Absolute, or the root layout's `%s · Kovati Docs` template renders this
   * page as "Kovati Docs · Kovati Docs".
   */
  title: { absolute: 'Kovati Docs: plugins for Unreal Engine' },
  description: site.description,
}

export default function Home() {
  return (
    <main className="kv-home">
      <LineHome />
    </main>
  )
}
