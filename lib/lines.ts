import data from '@/data/lines.json'
import { compareVersions, formatDate, latest, manifest, membersOf, plugin as manifestPlugin, releaseFeed, set as manifestSet, type ManifestPlugin } from '@/lib/manifest'

/**
 * The product lines, in one place.
 *
 * `data/lines.json` holds the families, their order, their one plain sentence,
 * their picture and where a reader goes first. The start page, the switcher in
 * the sidebar, the menu in the header, the start page of every family, the
 * search scopes, the share cards and the llms files all read it. Adding a
 * family is an entry there and a folder in `content/docs`.
 *
 * The checks at the end stop the build when this file is wrong, for example
 * when a family has no release. A released set that has no family yet only
 * warns: the manifest is refreshed by a job with nobody watching, and a new
 * release must not stop every later deploy. Until it has a family, the set is
 * shown on the start page with its changelog (`unplacedSets`).
 */
export type Go = { title: string; text?: string; href: string }
/** A step may show its result, and the plugin that does it. */
export type StepGo = Go & { image?: string; plugin?: string }
export type Task = { want: string; go: string; href: string }
export type Part = { name: string; text: string; href: string; image?: string }
/**
 * One tool of a family that has several. `id` is its page or folder in the
 * family. With an `action` that page opens with a picture and buttons, like a
 * family's own start page.
 */
export type Tool = Part & {
  id: string
  plugin: string
  /** That it needs no other plugin, when that is so. */
  alone?: string
  imageAlt?: string
  action?: Go
  install?: string
  videos?: string
}
export type Engine = { name: string; runs: string; href: string }
export type LineVideo = { youtube: string; title: string }

export type Line = {
  id: string
  name: string
  /** One sentence in the reader's words. The same on every page that shows the line. */
  line: string
  /** A few words, for the switcher and the header menu. */
  short: string
  icon: string
  /** The sets in the release manifest that belong to the line. */
  sets: string[]
  href: string
  steps?: StepGo[]
  tasks?: Task[]
  reference?: Go[]
}

export type Family = Line & {
  group: string
  belongs: string
  image: string
  imageAlt: string
  action: Go
  /** The page behind step 1. */
  install: string
  lite?: boolean
  steps: StepGo[]
  tasks: Task[]
  addons?: Part[]
  /** Instead of `addons`, when each of its tools can be used alone. */
  tools?: Tool[]
  engines?: Engine[]
  works?: Part[]
  videos?: LineVideo[]
  /** The family's own page with all its videos, when it has one. */
  videosPage?: string
  reference: Go[]
  /** The page about its tools for AI agents, when there is one. */
  agents?: string
  /** Under the table of its plugins: what the manifest cannot say. */
  pluginsNote?: Go & { go: string }
}

export const groups = data.groups

export const top = { ...data.top, href: `/docs/${data.top.id}` }

export const families: Family[] = data.families.map((f) => ({
  install: `/docs/${f.id}/install`,
  ...f,
  href: `/docs/${f.id}`,
  image: `/shots/families/${f.id}.jpg`,
}))

export const more: Line[] = data.more

export const allLines: Line[] = [top, ...families, ...more]

/** The line an address belongs to: its first part after `/docs`. */
export const lineOf = (slug: string | undefined): Line | undefined => allLines.find((l) => l.id === slug)
export const familyOf = (slug: string | undefined): Family | undefined => families.find((f) => f.id === slug)

export function line(id: string): Line {
  const l = lineOf(id)
  if (!l) throw new Error(`No line "${id}" in data/lines.json`)
  return l
}

/** The tool a page belongs to: `/docs/<family>/<tool>/...`. */
export const toolOf = (slugs: string[]): Tool | undefined => familyOf(slugs[0])?.tools?.find((t) => t.id === slugs[1])

/** Every plugin of a line, the toolsets last. */
export function pluginsOf(l: Line): ManifestPlugin[] {
  const all = l.sets.flatMap(membersOf)
  return [...all.filter((p) => p.role !== 'toolset'), ...all.filter((p) => p.role === 'toolset')]
}

/** `TerrainForgeMaterial` as a person writes it: "TerrainForge Material". */
export function pluginName(id: string): string {
  return id
    .replace(/^(\w*?Forge)(?=[A-Z])/, '$1 ')
    .replace(/Trellis/, 'TRELLIS')
    .replace(/Patina/, 'PATINA')
    .replace(/(?<=\w)Toolset$/, ' Toolset')
    .replace('GarmentMetaHuman', 'Garment MetaHuman')
    .replace(/^AutomationForge/, 'Automation Forge')
    .replace(/ {2,}/g, ' ')
}

const COST = { open: 'Free, open source', fab: 'Free', paid: 'Paid' } as const

/** One download that runs as Lite for free, and as Full when it is bought. */
export function hasLite(id: string): boolean {
  const p = manifestPlugin(id)
  return p?.role === 'core' && Boolean(families.find((f) => f.sets.includes(p.set))?.lite)
}

/** What a plugin costs, in words, from the release manifest. */
export function costOf(id: string): string {
  const p = manifestPlugin(id)
  if (!p) throw new Error(`No plugin "${id}" in the release manifest`)
  return hasLite(id) ? 'Lite is free, Full is paid' : COST[p.distribution]
}

/**
 * How far along a family is, in the words of the website, by the website's
 * rule (`stageOf` in its catalogue): it is read from the latest version of the
 * main plugin, so it cannot go stale.
 */
export function stageOf(l: Line): string {
  const core = l.sets.flatMap(membersOf).find((p) => p.role === 'core')
  const [major, minor] = (core && latest(core.id)?.version)?.split('.').map(Number) ?? []
  if (major === undefined) return ''
  if (major >= 1) return 'Released'
  if (minor >= 2) return 'Beta'
  return minor === 1 ? 'Early access' : 'Labs'
}

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** "eight", for a sentence. */
export const familyCount = NUMBERS[families.length] ?? String(families.length)

