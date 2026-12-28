# kovati-docs

The Kovati wiki — [docs.kovati.dev](https://docs.kovati.dev). Public
documentation for the Forge plugin families, for Automation Forge, which connects
them, and for the PlayableOps discipline behind them.

**Every push to `main` deploys the site** (`.github/workflows/deploy.yml`). A
pull request only builds it and checks the links, so review a change there
before merging.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
```

A build and a running dev server share `.next` and corrupt each other, so use
the separate scratch directory when you want to verify a build while the dev
server is up:

```bash
npm run verify       # builds into .next-verify, exports to out/
```

## The stack, and why

| Piece | Choice | Why |
|---|---|---|
| Framework | Next.js 16 + React 19 | Same family as kovati.dev, so one set of idioms |
| Docs layer | [Fumadocs](https://fumadocs.dev) 16 | MDX in git, docs *roots* per product line, typed frontmatter, search |
| Styling | Tailwind 4 | The Kovati palette, mapped onto Fumadocs' variables in `app/global.css` |
| Search | Orama, static | The index is built at export and searched in the browser — no server |
| Output | `output: 'export'` | Plain files on Firebase Hosting; nothing can be down but the CDN |

Next 16 here against Next 15 on kovati.dev is deliberate. Separate repositories
mean separate upgrade cadences, and the marketing site should not be dragged
through a major version to let the wiki use one.

## Layout

```
content/docs/           the wiki itself, as MDX. Every folder here is a product line
  automation-forge/     the top line: hub, account, keys, pipelines, agents
  terrainforge/ ...     one folder per family, eight of them
  tools/ company/       the small lines
  releases/             generated changelogs, never edited by hand
data/lines.json         the lines: order, names, sentences, pictures, first steps
data/redirects.json     every address that has moved
lib/lines.ts            reads lines.json, and stops the build when it is wrong
lib/manifest.ts         reads data/manifest.json — every version, size, hash, note
lib/source.ts           the Fumadocs loader
components/             Status, SetMembers, PluginVersion, ReleaseNotes
app/(home)/             the start page, at / and /docs/
app/docs/               the wiki routes
tools/sync-manifest.mjs refreshes data/manifest.json
tools/LINES.md          how to write in a line, move a page, merge an older branch
```

### Product lines

A reader lands on the start page and chooses a family: TerrainForge, MeshForge,
SurfaceForge, SkinForge, MotionForge, PerformanceForge, SpeechForge or FaceForge.
Each family has its own start page, its own sidebar and its own address,
`/docs/<family>/`. **Automation Forge is the top line**: it connects the families,
and holds only what they share.

A line is two things: a folder under `content/docs/` whose `meta.json` carries
`"root": true`, and an entry in `data/lines.json`. The start page, the sidebar
switcher, the header menu, the family start pages, the search scopes, the share
cards and the llms files all read that entry, so a name or a sentence is written
once. [tools/LINES.md](tools/LINES.md) says how to add to a line, how to add a line,
and how to move a page without breaking its address.

A family appears when it has a release, and the build stops if one is listed
before that. **Kovati Pro** and **Kovati Studio** are reserved and not written;
see [CONTENT_PLAN.md](CONTENT_PLAN.md) for why.

### Checks

```bash
npm run verify       # build
npm run check        # links and #sections, every old address, sidebars
npm run preview      # look at the build at http://127.0.0.1:4173
```

## The one rule

**No page types a version number, a download URL, a file size or a release
date.**

All of that is read from `data/manifest.json`, which CI generates in the
`automation-forge` repository from the plugin register, the plugin descriptors
and the published GitHub releases. Use the components:

```mdx
MotionForge <PluginVersion plugin="MotionForge" /> added the quality gate.

<SetMembers set="motionforge" />

<ReleaseNotes set="faceforge" limit={5} />
```

This is not fussiness. A number typed twice in this family has drifted three
times in a single day, and the whole `forge-audit` skill exists because of it.
Deriving a fact beats checking it.

Refresh the manifest with:

```bash
npm run sync:manifest                              # from GitHub
node tools/sync-manifest.mjs ../AutomationForge/manifest.json   # from a local clone
```

## Writing a page

Frontmatter beyond Fumadocs' own:

```yaml
---
title: MotionForge
description: One sentence, shown under the title and in search.
status: shipped | overview | planned | internal
plugins: [MotionForge, MotionForgeKimodo]
---
```

`status` renders the chip under the title and is **not optional judgement** —
it is the promise the page makes to a reader:

- `shipped` — written against the source, used in production, honest about
  its edges.
- `overview` — what it is and what it does. No more. Say where the detail is.
- `planned` — being built. Nothing in it is installable.
- `internal` — for people working on Kovati.

`plugins` renders a chip per plugin with its live version and licence tier.

## What is deliberately missing

- **Kovati Studio** — documented when the desktop app *and* the Windows
  companion are both released.
- **Kovati Pro** — does not exist yet.
- **A logged-in internal tier** — the idea is that signing in reveals more of
  the same site to people who work here. Nothing is built for it; when it is,
  `status: internal` pages are where it starts.

## Related repositories

| Repo | Holds |
|---|---|
| [`forge`](https://github.com/AutomationForgeHQ/forge) (private) | Every plugin's source and `plugins.json` — the truth this wiki describes |
| [`automation-forge`](https://github.com/AutomationForgeHQ/automation-forge) | The hub, the `forge` CLI, and `manifest.json` |
| [`releases`](https://github.com/AutomationForgeHQ/releases) | Published binaries for free plugins |
| `website` (private) | kovati.dev and the account app |
| `forge-inventory` (private) | Per-plugin feature registry and drift audit |

When this wiki and the code disagree, **the code is right**. Report it as an
issue rather than fixing the prose to match a guess.
