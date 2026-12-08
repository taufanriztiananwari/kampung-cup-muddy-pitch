#!/usr/bin/env python3
"""Split a generated sprite sheet (flat magenta background) into
individual transparent PNG sprites for Kampung Cup.

Usage:
  python3 split-sprites.py <sheet.png> <key1,key2,...> [height]
Writes game/assets/<key>.png (height = <height>, default 260 px) and a
QA contact sheet next to the sheet file.

Method: background = pixels with R>200, G<110, B>200 (the flat magenta).
Alpha = inverted mask, lightly blurred for soft edges. Figures are found
by locating wide all-background vertical gaps between them, so uneven
figure widths (e.g. the lying keeper) are handled.
"""
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.expanduser('~/workspace/makefun-soccer-game')
OUT = os.path.join(ROOT, 'game', 'assets')


def bg_mask(img):
    """Background = magenta-family pixels: both R and B clearly above G.
    This catches the flat magenta AND its darker purple ground shadows
    (e.g. (177,26,168)), while no figure colour passes it: skin, red,
    yellow and brown all have B <= G, and blue/green/white have R <= G.
    """
    from PIL import ImageMath
    r, g, b = img.convert('RGB').split()
    rg = ImageMath.eval("convert(a - b, 'L')", a=r, b=g)  # R-G, clipped 0..255
    bg_ = ImageMath.eval("convert(a - b, 'L')", a=b, b=g)  # B-G, clipped 0..255
    rg_hi = rg.point(lambda v: 255 if v > 50 else 0)
    bg_hi = bg_.point(lambda v: 255 if v > 50 else 0)
    r_hi = r.point(lambda v: 255 if v > 90 else 0)
    b_hi = b.point(lambda v: 255 if v > 90 else 0)
    m = ImageChops.multiply(ImageChops.multiply(rg_hi, bg_hi), r_hi)
    return ImageChops.multiply(m, b_hi)


def col_profile(mask):
    w, _h = mask.size
    col = mask.resize((w, 1), Image.BOX)
    return list(col.getdata())


def split_points(profile, n, min_gap=30, empty_thresh=150):
    """Kept for reference; process() now splits by connected components,
    which handles short/wide figures (e.g. the lying keeper) that defeat
    any column-profile method."""
    return None


def process(sheet_path, keys, height=260):
    """Split by connected components of the figure mask (scipy). Each
    figure is one big component (body + attached limbs/accessories);
    small nearby components (mud splashes) are assigned to the nearest
    figure; anything else is dropped. No figure is ever cut by a band."""
    import numpy as np
    from scipy import ndimage

    img = Image.open(sheet_path).convert('RGB')
    w, h = img.size
    print(f'{os.path.basename(sheet_path)}: {w}x{h}, {len(keys)} figures')
    mask = bg_mask(img)
    alpha_img = ImageChops.invert(mask).filter(ImageFilter.GaussianBlur(1.1))
    fig = np.array(mask) < 128  # True where figure pixels are
    lab, nlab = ndimage.label(fig, structure=np.ones((3, 3), dtype=int))
    objs = ndimage.find_objects(lab)
    comps = []
    for i, sl in enumerate(objs):
        if sl is None:
            continue
        size = int(np.count_nonzero(lab[sl] == i + 1))
        y0, y1 = sl[0].start, sl[0].stop
        x0, x1 = sl[1].start, sl[1].stop
        comps.append({'id': i + 1, 'size': size,
                      'bbox': (x0, y0, x1, y1)})
    comps.sort(key=lambda c: -c['size'])
    mains = comps[:len(keys)]
    if len(mains) < len(keys):
        print(f'  WARNING: only {len(mains)} components for {len(keys)} keys')
    mains.sort(key=lambda c: (c['bbox'][0] + c['bbox'][2]) / 2)
    rest = comps[len(keys):]
    # Assign small components to the nearest main figure (mud splashes).
    groups = {c['id']: [c] for c in mains}
    for c in rest:
        if c['size'] < 40:
            continue
        cx = (c['bbox'][0] + c['bbox'][2]) / 2
        cy = (c['bbox'][1] + c['bbox'][3]) / 2
        best, bestd = None, 1e9
        for m in mains:
            mx0, my0, mx1, my1 = m['bbox']
            dx = max(mx0 - cx, 0, cx - mx1)
            dy = max(my0 - cy, 0, cy - my1)
            d = (dx * dx + dy * dy) ** 0.5
            if d < bestd:
                best, bestd = m, d
        if best is not None and bestd < 90:
            groups[best['id']].append(c)
    os.makedirs(OUT, exist_ok=True)
    sprites = []
    for key, main in zip(keys, mains):
        parts = groups[main['id']]
        x0 = max(0, min(c['bbox'][0] for c in parts) - 8)
        y0 = max(0, min(c['bbox'][1] for c in parts) - 8)
        x1 = min(w, max(c['bbox'][2] for c in parts) + 8)
        y1 = min(h, max(c['bbox'][3] for c in parts) + 8)
        # Keep ONLY this figure's own components: neighbouring figures
        # can overlap this crop rectangle (a fist, a boot tip), so pixels
        # belonging to any other component are made fully transparent.
        ids = {c['id'] for c in parts}
        lab_crop = lab[y0:y1, x0:x1]
        keep = np.isin(lab_crop, list(ids))
        a = np.array(alpha_img.crop((x0, y0, x1, y1)), dtype=np.float32)
        a = (a * keep).astype(np.uint8)
        rgba = img.crop((x0, y0, x1, y1)).convert('RGBA')
        rgba.putalpha(Image.fromarray(a, mode='L'))
        nw = max(1, round(rgba.width * height / rgba.height))
        rgba = rgba.resize((nw, height), Image.LANCZOS)
        out_path = os.path.join(OUT, f'{key}.png')
        rgba.save(out_path, optimize=True)
        sprites.append((key, out_path, rgba.width, rgba.height,
                        os.path.getsize(out_path)))
        print(f'  {key}: {rgba.width}x{rgba.height}, '
              f'{os.path.getsize(out_path)} bytes')
    if sprites:
        sw = sum(s[2] for s in sprites) + 20 * len(sprites) + 20
        sh = height + 40
        sheet = Image.new('RGB', (sw, sh), (58, 125, 58))
        d = ImageDraw.Draw(sheet)
        x = 20
        for key, _path, wpx, _hpx, _b in sprites:
            im = Image.open(os.path.join(OUT, f'{key}.png'))
            sheet.paste(im, (x, 10), im)
            d.text((x, height + 16), key, fill=(255, 255, 255))
            x += wpx + 20
        contact = os.path.join(os.path.dirname(sheet_path),
                               '_contact-' + os.path.basename(sheet_path))
        sheet.save(contact)
        print(f'  contact sheet: {contact}')
    return sprites


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('usage: split-sprites.py <sheet.png> <key1,key2,...> [height]')
        sys.exit(2)
    keys = sys.argv[2].split(',')
    height = int(sys.argv[3]) if len(sys.argv) > 3 else 260
    process(sys.argv[1], keys, height)
