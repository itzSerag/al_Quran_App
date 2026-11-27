"""Local release checks; publication requires explicit evidence, never inferred approval."""
import json
import pathlib
import sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent


def read(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))


def verify():
    app = read('app.json')['expo']
    android = app['android']
    assert android['package'] == 'com.serag.alquran'
    assert android['allowBackup'] is False
    assert 'android.permission.INTERNET' in android['blockedPermissions']
    properties = next(p[1]['android'] for p in app['plugins'] if isinstance(p, list) and p[0] == 'expo-build-properties')
    assert properties['targetSdkVersion'] >= 36 and properties['compileSdkVersion'] >= 36
    assert properties['enableMinifyInReleaseBuilds'] and properties['enableShrinkResourcesInReleaseBuilds']
    assert 'enableProguardInReleaseBuilds' not in properties
    for name in [app['icon'], app['web']['favicon'], android['adaptiveIcon']['foregroundImage'], android['adaptiveIcon']['monochromeImage']]:
        assert (ROOT / name).is_file(), name
    for name, size, mode in [('icon-512.png', (512,512), 'RGBA'), ('feature-1024x500.png', (1024,500), 'RGB')]:
        path = ROOT / 'release/store-assets' / name
        with Image.open(path) as image:
            assert image.size == size and image.mode == mode, name
        if name.startswith('icon'): assert path.stat().st_size <= 1024 * 1024
    listing = read('release/store-listing.json')
    policy = read('src/constants/privacy-policy.json')
    assert listing['developer'] == policy['developer'] == 'Serag Eldien Mahmoud'
    assert listing['supportEmail'] == policy['email'] == 'serag.eldien.mahmoud@gmail.com'
    for locale in listing['locales'].values():
        assert 0 < len(locale['title']) <= 30
        assert 0 < len(locale['shortDescription']) <= 80
        assert 0 < len(locale['fullDescription']) <= 4000
    assert (ROOT / 'release/privacy-policy.html').is_file()
    assert (ROOT / 'src/app/privacy.tsx').is_file()
    edition = read('src/constants/tafsir-edition.json')
    assert edition['key'] == 'arabic_moyassar' and edition['version'] == '1.0.1'
    assert edition['provider'] == 'QuranEnc.com' and edition['publisherAr']
    assert (ROOT / 'data/reference/quranenc-muyassar-terms.txt').is_file()
    status = read('release/publication-status.json')
    missing = [key for key, value in status.items() if not isinstance(value, str) or not value.strip()]
    print('Local release configuration, privacy content, listing limits and graphic dimensions passed.')
    if '--publish' in sys.argv:
        assert not missing, 'Publication blocked; missing evidence: ' + ', '.join(missing)
        assert status['privacyPolicyUrl'].startswith('https://')
        bundle = ROOT / status['signedAab']
        assert bundle.is_file() and bundle.suffix == '.aab', 'Signed bundle missing'
        print('Evidence fields present. This check does not upload or certify their contents.')
    else:
        print('Publication evidence still required: ' + ', '.join(missing))


if __name__ == '__main__':
    verify()
