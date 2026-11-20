# Quran

Offline Android-first Quran app. Three tabs—Surahs, Juz, Pages—open one 604-page
Madani Hafs reader. Arabic-only reading with official page artwork, previous/next
controls, rightward swipe to advance, and an enlarge button. No runtime Quran font
shaping or manual verse transcription.

The reader opens full-screen on a light beige background. Tap the page to show or
hide reading controls. Native horizontal paging provides smooth page turns; the
full artwork fits the available area without cropping or stretching.

Use **متابعة القراءة** on the home screen to resume the last page. The bookmark
icon in the home header opens saved pages; while reading, tap the page and choose
**حفظ علامة** to save it or **إزالة العلامة** to remove it. The appearance button
offers beige, white, and dark interfaces. These preferences persist locally across
restarts (SQLite on Android; localStorage in browser previews). Quran artwork keeps
its original colors in every appearance.

The current scope and publication checks are in [CURRENT_PLAN.md](CURRENT_PLAN.md).
The earlier `QURAN_SPEC.md` is retained as a superseded reference.

## Run

```sh
npm install
npm start
```

Open with an Android development build or compatible Expo Go. `npm run web` starts
a browser preview. The browser preview is useful for UI review; Android devices
remain the release target.

## Validate

```sh
npm run typecheck
npm test -- --runInBand
npm run navigation:verify
npm run mushaf:verify
npx expo export --platform android --output-dir .cache/android-export
```

Python 3 with Pillow is needed for image verification; the app itself needs neither
Python nor Poppler. `navigation:verify` independently compares the generated indexes
against bundled Tanzil metadata. `mushaf:verify` checks all 604 WebPs, dimensions,
asset references, and hashes; if the original archive is cached it also checks
the archive's official SHA-256 and each embedded source file.

## Rebuild source assets

The committed WebP images and navigation JSON let app builds work without downloading
content. To regenerate them, use Python 3, Pillow, and `pdftoppm` (Poppler) on PATH:

```sh
npm run mushaf:download
npm run mushaf:render
npm run mushaf:verify
npm run navigation:build
npm run navigation:verify
```

The original official archive is about 423 MiB. The downloader resumes verified-size
chunks and checks the complete archive against the publisher's checksum before use.
It never accepts a partial archive. Conversion preserves original calligraphy and
colors, trims blank outer paper, and writes lossless WebPs and an asset manifest.
Content source and font attribution are in `assets/licenses/` and the About screen.

## Release status

This is a development version, not a certified or store-ready Quran edition.
Checksums and automated tests establish technical consistency, not religious
certification. Before publication, arrange a qualified review of every converted
page and navigation entry, test an installed release offline on Android devices,
inspect the final permissions and download size, replace the starter icons/splash,
and finish signing and Play Console materials. No release APK/AAB or Play upload
is implied by a successful JavaScript export.

The previous SQLite data and components are retained for reference. Active reader
screens display official artwork and do not load that text database or translation.
