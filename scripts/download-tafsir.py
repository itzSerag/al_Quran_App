"""Restore the reviewed QuranEnc edition using frozen per-response fingerprints.

New editions require a separate source review and updated manifest; this command
never silently accepts changed commentary. It does not rewrite runtime output.
"""
import json
import urllib.request
from tafsir_source import SOURCE, sha


def main():
    manifest = json.loads((SOURCE / 'manifest.json').read_text(encoding='utf-8'))
    for item in manifest['files']:
        path = SOURCE / item['file']
        if path.exists():
            assert sha(path) == item['sha256'], f'Changed cached source: {path}'
            continue
        req = urllib.request.Request(item['url'], headers={'User-Agent': 'AlQuranApp/1.0 source restoration'})
        raw = urllib.request.urlopen(req, timeout=30).read()
        import hashlib
        assert hashlib.sha256(raw).hexdigest() == item['sha256'], 'Upstream changed; review the new source edition before updating'
        path.write_bytes(raw)
    print('All 114 original QuranEnc responses match the reviewed fingerprints.')


if __name__ == '__main__':
    main()
