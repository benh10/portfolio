# Shared HD asset pipeline

One master per image feeds both the Figma deck and the website (Ben, Dec 16).
Read RULES.md before you publish.

```
benh10/playground  (private, branch claude/project-thread-cst42d)
  hd-assets/assets.json          manifest: id -> master, slot, Figma nodes, approval
  hd-assets/<id>.<ext>           masters: images (png/jpg/webp), videos (mp4/webm),
                                 3D models (glb), e.g. hd-assets/keen/jolt.png

benh10/portfolio
  scripts/assets/publish.py      checks masters, writes the site files and the Figma plan
  src/content/assets.json        id -> /work/<id>.<hash>.webp + size (written by the script)
  src/content/assets.ts          asset(id) / assetSrc(id): the site looks images up by id
  src/content/assets-legacy.json old URL -> id; next.config rewrites every old URL to the
                                 asset's current file, so tabs opened before a deploy keep working
```

## Publish a new or updated image

1. **Get the master into the playground.** Mac sessions (Remote Control) copy
   the finished file to `hd-assets/<id>.<ext>` and push it. Cloud threads do
   the same from their clone. Never ask Ben to drag files.
2. **Update the manifest entry** in `hd-assets/assets.json`: `master`,
   `slot`, `approved`, `note`, and the `figma` nodes it should fill
   (`{"file": "<fileKey>", "node": "123:456", "where": "deck copy · slide"}`).
3. **Run the script** from the portfolio repo, with every id of the batch in
   one run:
   ```
   python3 scripts/assets/publish.py --masters ../playground/hd-assets keen/jolt keen/color
   python3 scripts/assets/publish.py --masters ../playground/hd-assets --check
   ```
4. **Figma:** for each row of `.asset-publish/figma-plan.json`, record the
   node's current imageHash as `previous_hash` (use_figma, read only). Then
   call Figma `upload_assets` with `nodeIds: [node]` and POST the `upload`
   file to the returned URL. It becomes that node's fill.
5. **Commit both repos.** Push the playground manifest. In the portfolio repo,
   open a PR from a fresh branch off main with the new `public/work` files
   and `assets.json`. Ben taps Merge.

Videos: add `"poster": "auto"` to get `<id>-poster` (first frame) for the
`<video poster>` and for the deck. Models: `"slot": "model"` plus `"license"`.
The site file is served as-is from `/work/<id>.<hash>.glb`.

A new image id also needs code that shows it: `img("<id>", alt)` in
`src/content/projects.ts`, or `assetSrc("<id>")` in a component.
