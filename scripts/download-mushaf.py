"""Download the official archive in resumable byte ranges; verify before use."""
import concurrent.futures
import hashlib
import pathlib
import urllib.request
import time

URL = 'https://qurancomplex.gov.sa/files/downloads/1441-mushaf-hafs-ai.zip'
SHA256 = 'c2fa8d93a7c4f689b58eb32756e1ae56cd1b7ce4826f63e09723be8b092224fb'
CACHE = pathlib.Path(__file__).resolve().parent.parent / '.cache'
CACHE.mkdir(exist_ok=True)
TARGET = CACHE / '1441-mushaf-hafs-ai.zip'

def digest(file):
    with file.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()

def main():
    if TARGET.exists() and digest(TARGET) == SHA256:
        print('Official archive checksum verified.', flush=True)
        return
    request = urllib.request.Request(URL, headers={'Range': 'bytes=0-0'})
    with urllib.request.urlopen(request, timeout=60) as response:
        if response.status != 206:
            raise RuntimeError('Server must support byte ranges')
        size = int(response.headers['Content-Range'].split('/')[-1])
    chunk = 4 * 1024 * 1024
    def part(index):
        start = index * chunk
        end = min(size - 1, start + chunk - 1)
        output = CACHE / f'hafs-part-{index:03d}'
        if output.exists() and output.stat().st_size == end - start + 1:
            return output
        for attempt in range(4):
            try:
                req = urllib.request.Request(URL, headers={'Range': f'bytes={start}-{end}'})
                with urllib.request.urlopen(req, timeout=90) as response:
                    if response.status != 206 or response.headers.get('Content-Range') != f'bytes {start}-{end}/{size}':
                        raise RuntimeError('Invalid range response')
                    data = response.read()
                if len(data) != end - start + 1:
                    raise RuntimeError('Truncated range')
                output.write_bytes(data)
                print(f'Part {index + 1}/{(size + chunk - 1) // chunk}', flush=True)
                return output
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(2)
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        parts = list(pool.map(part, range((size + chunk - 1) // chunk)))
    temporary = TARGET.with_suffix('.tmp')
    with temporary.open('wb') as stream:
        for file in parts:
            stream.write(file.read_bytes())
    if digest(temporary) != SHA256:
        raise RuntimeError('Official archive SHA-256 mismatch; do not use')
    temporary.replace(TARGET)
    print('Official archive checksum verified.', flush=True)

if __name__ == '__main__':
    main()
