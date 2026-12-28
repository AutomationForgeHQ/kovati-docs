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
- **Only what is released.** The build stops when a family without a release is listed, and
  when a released set belongs to no line.
- **A thin family gets a short, true start page.** Do not fill it. Write what is missing in
  `CONTENT_PLAN.md`.
- **A family's sidebar links to its own pages and to Automation Forge, nothing else.** A page
  opens with the first sidebar that has it, so a link to another family would open that page
  with the wrong one. Links in the text can go anywhere.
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
git checkout --theirs -- data/moved-anchors.json tools/gen-terrainforge-nodes.mjs
# The cleaning of text for the llms files moved to lib/llms-text.ts, so its changes go there.
git diff $(git merge-base HEAD $B) $B -- app/llms-full.txt/route.ts \
  | sed 's#app/llms-full.txt/route.ts#lib/llms-text.ts#g' > llms.patch
git add -A app lib data tools content CONTENT_PLAN.md
git apply --3way llms.patch && rm llms.patch
```

`lib/llms-text.ts` then has one conflict in its imports: keep both sides, without the
`dynamic` line. In `data/lines.json`, give TerrainForge the pages the rewrite made:

- `"videosPage": "/docs/terrainforge/videos"`, and take `videos` out
- `"install": "/docs/terrainforge/install"`
- `steps`, `tasks` and `reference`: its own start page shows its own steps now, but the llms files
  still read them. Point them at the new pages.

Then:

```bash
node tools/move-lines.mjs           # links in the files you just solved. Safe to run again
node tools/redirects.mjs            # rules for firebase.json
npm run verify && npm run check
node tools/check-terrain-docs.mjs
```

After the merge `public/shots/families/addon-material.jpg` can be cut from a final picture of
TerrainForge Material.
