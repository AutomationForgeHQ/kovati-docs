import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { source } from '@/lib/source'
import { address, site } from '@/lib/site'
import { costOf, engineList, familyOf, installOf, installText, line, pluginsOf, pluginName, startText, unrealVersions } from '@/lib/lines'
import { compareVersions, formatDate, latest, manifest, membersOf, plugin, type ManifestPlugin } from '@/lib/manifest'
import { video, videosIn, videoGroups, watchUrl } from '@/lib/videos'

/**
 * Pages as plain text: `/llms-full.txt` is every page as one document,
 * `/llms/<family>.txt` is one family with the Automation Forge pages it needs, and the
 * address of any page with `.md` at the end is that page alone.
 *
 * The companions to `/llms.txt`: that one is an index worth fetching first,
 * these are the text for anything that would rather hold the whole thing than
 * make a request per page.
 *
 * Read from the MDX on disk rather than from the rendered HTML. The source is
 * already Markdown, which is what the reader wants, and going through the DOM
 * would mean stripping navigation, sidebars and a table of contents back out
 * of every page.
 *
 * The cleaning below is deliberately conservative. A `<Shot>`'s `alt` is a
 * careful description of a screenshot somebody cannot see, which is exactly
 * what a model wants and exactly what a naive JSX strip would throw away.
 */

const attr = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? ''
const flat = (body: string) => body.replace(/\s+/g, ' ').trim()

function videoLine(id: string, caption?: string): string {
  const v = video(id)
  const url = watchUrl(v)
  return url ? `\n> Video: ${v.title}: ${caption || v.summary} ${url}\n` : ''
}

/** One plugin as a line: what it is called, what it costs, where it runs, its version. */
function pluginRow(p: ManifestPlugin): string {
  const v = latest(p.id)
  const parts = [
    costOf(p.id),
    engineList(p.id).length ? `Unreal Engine ${engineList(p.id).join(' and ')}` : '',
    v ? `Version ${v.version}, ${formatDate(v.releasedAt)}` : 'Not released',
  ]
  return `- ${pluginName(p.id)} (${p.id}, ${p.role}): ${parts.filter(Boolean).join('. ')}. ${address(`/docs/releases/${p.id.toLowerCase()}`)}`
}
const pluginRows = (list: ManifestPlugin[]) => `\n${list.map(pluginRow).join('\n')}\n`

/** The newest releases, as `<ReleaseNotes>` lists them. */
function releaseRows(list: ManifestPlugin[]): string {
  const rows = list
    .flatMap((p) => p.changelog.map((c) => ({ id: p.id, ...c })))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || compareVersions(b.version, a.version))
    .slice(0, 3)
    .map((c) => `- ${c.id} ${c.version}, ${formatDate(c.date)}: ${address(`/docs/releases/${c.id.toLowerCase()}`)}`)
  return rows.length ? `\n${rows.join('\n')}\n` : ''
}

