"""Read pinned QuranEnc source without rewriting or normalising its prose."""
import hashlib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'data/raw/quranenc-muyassar'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_source():
    manifest = json.loads((SOURCE / 'manifest.json').read_text(encoding='utf-8'))
    assert manifest['edition'] == 'arabic_moyassar'
    assert manifest['version'] == '1.0.1'
    version = json.loads((ROOT / 'data/reference/quranenc-muyassar-version.json').read_text(encoding='utf-8'))
    assert version['edition'] == manifest['edition'] and version['version'] == manifest['version']
    assert version['versionUnchangedAfterRetrieval'] is True
    assert [item['surah'] for item in manifest['files']] == list(range(1, 115))
    quran = json.loads((ROOT / 'data/raw/quran-uthmani.json').read_text(encoding='utf-8'))['data']['surahs']
    assert len(quran) == 114
    tafsir, quotes = {}, {}
    for item, surah in zip(manifest['files'], quran):
        number = item['surah']
        assert item['file'] == f'{number:03d}.json'
        assert item['url'] == f'https://quranenc.com/api/v1/translation/sura/arabic_moyassar/{number}'
        path = SOURCE / item['file']
        assert sha(path) == item['sha256'], f'Changed source: {path}'
        rows = json.loads(path.read_bytes())['result']
        assert surah['number'] == number and len(rows) == len(surah['ayahs'])
        for ayah, (row, verse) in enumerate(zip(rows, surah['ayahs']), 1):
            key = f'{number}:{ayah}'
            assert int(row['sura']) == number and int(row['aya']) == verse['numberInSurah'] == ayah, key
            assert int(row['id']) == verse['number'], key
            text = row['translation']
            assert isinstance(text, str) and text.strip(), key
            assert not re.search(r'<[^>]+>|\ufffd|[A-Za-z]', text), key
            # Do not silently discard commentary footnotes if a future edition adds them.
            assert row['footnotes'] == '', f'Footnotes need display support: {key}'
            tafsir[key] = text
            quote = verse['text'].replace('\ufeff', '').strip()
            if number not in (1, 9) and ayah == 1:
                tokens = quote.split()
                prefix = re.sub(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]', '', ' '.join(tokens[:4])).replace('\u0671', '\u0627')
                assert prefix == 'بسم الله الرحمن الرحيم', key
                quote = ' '.join(tokens[4:]).strip()
            quotes[key] = quote
    assert len(tafsir) == len(quotes) == 6236
    return manifest, tafsir, quotes
