#!/usr/bin/env python3
"""Publish HD master images to the website (and prepare them for Figma).

One shared pipeline for portfolio images (Ben, Dec 16). Rules for agents:
scripts/assets/RULES.md. How-to: scripts/assets/README.md.

  masters   benh10/playground, branch claude/project-thread-cst42d, hd-assets/
            <id>.<ext> files plus hd-assets/assets.json (the manifest)
  website   public/work/<id>.<hash>.<ext>, looked up by id through
            src/content/assets.json (written here, read by src/content/assets.ts)
  Figma     every node listed for an asset gets the master as its image fill
            (upload files + plan written to .asset-publish/)

Names carry a content hash, so a changed image always gets a new URL and the
image cache can never show the old one. Nobody renames files by hand.

Every master must meet the minimums for its slot (MINIMUMS below) before it
goes out. A master below them only goes out with --waive "reason", which is
recorded in the manifest and stays valid only for those exact bytes.

Usage (from the portfolio repo root, playground cloned beside it):

  python3 scripts/assets/publish.py --masters ../playground/hd-assets keen/jolt
  python3 scripts/assets/publish.py --masters ../playground/hd-assets --check
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
import io
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageCms

ROOT = Path(__file__).resolve().parents[2]
SITE_MAP = ROOT / "src" / "content" / "assets.json"
FIGMA_OUT = ROOT / ".asset-publish"

SITE_MAX = 3840  # long edge on the site (next.config deviceSizes go to 3840)
FIGMA_MAX = 4096  # Figma's largest image side
FIGMA_BYTES = 10 * 1024 * 1024  # upload_assets limit per file
WEBP_QUALITY = 92
VIDEO = {".mp4", ".webm"}
IMAGE = {".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff"}

# Minimum the MASTER must meet, by slot (where the image sits on the site and
# deck). Sizes are pixels; a full-width image on a 1680 px column at 2x needs
# ~3360, so 3200 is the floor and 3840 the target.
MINIMUMS = {
    # Full-width slide, hero, home tile, concept photo. 16:9 unless "aspect"
    # in the entry says otherwise.
    "full": {"min_w": 3200, "aspect": 16 / 9, "max_site_kb": 3000},
    # Wordmark band (logo on brand color).
    "band": {"min_w": 2400, "max_site_kb": 1500},
    # One of a row of squares (PS welcome kit trio).
    "square": {"min_w": 1280, "aspect": 1.0, "max_site_kb": 1500},
    # Small tile (engineering logos on the home page).
    "thumb": {"min_w": 1100, "max_site_kb": 500},
    # A layer drawn by code (phones, story cards, avatar). Needs "min_w" in
    # the entry: 2x its largest on-screen width at a 1920 layout.
    "part": {"max_site_kb": 800},
    # Poster frame of a video: same size as its video.
    "poster": {"max_site_kb": 800},
    # Silent loop: H.264, at least 1080 on the short edge, at most 8 MB.
    "video": {"min_short": 1080, "max_site_kb": 8000},
}
ASPECT_TOL = 0.01


def short_hash(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:8]


def load_json(path: Path, default):
    return json.loads(path.read_text()) if path.exists() else default


def has_alpha(im: Image.Image) -> bool:
    if im.mode == "P":
        return "transparency" in im.info
    if im.mode in ("RGBA", "LA"):
        return im.getchannel("A").getextrema()[0] < 255
    return False


def to_srgb(im: Image.Image) -> tuple[Image.Image, str | None]:
    """The image in 8-bit sRGB (RGB or RGBA). Returns (image, note)."""
    if im.mode == "CMYK":
        raise ValueError("CMYK master: export RGB (sRGB) from Photoshop")
    alpha = has_alpha(im)
    note = None
    icc = im.info.get("icc_profile")
    if icc:
        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        desc = ImageCms.getProfileDescription(src).strip()
        if "srgb" not in desc.lower():
            base = im.convert("RGBA" if alpha else "RGB")
            im = ImageCms.profileToProfile(
                base, src, ImageCms.createProfile("sRGB"),
                outputMode="RGBA" if alpha else "RGB")
            note = f"converted {desc} to sRGB"
    return im.convert("RGBA" if alpha else "RGB"), note


def video_info(path: Path) -> tuple[str, int, int]:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=codec_name,width,height", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True).stdout.strip()
    codec, w, h = out.split(",")[:3]
    return codec, int(w), int(h)


def site_bytes(master: Path, width: int | None) -> tuple[bytes, str, int, int, str | None]:
    """The site file for a master: (bytes, extension, w, h, note)."""
    ext = master.suffix.lower()
    if ext in VIDEO:
        _, w, h = video_info(master)
        return master.read_bytes(), ext, w, h, None
    with Image.open(master) as raw:
        w, h = raw.size
        target = width or min(w, round(w * SITE_MAX / max(w, h)))
        target = min(target, w)  # never upscale
        # A webp master that needs no resize or color change goes up byte
        # for byte: no second round of compression.
        if ext == ".webp" and target == w and raw.mode in ("RGB", "RGBA") \
                and not raw.info.get("icc_profile"):
            return master.read_bytes(), ".webp", w, h, None
        im, note = to_srgb(raw)
    if target != w:
        im = im.resize((target, round(h * target / w)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=WEBP_QUALITY, method=4)
    return buf.getvalue(), ".webp", im.size[0], im.size[1], note


def problems(aid: str, entry: dict, master: Path, site_kb: int | None, manifest: dict) -> list[str]:
    """Every way this master falls short of its slot's minimums."""
    out = []
    slot = entry.get("slot")
    if slot not in MINIMUMS:
        return [f"slot must be one of {', '.join(MINIMUMS)} (got {slot!r})"]
    rule = {**MINIMUMS[slot], **{k: entry[k] for k in ("min_w", "aspect") if k in entry}}
    ext = master.suffix.lower()
    if slot == "video":
        if ext not in VIDEO:
            return ["slot video needs an .mp4/.webm master"]
        codec, w, h = video_info(master)
        if codec != "h264":
            out.append(f"video codec {codec}, needs h264")
        if min(w, h) < rule["min_short"]:
            out.append(f"video {w}x{h}, short edge under {rule['min_short']}")
    else:
        if ext not in IMAGE:
            return [f"{ext} is not an image master"]
        with Image.open(master) as im:
            w, h = im.size
            if im.mode == "CMYK":
                out.append("CMYK: export RGB (sRGB)")
        if slot == "poster":
            vid = manifest.get(entry.get("video", ""))
            if not vid:
                out.append('poster needs "video": the id of its video')
            else:
                _, vw, vh = video_info(hd_root(master) / vid["master"])
                if (w, h) != (vw, vh):
                    out.append(f"poster {w}x{h} does not match its video {vw}x{vh}")
        if slot == "part" and "min_w" not in entry:
            out.append('slot part needs "min_w" (2x its largest on-screen width)')
        if "min_w" in rule and w < rule["min_w"]:
            out.append(f"{w}x{h}, under the {rule['min_w']} px minimum width")
        if "aspect" in rule and abs(w / h - rule["aspect"]) > ASPECT_TOL * rule["aspect"]:
            out.append(f"aspect {w / h:.3f}, slot needs {rule['aspect']:.3f}")
    if site_kb is not None and site_kb > rule["max_site_kb"]:
        out.append(f"site file {site_kb} KB, over the {rule['max_site_kb']} KB budget")
    return out


