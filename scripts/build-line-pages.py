"""Compose complete QPC word glyphs into separately positioned Mushaf lines.

No Arabic letters are transcribed. Each page uses its matching frozen QUL V1 font
and layout. HarfBuzz applies the font's own glyph rules to the encoded source word
and FreeType rasterizes its complete glyph run. Marks are never moved separately.
Ayah digits are drawn from explicit source verse IDs, separately from Quran ink.
"""
import argparse
import concurrent.futures
import hashlib
import json
import math
import pathlib
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / '.cache/reading-build-libs'))
from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageDraw, ImageFont

WIDTH = 1200
DIAMETER = WIDTH * .052
OUTPUT = ROOT / 'assets/line-pages'
FONT_FOLDER = ROOT / '.cache/qpc-v1-fonts'
LAYOUT_FILE = ROOT / 'data/reference/qpc-v1-layout.json'
FONT_MANIFEST = ROOT / 'data/reference/qpc-v1-fonts.json'
DIGIT_FONT = ROOT / 'assets/fonts/NotoNaskhArabic-Regular.ttf'


def sha(data):
    return hashlib.sha256(data).hexdigest()


from font_raster import WordFont


def source_decorations():
    folder = ROOT / 'data/reference/decorations'
    manifest = json.loads((folder / 'manifest.json').read_text())
    titles = {}; bismillah = None
    for item in manifest['images']:
        with Image.open(folder / item['file']) as source:
            mask = source.convert('L')
        assert sha(mask.tobytes()) == item['alphaSha256']
        value = (mask, item['alphaSha256'])
        if item['surah']: titles[item['surah']] = value
        else: bismillah = value
    assert sorted(titles) == list(range(1,115)) and bismillah
    return titles, bismillah


def glyph(font, text):
    if isinstance(font, WordFont):
        return font.render(text)
    box = font.getbbox(text, anchor='ls')
    assert box[2] > box[0] and box[3] > box[1], repr(text)
    image = Image.new('L', (box[2] - box[0], box[3] - box[1]))
    ImageDraw.Draw(image).text((-box[0], -box[1]), text, font=font, anchor='ls', fill=255)
    assert image.getbbox(), repr(text)
    return {'image': image, 'box': box, 'advance': float(font.getlength(text))}


def digits(verse):
    value = int(verse.split(':')[1])
    text = ''.join(chr(0x660 + int(char)) for char in str(value))
    return glyph(ImageFont.truetype(str(DIGIT_FONT), 100, layout_engine=ImageFont.Layout.BASIC), text)['image']


def line_measure(row, font, minimum_gap=6):
    words = []
    for word in row['words']:
        if word['end']:
            item = {'advance': DIAMETER, 'box': (0, 0, DIAMETER, 0), 'source': word}
        else:
            item = {**glyph(font, word['code']), 'source': word}
        words.append(item)
    assert words
    cursor, ink_left, ink_right = 0.0, 0.0, 0.0
    for word in words:
        anchor = cursor - word['advance']
        ink_left = min(ink_left, anchor + word['box'][0])
        ink_right = max(ink_right, anchor + word['box'][2])
        cursor = anchor - minimum_gap
    natural = sum(word['advance'] for word in words) + minimum_gap * (len(words) - 1)
    left = max(0, -natural - ink_left)
    right = max(0, ink_right)
    return words, left, right


