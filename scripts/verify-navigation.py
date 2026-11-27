"""Independently check all navigation against Tanzil's frozen metadata."""
import json
import pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent

def verify():
    data = json.loads((ROOT / 'src/constants/navigation.json').read_text(encoding='utf-8'))
    source = ET.parse(ROOT / 'data/raw/tanzil-quran-data.xml').getroot()
    expected_pages = source.find('pages').findall('page')
    juz_starts = [(int(j.get('sura')), int(j.get('aya'))) for j in source.find('juzs').findall('juz')]
    assert len(data['pages']) == len(expected_pages) == 604
    for actual, expected in zip(data['pages'], expected_pages):
        assert (actual['page'], actual['surah'], actual['ayah']) == tuple(
            int(expected.get(key)) for key in ('index', 'sura', 'aya')), f'Page mismatch: {actual}'
        assert actual['juz'] == sum(start <= (actual['surah'], actual['ayah']) for start in juz_starts)
        if actual['page'] < 604:
            next_page = expected_pages[actual['page']]
            next_start = (int(next_page.get('sura')), int(next_page.get('aya')))
            assert actual['endJuz'] == sum(start < next_start for start in juz_starts)
            assert actual['endSurah'] == next_start[0] - (1 if next_start[1] == 1 else 0)
        else:
            assert actual['endJuz'] == 30 and actual['endSurah'] == 114
    expected_juz = source.find('juzs').findall('juz')
    assert len(data['juz']) == len(expected_juz) == 30
    for actual, expected in zip(data['juz'], expected_juz):
        assert (actual['id'], actual['surah'], actual['ayah']) == tuple(
            int(expected.get(key)) for key in ('index', 'sura', 'aya')), f'Juz mismatch: {actual}'
        boundary = data['pages'][actual['page'] - 1]
        assert (boundary['surah'], boundary['ayah']) <= (actual['surah'], actual['ayah'])
        if actual['page'] < 604:
            following = data['pages'][actual['page']]
            assert (actual['surah'], actual['ayah']) < (following['surah'], following['ayah'])
    suras = source.find('suras').findall('sura')
    names = json.loads((ROOT / 'data/reference/surah-names-quran-com.json').read_text(encoding='utf-8'))['chapters']
    assert len(data['surahs']) == len(suras) == 114
    assert len(names) == 114
    for actual, expected, reviewed in zip(data['surahs'], suras, names):
        assert actual['id'] == int(expected.get('index'))
        assert actual['id'] == reviewed['id']
        assert actual['nameAr'] == reviewed['name_arabic'], f'Surah name mismatch: {actual}'
        assert actual['ayahCount'] == int(expected.get('ayas'))
        boundary = data['pages'][actual['page'] - 1]
        assert (boundary['surah'], boundary['ayah']) <= (actual['id'], 1)
        if actual['page'] < 604:
            following = data['pages'][actual['page']]
            assert (actual['id'], 1) < (following['surah'], following['ayah'])
    print('Verified 604 page boundaries, 30 juz starts, 114 surah counts/start pages against Tanzil; names against the frozen reviewed reference.')

if __name__ == '__main__':
    verify()
