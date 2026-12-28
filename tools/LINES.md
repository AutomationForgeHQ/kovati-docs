# Working with the product lines

For anybody, person or agent, who writes or moves a page in these docs.

## Where a page goes

| It is about | Folder | Address |
|---|---|---|
| One family | `content/docs/<family>/` | `/docs/<family>/...` |
| An add-on or engine of a family | the same family's folder | `/docs/<family>/...` |
| Something every family uses: hub, account, keys, pipelines, agents | `content/docs/automation-forge/` | `/docs/automation-forge/...` |
| A small tool outside the families | `content/docs/tools/` | `/docs/tools/...` |
| A changelog | nowhere, it is generated | `/docs/releases/...` |

MontageForge is a page of MotionForge. TerrainForge Material and TerrainForge Biomes are
parts of TerrainForge.

## What every family has

| Page | File | Comes from |
|---|---|---|
| Start page | `index.mdx` | `data/lines.json`, through `<LineStart line="..." />` |
| Install | `install.mdx` | `<InstallLine />` and `<LinePlugins />`, plus where its window is |
| Overview | `overview.mdx` | written by hand |
| What is new | `whats-new.mdx` | `<LineNews />`, from the release manifest |

A family with a better start page of its own writes it in `index.mdx` instead of
`<LineStart />`. The picture, the sentence and the button above it stay. Text between
`<LineStart line="...">` and `</LineStart>` comes before "Look something up".

### A family with several tools

TerrainForge is three tools in one family, and is the example to copy:

- `tools` in `data/lines.json` lists them. One with an `action` gets a start page with a
  picture and buttons at `/docs/<family>/<id>`, and search says its name:
  "TerrainForge Biomes › ...". What a tool costs is read from the manifest.
- Each tool is a folder. From twelve pages on, the `---Headings---` in its `meta.json`
  become groups that open and close, so nobody meets a list of thirty pages.
- `steps` may have a `plugin` and an `image`.
- Its videos are in `data/videos.json`. The start page shows the group `workflow` and then
  one row for each tool. Everything else about them is in `tools/TERRAIN_DOCS_BRIEF.md`.
- How to install, how to connect an agent and how to add a key are written **once**, in
  `<InstallLine />` and in Automation Forge. A family page says only what is different.

## Rules

- **The sentence of a family is written once,** in `data/lines.json`. Do not write a second
  one for the start page, the menu or the switcher.
- **No typed version, date or price.** Read them from the manifest.
- **Only what is released.** The build stops when a family without a release is listed. A
  released set that has no family yet does not stop it: the manifest is refreshed by a job, and
  one new release must not block every later deploy. The build warns, and the start page shows
  the set with its changelog until it has a family. **So a release of a new set includes one
  more step: add it to `data/lines.json`** (see "Add a family").
- **A thin family gets a short, true start page.** Do not fill it. Write what is missing in
  `CONTENT_PLAN.md`.
- **A family's sidebar links to its own pages and to Automation Forge, nothing else.** A page
  opens with the first sidebar that has it, so a link to another family would open that page
  with the wrong one. That is also why `automation-forge` comes first in
  `content/docs/meta.json`. Links in the text can go anywhere.
- **"Family", not "set".** A product line is a family in all text. "Set" is only the word on
  the hub's **Install set** button and in the `forge` command line.
- **The label Beta, Early access or Released** comes from the version of the main plugin, by
  the rule of the website. Nobody types it.
- **Amber as a line means Automation Forge.** It connects the groups on the start page and the
  steps on a family page. Do not use it as decoration.
- **Pictures are real captures.** The family pictures are `public/shots/families/<family>.jpg`,
  16:10, and must still be clear at 170 pixels wide.

## Add a page

1. Write the `.mdx` file in the family's folder.
2. Add its name to `pages` in that folder's `meta.json`.
3. If it answers "I want to ...", add a row to `tasks` in `data/lines.json`.

## Add a family

1. Release it. It must be in `data/manifest.json`.
2. Add an entry to `families` in `data/lines.json`, and a picture.
3. Run `node tools/move-lines.mjs`. It makes the start page, "What is new" and the sidebar.
4. Write `install.mdx` and at least one page that gets somebody to a first result.
5. Add its folder to `content/docs/meta.json`.

## What an agent reads

`/llms.txt` is the index, `/llms/<family>.txt` a family with the shared pages it needs, and
`/docs/<page>.md` one page. All of it is made in `lib/llms-text.ts` from the same files. **A
new component needs a rule there**, or its content is missing from the text without a warning.

## When a plugin goes on sale on Fab

Three pages of Automation Forge say that nothing is on Fab, and are wrong from that day on:
`distribution.mdx` ("Nothing is on Fab"), `accounts.mdx` ("Fab") and `troubleshooting.mdx`
("Can I buy a plugin on Fab?"). Change them in the same step as the listing.

## Look at it

```bash
npm run verify       # build
npm run preview      # http://127.0.0.1:4173, from a copy, so a later build does not break it
```

Search and old addresses work there. They do not in `npm run dev`.

## Move or rename a page

1. `git mv` the file, and fix the links to it. `npm run check` lists them.
2. Add the old and the new address to `moved` in `data/redirects.json`. If something already
   leads to the old address, change that row too, so that it stays one step.
3. `node tools/redirects.mjs` writes the rules into `firebase.json`.
4. `npm run verify` and `npm run check`. The check knows every address the site ever had, from
   `data/published-addresses.json` and `origin/main`, and fails if one leads nowhere.
5. After a release of the site, `node tools/redirects.mjs --record` adds the new addresses.

For a `#section` that moved to another page, add a row to `data/moved-anchors.json`.

## Merge a branch that still has the old folders

Until December 2026 the families were in `content/docs/automation-forge/<family>/`. A branch
from before that still writes there. After the merge, and after you solved its conflicts:

```bash
node tools/move-lines.mjs           # files, links and redirects. Safe to run again
node tools/redirects.mjs            # rules for firebase.json
npm run verify && npm run check
node tools/check-terrain-docs.mjs --final
```

`docs/terrain-rework`, the big one, was merged into `docs/product-lines` on 28 December 2026
with `node tools/move-lines.mjs --take docs/terrain-rework`. If that branch gets more commits,
take single files from it, and do not run `--take` again: the start pages, the install page and
the agent page were changed after the merge.
