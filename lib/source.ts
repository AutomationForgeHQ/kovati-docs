import { docs } from '@/.source/server'
import { loader } from 'fumadocs-core/source'
import { icons } from 'lucide-react'
import { createElement } from 'react'
import { lineOf } from '@/lib/lines'

/**
 * The whole wiki is one collection under `/docs`, split into *roots* — a
 * `meta.json` carrying `"root": true` marks a product line, and Fumadocs then
 * gives that line its own sidebar tree with a switcher above it.
 *
 * What a line is called, its picture and its place on the start page are in
 * `data/lines.json`. See "Product lines" in README.md.
 */
export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
  pageTree: {
    transformers: [
      {
        // The first page of a line carries the line's name as its title. In the
        // line's own sidebar, right under that same name, it says what it is.
        file(node, filePath) {
          return filePath && /^[\w-]+\/index\.mdx$/.test(filePath) && lineOf(filePath.split('/')[0])?.steps
            ? { ...node, name: 'Start here' }
            : node
        },
      },
    ],
  },
  /**
   * Resolve a frontmatter or `meta.json` icon name against lucide.
   *
   * The unhelpful part of the original was the silent `return`: a name lucide
   * no longer has produced no icon and no complaint, so `Building2`, `Smile`
   * and `Home` sat dead in the sidebar for weeks and were noticed by eye. They
   * had all been renamed upstream — `Building`, `FaceSlightlySmiling`,
   * `House`.
   *
   * It warns rather than throws because a missing icon is cosmetic and should
   * not stop a build, but it must be visible. The name is in the message, so
   * the fix is a search-and-replace rather than a hunt.
   */
  icon(name) {
    if (!name) return
    if (name in icons) return createElement(icons[name as keyof typeof icons])
    console.warn(
      `[icons] "${name}" is not a lucide icon in this version — nothing will render. ` +
        `It was probably renamed upstream.`,
    )
  },
})

export type Page = ReturnType<typeof source.getPage>