def text_line(row, font, font_size, minimum_gap):
    words, left_guard, right_guard = line_measure(row, font, minimum_gap)
    advances = sum(word['advance'] for word in words)
    gap = (WIDTH - advances - left_guard - right_guard) / max(1, len(words) - 1)
    assert gap >= minimum_gap - .01
    if row['centered']:
        gap = min(gap, max(minimum_gap, font_size * .16))
    line_width = advances + (len(words) - 1) * gap + left_guard + right_guard
    cursor = (WIDTH + line_width) / 2 - right_guard
    ascent = max([-word['box'][1] for word in words if not word['source']['end']] + [0])
    descent = max([word['box'][3] for word in words if not word['source']['end']] + [0])
    if any(word['source']['end'] for word in words):
        ascent = max(ascent, font_size * .17 + DIAMETER / 2)
        descent = max(descent, DIAMETER / 2 - font_size * .17)
    baseline = math.ceil(ascent) + 2
    height = baseline + math.ceil(descent) + 2
    ink = Image.new('L', (WIDTH, height))
    reserved = Image.new('L', ink.size)
    records, numbers = [], []
    for word in words:
        anchor = cursor - word['advance']
        source = word['source']
        verse = ':'.join(source['location'].split(':')[:2])
        if source['end']:
            center_x = anchor + DIAMETER / 2
            center_y = baseline - font_size * .17
            bounds = (math.floor(center_x - DIAMETER / 2 + 1e-6), math.floor(center_y - DIAMETER / 2 + 1e-6),
                      math.ceil(center_x + DIAMETER / 2 - 1e-6), math.ceil(center_y + DIAMETER / 2 - 1e-6))
            assert 0 <= bounds[0] < bounds[2] <= WIDTH and 0 <= bounds[1] < bounds[3] <= height, (verse, bounds, height, anchor, center_x, gap)
            if ink.crop(bounds).getbbox():
                raise ValueError('Circle touches a neighbouring source word')
            ImageDraw.Draw(reserved).rectangle((bounds[0], bounds[1], bounds[2] - 1, bounds[3] - 1), fill=255)
            image = digits(verse)
            w, h = image.size
            numbers.append({'verse': verse, 'location': source['location'], 'sourceId': source['sourceId'],
                            'x': center_x - w / 2, 'y': center_y - h / 2, 'width': w, 'height': h,
                            'magnification': min(DIAMETER * .5 / h, (DIAMETER - 6) / math.hypot(w, h)),
                            'alphaSha256': sha(image.tobytes()), '_image': image})
        else:
            image = word['image']
            x, y = round(anchor + word['box'][0]), baseline + word['box'][1]
            w, h = image.size
            assert 0 <= x < x + w <= WIDTH and 0 <= y < y + h <= height, (source['location'], x, y, w, h, height)
            region = (x, y, x + w, y + h)
            if ImageChops.darker(image, ink.crop(region)).getbbox() or ImageChops.darker(image, reserved.crop(region)).getbbox():
                raise ValueError('Adjacent source words or circle bounds overlap')
            # Union, not paste: a transparent overhang must never erase other ink.
            ink.paste(ImageChops.lighter(image, ink.crop(region)), (x, y))
            records.append({**source, 'x': x, 'y': y, 'width': w, 'height': h,
                            'alphaSha256': sha(image.tobytes())})
        cursor = anchor - gap
    return ink, baseline, records, numbers


def decoration_line(row, font_size, titles, bismillah):
    original, original_hash = titles[row['surah']] if row['type'] == 'title' else bismillah
    scale = WIDTH / original.width
    resized = original.resize((WIDTH, round(original.height * scale)), Image.Resampling.LANCZOS)
    pad = 24 if row['type'] == 'title' else 3
    ink = Image.new('L', (WIDTH, resized.height + pad * 2))
    ink.paste(resized, (0, pad))
    baseline = round(ink.height / 2 + font_size * .17)
    baseline = min(ink.height, max(0, baseline))
    title = None
    if row['type'] == 'title':
        box = resized.getbbox()
        title = {'surah': row['surah'], 'left': box[0], 'right': box[2]}
    return ink, baseline, original_hash, title


def build_page(page, fingerprint, titles, bismillah):
    number = page['page']
    path = FONT_FOLDER / f'p{number}.ttf'
    assert sha(path.read_bytes()) == fingerprint['sha256'], f'Font checksum changed on {number}'
    font_info = TTFont(path)
    assert font_info['name'].getDebugName(1) == f'QCF_P{number:03d}', f'Wrong page font: {number}'
    cmap = font_info.getBestCmap()
    for row in page['lines']:
        for word in row.get('words', []):
            if word['end']:
                continue
            assert word['code']
            for code in word['code']:
                assert unicodedata.bidirectional(code) in ('AL', 'WS')
                assert ord(code) in cmap and cmap[ord(code)] != '.notdef', (number, word['location'])
    font_info.close()
    # Space between whole words may grow; their shapes and internal marks cannot.
    last_error = None
    for minimum_gap in (6, 9, 12, 16, 22, 30):
        font_size = 160
        for _ in range(10):
            font = WordFont(path, font_size)
            fit = 1.0
            for row in page['lines']:
                if row['type'] != 'text':
                    continue
                words, left, right = line_measure(row, font, minimum_gap)
                fixed = sum(word['advance'] for word in words if word['source']['end']) + minimum_gap * (len(words) - 1)
                scalable = sum(word['advance'] for word in words if not word['source']['end']) + left + right
                assert scalable > 0
                fit = min(fit, (WIDTH - fixed) / scalable)
            if fit >= 1:
                break
            font_size = min(font_size - 1, math.floor(font_size * fit))
            assert font_size > 20, number
        else:
            raise RuntimeError(f'Font did not fit page {number}')
        composed = []
        try:
            for row in page['lines']:
                if row['type'] == 'text':
                    ink, baseline, words, numbers = text_line(row, font, font_size, minimum_gap)
                    composed.append({'ink': ink, 'baseline': baseline, 'words': words, 'numbers': numbers, 'row': row})
                else:
                    ink, baseline, original_hash, title = decoration_line(row, font_size, titles, bismillah)
                    composed.append({'ink': ink, 'baseline': baseline, 'words': [], 'numbers': [], 'row': row,
                                     'decorationSourceSha256': original_hash, **({'title': title} if title else {})})
            break
        except ValueError as error:
            last_error = error
    else:
        raise RuntimeError(f'Cannot separate words safely on page {number}: {last_error}')
    band_height = sum(line['ink'].height for line in composed)
    numbers = [marker for line in composed for marker in line['numbers']]
    x, y, shelf = 2, band_height + 2, 0
    for marker in numbers:
        if x + marker['width'] + 2 > WIDTH:
            x, y, shelf = 2, y + shelf + 4, 0
        marker['atlasX'], marker['atlasY'] = x, y
        x += marker['width'] + 4
        shelf = max(shelf, marker['height'])
    atlas = Image.new('L', (WIDTH, y + shelf + 2))
    for marker in numbers:
        atlas.paste(marker.pop('_image'), (marker['atlasX'], marker['atlasY']))
    bands, metrics = [], []
    offset = 0
    for line in composed:
        ink = line['ink']
        atlas.paste(ink, (0, offset))
        bands.append({'y': offset, 'height': ink.height, 'sourceTop': offset, 'paddingTop': 0,
                      'line': line['row']['line'], 'type': line['row']['type'], 'words': line['words'],
                      'baseline': line['baseline'], 'numbers': line['numbers'], 'alphaSha256': sha(ink.tobytes()),
                      **({'title': line['title']} if 'title' in line else {}),
                      **({'decorationSourceSha256': line['decorationSourceSha256']} if 'decorationSourceSha256' in line else {})})
        metrics.append({'height': ink.height, 'baseline': line['baseline']})
        offset += ink.height
    rgba = Image.new('RGBA', atlas.size)
    rgba.putalpha(atlas)
    target = OUTPUT / f'{number:03d}.webp'
    rgba.save(target, lossless=True, exact=True, method=4)
    with Image.open(target) as check:
        assert check.getchannel('A').tobytes() == atlas.tobytes()
    if number % 25 == 0 or number == 604:
        print(f'Composed {number}/604', flush=True)
    return {'page': number, 'width': WIDTH, 'height': atlas.height, 'numberDiameter': DIAMETER,
            'layoutTop': 0, 'layoutHeight': band_height, 'bandAtlasHeight': band_height,
            'fontSha256': fingerprint['sha256'], 'fontSize': font_size, 'minimumWordGap': minimum_gap,
            'lineMetrics': metrics, 'bands': bands, 'sha256': sha(target.read_bytes())}


