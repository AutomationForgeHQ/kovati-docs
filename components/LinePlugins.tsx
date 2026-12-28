import Link from 'next/link'
import { Step, Steps } from 'fumadocs-ui/components/steps'
import { formatDate, latest, set as setOf, type ManifestPlugin } from '@/lib/manifest'
import { costOf, engineList, familyOf, line, pluginName, pluginsOf, unrealVersions } from '@/lib/lines'
import { WhatChanged } from '@/components/WhatChanged'

/**
 * How to install one family, and what is in it.
 *
 * Someone who bought one plugin should not have to leave its family to install
 * it, and nobody should keep eight copies of the same three steps in step. So
 * the steps are here, and every name, licence and engine version is read from
 * the release manifest.
 */

const KIND: Record<ManifestPlugin['role'], string> = {
  core: 'The tool itself',
  provider: 'An engine that does the work',
  adapter: 'Connects it to MetaHuman',
  addon: 'An add-on',
  post: 'An add-on',
  toolset: 'The same tools for an AI agent',
  app: 'An app',
}

/** What a plugin is. The one provider that is not an engine is DeepL, which translates. */
const kind = (p: ManifestPlugin) => (p.id === 'SpeechForgeDeepL' ? 'An add-on that translates' : KIND[p.role] ?? '')

const engines = (p: ManifestPlugin) => engineList(p.id).join(' and ')

const link = 'underline decoration-dotted underline-offset-4 hover:text-fd-primary'

export function InstallLine({ line: id }: { line: string }) {
  const family = familyOf(id)
  if (!family) throw new Error(`<InstallLine line="${id}">: not a family`)
  const plugins = pluginsOf(family)
  const core = plugins.find((p) => p.set === family.sets[0] && p.role === 'core')
  const buyFirst = core?.distribution === 'paid' && !family.lite
  // The menu is a plugin of its own, and may not be built for every version a family runs in.
  const menu = engineList('AutomationForgeHub')
  const without = core ? engineList(core.id).filter((e) => !menu.includes(e)) : []
  const paid = plugins.filter((p) => p.distribution === 'paid' && p !== core)

  return (
    <Steps>
      <Step>
        <h3 id="hub">Get the hub and sign in</h3>
        <p>
          The hub is a small Windows app that installs every Forge plugin. If you already use another one, you have
          it. If not, <Link href="/docs/automation-forge/getting-started">get the hub and make a free account</Link>.
        </p>
      </Step>
      <Step>
        <h3 id="install">Install {family.name}</h3>
        {buyFirst ? (
          <p>
            {family.name} is a paid plugin. Buy it once on <a href="https://app.kovati.dev">your account page</a>, then
            install it here.
          </p>
        ) : null}
        <p>
          In the hub, open <b>Plugins</b>, pick <b>{setOf(family.sets[0])?.name}</b> and press <b>Install set</b>.
          {family.lite ? ` It installs as Lite, which is free. When you buy Full, the same copy becomes Full.` : ''}
          {family.sets.length > 1
            ? ` ${family.sets
                .slice(1)
                .map((s) => setOf(s)?.name)
                .join(' and ')} is a set of its own: install it the same way if you want it.`
            : ''}
        </p>
        {paid.length ? (
          <p>
            {paid.map((p) => pluginName(p.id)).join(' and ')} {paid.length > 1 ? 'are' : 'is'} paid, so <b>Install set</b>{' '}
            leaves {paid.length > 1 ? 'them' : 'it'} out. Buy {paid.length > 1 ? 'them' : 'it'} on{' '}
            <a href="https://app.kovati.dev">your account page</a>. Then press <b>Refresh</b> in the hub, press{' '}
            <b>Install</b> beside {paid.length > 1 ? 'them' : 'it'}, and tick {paid.length > 1 ? 'them' : 'it'} in the next
            step.
          </p>
        ) : null}
        <p>Or from the command line:</p>
        <pre className="kv-code">
          <code>{family.sets.map((s) => `forge install ${s}`).join('\n')}</code>
        </pre>
      </Step>
      <Step>
        <h3 id="turn-on">Turn it on in your project</h3>
        <p>
          Open your project in Unreal. In the toolbar, open <b>Automation Forge</b>, tick {family.name} under{' '}
          <b>Installed</b>, and tick any add-on or engine you want to use. Then restart the editor.
        </p>
        {without.length ? (
          <p>
            Unreal Engine {without.join(' and ')} does not have the Automation Forge menu. There, open{' '}
            <b>Edit</b>, then <b>Plugins</b>, and tick them in that window.
          </p>
        ) : null}
      </Step>
    </Steps>
  )
}

/** Every plugin of a line: what it is, what it costs, where it runs, its version. */
export function LinePlugins({ line: id }: { line: string }) {
  const rows = pluginsOf(line(id))
  const note = familyOf(id)?.pluginsNote
  return (
    <div className="kv-plugins not-prose my-6">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-fd-muted/60">
          <tr className="text-left">
            <th className="px-3 py-2 font-semibold">Plugin</th>
            <th className="px-3 py-2 font-semibold">Licence</th>
            <th className="px-3 py-2 font-semibold">Unreal Engine</th>
            <th className="px-3 py-2 font-semibold">Version</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const v = latest(p.id)
            return (
              <tr key={p.id} className="border-t border-fd-border align-top">
                <td className="px-3 py-2">
                  <span className="font-medium">{pluginName(p.id)}</span>
                  <span className="block text-xs text-fd-muted-foreground">{kind(p)}</span>
                </td>
                <td className="px-3 py-2">{costOf(p.id)}</td>
                <td className="px-3 py-2" data-unreal="">
                  {engines(p)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {v ? (
                    <Link href={`/docs/releases/${p.id.toLowerCase()}`} className={link}>
                      {v.version}
                    </Link>
                  ) : (
                    'not released'
                  )}
                  {v ? <span className="block text-xs text-fd-muted-foreground">{formatDate(v.releasedAt)}</span> : null}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {note ? (
        <p>
          {note.title}{' '}
          <Link href={note.href} className={link}>
            {note.go}
          </Link>
          .
        </p>
      ) : null}
    </div>
  )
}

/** Which Unreal versions the plugins run in, for the pages every family shares. */
export const UnrealVersions = () => <p>{unrealVersions()}</p>

/** "5.8 or 5.9": the Unreal versions one plugin runs in, for a sentence. */
export function EngineVersions({ plugin }: { plugin: string }) {
  const list = engineList(plugin)
  if (!list.length) throw new Error(`<EngineVersions plugin="${plugin}">: not released`)
  return <>{list.join(' or ')}</>
}

/** The "What is new" page of a line: what changed first, the versions after it. */
export function LineNews({ line: id }: { line: string }) {
  const l = line(id)
  return (
    <>
      <WhatChanged sets={l.sets} />
      <h2 id="versions">Every plugin and its version</h2>
      <p>A version opens its changelog, with everything that changed.</p>
      <LinePlugins line={id} />
    </>
  )
}
