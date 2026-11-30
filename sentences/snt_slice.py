# חותך גיליון 2x2 מקנבה ל-4 איורים (s_<key>.jpg, 520x520, רקע לבן), לפי הסדר במניפסט. רק פריטים בסטטוס sheet ושאין להם קובץ.
# python snt_slice.py [sheet...]
import json, sys, os
from PIL import Image, ImageChops
WG = 'C:/Users/USER/yy/wg/'
MF = WG + 'sentences/pic_manifest_30_11.json'
RAW = WG + 'play/assets/img/snt/raw/'
OUT = WG + 'play/assets/img/snt/'
mf = json.load(open(MF, encoding='utf-8'))
want = set(sys.argv[1:])

def gaps(prof, n, thr):
    # מוצא את קו החיתוך הלבן הקרוב ביותר לאמצע
    mid = n // 2; best = None
    for d in range(0, n // 4):
        for c in (mid - d, mid + d):
            if prof[c] < thr: return c
    return mid

def trim(im):
    bg = Image.new('RGB', im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 28 else 0)
    bb = diff.getbbox()
    return im.crop(bb) if bb else im

groups = {}
for k, v in mf['items'].items():
    if v.get('status') == 'sheet': groups.setdefault(v['sheet'], []).append(k)
for g, keys in groups.items():
    if want and str(g) not in want: continue
    p = RAW + 'sheet%s.png' % g
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); W, H = im.size
    L = im.convert('L').point(lambda v: 255 if v < 235 else 0)
    col = [sum(1 for y in range(0, H, 4) if L.getpixel((x, y))) for x in range(W)]
    row = [sum(1 for x in range(0, W, 4) if L.getpixel((x, y))) for y in range(H)]
    cx = gaps(col, W, 2); cy = gaps(row, H, 2)
    boxes = [(0, 0, cx, cy), (cx, 0, W, cy), (0, cy, cx, H), (cx, cy, W, H)]
    for k, bx in zip(keys, boxes):
        f = OUT + 's_' + k + '.jpg'
        if os.path.exists(f): continue
        t = trim(im.crop(bx)); s = int(max(t.size) * 1.1)
        sq = Image.new('RGB', (s, s), (255, 255, 255)); sq.paste(t, ((s - t.size[0]) // 2, (s - t.size[1]) // 2))
        sq.resize((520, 520), Image.LANCZOS).save(f, quality=90)
        mf['items'][k]['status'] = 'cut'
    print('sheet', g, 'cut at', cx, cy, 'size', W, H)
json.dump(mf, open(MF, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