def hd_root(master: Path) -> Path:
    """The hd-assets/ folder (the one holding assets.json) above a master."""
    p = master.parent
    while not (p / "assets.json").exists() and p != p.parent:
        p = p.parent
    return p


def figma_file(master: Path, out: Path) -> Path | None:
    """A copy of the master that upload_assets accepts (sRGB, <=4096 px, <=10 MB)."""
    if master.suffix.lower() in VIDEO:
        return None
    with Image.open(master) as raw:
        w, h = raw.size
        plain = raw.mode in ("RGB", "RGBA") and not raw.info.get("icc_profile")
        if plain and max(w, h) <= FIGMA_MAX and master.stat().st_size <= FIGMA_BYTES and \
                master.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            dst = out.with_suffix(master.suffix.lower())
            shutil.copyfile(master, dst)
            return dst
        im, _ = to_srgb(raw)
    if max(w, h) > FIGMA_MAX:
        s = FIGMA_MAX / max(w, h)
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    if im.mode == "RGBA":
        dst = out.with_suffix(".png")
        im.save(dst, "PNG")
        if dst.stat().st_size <= FIGMA_BYTES:
            return dst
        dst.unlink()
        dst = out.with_suffix(".webp")
        im.save(dst, "WEBP", quality=95)
        return dst
    for q in (95, 92, 88, 84):
        dst = out.with_suffix(".jpg")
        im.save(dst, "JPEG", quality=q, subsampling=0)
        if dst.stat().st_size <= FIGMA_BYTES:
            break
    return dst