/** The Unreal versions the newest release of a plugin was built for. */
export function engineList(id: string): string[] {
  const v = latest(id)
  const all = manifestPlugin(id)?.versions ?? []
  return [...new Set(all.filter((x) => x.version === v?.version).map((x) => x.engine))].sort(compareVersions)
}

/** The sentence about Unreal versions on the shared pages, so that no page types one. */
export function unrealVersions(): string {
  const usual = engineList('AutomationForgeHub')
  const more = (f: Family) => pluginsOf(f).flatMap((p) => engineList(p.id)).filter((e) => !usual.includes(e))
  const wide = families.filter((f) => more(f).length)
  const extra = [...new Set(wide.flatMap(more))].sort(compareVersions)
  return (
    `Today the plugins run in Unreal Engine ${usual.join(' and ')}` +
    (extra.length ? `, and the ${wide.map((f) => f.name).join(' and ')} plugins also in ${extra.join(' and ')}` : '') +
    '.'
  )
}

export type News = { id: string; name: string; date: string; href: string }

/** What was released last: each plugin once, without the toolsets. */
export function news(sets: string[] | null, limit = 3): News[] {
  const seen = new Set<string>()
  const out: News[] = []
  for (const r of releaseFeed()) {
    if (r.role === 'toolset' || seen.has(r.pluginId)) continue
    if (sets && !sets.includes(r.setId)) continue
    seen.add(r.pluginId)
    out.push({
      id: r.pluginId,
      name: pluginName(r.pluginId),
      date: formatDate(r.releasedAt),
      href: `/docs/releases/${r.pluginId.toLowerCase()}`,
    })
    if (out.length === limit) break
  }
  return out
}

/** The same start page as text, for the llms files. */
export function startText(id: string, link: (href: string) => string): string {
  const l = line(id) as Family
  const list = (title: string, rows: string[] | undefined) =>
    rows?.length ? `\n## ${title}\n\n${rows.map((r) => `- ${r}`).join('\n')}\n` : ''
  const go = (g: StepGo) =>
    `[${g.title}](${link(g.href)})${g.plugin ? ` (${pluginName(g.plugin)}, ${costOf(g.plugin)})` : ''}${g.text ? `: ${g.text}` : ''}`
  const part = (p: Part) => `[${p.name}](${link(p.href)}): ${p.text}`
  const first: Go[] = l.install
    ? [{ title: 'Install it', text: `Add ${l.name} in the hub, then turn it on in your project.`, href: l.install }]
    : []
  return (
    `${l.line}\n` +
    list('Start here', [...first, ...(l.steps ?? [])].map(go)) +
    list('What do you want to do?', l.tasks?.map((t) => `${t.want}: [${t.go}](${link(t.href)})`)) +
    list('Add-ons', l.addons?.map(part)) +
    list('Its tools', l.tools?.map((t) => `${part(t)} ${t.alone ?? ''} ${costOf(t.plugin)}.`.replace(/ {2,}/g, ' '))) +
    list('Engines you can choose', l.engines?.map((e) => `[${e.name}](${link(e.href)}): ${e.runs}`)) +
    list('Works with', l.works?.map(part)) +
    (l.videosPage ? list('Videos', [`[All videos](${link(l.videosPage)})`]) : '') +
    list('Look something up', l.reference?.map(go))
  )
}

/** `<InstallLine>` as text. */
export function installText(id: string, link: (href: string) => string): string {
  const f = line(id) as Family
  return [
    `1. Get the hub and sign in: ${link('/docs/automation-forge/getting-started')}`,
    `2. Install ${f.name}: in the hub, open Plugins, pick ${manifestSet(f.sets[0])?.name} and press Install set. From the command line: ${f.sets.map((s) => `\`forge install ${s}\``).join(', ')}`,
    `3. Turn it on: open your project in Unreal, open Automation Forge in the toolbar, tick ${f.name} under Installed, and restart the editor.`,
  ].join('\n')
}

/* ------------------------------------------------------------------ checks */

const problems: string[] = []
const owner = new Map<string, string>()
for (const l of allLines) {
  for (const s of l.sets) {
    if (!manifestSet(s)) problems.push(`${l.id} names the set "${s}", which is not in the release manifest`)
    if (owner.has(s)) problems.push(`the set "${s}" is in both ${owner.get(s)} and ${l.id}`)
    owner.set(s, l.id)
  }
}
for (const f of families) {
  if (!f.sets.flatMap(membersOf).some((p) => latest(p.id))) problems.push(`${f.id} has no released plugin, so it cannot be shown`)
  for (const p of [...(f.steps ?? []), ...(f.tools ?? [])].flatMap((x) => x.plugin ?? [])) {
    if (!pluginsOf(f).some((x) => x.id === p)) problems.push(`${f.id} names the plugin "${p}", which is not one of its plugins`)
  }
  if (!groups.some((g) => g.id === f.group)) problems.push(`${f.id} is in an unknown group "${f.group}"`)
}

/** Released, and not in `data/lines.json` yet. */
export const unplacedSets = manifest.sets.filter((s) => !owner.has(s.id) && membersOf(s.id).some((p) => latest(p.id)))
for (const s of unplacedSets) {
  const text = `The released set "${s.id}" has no family in data/lines.json. The start page shows only its changelog. See "Add a family" in tools/LINES.md.`
  console.warn(process.env.GITHUB_ACTIONS ? `::warning file=data/lines.json::${text}` : `\n[lines] ${text}\n`)
}
if (problems.length) throw new Error(`data/lines.json:\n  ${problems.join('\n  ')}`)
