"""Extract verified per-band ayah hit-box spans from assets/line-pages/manifest.json.

Each band stores compact [surah, ayah, left, right] spans in page-atlas coordinates
(0..1200) so the reader can hit-test and highlight any ayah without extra per-word
components or rebuilding the 604 .webp atlases.
"""
import json
import sys
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_FILE = ROOT / 'assets/line-pages/manifest.json'
NAV_FILE = ROOT / 'src/constants/navigation.json'
OUT_FILE = ROOT / 'src/constants/ayah-spans.json'


def main():
    manifest = json.loads(MANIFEST_FILE.read_text(encoding='utf-8'))
    nav = json.loads(NAV_FILE.read_text(encoding='utf-8'))
    pages = manifest['pages']
    assert len(pages) == 604, f'Expected 604 pages, got {len(pages)}'

    expected_order = [
        (s['id'], a)
        for s in nav['surahs']
        for a in range(1, s['ayahCount'] + 1)
    ]
    assert len(expected_order) == 6236

    all_pages_spans = []
    seen_ayahs = []
    seen_set = set()
    total_words = 0
    total_markers = 0
    total_spans = 0

    for page in pages:
        page_width = page['width']
        diameter = page['numberDiameter']
        page_bands = []
        for band in page['bands']:
            grouped = {}
            for word in band.get('words', []):
                total_words += 1
                s_str, a_str, _ = word['location'].split(':')
                key = (int(s_str), int(a_str))
                left = float(word['x'])
                right = float(word['x']) + float(word['width'])
                if key not in grouped:
                    grouped[key] = [left, right]
                else:
                    grouped[key][0] = min(grouped[key][0], left)
                    grouped[key][1] = max(grouped[key][1], right)

            for marker in band.get('numbers', []):
                total_markers += 1
                s_str, a_str = marker['verse'].split(':')
                key = (int(s_str), int(a_str))
                cx = float(marker['x']) + float(marker['width']) / 2.0
                left = max(0.0, cx - diameter / 2.0)
                right = min(float(page_width), cx + diameter / 2.0)
                if key not in grouped:
                    grouped[key] = [left, right]
                else:
                    grouped[key][0] = min(grouped[key][0], left)
                    grouped[key][1] = max(grouped[key][1], right)

            # Sort spans right-to-left (highest right coordinate first) for deterministic order
            band_spans = []
            for (surah, ayah), (left, right) in sorted(
                grouped.items(), key=lambda item: -item[1][1]
            ):
                clamped_left = max(0, math.floor(left))
                clamped_right = min(page_width, math.ceil(right))
                assert clamped_right > clamped_left, f'Empty span on page {page["page"]} {surah}:{ayah}'
                band_spans.append([surah, ayah, clamped_left, clamped_right])
                total_spans += 1
                if (surah, ayah) not in seen_set:
                    seen_set.add((surah, ayah))
                    seen_ayahs.append((surah, ayah))

            page_bands.append(band_spans)
        all_pages_spans.append(page_bands)

    assert total_words == 77432, f'Expected 77432 words, got {total_words}'
    assert total_markers == 6236, f'Expected 6236 markers, got {total_markers}'
    assert seen_ayahs == expected_order, 'Ayah order or coverage mismatch against navigation.json'

    encoded = json.dumps(all_pages_spans, separators=(',', ':'))
    if '--verify' in sys.argv:
        assert OUT_FILE.read_text(encoding='utf-8') == encoded, 'Stale ayah selection map; run npm run tafsir:spans'
    else:
        OUT_FILE.write_text(encoded, encoding='utf-8')
    size_kb = OUT_FILE.stat().st_size / 1024
    print(
        f'Verified {total_words} words, {total_markers} markers, {len(seen_ayahs)} ayahs '
        f'across {total_spans} line spans -> {OUT_FILE} ({size_kb:.1f} KB)'
    )


if __name__ == '__main__':
    main()
