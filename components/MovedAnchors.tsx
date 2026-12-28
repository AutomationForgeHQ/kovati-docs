'use client'

import { useEffect } from 'react'

/**
 * Sends an old deep link to the section's new page.
 *
 * A page that was split keeps its address, but `#nanite-needs-shader-model-6`
 * never reaches the server, so no redirect in firebase.json can follow it. This
 * looks the hash up in `data/moved-anchors.json` and goes there. It does
 * nothing when the page itself still has an element with that id.
 */
export function MovedAnchors({ moved }: { moved: Record<string, string> }) {
  useEffect(() => {
    const follow = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (id && Object.hasOwn(moved, id) && !document.getElementById(id)) {
        window.location.replace(moved[id])
      }
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [moved])
  return null
}
