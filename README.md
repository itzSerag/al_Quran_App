# Al Quran

Offline Android-first Quran app using Expo SDK 58, React Native and TypeScript.
Three tabs (Surahs, Juz, Pages) open one 604-page Madani Hafs reader.

Complete lines span the reading height. Native page swipes, fading controls,
safe-area toolbars, enlargement, bookmarks and beige/white/dark appearances
preserve Quran glyph shapes. Uniform blue circles contain separately fitted
Arabic-Indic verse numbers.

Long-press an ayah to open offline Tafsir Al-Muyassar, with verse navigation,
scrolling, dismissal and Android Back. The commentary is preserved verbatim from QuranEnc version 1.0.1, with visible
source/version credits. This replaces the earlier dataset containing a typo at
3:31. Full editorial review remains required; see `assets/licenses/TAFSIR-SOURCE.md`.

## Run

```sh
npm ci
npm start
```

Use SDK 58-compatible Expo Go or a development build. `npm run web` opens a browser
preview. Final native launcher/splash changes require a rebuild. Missing ExpoSQLite
means the host binary lacks a compatible module. Storage probes availability,
shows a retryable notice and prevents writes until existing data is recovered.
The preference database filename/key remain unchanged.

## Validate

```sh
npm run typecheck
npm test -- --runInBand
npm run navigation:verify
npm run lines:verify
npm run tafsir:verify
npm run release:check
npx expo export --platform android --output-dir .cache/android-export
```

An Android export is a bundle check, **not a signed APK/AAB**.
Navigation checks use independent frozen Tanzil metadata and reviewed surah names.
Line verification reconstructs every Quran word bitmap from its paired source font
and checks all 6,236 verse markers, 114 headings, 112 basmalas and circle clearance.
Tafsir verification checks all entries/quotations against pinned source data and
selection geometry against the page manifest. Tests cover all 604 selection maps.
Source correspondence does not certify correctness or grant redistribution rights.

## Artwork and rebuilds

Active artwork: `assets/line-pages/`, from frozen QUL KFGQPC 1405H layout and paired
QPC V1 page fonts. HarfBuzz/FreeType run at build time only. No AI-generated Quran
text, runtime Quran shaping or glyph stretching is used. The 115 complete official
title/bismillah masks are retained with hashes in `data/reference/decorations/`.
Obsolete full-page atlases and the SQL Quran reader were removed. Original source
references remain in `assets/licenses/`; the verified archive is an optional cache.

```sh
python -m pip install --target .cache/reading-build-libs -r scripts/requirements-reading.txt
npm run lines:download
npm run lines:build
npm run lines:verify
npm run navigation:build
npm run navigation:verify
npm run tafsir:download
npm run tafsir:build
npm run tafsir:verify
npm run brand:build
```

`lines:build` also rebuilds selection spans. Fonts are downloaded unmodified and
checked against frozen hashes. The original vector brand is `assets/brand/mark.json`;
React SVG, launcher, adaptive/monochrome icons, splash and store graphics share it.

## Release

Developer: **Serag Eldien Mahmoud**

Support: **serag.eldien.mahmoud@gmail.com**

See [release/README.md](release/README.md) for listing drafts, graphics, privacy
policy, build steps and outstanding evidence. `npm run release:gate` intentionally
fails until actual publication evidence is recorded. Content rights, full Quran
and Tafsir review, native release testing, 16 KB verification, hosted policy,
phone screenshots and signed AAB remain required. Nothing was uploaded to Play.

`CURRENT_PLAN.md` records direction and `VALIDATION.md` records checks.
`QURAN_SPEC.md` and `study/` are retained historical planning references.
