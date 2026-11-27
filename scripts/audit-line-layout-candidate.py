"""Preflight a public QUL preview snapshot; this is not a Quran text certification.

Reject unresolved marker metadata rather than inferring an ayah number from glyph
order. Preview spans can combine several glyphs and are not a structured export.
The snapshot stays outside the app until a complete source passes its checks.
"""
import argparse
import collections
import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def audit(folder):
    navigation = json.loads((ROOT / 'src/constants/navigation.json').read_text(encoding='utf-8'))
    expected = {f"{surah['id']}:{ayah}" for surah in navigation['surahs']
                for ayah in range(1, surah['ayahCount'] + 1)}
    pages = []
    digest = hashlib.sha256()
    for number in range(1, 605):
        contents = (folder / f'{number:03d}.json').read_bytes()
        digest.update(contents)
        page = json.loads(contents)
        assert page['page'] == number, f'Wrong source page: {number}'
        assert [line['line'] for line in page['lines']] == list(range(1, 16)), number
        pages.append(page)
    words = [(page['page'], line['line'], word) for page in pages
             for line in page['lines'] for word in line['words']]
    verse_key = lambda word: ':'.join(word['location'].split(':')[:2])
    seen = {verse_key(word) for _, _, word in words}
    ends = collections.Counter(verse_key(word) for _, _, word in words if word['end'])
    unresolved = sorted(expected - ends.keys(), key=lambda key: tuple(map(int, key.split(':'))))
    blank_codes = [word['location'] for _, _, word in words if not word['code']]
    page_mismatches = []
    for page, reference in zip(pages, navigation['pages']):
        first = next(word for line in page['lines'] for word in line['words'])
        expected_start = f"{reference['surah']}:{reference['ayah']}"
        if verse_key(first) != expected_start:
            page_mismatches.append({'page': page['page'], 'expected': expected_start, 'found': verse_key(first)})
    headings = [int(re.fullmatch(r'surah(\d{3})', line['heading']).group(1))
                for page in pages for line in page['lines'] if line['heading']]
    basmalas = sum('line--bismillah' in line['classes'] for page in pages for line in page['lines'])
    duplicates = sorted(key for key, count in ends.items() if count != 1)
    valid = (seen == expected and not unresolved and not blank_codes and not duplicates and
             not page_mismatches and headings == list(range(1, 115)) and basmalas == 112)
    return {
        'status': 'eligible_for_further_review' if valid else 'rejected',
        'snapshotSha256': digest.hexdigest(), 'pages': len(pages),
        'verseReferences': len(seen), 'expectedVerses': len(expected),
        'individuallyTypedEndMarkers': sum(ends.values()),
        'unresolvedEndMarkers': unresolved, 'duplicateEndMarkers': duplicates,
        'blankGlyphCodes': blank_codes, 'pageStartMismatches': page_mismatches,
        'surahHeadings': len(headings), 'basmalas': basmalas,
        'notice': 'Unresolved preview metadata does not mean verses are absent from the rendered Quran. '
                  'A complete structured source is required before activation. These checks do not certify the glyph shapes.',
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', nargs='?', type=pathlib.Path, default=ROOT / '.cache/qul-v1-layout')
    parser.add_argument('--output', type=pathlib.Path)
    arguments = parser.parse_args()
    report = audit(arguments.folder)
    if arguments.output:
        arguments.output.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(f"Candidate {report['status']}: {report['pages']} pages, "
          f"{len(report['unresolvedEndMarkers'])} unresolved end markers, "
          f"{len(report['blankGlyphCodes'])} blank glyph codes, "
          f"{len(report['pageStartMismatches'])} page-start differences.")
    raise SystemExit(0 if report['status'] == 'eligible_for_further_review' else 1)