def runtime_band(band):
    return {key: band[key] for key in ('y', 'height', 'sourceTop', 'paddingTop')} | {
        'numbers': [{key: marker[key] for key in ('x', 'y', 'width', 'height', 'magnification', 'atlasX', 'atlasY')}
                    for marker in band['numbers']], **({'title': band['title']} if 'title' in band else {})}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pages', type=int, nargs='+', help='Build selected review pages without replacing the manifest/module')
    arguments = parser.parse_args()
    layout = json.loads(LAYOUT_FILE.read_text(encoding='utf-8'))
    fingerprints = json.loads(FONT_MANIFEST.read_text())['files']
    assert [page['page'] for page in layout['pages']] == list(range(1, 605))
    expected = {f"{s['id']}:{v}" for s in json.loads((ROOT / 'src/constants/navigation.json').read_text(encoding='utf-8'))['surahs']
                for v in range(1, s['ayahCount'] + 1)}
    ends = [':'.join(word['location'].split(':')[:2]) for page in layout['pages'] for row in page['lines']
            for word in row.get('words', []) if word['end']]
    assert len(ends) == len(set(ends)) == 6236 and set(ends) == expected
    titles, bismillah = source_decorations()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    selected = arguments.pages or list(range(1, 605))
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        pages = list(pool.map(lambda n: build_page(layout['pages'][n-1], fingerprints[n-1], titles, bismillah), selected))
    if arguments.pages:
        (ROOT / '.cache/line-review-manifest.json').write_text(json.dumps({'pages': pages}, indent=2) + '\n')
        print('Review pages only; active module unchanged.', flush=True)
        return
    manifest = {'edition': layout['edition'], 'layoutSource': layout['source'], 'fontSource': layout['fontSource'],
                'layoutSha256': sha(LAYOUT_FILE.read_bytes()), 'fontManifestSha256': sha(FONT_MANIFEST.read_bytes()),
                'digitFontSha256': sha(DIGIT_FONT.read_bytes()), 'pages': pages}
    (OUTPUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    module = ["// Generated by scripts/build-line-pages.py. Do not edit.",
              "import type { ReadingArtworkPage } from '../types/reading-artwork';",
              'export const readingPages: ReadingArtworkPage[] = [']
    for page in pages:
        record = {key: page[key] for key in ('width', 'height', 'numberDiameter', 'layoutTop', 'layoutHeight', 'lineMetrics')}
        record['bands'] = [runtime_band(band) for band in page['bands']]
        module.append(f"  {{ source: require('../../assets/line-pages/{page['page']:03d}.webp'), " + json.dumps(record)[1:] + ',')
    module.append('];\n')
    (ROOT / 'src/constants/line-pages.ts').write_text('\n'.join(module), encoding='utf-8')
    print('All 604 complete-line atlases built. Reader selection is a separate step.', flush=True)


if __name__ == '__main__':
    main()
