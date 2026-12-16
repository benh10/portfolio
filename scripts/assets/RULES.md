# Rules for publishing portfolio images

Every agent that puts an image on Ben's site or deck follows these. The
publish script enforces the ones marked **(checked)**. It refuses to publish
an image that breaks them.

## Minimums by slot (checked)

The **master** has to meet these, not the site copy.

| slot     | where                                   | minimum                                  | site file budget |
|----------|-----------------------------------------|------------------------------------------|------------------|
| `full`   | full-width slide, hero, home tile        | 3200 px wide (3840 target), 16:9 unless the entry sets `aspect` | 3 MB |
| `band`   | wordmark band on brand color             | 2400 px wide                             | 1.5 MB |
| `square` | one of a row of squares (PS kit trio)    | 1280 px, 1:1                             | 1.5 MB |
| `thumb`  | small home tile (engineering)            | 1100 px wide                             | 500 KB |
| `part`   | a layer drawn by code (phones, stories)  | entry `min_w` = 2x its on-screen width at a 1920 layout | 800 KB |
| `poster` | first frame of a video                   | exactly its video's size                 | 800 KB |
| `video`  | silent loop                              | H.264, at least 1080 on the short edge   | 8 MB |

- **Color (checked):** RGB only. CMYK is refused. Display P3 and other
  profiles are converted to sRGB on publish.
- **Approval (checked):** a new master needs `"approved"` in its manifest
  entry, saying who OK'd that exact image and when (e.g. `"Ben, Dec 16 3:10
  PM, Keen slides thread"`). Ben sees raw options before anything is
  composited onto them or placed on a slide.
- **Below the minimum:** only with `--waive "reason"`. That records a waiver
  for those exact bytes, and `--check` lists every waiver as an open HD to-do.
  Don't waive just to get past the check: make the HD master instead.

## Making the master

- Real detail only. Don't stretch or simply upscale a small export to reach
  the minimum. For more resolution, re-render, re-export from the PSD/.blend
  at size, or upscale in Midjourney (Ben's route). Say which in `note`.
- Export masters from the source file (PSD, .blend, Midjourney upscale, Figma
  `download_assets` at 2x or more), never from `get_screenshot`, which caps at
  1920.
- Nothing extra baked in: no AI notes, `[Ben: …]` markup, Figma selection or
  UI, watermarks you added, or text and logos that the site draws in code (e.g.
  the SF closer badge sits on a clean photo).
- Overlapping layers (`part`) are transparent PNGs. Don't use an opaque color
  behind them.
- Text in an image uses American spelling. Check brand names (no TUMERIC).
- Project rules still apply: Ben sees a low-res preview before any long
  render. Use the Standard view transform for brand colors. AI video follows
  ai-video-rules.

## Publishing

- One id per image, for its whole life (e.g. `keen/jolt`). Don't make new ids
  or -v2 names for a new version: replace the master, then publish.
- Never edit `public/work/` or `src/content/assets.json` by hand. The script
  writes them, with content-hashed names.
- Run `--check` before opening the site PR. It should end with 0 problems.
- Figma: put the master into every node listed under `figma`. Before
  replacing a fill, write the node's current imageHash under that entry's
  `previous_hash`. Then it can be rolled back.
- Website PRs merge only when Ben taps Merge on a card. Auto mode blocks
  merging on our own.
