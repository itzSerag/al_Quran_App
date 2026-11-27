"""Verify all offline tafsir/quotes against pinned, unchanged source responses."""
import json
from tafsir_source import ROOT, load_source, sha


def verify():
    record = json.loads((ROOT / 'data/reference/tafsir-source.json').read_text(encoding='utf-8'))
    for name, expected in record['files'].items():
        assert sha(ROOT / name) == expected, name
    manifest, expected_tafsir, expected_quotes = load_source()
    edition = json.loads((ROOT / 'src/constants/tafsir-edition.json').read_text(encoding='utf-8'))
    assert edition['key'] == record['edition'] == manifest['edition']
    assert edition['version'] == record['version'] == manifest['version']
    assert edition['provider'] == 'QuranEnc.com'
    tafsir = json.loads((ROOT / 'src/constants/tafsir-muyassar.json').read_text(encoding='utf-8'))
    quotes = json.loads((ROOT / 'src/constants/ayah-text-ar.json').read_text(encoding='utf-8'))
    assert tafsir == expected_tafsir, 'Bundled commentary differs from QuranEnc source'
    assert quotes == expected_quotes, 'Quoted verses differ from pinned Quran reference'
    print('Verified all 6,236 tafsir entries verbatim, quoted verses, source hashes and edition ' + edition['version'])


if __name__ == '__main__':
    verify()
