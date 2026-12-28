import { docs } from '@/.source/server'
import type * as PageTree from 'fumadocs-core/page-tree'
import { loader } from 'fumadocs-core/source'
import { icons } from 'lucide-react'
import { createElement } from 'react'
import { familyOf, lineOf } from '@/lib/lines'

/**
 * The whole wiki is one collection under `/docs`, split into *roots* — a
 * `meta.json` carrying `"root": true` marks a product line, and Fumadocs then
 * gives that line its own sidebar tree with a switcher above it.
 *
 * What a line is called, its picture and its place on the start page are in
 * `data/lines.json`. See "Product lines" in README.md.
 */
/** From this many entries on, a folder's `---Headings---` become folders of their own. */
const MANY = 12

/**
 * A long folder, sorted into the groups its `meta.json` already names.
 *
 * TerrainForge has a folder with thirty pages. Open, that is a wall. Grouped,
 * it is eight short lines, and the group with the page you read is open. The
 * writer still only writes `---Shape the land---` in `meta.json`.
 */
function grouped(folder: PageTree.Folder): PageTree.Folder {
  if (folder.root || folder.children.length < MANY || !folder.children.some((n) => n.type === 'separator')) return folder
  const children: PageTree.Node[] = []
  let group: PageTree.Folder | undefined
  for (const n of folder.children) {
    if (n.type === 'separator') {
      // The first group is where a new reader starts, so it is open.
      group = { type: 'folder', $id: `${folder.$id}/${children.length}`, name: n.name, defaultOpen: !group, children: [] }
      children.push(group)
    } else (group?.children ?? children).push(n)
  }
  return { ...folder, children }
}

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
        folder(node, folderPath) {
          // `(terrain)` is not part of an address, so its first page cannot be an
          // `index.mdx`. It is the folder's start page all the same.
          const [first, ...rest] = node.children
          const own = /\(\w+\)$/.test(folderPath) && !node.index && first?.type === 'page'
          return grouped(own ? { ...node, index: first, children: rest } : node)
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

/** The pages of one line, in the order of its sidebar. */
export function pagesInOrder(id: string) {
  const own = `/docs/${id}`
  const pages = source.getPages().filter((p) => p.slugs[0] === id)
  const urls: string[] = []
  const add = (nodes: PageTree.Node[]) => {
    for (const n of nodes) {
      if (n.type === 'folder') add(n.index ? [n.index, ...n.children] : n.children)
      else if (n.type === 'page' && (n.url === own || n.url.startsWith(`${own}/`))) urls.push(n.url)
    }
  }
  add(source.pageTree.children.filter((n) => n.type === 'folder'))
  // A page that is in no sidebar comes last, it is not lost.
  const at = (url: string) => (urls.includes(url) ? urls.indexOf(url) : urls.length)
  return pages.sort((a, b) => at(a.url) - at(b.url) || a.url.localeCompare(b.url))
}

/**
 * The steps on the start page of a family with several tools lead from one tool to the next.
 * So does the Next button on the page of such a step: from the finished level to its ground,
 * and not to the reference page that follows in the sidebar.
 */
function stepAfter(url: string): PageTree.Item | undefined {
  const family = familyOf(url.split('/')[2])
  if (!family?.tools) return
  const at = family.steps.findIndex((s) => s.href === url)
  const next = at < 0 ? undefined : family.steps[at + 1]
  if (!next || next.plugin === family.steps[at].plugin) return
  const page = source.getPages().find((p) => p.url === next.href)
  return page && { type: 'page', name: page.data.title, description: page.data.description, url: page.url }
}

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
  if (folder && familyOf(page.slugs[0])?.tools) {
    // A family of several tools: the last page of one does not lead into the next.
    const holds = (n: PageTree.Node): boolean =>
      n.type === 'folder' ? n.index?.url === page.url || n.children.some(holds) : n.type === 'page' && n.url === page.url
    const tool = folder.children.find((n) => n.type === 'folder' && holds(n))
    const start = folder.index ?? folder.children.find((n) => n.type === 'page')
    if (tool) add([start as PageTree.Item, tool])
    else add([...(folder.index ? [folder.index] : []), ...folder.children.filter((n) => n.type !== 'folder')])
  } else if (folder) add([folder])
  const at = list.findIndex((n) => n.url === page.url)
  const item = (n: PageTree.Item | undefined) => n && { name: n.name, description: n.description, url: n.url }
  return at < 0 ? {} : { previous: item(list[at - 1]), next: item(stepAfter(page.url) ?? list[at + 1]) }
}
