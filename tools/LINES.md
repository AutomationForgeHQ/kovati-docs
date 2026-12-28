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
`<LineStart />`. The picture, the sentence and the button above it stay.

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
from before that still writes there. `docs/terrain-rework` is the big one:

```bash
B=docs/terrain-rework
git merge --no-commit --no-ff $B
node tools/move-lines.mjs --take $B     # its TerrainForge pages, whole, in the new place
```

`--take` settles every conflict inside the TerrainForge pages: that branch owns them. These are
left, tried out on 28 December 2026:

```bash
git checkout --ours   -- "app/docs/[...slug]/page.tsx" app/llms-full.txt/route.ts tools/check-links.mjs CONTENT_PLAN.md
git checkout --theirs -- tools/gen-terrainforge-nodes.mjs
# The cleaning of text for the llms files moved to lib/llms-text.ts, so its changes go there.
git diff $(git merge-base HEAD $B) $B -- app/llms-full.txt/route.ts \
  | sed 's#app/llms-full.txt/route.ts#lib/llms-text.ts#g' > llms.patch
git add -A app lib data tools content CONTENT_PLAN.md
git apply --3way llms.patch && rm llms.patch
```

`lib/llms-text.ts` then has one conflict in its imports: keep both sides, without the
`dynamic` line. `--take` already merged `data/moved-anchors.json` and set `videosPage` and
`install` of TerrainForge in `data/lines.json`. Do the rest of that entry by hand: `steps`,
`tasks` and `reference`. The new start page shows steps of its own, but the llms files still read
these. Sections that moved are followed by the script. `npm run check` lists every other address
in them that no longer exists.

Tried again on 28 December 2026 with `docs/terrain-rework` at 9ccb6a6: 207 pages, all of `npm run check` and
`check-terrain-docs.mjs` pass.

Then:

```bash
node tools/move-lines.mjs           # links in the files you just solved. Safe to run again
node tools/redirects.mjs            # rules for firebase.json
npm run verify && npm run check
node tools/check-terrain-docs.mjs
```

After the merge `public/shots/families/addon-material.jpg` can be cut from a final picture of
TerrainForge Material.
