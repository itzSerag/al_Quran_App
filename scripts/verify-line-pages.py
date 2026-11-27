"""Verify complete-line assets against frozen word codes, fonts and verse IDs."""
import collections
import importlib.util
import json
import math
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('line_builder', ROOT / 'scripts/build-line-pages.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


def verify():
    layout = json.loads(builder.LAYOUT_FILE.read_text(encoding='utf-8'))
    fingerprints = json.loads(builder.FONT_MANIFEST.read_text())['files']
    manifest = json.loads((builder.OUTPUT / 'manifest.json').read_text())
    assert manifest['layoutSha256'] == builder.sha(builder.LAYOUT_FILE.read_bytes())
    assert manifest['fontManifestSha256'] == builder.sha(builder.FONT_MANIFEST.read_bytes())
    assert manifest['digitFontSha256'] == builder.sha(builder.DIGIT_FONT.read_bytes())
    assert [p['page'] for p in manifest['pages']] == list(range(1, 605))
    assert len(list(builder.OUTPUT.glob('*.webp'))) == 604
    module = (ROOT / 'src/constants/line-pages.ts').read_text(encoding='utf-8')
    assert module.count('source: require(') == 604
    navigation = json.loads((ROOT / 'src/constants/navigation.json').read_text(encoding='utf-8'))
    expected_verses = {f"{s['id']}:{v}" for s in navigation['surahs'] for v in range(1, s['ayahCount'] + 1)}
    ends = collections.Counter()
    titles, bismillah = builder.source_decorations()
    headings, basmalas, word_count = [], 0, 0
    for page, source, fingerprint, reference in zip(manifest['pages'], layout['pages'], fingerprints, navigation['pages']):
        number = page['page']
        font_path = builder.FONT_FOLDER / f'p{number}.ttf'
        assert page['fontSha256'] == fingerprint['sha256'] == builder.sha(font_path.read_bytes())
        font = builder.WordFont(font_path, page['fontSize'])
        file = builder.OUTPUT / f'{number:03d}.webp'
        assert builder.sha(file.read_bytes()) == page['sha256']
        with Image.open(file) as image:
            alpha = image.getchannel('A')
        assert alpha.size == (page['width'], page['height'])
        assert page['numberDiameter'] == builder.DIAMETER
        assert len(page['bands']) == len(page['lineMetrics']) == len(source['lines']) == (8 if number <= 2 else 15)
        source_words = [word for row in source['lines'] for word in row.get('words', [])]
        assert ':'.join(source_words[0]['location'].split(':')[:2]) == f"{reference['surah']}:{reference['ayah']}"
        accounted = Image.new('L', alpha.size)
        offset = 0
        for band, metric, row in zip(page['bands'], page['lineMetrics'], source['lines']):
            assert band['line'] == row['line'] and band['type'] == row['type']
            assert band['y'] == offset
            assert metric == {'height': band['height'], 'baseline': band['baseline']}
            assert 0 <= metric['baseline'] <= metric['height']
            actual = alpha.crop((0, offset, page['width'], offset + band['height']))
            assert builder.sha(actual.tobytes()) == band['alphaSha256']
            rebuilt = Image.new('L', actual.size)
            if row['type'] == 'text':
                expected_words = [word for word in row['words'] if not word['end']]
                assert len(expected_words) == len(band['words'])
                for record, original in zip(band['words'], expected_words):
                    assert {key: record[key] for key in original} == original
                    glyph = font.render(original['code'])['image']
                    assert glyph.size == (record['width'], record['height'])
                    assert builder.sha(glyph.tobytes()) == record['alphaSha256']
                    x, y = record['x'], record['y']
                    bounds = (x, y, x + glyph.width, y + glyph.height)
                    assert 0 <= x < bounds[2] <= page['width'] and 0 <= y < bounds[3] <= band['height']
                    assert not ImageChops.darker(rebuilt.crop(bounds), glyph).getbbox(), original['location']
                    rebuilt.paste(ImageChops.lighter(rebuilt.crop(bounds), glyph), (x, y))
                    word_count += 1
                expected_ends = [word for word in row['words'] if word['end']]
                assert len(expected_ends) == len(band['numbers'])
                for record, original in zip(band['numbers'], expected_ends):
                    verse = ':'.join(original['location'].split(':')[:2])
                    assert record['verse'] == verse and record['location'] == original['location']
                    ends[verse] += 1
                    glyph = builder.digits(verse)
                    assert glyph.size == (record['width'], record['height'])
                    assert builder.sha(glyph.tobytes()) == record['alphaSha256']
                    ax, ay = record['atlasX'], record['atlasY']
                    assert ay >= page['bandAtlasHeight'] + 2
                    assert 0 <= ax < ax + glyph.width <= page['width'] and ay + glyph.height <= page['height']
                    assert alpha.crop((ax, ay, ax + glyph.width, ay + glyph.height)).tobytes() == glyph.tobytes()
                    accounted.paste(glyph, (ax, ay))
                    radius = page['numberDiameter'] / 2
                    cx, cy = record['x'] + glyph.width / 2, record['y'] + glyph.height / 2
                    assert radius - 1e-6 <= cx <= page['width'] - radius + 1e-6
                    assert radius - 1e-6 <= cy <= band['height'] - radius + 1e-6
                    bounds = (math.floor(cx - radius + 1e-6), math.floor(cy - radius + 1e-6),
                              math.ceil(cx + radius - 1e-6), math.ceil(cy + radius - 1e-6))
                    assert not actual.crop(bounds).getbbox(), f'Ink beneath circle: {number}, {verse}'
                    magnification = min(record['magnification'] * 1.16,
                                        (page['numberDiameter'] - 6) / math.hypot(glyph.width, glyph.height))
                    assert magnification * math.hypot(glyph.width, glyph.height) <= page['numberDiameter'] - 6 + 1e-6
            else:
                rebuilt, baseline, source_hash, title = builder.decoration_line(row, page['fontSize'], titles, bismillah)
                assert baseline == band['baseline'] and source_hash == band['decorationSourceSha256']
                assert not band['words'] and not band['numbers']
                if title:
                    assert title == band['title']
                    headings.append(title['surah'])
                else:
                    basmalas += 1
            assert rebuilt.tobytes() == actual.tobytes(), f'Unaccounted or changed line pixels: {number}/{row["line"]}'
            accounted.paste(actual, (0, offset))
            offset += band['height']
        assert offset == page['bandAtlasHeight'] == page['layoutHeight']
        assert accounted.tobytes() == alpha.tobytes(), f'Unaccounted atlas pixels: {number}'
        record = {key: page[key] for key in ('width', 'height', 'numberDiameter', 'layoutTop', 'layoutHeight', 'lineMetrics')}
        record['bands'] = [builder.runtime_band(band) for band in page['bands']]
        expected_runtime = f"  {{ source: require('../../assets/line-pages/{number:03d}.webp'), " + json.dumps(record)[1:] + ','
        assert expected_runtime in module, f'Runtime/source mismatch: {number}'
    assert set(ends) == expected_verses and len(ends) == 6236 and all(count == 1 for count in ends.values())
    assert headings == list(range(1, 115)) and basmalas == 112
    print(f'Verified 604 complete-line atlases: {word_count} source-word records, 6236 unique verse markers, '
          '114 headings, 112 basmalas, paired font hashes, every rasterized word pixel, circle clearance and runtime references.')


if __name__ == '__main__':
    verify()
