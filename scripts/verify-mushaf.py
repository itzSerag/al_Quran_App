"""Verify every bundled page and its relationship to the official archive."""
import hashlib
import json
import pathlib
import zipfile
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OFFICIAL_SHA = 'c2fa8d93a7c4f689b58eb32756e1ae56cd1b7ce4826f63e09723be8b092224fb'

def verify():
    folder = ROOT / 'assets/mushaf'
    manifest = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
    assert manifest['archiveSha256'] == OFFICIAL_SHA
    assert manifest['format'] == 'lossless-webp'
    assert [p['page'] for p in manifest['pages']] == list(range(1, 605))
    assert len(list(folder.glob('*.webp'))) == 604
    generated = (ROOT / 'src/constants/mushaf-pages.ts').read_text(encoding='utf-8')
    assert generated.count('source: require(') == 604
    archive_path = ROOT / '.cache/1441-mushaf-hafs-ai.zip'
    archive = None
    if archive_path.exists():
        with archive_path.open('rb') as stream:
            assert hashlib.file_digest(stream, 'sha256').hexdigest() == OFFICIAL_SHA
        archive = zipfile.ZipFile(archive_path)
    try:
        for page in manifest['pages']:
            name = f"{page['page']:03d}"
            file = folder / f'{name}.webp'
            assert hashlib.sha256(file.read_bytes()).hexdigest() == page['sha256'], name
            assert f"require('../../assets/mushaf/{name}.webp')" in generated
            with Image.open(file) as image:
                image.verify()
            with Image.open(file) as image:
                assert image.size == (page['width'], page['height'])
                assert min(image.size) >= 900, f'Insufficient resolution: {name}'
                png = ROOT / f'.cache/mushaf-png/{name}.png'
                if png.exists():
                    assert hashlib.sha256(png.read_bytes()).hexdigest() == page['pngSha256']
                    with Image.open(png) as original:
                        assert image.convert('RGB').tobytes() == original.convert('RGB').tobytes(), name
            if archive:
                original = archive.read(f'1441-mushaf-hafs-ai/{name}___Hafs39__DM.ai')
                assert hashlib.sha256(original).hexdigest() == page['sourceSha256'], name
    finally:
        if archive:
            archive.close()
    print('Verified 604 WebP files, dimensions, asset references and SHA-256 hashes.'
          + (' Verified source files against the official archive.' if archive else ' Source archive not cached.'))

if __name__ == '__main__':
    verify()