/** Turn one MDX file into something worth reading as plain text. `url` is the page's own address. */
function clean(mdx: string, url: string): string {
  let out = mdx

  // Frontmatter is carried separately, as a heading and a description.
  out = out.replace(/^---\n[\s\S]*?\n---\n/, '')

  // The generated changelog pages carry a note meant for whoever edits them.
  out = out.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')

  // A screenshot becomes its description. The alt text is the only part a
  // reader without eyes can use, and it was written for exactly that job.
  out = out.replace(/<Shot\b[\s\S]*?\/>/g, (tag) => {
    const alt = /alt="([^"]*)"/.exec(tag)?.[1]
    const caption = /caption="([^"]*)"/.exec(tag)?.[1]
    const parts = [alt && `Screenshot: ${alt}`, caption].filter(Boolean)
    return parts.length ? `\n> ${parts.join(' — ')}\n` : ''
  })

  // A video becomes its title rather than an embed nobody can play.
  out = out.replace(/<YouTube\b[\s\S]*?\/>/g, (tag) => {
    const id = /id="([^"]*)"/.exec(tag)?.[1]
    const title = /title="([^"]*)"/.exec(tag)?.[1]
    return id ? `\n> Video: ${title ?? id} — https://youtu.be/${id}\n` : ''
  })

  // The same for a video from the registry, once it is published.
  out = out.replace(/<Video\s+id="([^"]*)"[^>]*\/>/g, (tag, id) => videoLine(id, attr(tag, 'caption')))
  out = out.replace(/<VideoCourse\b[^>]*\/>/g, (tag) => {
    const only = /group="([^"]*)"/.exec(tag)?.[1]
    return videoGroups
      .filter((g) => !only || g.id === only)
      .flatMap((g) => videosIn(g.id).map((v) => videoLine(v.id)))
      .join('')
  })

  // The guide components: keep what they say, drop the boxes.
  out = out.replace(/<StartRow\b([^>]*?)\/>/g, (_m, a) =>
    `- ${attr(a, 'have')}: [${attr(a, 'go')}](${address(attr(a, 'href'))})\n`)
  out = out.replace(/<StartRow\b([^>]*?)>([\s\S]*?)<\/StartRow>/g, (_m, a, body) =>
    `- ${attr(a, 'have')}: [${attr(a, 'go')}](${address(attr(a, 'href'))}). ${flat(body)}\n`)
  out = out.replace(/<TaskInfo\b([\s\S]*?)\/>/g, (_m, a) =>
    [['You need', 'need'], ['You get', 'get'], ['In Lite', 'lite']]
      .filter(([, k]) => attr(a, k))
      .map(([label, k]) => {
        const id = k === 'need' && attr(a, 'plugin')
        const on = id ? `${pluginName(id)}, turned on in your project (${address(installOf(id))}). ` : ''
        return `- ${label}: ${on}${attr(a, k)}`
      })
      .join('\n') + '\n')
  out = out.replace(/<AskAgent[^>]*>([\s\S]*?)<\/AskAgent>/g, (_m, body) =>
    `\nWith an AI agent, ask:\n\n> ${flat(body)}\n`)
  out = out.replace(/<\/?StartHere>/g, '')

  // Callouts are prose with an emphasis. Keep the prose, mark the emphasis.
  out = out.replace(/<Callout\s+type="warn"[^>]*>/g, '\n**Warning:**\n')
  out = out.replace(/<Callout[^>]*>/g, '\n**Note:**\n')
  out = out.replace(/<\/Callout>/g, '\n')

  // Steps and Cards are layout. Their contents are the content.
  out = out.replace(/<\/?(Steps|Step|Cards|Tabs|Tab|Files|Folder|Accordions|Accordion)[^>]*>/g, '')

  // A Card is a link with a description; keep both.
  out = out.replace(/<Card\s+title="([^"]*)"\s+href="([^"]*)"\s+description="([^"]*)"\s*\/>/g,
    (_m, t, h, d) => `- [${t}](${address(h)}): ${d}`)

  // These read the manifest, and so does this.
  out = out.replace(/<SetMembers\s+set="([^"]*)"\s*\/>/g,
    (_m, s) => pluginRows(membersOf(s)))
  out = out.replace(/<ReleaseNotes\b([^>]*)\/>/g, (_m, a) => {
    const one = plugin(attr(a, 'plugin'))
    return releaseRows(one ? [one] : membersOf(attr(a, 'set')))
  })
  out = out.replace(/<DistributionTable\s*\/>/g, () =>
    ([['open', 'Open source'], ['fab', 'Free, closed source'], ['paid', 'Paid']] as const)
      .map(([tier, title]) => `\n### ${title}\n${pluginRows(manifest.plugins.filter((p) => p.distribution === tier))}`)
      .join(''))
  out = out.replace(/<PluginVersion[^>]*\/>/g, '')

  // A line's own components, from the same data the page draws them from.
  const link = address
  out = out.replace(/<LineStart\s+line="([^"]*)"\s*\/?>/g, (_m, id) => startText(id, link))
  out = out.replace(/<\/LineStart>/g, '')
  out = out.replace(/<InstallLine\s+line="([^"]*)"\s*\/>/g, (_m, id) => installText(id, link))
  out = out.replace(/<UnrealVersions\s*\/>/g, unrealVersions)
  out = out.replace(/<EngineVersions\s+plugin="([^"]*)"\s*\/>/g, (_m, id) => engineList(id).join(' or '))
  out = out.replace(/<PluginsNote\s+line="([^"]*)"\s*\/>/g, (_m, id) => familyOf(id)?.pluginsNote?.title ?? '')
  out = out.replace(/<(?:LinePlugins|LineNews)\s+line="([^"]*)"\s*\/>/g, (_m, id) => {
    const note = familyOf(id)?.pluginsNote
    return pluginRows(pluginsOf(line(id))) + (note ? `\n${note.title} [${note.go}](${address(note.href)}).\n` : '')
  })

  // Anything else self-closing that survived is layout we do not need.
  out = out.replace(/<[A-Z][\w.]*\b[^>]*\/>/g, '')

  // What is left of the page format inside table cells.
  out = out.replace(/<br\s*\/?>/g, '. ').replace(/<\/?span\b[^>]*>/g, '')

  // Relative links are meaningless in a file somebody fetched on its own.
  out = out.replace(/\]\(([/#][^)\s]*)\)/g, (_m, href) => `](${address(href.startsWith('#') ? url + href : href)})`)

  return out.replace(/\n{3,}/g, '\n\n').trim()
}

export type DocPage = ReturnType<typeof source.getPages>[number]

/** One page: its title, its description, its address, and its text. */
export function pageText(page: DocPage): string {
  let body = ''
  try {
    // `page.path` is the file, relative to the collection. The slugs are not
    // enough: `index.mdx` and `(group)` folders do not appear in them.
    body = clean(readFileSync(join(process.cwd(), 'content', 'docs', page.path), 'utf8'), page.url)
  } catch (e) {
    // Only a file that cannot be read. Anything else is a mistake in this file.
    if (!(e instanceof Error && 'code' in e)) throw e
    // It still belongs in the text, with its title and its link, rather than
    // vanishing without explanation.
    body = '_(Source unavailable at build; read this page on the site.)_'
  }
  return [
    `# ${page.data.title}`,
    '',
    ...(page.data.description ? [`> ${page.data.description}`, ''] : []),
    `Source: ${address(page.url)}`,
    '',
    body,
    '',
  ].join('\n')
}

export function pagesAsText(pages: DocPage[], title: string, what: string): Response {
  const head = [
    `# ${site.name} — ${title}`,
    '',
    `> ${site.description}`,
    '',
    `${what} The index is at ${site.url}/llms.txt. Any page alone is at its address`,
    `with .md at the end, for example ${site.url}/docs/terrainforge/install.md.`,
    '',
    'Screenshots appear as their alt text, which was written to describe them to',
    'somebody who cannot see them. Videos appear as a title and a link.',
    '',
  ]
  return textResponse([head.join('\n'), ...pages.map(pageText)].join('\n---\n\n'))
}

export const textResponse = (text: string, type = 'text/plain') =>
  new Response(text, { headers: { 'Content-Type': `${type}; charset=utf-8` } })
