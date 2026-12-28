# Writing the TerrainForge section

The contract for everybody who writes in `content/docs/terrainforge/`.
Read it once, then open your own pages. The landing page (`index.mdx`) is drawn from `data/lines.json`: see `tools/LINES.md`. Every stub has a `BRIEF` comment that says what goes on it.

Checks:

    node tools/check-terrain-docs.mjs                    # one second, run it often
    node tools/check-terrain-docs.mjs --final biomes     # your part, when you think you are done

## 1. Who owns what

Only write in your own files. Need a change somewhere else? Put it in your report.

| Writer | Pages (under `content/docs/terrainforge/`) | Pictures |
|---|---|---|
| **A** | `index.mdx`, `install.mdx`, `words.mdx`, `videos.mdx`, `agents.mdx`, `agent-tools.mdx`, and all of `(terrain)/` except `nodes.mdx` | `public/shots/terrainforge/terrain/` |
| **B** | all of `material/` | `public/shots/terrainforge/material/` |
| **C** | all of `biomes/` | `public/shots/terrainforge/biomes/` |

Shared, nobody changes them while the writers are at work: `data/videos.json`, `data/moved-anchors.json`, `lib/`,
`components/`, `mdx-components.tsx`, `app/`, every `meta.json`, `public/shots/terrainforge/videos/`, `tools/`.
`(terrain)/nodes.mdx` is generated: `node tools/gen-terrainforge-nodes.mjs`.

- Do not add, rename or delete a page. If a page has nothing to say, report it.
- B and C send words for `words.mdx` and agent facts for `agents.mdx` to A, in their report.
- `(terrain)` is a folder that does not show in the address: `(terrain)/erosion.mdx` is `/docs/terrainforge/erosion`.

## 2. The pattern of a task page

One task, one page, one video where there is one. In this order:

1. **Frontmatter**: `title`, `description`, `icon`, `plugins` stay as they are unless they are wrong.
2. **One or two sentences**: what you will have at the end. No history, no praise.
3. `<TaskInfo>`: what you need, what you get.
4. `<Video>`: already on the page if the video exists. Leave it above the steps.
5. **The steps**, numbered, 4 to 9 of them. One action each. Button names in bold, exactly as in the plugin.
   Say what the reader sees after a step when that is how they know it worked.
6. **One picture** of the moment that is hard to describe. Two at most. None is better than a weak one.
7. **If it does not work**: two to four lines, "what you see: what to do". The rest belongs in troubleshooting.
8. `<AskAgent>`: TerrainForge and Material pages only, where an agent tool really does this task.
9. One line with the next page, if the sidebar order does not already say it.

Aim for 150 to 450 words. A reader must be able to finish the task from the text alone, because the video may not be there yet.

**Overview pages** (`overview`, `material/index`, `biomes/index`): what it does, what it does not do, where to start, limits.
**Reference pages** (`settings`, `files`, `workshop-reference`, `level-profiles`, `gis-sources`, `agent-tools`): tables. Complete, dry, no steps.
**Troubleshooting**: headings are what the reader sees, in their words or the tool's exact message. First the most common.

When a page is finished:

- delete the `BRIEF` and the `STUB` comments,
- set `status: shipped` only if every statement was checked in the source; otherwise leave `overview`,
- keep every heading id that the old text had. `data/moved-anchors.json` and other pages link to them.
  New words, old id: `## Free and paid [#lite-and-full]`.

## 3. A finished example

    Rock on every steep place, without painting it by hand.

    <TaskInfo
      need="A landscape with a TerrainForge Material on it"
      get="Rock on the cliffs, your other layers everywhere else"
    />

    <Video id="m10" />

    <Steps>
    <Step>

    ### Open the window

    Select the landscape and choose **Tools > Landscape Material...**

    </Step>
    </Steps>

(The names in this example show the form. Check them in the source like all others.)

Inside `<Steps>`, each `<Step>` needs an empty line after the opening tag and before the closing one, and every tag must be
closed on the same page. A short task reads better as a plain `1.` `2.` `3.` list.

## 4. Components

All of these are registered. No imports.

| Component | Use |
|---|---|
| `<Video id="t2" />` | One tutorial, by id in `data/videos.json`. Optional `caption="..."`. Shows **nothing** on the live site until the video has an address, so never write "see the video above". |
| `<VideoCourse group="workflow" heading={false} />` | One group of videos, under a heading of the page. `videos.mdx` has one heading per group, the landing page shows `workflow` by itself. |
| `<TaskInfo need="..." get="..." lite="..." />` | The box at the top of a task page. `lite` only when Lite and Full differ for this task. |
| `<TaskInfo plugin="TerrainForgeBiomes" need="..." get="..." />` | The same on a first page that somebody opens without the install page: it adds that the plugin has to be turned on, with the link. |
| `<PluginsNote line="terrainforge" />` | The sentence about the Unreal update that Biomes needs. It is written once, in `data/lines.json`. |
| `<AskAgent>Make me a ...</AskAgent>` | The same task as a sentence to an agent. Not on Biomes pages: there are no agent tools for Biomes. |
| `<StartHere>` with `<StartRow have="..." href="..." go="..." />` | "I have this: go there" rows. The overview and the start pages of Material and Biomes. |
| `<Shot src width height alt caption />` | A picture. `width` and `height` are the file's real pixels. |
| `<Steps>`, `<Step>`, `<Callout>`, `<Cards>`, `<Card title href description>` | From the site. |
| `<PluginVersion plugin="TerrainForgeBiomes" />` | The only way to show a version. |
| `<EngineVersions plugin="TerrainForgeBiomes" />` | The Unreal versions it runs in, for a sentence: "5.8 or 5.9". |

