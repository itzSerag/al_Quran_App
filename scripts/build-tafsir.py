"""Build offline commentary from unchanged, hash-pinned QuranEnc API responses."""
import json
from tafsir_source import ROOT, SOURCE, load_source, sha


def main():
    source, tafsir, quotes = load_source()
    target = ROOT / 'src/constants'
    for name, value in [('tafsir-muyassar.json', tafsir), ('ayah-text-ar.json', quotes)]:
        (target / name).write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    edition = {
        'key': source['edition'], 'version': source['version'],
        'nameAr': 'التفسير الميسر',
        'publisherAr': 'مجمع الملك فهد لطباعة المصحف الشريف',
        'provider': 'QuranEnc.com', 'sourceUrl': source['source'],
        'termsUrl': 'https://quranenc.com/ar/home',
        'retrieved': source['retrieved'],
    }
    (target / 'tafsir-edition.json').write_text(json.dumps(edition, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    files = [
        SOURCE / 'manifest.json', ROOT / 'data/reference/quranenc-muyassar-terms.txt',
        ROOT / 'data/reference/quranenc-muyassar-version.json',
        ROOT / 'data/raw/quran-uthmani.json', target / 'tafsir-muyassar.json',
        target / 'ayah-text-ar.json', target / 'tafsir-edition.json',
    ]
    record = {
        'edition': source['edition'], 'version': source['version'], 'sourceUrl': source['source'],
        'verification': 'Exact correspondence with 114 unchanged QuranEnc responses; not scholarly certification',
        'files': {path.relative_to(ROOT).as_posix(): sha(path) for path in files},
    }
    (ROOT / 'data/reference/tafsir-source.json').write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')
    print('Built 6,236 offline Muyassar entries verbatim from QuranEnc version ' + source['version'])


if __name__ == '__main__':
    main()
