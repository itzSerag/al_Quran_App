"""Download unmodified public QUL fonts, verifying the frozen fingerprints."""
import concurrent.futures
import hashlib
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
FOLDER = ROOT / '.cache/qpc-v1-fonts'


def download(record):
    path = FOLDER / f"p{record['page']}.ttf"
    if not path.exists():
        request = urllib.request.Request(record['url'], headers={
            'User-Agent': 'QuranApp source verification', 'Referer': 'https://qul.tarteel.ai/',
        })
        with urllib.request.urlopen(request, timeout=40) as response:
            contents = response.read()
        assert hashlib.sha256(contents).hexdigest() == record['sha256'], f"Upstream font changed: {record['page']}"
        path.write_bytes(contents)
    assert hashlib.sha256(path.read_bytes()).hexdigest() == record['sha256'], path.name


if __name__ == '__main__':
    records = json.loads((ROOT / 'data/reference/qpc-v1-fonts.json').read_text())['files']
    FOLDER.mkdir(parents=True, exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(download, records))
    print('604 unmodified QUL page fonts verified against frozen checksums.')