At most one `<Callout>` on a page. Amber means "stop and read this" on this site.

Links are full paths without a slash at the end: `/docs/terrainforge/material/edges`.

## 5. Voice

For artists and level designers. English is a second language for many of them.

- Short sentences. "You", present tense, active. The common word before the special one.
- Explain a special word once where it first matters, or link to `/docs/terrainforge/words`.
- Say what the tool does **not** do where a reader would expect it.
- No "simply", "just", "easily". No superlatives. No dashes as punctuation: use a full stop, a comma or a colon.
- Menu paths with `>`: **File > Save All**. The check refuses arrows.
- No prices, no version numbers, no dates, no promises about later versions, no comparison with other products.
- Sketch is **experimental**: say so. Real places are one way to start, not the headline. No tool here makes roads.
- Free and paid: name it where it changes what the reader can do, once, without selling.
- No private project or folder names, in text or in pictures.
- Nothing about Fab until the package is on sale there.

## 6. Every statement is checked

From memory is not a source. Where to look, strongest first (all read only):

1. `E:/UNREAL/TFWorld-1224/forge-release/<Plugin>/Source`. Labels and tooltips are `LOCTEXT("...", "...")` strings: grep them.
2. The same plugin's `CHANGELOG.md` and `README.md`.
3. The spoken words of a finished video: `E:/UNREAL/TFWorld-1224/video/vo/<id>.txt`. The file name is the video id, except
   `d1` = t2, `d2` = m1, `d3` = b2, and `v1` to `v6` = part1 to part6.
4. `E:/UNREAL/TFWorld-1224/video/plan/DOCUMENTATION_VIDEOS_PLAN.md`: topics only. It is older than the plugins.

The old text of a page that was split: `git show origin/main:content/docs/terrainforge/<name>.mdx`
(`index`, `getting-started`, `gis`, `levels`, `sketch`, `troubleshooting`, `material`, `biomes`, `agents`).

When two sources disagree, the source code wins. Known cases:

- Video t6 says the small arrow beside a value sets the node's default. The released plugin returns to the number of the preset
  or the opened file, and its tooltip says which (`STerrainNodeInspector.cpp`, "Back to {0}, {1}."). Write what the plugin does.
- The video plan says there is no button for a free area. There is: **Keep an area free of plants...** in the Biome panel.
- The video plan says a biome always has a hard edge. There are **Edge** and **Clearings** now.
- `export-tab.png`, `preset-picker.png`, `world-biomes.png` and `create-menu.png` show older versions of the windows. Replace them.

## 7. Pictures

Only real captures of the tools. Nothing generated, nothing drawn over.

- **Where from**: finished videos in `E:/Videos/TerrainForge`; raw takes in `E:/UNREAL/TFWorld-1224/video/takes/<name>/<name>.mkv`
  (2560 x 1440, no captions: the better source); `E:/UNREAL/TFWorld-1224/fab-media`; `E:/Videos/TerrainForge/5 - Fab pictures`.
- Takes are named after the script: `d1a` belongs to t2, `m4b` to m4, `b12c` to b12.

      ffmpeg -ss 41.5 -i <take>.mkv -frames:v 1 -vf "crop=900:700:1660:120" out.png

- **File name**: `<page>-<what>.jpg`, small letters and hyphens, in your own folder:
  `public/shots/terrainforge/biomes/panel-ground-paint.jpg`. Folder pages use `index-<what>`.
- Crop to the part you write about. At most 1920 wide. A crop of a panel stays at its own size, never scaled up.
  jpg at quality 85 for scenes, png for a panel with small text. Under 350 KB.
- **Look at each one at full size** before it goes in: no subtitles, no half-open menu, no blur, no private name in a title bar,
  a path or the Outliner.
- `alt` describes the picture for somebody who cannot see it. `caption` says what to look at. They are not the same sentence.
- Old pictures in `public/shots/terrainforge/*.png|jpg` may be used if they still match the plugin. Do not delete any; report unused ones.

## 8. Videos

`data/videos.json` holds the finished videos. To publish one, write its Vimeo address into it:
`https://vimeo.com/123456789/abcdef1234` becomes

    "host": "vimeo", "vimeo": { "id": "123456789", "hash": "abcdef1234" }

Nothing else changes: the page, the Videos page and the landing page show it after the next build. Replacing the file on Vimeo
keeps the address. To move a video to YouTube later, set `"host": "youtube"` and `"youtube": "<id>"`.

A new group also needs its heading and `<VideoCourse group="..." heading={false} />` on `videos.mdx`.

To add a new video: a new entry (`page` is the page it stands on, `group` and `order` its place in the course, `seconds` its length),
a poster at `public/shots/terrainforge/videos/<id>.jpg` (1280 x 720, under 150 KB, a frame from the video itself),
and `<Video id="<id>" />` on that page. The check tells you what is missing.

## 9. Working side by side

- Branch `docs/terrain-rework`. No push, no pull request, no deploy, no stash, no branch switch.
- Commit finished pages with explicit paths, never `git add -A`. Quote the brackets: `git add -- "content/docs/terrainforge/(terrain)/erosion.mdx"`.
- **Do not run `npm run build`**: two builds in one folder break each other. Run the check tool, and
  `npx fumadocs-mdx && npx tsc --noEmit` if you changed something odd. One person builds at the end, then runs
  `node tools/check-links.mjs`, which checks pages, headings and the old deep links.
- To look at your page: `npx next dev -p <your own port>` works only for one writer at a time (it locks `.next`). Stop it by its own process id.
