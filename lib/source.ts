import { docs } from '@/.source/server'
import type * as PageTree from 'fumadocs-core/page-tree'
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

/**
 * The pages before and after this one, in its own line.
 *
 * The theme's own answer follows the sidebar, and a family's sidebar ends with
 * links to Automation Forge: the last page of a family would lead to the hub.
 */
export function near(page: { url: string; slugs: string[] }) {
  const own = `/docs/${page.slugs[0]}`
  const folder = source.pageTree.children.find(
    (n): n is PageTree.Folder =>
      n.type === 'folder' && (n.index?.url === own || n.children.some((c) => c.type === 'page' && c.url === own)),
  )
  const list: PageTree.Item[] = []
  const add = (nodes: PageTree.Node[]) => {
    for (const n of nodes) {
      if (n.type === 'folder') add(n.index ? [n.index, ...n.children] : n.children)
      else if (n.type === 'page' && (n.url === own || n.url.startsWith(`${own}/`)) && !list.some((x) => x.url === n.url)) {
        list.push(n)
      }
    }
  }
  if (folder) add([folder])
  const at = list.findIndex((n) => n.url === page.url)
  const item = (n: PageTree.Item | undefined) => n && { name: n.name, description: n.description, url: n.url }
  return at < 0 ? {} : { previous: item(list[at - 1]), next: item(list[at + 1]) }
}
