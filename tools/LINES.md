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
git merge --no-commit --no-ff docs/terrain-rework
node tools/move-lines.mjs --take docs/terrain-rework    # its TerrainForge pages, whole, in the new place
```

`--take` settles every conflict inside the TerrainForge pages: that branch owns them. Solve the
others by hand:

| File | Keep |
|---|---|
| `app/docs/[...slug]/page.tsx` | this branch's. It already uses `MovedAnchors` |
| `lib/llms-text.ts` | both. The text cleaning from `app/llms-full.txt/route.ts` lives here now |
| `mdx-components.tsx` | both lists of components |
| `data/moved-anchors.json`, `data/videos.json`, `lib/videos.ts` | the terrain branch's |
| `CONTENT_PLAN.md` | both |

Then:

```bash
node tools/move-lines.mjs           # links in the files you just solved. Safe to run again
node tools/redirects.mjs            # rules for firebase.json
npm run verify && npm run check
```

`npm run check` names what is left. Expect it to ask for new targets for TerrainForge pages that
the rewrite split up: set them in `data/redirects.json`. Also check the TerrainForge entry in
`data/lines.json`. Its steps and tasks point at the pages from before the rewrite.
