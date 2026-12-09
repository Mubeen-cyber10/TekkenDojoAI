"""Background removal pipeline for Tekken Dojo AI character art.
Originals in IMAGES/ are never modified. Outputs go to web/public/characters/.
Only background removal, crop, resize, edge clean-up and colour/lighting tweaks: no redraw.
"""
import os, sys
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "IMAGES")
OUT = os.path.join(ROOT, "web", "public", "characters")
TEST = os.path.join(ROOT, "_test")
os.makedirs(OUT, exist_ok=True); os.makedirs(TEST, exist_ok=True)

MAP = {
    "download (1).jpg": "kazuya",
    "download (2).jpg": "asuka-kazama",
    "download (3).jpg": "lili",
    "download (4).jpg": "nina-williams",
    "download (5).jpg": "yoshimitsu",
    "download.jpg": "jin-kazama",
    "images (1).jpg": "law",
    "images (2).jpg": "steve-fox",
    "images (3).jpg": "claudio",
    "images (4).jpg": "xiaoyu",
    "images (5).jpg": "paul-phoenix",
    "images (6).jpg": "bryan-fury",
    "images (7).jpg": "alisa",
    "images (8).jpg": "hwoarang",
    "images.jpg": "king",
}
# Areas containing official logos/wordmarks to clear (fractions x0,y0,x1,y1).
LOGO_BOXES = {
    "asuka-kazama": [(0.0, 0.93, 0.35, 1.0)],
    "steve-fox": [(0.0, 0.0, 0.32, 0.08)],
    "xiaoyu": [(0.0, 0.85, 0.42, 1.0)],
    "hwoarang": [(0.0, 0.93, 0.48, 1.0)],
    "yoshimitsu": [(0.0, 0.0, 0.12, 0.25)],
}
# Per-image model choice (fallbacks tried if the first result is poor).
MODELS = os.environ.get("CUT_MODELS", "isnet-general-use").split(",")
_sessions = {}

def session(name):
    if name not in _sessions:
        _sessions[name] = new_session(name)
    return _sessions[name]

def cut(img, model):
    out = remove(img, session=session(model), alpha_matting=True,
                 alpha_matting_foreground_threshold=240,
                 alpha_matting_background_threshold=12,
                 alpha_matting_erode_size=6)
    return np.array(out.convert("RGBA"))

def clean_alpha(rgba, cid):
    a = rgba[:, :, 3].astype(np.uint8)
    h, w = a.shape
    for (x0, y0, x1, y1) in LOGO_BOXES.get(cid, []):
        a[int(y0*h):int(y1*h), int(x0*w):int(x1*w)] = 0
    # keep the main body + large attached parts only (drops stray specks/text)
    _, bin_ = cv2.threshold(a, 24, 255, cv2.THRESH_BINARY)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(bin_, 8)
    if n > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        big = areas.max()
        keep = np.zeros_like(a)
        for i, ar in enumerate(areas, start=1):
            if ar >= big * 0.04:
                keep[lab == i] = 255
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
        a = np.where(keep > 0, a, 0).astype(np.uint8)
    # fill pinholes inside the silhouette (interior wrongly made transparent)
    solid = (a > 128).astype(np.uint8) * 255
    inv = cv2.bitwise_not(solid)
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(inv, 4)
    for i in range(1, n2):
        x, y, ww, hh, ar = st2[i]
        touches = x == 0 or y == 0 or x + ww >= w or y + hh >= h
        if not touches and ar < (h * w) * 0.002:
            a[lab2 == i] = 255
    # 1px erode + soft feather to kill halos
    a = cv2.erode(a, np.ones((2, 2), np.uint8))
    a = cv2.GaussianBlur(a, (3, 3), 0.8)
    rgba[:, :, 3] = a
    return rgba

def decontaminate(rgba):
    """Replace colour of semi-transparent edge pixels with colour pulled from
    the solid interior, removing white/black background fringes."""
    rgb = rgba[:, :, :3].astype(np.float32)
    a = rgba[:, :, 3].astype(np.float32) / 255.0
    solid = (a > 0.92).astype(np.float32)
    acc = rgb * solid[..., None]
    wsum = solid.copy()
    for k in (3, 7, 15, 31):
        acc_b = cv2.blur(acc, (k, k)); w_b = cv2.blur(wsum, (k, k))
        fill = acc_b / np.maximum(w_b[..., None], 1e-4)
        need = (wsum < 0.5) & (w_b > 1e-3)
        acc = np.where(need[..., None], fill, acc)
        wsum = np.where(need, 1.0, wsum)
    edge = (a < 0.92)[..., None]
    rgb2 = np.where(edge, acc, rgb)
    rgba[:, :, :3] = np.clip(rgb2, 0, 255).astype(np.uint8)
    return rgba