def check(manifest: dict, masters: Path, site: dict) -> int:
    bad = waived = 0
    for aid, entry in sorted(manifest.items()):
        master = masters / entry["master"]
        if not master.exists():
            print(f"MISSING master  {aid}: {entry['master']}")
            bad += 1
            continue
        sha = short_hash(master.read_bytes())
        s = site.get(aid)
        kb = None
        if s and (ROOT / "public" / s["src"].lstrip("/")).exists():
            kb = (ROOT / "public" / s["src"].lstrip("/")).stat().st_size // 1024
        found = problems(aid, entry, master, kb, manifest)
        waiver = entry.get("waiver") or {}
        if found and waiver.get("master_sha") == sha:
            print(f"WAIVED          {aid}: {'; '.join(found)} ({waiver['reason']})")
            waived += 1
        elif found:
            print(f"BELOW MINIMUM   {aid}: {'; '.join(found)}")
            bad += 1
        if entry.get("published_master") not in (None, sha):
            print(f"NOT PUBLISHED   {aid}: master changed since the last publish")
        if not s:
            print(f"NOT PUBLISHED   {aid}")
            bad += 1
    for aid, s in sorted(site.items()):
        if aid not in manifest:
            print(f"NO MASTER       {aid} (site has {s['src']})")
            bad += 1
        elif not (ROOT / "public" / s["src"].lstrip("/")).exists():
            print(f"MISSING FILE    {aid}: {s['src']}")
            bad += 1
    print(f"\n{len(manifest)} assets, {bad} problem(s), {waived} waived (need HD masters)")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--masters", required=True, type=Path, help="path to playground hd-assets/")
    ap.add_argument("ids", nargs="*", help="asset ids, e.g. keen/jolt")
    ap.add_argument("--check", action="store_true", help="report problems only")
    ap.add_argument("--waive", metavar="REASON",
                    help="publish below the minimums anyway; the reason is recorded")
    args = ap.parse_args()

    masters = args.masters.resolve()
    manifest_file = masters / "assets.json"
    doc = load_json(manifest_file, {"assets": {}})
    manifest = doc["assets"]
    site = load_json(SITE_MAP, {})

    if args.check:
        return check(manifest, masters, site)
    if not args.ids:
        ap.error("name the asset ids to publish")
    unknown = [i for i in args.ids if i not in manifest]
    if unknown:
        ap.error(f"not in the manifest: {', '.join(unknown)}")

    today = datetime.date.today().isoformat()
    FIGMA_OUT.mkdir(exist_ok=True)
    plan, changed, refused = [], [], []
    for aid in args.ids:
        entry = manifest[aid]
        master = masters / entry["master"]
        sha = short_hash(master.read_bytes())
        if entry.get("published_master") != sha and not entry.get("approved"):
            refused.append(f"{aid}: new master has no \"approved\" (who OK'd it, when)")
            continue
        data, ext, w, h, note = site_bytes(master, entry.get("width"))
        found = problems(aid, entry, master, len(data) // 1024, manifest)
        waiver = entry.get("waiver") or {}
        if found and waiver.get("master_sha") != sha:
            if not args.waive:
                refused.append(f"{aid}: {'; '.join(found)}")
                continue
            entry["waiver"] = {"reason": args.waive, "master_sha": sha, "date": today,
                               "problems": found}
        elif not found:
            entry.pop("waiver", None)

        src = f"/work/{aid}.{short_hash(data)}{ext}"
        old = site.get(aid, {}).get("src")
        if old != src:
            dst = ROOT / "public" / src.lstrip("/")
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(data)
            if old:
                (ROOT / "public" / old.lstrip("/")).unlink(missing_ok=True)
            changed.append(aid)
        site[aid] = {"src": src, "w": w, "h": h}
        entry["published_master"] = sha
        entry["published"] = today
        flag = "new " if old != src else "same"
        print(f"{flag}  {aid:42} {src}  {w}x{h}" + (f"  ({note})" if note else ""))

        for n in entry.get("figma") or []:
            up = figma_file(master, FIGMA_OUT / aid.replace("/", "__"))
            if up:
                plan.append({"id": aid, "file": n["file"], "node": n["node"],
                             "where": n.get("where", ""), "upload": str(up)})

    SITE_MAP.write_text(json.dumps(dict(sorted(site.items())), indent=2) + "\n")
    manifest_file.write_text(json.dumps(doc, indent=2) + "\n")
    (FIGMA_OUT / "figma-plan.json").write_text(json.dumps(plan, indent=2) + "\n")
    print(f"\n{len(changed)} site file(s) changed.")
    print(f"Figma: {len(plan)} node(s) to update" + (", see .asset-publish/figma-plan.json" if plan else "."))
    if refused:
        print("\nREFUSED (see scripts/assets/RULES.md):")
        for r in refused:
            print(f"  {r}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