def grade(rgba):
    """Gentle lighting/contrast match to the dark site theme (no recolouring)."""
    rgb = rgba[:, :, :3].astype(np.float32) / 255.0
    rgb = np.clip((rgb - 0.5) * 1.06 + 0.5, 0, 1)  # slight contrast
    lum = rgb.mean(axis=2, keepdims=True)
    rgb = np.clip(lum + (rgb - lum) * 0.95, 0, 1)  # tiny desaturation
    rgba[:, :, :3] = (rgb * 255).astype(np.uint8)
    return rgba

def bbox_crop(im):
    bb = im.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    im = im.crop(bb)
    pad = int(max(im.size) * 0.03)
    canvas = Image.new("RGBA", (im.width + 2*pad, im.height + 2*pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad))
    return canvas

def coverage_score(rgba):
    a = rgba[:, :, 3]
    return float((a > 128).mean())

def process(fname, cid):
    src = Image.open(os.path.join(SRC, fname)).convert("RGB")
    # upscale small sources first so the matting works on more pixels
    scale = max(1.0, 900 / max(src.size))
    if scale > 1:
        src = src.resize((int(src.width*scale), int(src.height*scale)), Image.LANCZOS)
    best = None
    for m in MODELS:
        r = cut(src, m)
        cov = coverage_score(r)
        if 0.08 < cov < 0.85:
            best = (m, r); break
        best = best or (m, r)
    model, rgba = best
    rgba = clean_alpha(rgba, cid)
    rgba = decontaminate(rgba)
    rgba = grade(rgba)
    im = bbox_crop(Image.fromarray(rgba, "RGBA"))
    # full: up to 1600 px tall, never more than 2x the cleaned size
    target_h = min(1600, im.height * 2)
    full = im.resize((int(im.width * target_h / im.height), target_h), Image.LANCZOS)
    full.save(os.path.join(OUT, f"{cid}.webp"), "WEBP", quality=86, method=6)
    # card: 600 x 800, top-aligned (head to waist for full-body art)
    cw, ch = 600, 800
    ratio = cw / im.width
    portrait = im.height / im.width < 1.35  # bust-only art
    if portrait:
        ratio = max(cw / im.width, ch / im.height)
    card_src = im.resize((int(im.width*ratio), int(im.height*ratio)), Image.LANCZOS)
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    card.paste(card_src, ((cw - card_src.width)//2, 0 if not portrait else ch - card_src.height), card_src)
    card.save(os.path.join(OUT, f"{cid}-card.webp"), "WEBP", quality=84, method=6)
    # thumb: 200 x 200 head/shoulders
    side = int(im.width * (0.75 if not portrait else 1.0))
    x0 = (im.width - side)//2
    th = im.crop((x0, 0, x0 + side, side)).resize((200, 200), Image.LANCZOS)
    th.save(os.path.join(OUT, f"{cid}-thumb.webp"), "WEBP", quality=82, method=6)
    return cid, model, full.size

def checker(w, h, s=16):
    c = Image.new("RGB", (w, h), (30, 30, 30)); d = ImageDraw.Draw(c)
    for y in range(0, h, s):
        for x in range(0, w, s):
            if (x//s + y//s) % 2: d.rectangle([x, y, x+s, y+s], fill=(52, 52, 52))
    return c

def contact_sheet(ids):
    W, H = 280, 420
    sheet = Image.new("RGB", (W*5, (H+22)*6), (14, 12, 12))
    d = ImageDraw.Draw(sheet)
    for i, cid in enumerate(ids):
        im = Image.open(os.path.join(OUT, f"{cid}.webp")); im.thumbnail((W-10, H-10))
        x = (i % 5) * W; y = (i // 5) * (H+22)
        # row A: site dark bg with crimson floor glow
        bg = Image.new("RGB", (W, H), (18, 15, 15))
        bg.paste(im, ((W-im.width)//2, H-im.height-4), im); sheet.paste(bg, (x, y+22))
        d.text((x+4, y+4), cid, fill=(230, 200, 120))
        # row B: checkerboard
        cb = checker(W, H); cb.paste(im, ((W-im.width)//2, H-im.height-4), im)
        sheet.paste(cb, (x, y + 3*(H+22) + 22))
        d.text((x+4, y + 3*(H+22) + 4), cid + " (checker)", fill=(230, 200, 120))
    sheet.save(os.path.join(TEST, "cutouts_contact_sheet.png"))

if __name__ == "__main__":
    only = sys.argv[1:]
    done = []
    for f, cid in MAP.items():
        if only and cid not in only:
            continue
        r = process(f, cid); print(r, flush=True); done.append(cid)
    contact_sheet(list(MAP.values()))
