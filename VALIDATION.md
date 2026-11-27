# Development validation — 2026-11-24

## Active complete-line reader — final implementation

- Replaced the active reader's flattened 1441 image groups with 604 complete-line
  atlases from the paired QUL KFGQPC 1405H / QPC V1 glyphs and layout. Normal pages
  have 15 rows; opening pages have 8. All 604 first-verse references match the
  existing verified navigation. Heading slots follow V1, including headings on a
  preceding page. The old artwork remains available as source/reference material.
- Frozen source layout and all 604 unmodified font fingerprints are under
  `data/reference/qpc-v1-*`. HarfBuzz applies the source fonts' glyph rules and
  FreeType renders whole encoded words. This correctly handles the fonts with
  OpenType rules and compound source runs. All internal marks stay with their
  source word. Native rendering uses only bundled images and uniform scale.
- `lines:verify` passed: 77,432 source-word records, 6,236 unique verse markers,
  114 headings, 112 basmalas, all matching font hashes, every word bitmap and
  complete line reconstructed exactly, circle clearance, number-strip pixels,
  lossless output hashes and runtime asset references. Ayah digits use Noto Naskh
  Arabic from explicit verse IDs, with equal circles and fitted two/three-digit
  crops. Title/bismillah images retain the checked 1441 source artwork.
- Native tests and all-page geometry tests cover equal baselines, full body-height
  occupancy, unchanged glyph aspect ratio, and no clipping/line-box overlap at
  360 × 640, 390 × 844, 412 × 915 and 844 × 390. TypeScript and 63 tests in 12 suites
  passed. The Android JS/Hermes export passes with the new bundled assets.
- Inspected the actual app at 390 × 844: pages 1, 2, 54, 105 (font rules), 187
  (At-Tawbah, no bismillah), 443 (compound source run), 595 and 604. Checked both
  تكبير and تصغير, zoom/fit restoration and existing overlay controls. The temporary
  tap-hint was removed after visual review caught it covering the opening pages'
  final line. Existing safe-area, storage and label fixes remain intact.
- Actual app screenshots: `.cache/quran-full-height-page54.jpg`,
  `.cache/quran-full-height-page1.jpg`, `.cache/quran-full-height-page595.jpg`, and
  `.cache/quran-full-height-page604.jpg`. The earlier canvas draft is superseded.
- This implementation uses public QUL fonts, not Quran Foundation's distribution;
  a Quran Foundation account is not a local build dependency. QUL does not provide
  copyright information on this font's licence page, so distribution-rights
  confirmation remains a publication requirement. See `QPC-LINE-SOURCE.md`.
- This is development validation, not Quran certification. A qualified reviewer
  must compare all 604 pages against the V1 edition before publication. Physical
  Samsung/release-APK testing remains required; browser and JS-export results do
  not establish native device behaviour.

## Earlier complete-line draft — superseded

- Owner reported excessive top/bottom whitespace across all pages. The initial
  draft established complete-line layout because the old groups were not lines.
- Added `linePageLayout`, which computes an even baseline grid from complete-line
  ascents/descents, fills the body height, and uses one uniform image scale. It
  accounts for taller headings and short landscape viewports without clipping
  or overlapping adjacent line boxes. Single-line content remains centred.
- The native artwork component accepts explicit line metrics for future atlases.
  Legacy image groups keep their source coordinates. A native component regression
  checks actual rendered line positions and uniform image dimensions; another
  verifies the legacy fallback. Geometry tests cover 8/15-line pages at four sizes.
- TypeScript, 58 tests in 11 suites, and Android JS/Hermes production export passed.
  No installed APK or physical Samsung test was performed for this staged path.
- A separate browser draft of page 54 uses QPC V1 complete-word glyphs and blue
  circular markers. It was inspected at 390 × 844 and saved as
  `.cache/full-height-line-preview.jpg`. It uses a different font/artwork source
  and is not a screenshot of the active app. The prototype shares the tested
  TypeScript baseline-layout function with the native path.
- Captured publicly rendered QUL V1 layout metadata for all 604 pages, outside
  the app bundle. The preflight script verified 604 matching page starts,
  6,236 distinct verse references and individually typed end markers, 114
  headings, 112 basmalas, no duplicated end markers and no blank glyph codes.
  Report: `.cache/layout-review/source-audit.json`; snapshot SHA-256:
  `b2eaa091b47ee03b2cfe969c8991a4f2896a9a7af0010791db4b4b5c8f9c3ff9`.
  These checks do not certify the glyph shapes or their correspondence to the text.
- The draft loaded a remote Quran Foundation font. That distribution was not
  selected for the final offline assets; its account condition is not a build
  dependency for the QUL source used by the active implementation.
  Source: https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/#font-caching-and-app-bundling
- At this draft stage the original atlases were still active. The source-pixel
  validation below applies to those retained reference assets; the active
  complete-line glyph verification is described in the current section above.

## Source line spacing, clean separators and Arabic action labels

- Removed `space-between` distribution of packed image bands. Multi-line groups
  had been receiving extra gaps only between groups, producing uneven line rhythm.
  Bands now use their original source Y positions and uniform image scale. Spare
  vertical space becomes outer margin; calligraphy is not stretched to fill it.
- Rebuilt all 604 atlases with number ink separated from text bands. Original
  number crops occupy a dedicated atlas strip; there is no old number under the
  drawn circle and no runtime eraser rectangle. Verification reconstructs every
  original source alpha pixel from text plus numbers, and checks the empty number
  regions in the text layer, all crop hashes, all 114 titles and source coordinates.
- Changed footer action labels to Noto Naskh Arabic, 18-point type with 36-point
  line height, font padding and 56-point minimum button height. Buttons can grow
  and text can wrap instead of being clipped by a fixed short row.
- All 604 artwork checks, TypeScript, 49 tests in 9 suites, and final Android
  production export passed. New layout regression covers multi-line group spacing;
  existing viewport checks now validate original source positions at four sizes.
- Browser samples at 390 × 844: page 54 from the supplied screenshots, fit and
  enlarged states, and page 595's heading frames. Both تكبير and تصغير had a
  40-point text box inside a 56-point button with visible descenders. White-paper
  preview saved as `.cache/quran-spacing-page54.jpg`; controls and zoom proof as
  `.cache/quran-reader-labels.jpg` and `.cache/quran-zoom-label.jpg`.
- These are browser visual checks. Confirm native Android label rendering on
  Samsung after reloading; full qualified Quran review remains required.

## Missing ExpoSQLite startup guard

- User reported `Cannot find native module 'ExpoSQLite'` in Expo Go. The native
  preference adapter previously imported SQLite eagerly before ReadingStore could
  catch storage failures. This escaped the existing in-memory preference tests.
- The adapter now probes the native module and loads the SQLite package lazily
  during the guarded read. Missing native support produces an explicit unavailable
  state and notice; reading remains accessible. Saves and appearance changes are
  disabled until recovery, with no fake persistence or overwrite of unseen data.
  Retry restores the existing database/key before normal writes resume.
- Added regressions for missing native-module startup, recovery/restoration using
  the original database and key, and ordinary database-read failure protection.
- TypeScript, all 48 tests in 9 suites, and Android production export passed.
  Local offline Expo dependency validation reported dependencies up to date,
  with its explicit warning that offline validation is unreliable. Installed
  SQLite also matches this installed SDK's bundled version manifest.
- Physical Expo Go version/module availability remains unverified. User needs
  SDK 58-compatible Expo Go, a full close/reopen and project reload. No native
  library can be added to Expo Go by a JavaScript bundle or Metro cache reset.
  Do not clear application data as a troubleshooting step.

## Reader safe area and larger ayah numerals

- Found that absolute reader toolbars were siblings of the inset content view.
  SafeAreaView padding did not offset their top/bottom: 0 positions. Moved both
  overlays into the measured safe-area viewport and clipped animated movement
  to that viewport. All four safe-area edges remain enabled; no second provider
  or hard-coded device offset was added. Page size is independent of controls.
- Increased displayed number artwork by up to 16%, capped at the same checked
  circle interior. Circle diameter, stroke, source pixels, page layout and assets
  remain unchanged. Wide three-digit crops retain their tighter fitting limit.
- All 45 tests in 8 suites and TypeScript passed. New ReaderScreen hierarchy
  regressions use a mocked SafeAreaView padding contract for top/bottom and
  lateral cutouts; these are not installed-device tests. Glyph containment still
  checks every number crop across all 604 pages. Android production export passed.
- Browser inspection at 390 × 844: page 595 number display, controls opening,
  visible surah header and toolbar placement inside the safe viewport. Saved
  `.cache/quran-safe-controls.jpg` and `.cache/quran-larger-numbers.jpg`.
- The browser supplies zero physical cutout insets. A Samsung device check is
  still required to confirm the reported camera/status-bar overlap is resolved.

## Uniform ayah-number circles

- Fixed the digit-dependent sizing introduced by the previous circle treatment.
  Circle diameter now comes from page width (4.2%), independent of number crop
  width, height or digit count. All circles on a page share one radius and the
  same 0.9-point stroke. The size scales with the reading artwork and enlargement.
- Number crops remain original artwork. Normal crops have a common target height;
  wider crops shrink to fit completely inside the circle. The original underlay
  number is masked before drawing the circle, and the new crop has a transparent
  background so it cannot erase the outline.
- Rebuilt and verified all 604 atlases: fixed-circle blank-space clearance, original
  ink/layer hashes, number crops, title regions and line padding passed. TypeScript
  and all 41 tests in 7 suites passed, including new narrow/two-digit/three-digit
  equal-size regression tests and glyph containment for every number crop. The
  final Android production export and `git diff --check` also passed.
- At 390 × 844, measured all 26 circles on page 595: one radius (7.052 screen
  points) and one stroke width (0.9). Page 49's four three-digit numbers used the
  same measured radius/stroke. Both pages were visually inspected. Saved preview:
  `.cache/quran-uniform-circles.jpg`. Native Android visual review is still pending.

## Supplied visual reference: blue circles and surah frames

- Replaced the full-page gold frame with slim blue floral frames around the 114
  original surah-title images. Added a frozen title-region reference, source ink
  checksums, and a test matching all 114 headings to their navigation start pages.
  No title or Quran verse was retyped. Ornaments stay in the blank side wings;
  added transparent title padding separates border rules from the original ink.
- Replaced elongated rosettes with true blue circles and blue original number ink.
  Rebuilt all 604 atlases with square clearance checks and circle-height padding.
  The number glyphs remain uniformly scaled crops of the original source artwork.
- Used lighter warm paper and black Quran ink in beige mode. Dark mode uses light
  ink and a lighter blue for the same decorations. Other interface colors remain
  controlled by the existing appearance settings.
- All 604 artwork checks passed: original retained layer hashes and ink pixels,
  number crops, circle clearance, generated metadata, all 114 title hashes/bounds,
  and title padding. All 39 tests in 6 suites, TypeScript and final Android
  production export passed. `git diff --check` passed.
- Browser visual samples: page 595 (the supplied reference page) at 390 × 844 and
  360 × 640 in beige and dark appearances; page 604 with three heading frames.
  Saved preview: `.cache/quran-blue-reference.jpg`.
- Full qualified Quran review and installed Android visual/performance testing
  remain outstanding. Automated checks do not establish religious certification.

## Ayah separators and traditional screen frame

- Added a slim gold/green double-rule frame with geometric corners and central
  ornaments, without changing the page viewport or horizontal reading padding.
- Located number crops using the original Aya No. form bounds, not inferred verse
  values. A separate source-layer render must reconstruct exactly from the crops.
  The original underlying text/number ink remains intact; overlays uniformly
  magnify the original number pixels inside new rosettes.
- Used 1.45× enlargement for 6,135 source regions, 1.3× for 99, and 1.15× for one.
  Every expanded decoration rectangle was checked for clearance from other source
  ink. Added transparent band padding so ornaments cannot collide with adjacent
  bands when line gaps collapse.
- `reading:verify` passed for all 604 atlases: retained layer hashes, all source ink,
  glyph-crop hashes, source form coordinates, generated metadata, separator bounds,
  and blank-space clearance. All 38 Jest tests in 6 suites passed, including
  separator containment on all 604 pages at four portrait/landscape viewport sizes.
  TypeScript and the final Android production export passed.
- Browser sample inspection: pages 1, 3 and 604; 390 × 844, 360 × 640 and 844 × 390;
  beige, white and dark appearances; enlarged reading and controls. Saved final
  preview: `.cache/quran-rosettes-frame.jpg`. This is a sample visual inspection;
  full qualified Quran review and installed Android testing are still outstanding.

## Surah name audit and display correction

- Reviewed all 114 Arabic labels against the frozen Quran.com response. Six
  standard UI spellings are recorded separately: إبراهيم، سبأ، الإنسان، النبأ،
  الانفطار، الانشقاق. See `data/reference/README.md` for provenance and the
  distinction between source agreement and spelling review.
- آل عمران already contained U+0622 (آ); a missing maddah in the stored label
  was not reproduced. Switched surah labels to bundled Noto Naskh Arabic and
  increased list-label line space for clearer upper marks. Quran artwork unchanged.
- Old tests compared names to their generation source and tested navigation,
  not visual glyph output. New Jest checks cover all 114 bilingual labels and
  explicitly guard the maddah in آل عمران. The navigation verifier now uses
  the frozen reviewed name reference instead of accepting raw Tanzil names.
- TypeScript, navigation verification, all 6 Jest suites / 38 tests, and the
  final Android production export passed.
- Browser inspection at 360 × 640 confirmed the Noto font is applied and checked
  آل عمران and sample labels, including الانفطار and الانشقاق. Screenshots are
  `.cache/surah-al-imran-reviewed.jpg` and `.cache/surah-spellings-reviewed.jpg`.
  This was a sample visual inspection, not a visual proof of every label on Android.
- Native Android font rendering still needs checking on an installed build.

## Current: borderless pages, motion, and branding

The reader now uses adapted borderless atlases from the original Quran Text and
Aya No. layers. Every retained layer block is byte-identical to the official archive;
all retained raster alpha pixels are accounted for in the packaged bands. Short
detached bands are merged with both neighbours to preserve their original proximity.
Only blank gaps between intact groups expand to fill the screen. Original print
ornaments/running headers are hidden and ink/paper colors follow the appearance.

Current checks passed:

- TypeScript and 5 Jest suites / 35 tests. New tests fit every page into 360 × 640,
  390 × 844, 412 × 915, and 844 × 390 viewports without glyph stretching/clipping.
- `reading:verify`: 604 atlas files, all packed bands and alpha hashes, original
  source/layer hashes against the checksum-verified archive, dimensions and references.
- Android production JavaScript/assets export after the final reader changes.
- Expo public config resolves the new launcher, adaptive icon, and splash assets.
- Browser: actual 360 × 640 and 390 × 844 page bounds, first/dense/final page samples,
  dark paper/ink, page turns, appearance panel, branded home, and tab navigation.
  The page's bounds stay identical when the controls appear; controls now overlay it.

Added reduced-motion-aware route, tab, panel, loading-ink, and control fades; native
horizontal paging remains. Page-turn state commits at the destination to prevent
stale scroll events from fighting quick button presses. Theme-only consumers no
longer subscribe to every reading-history change.

The home, launcher, and startup screen share the new open-book emblem. Native
launcher/splash changes require a rebuilt Android app and have not been inspected
in an installed APK. Native frame rate and touch feel still need device testing.
The adapted layout needs a complete qualified Quran review before publication;
the technical pixel/hash checks do not establish religious certification.

Current reader assets total approximately 80.8 MiB before app packaging. The earlier
complete color page images below are retained as source/reference artifacts.

## Earlier: saved reading, bookmarks, and appearances

Added persistent continue-reading, page bookmarks, and beige/white/dark interface
options. Preferences use a separate local SQLite key/value database on native
platforms and localStorage in browser previews; no new dependencies were needed.

Passed 4 test suites / 31 tests, TypeScript, and Android production export. New tests
cover full-state restoration after restart, bookmark removal, invalid saved page
references, corrupt data, storage read failure without overwriting unseen data,
save failure and retry, and store subscriptions. Browser checks at 390 × 844 verified
all three appearances, saved state after reload, continue-reading, bookmark opening
and removal, and the appearance picker in the reader. Native SQLite persistence
still needs verification in an installed Android build.

## Earlier: reader appearance and paging update

Light beige background, full-screen reading by default, tap-to-toggle controls,
and native horizontal paging with rightward advance. All original artwork remains
unchanged. Whole-page fit uses the largest area available without stretching or
cropping. Button-driven scrolling respects the system reduced-motion preference.

Revalidated TypeScript, all 24 tests, and the Android production export after this
update. Browser checks at 390 × 844 and 412 × 915 verified full-width artwork,
next-page movement, preserving the current page while hiding controls and resizing,
enlargement, and directly opening page 604 with Next disabled. The feel of native
touch swiping and Android status-bar behaviour still require an installed-device check.

## Earlier source/reference checks

- TypeScript: `npm run typecheck`.
- Jest: 3 suites, 24 tests. Includes mixed numeral input, invalid page references,
  the 1/604 boundaries, index completeness, and pages spanning juz/surah boundaries.
- Official 1441 Hafs archive SHA-256 matches the publisher's value.
- All 604 source AI files checked against the verified archive.
- All 604 lossless WebP pages: output hashes, decodability, dimensions, static asset
  references, and decoded RGB pixels compared with their original rendered PNGs.
- All 604 page starts and juz ranges, 30 juz beginnings, and 114 surah names,
  verse counts, and starting pages cross-checked against frozen Tanzil metadata.
- Android production export, including all 604 page assets and Hermes bytecode:
  `npx expo export --platform android --output-dir .cache/android-export --max-workers 2`.
- Browser UI at 390 × 844: surah and juz opening, next page, enlargement,
  invalid Arabic numeral page input, direct Arabic numeral entry to page 604,
  first/last page button states, and return to index after a direct-page reload.
- Visual inspection of converted first pages, a dense page, At-Tawbah's opening,
  and the final page. This was a technical sample review, not a full Quran proofread.

The earlier complete color page assets total approximately 113.5 MiB and are no
longer imported by the active reader.
The size of an installed APK or Play-delivered download has not been measured.
The local preview is served at http://localhost:8081 while Expo remains running.

## Still required before publication

Full review of all 604 pages by a qualified Quran reviewer; real Android release
testing, including offline clean install, gestures, hardware Back, zoom/panning,
memory and system font sizes; inspection of the final Android manifest; checking
the new native branding, privacy policy, signing, and Play listing preparation.

No signed APK/AAB has been built or uploaded. No religious certification or
zero-error guarantee is established by these technical checks.

## Release preparation review — 2026-11-27

This entry supersedes earlier statements that legacy complete-page assets remain
in the project. Removed obsolete full-page/packed atlases, SQL Quran reader code,
old template components, unused fonts and build dependencies. Preserved all current
604 complete-line atlases and extracted the 115 complete source decorations with
unchanged alpha hashes into `data/reference/decorations/` (about 0.51 MiB).

Changes reviewed:

- Original shared SVG/vector identity, green/ivory/gold; generated native launcher,
  adaptive/monochrome icons, splash, favicon, 512px store icon and 1024x500 graphic.
- Tafsir modal backdrop and safe inset viewport; Android Back closes modal,
  selection, zoom or controls before returning from the reader. Removed state
  updates nested inside another state updater. Added integer/range validation.
- Deterministic selection-map verification; all 604 page maps tested. All 6,236
  tafsir entries and quoted verses compared exactly with pinned raw source inputs.
- Developer/support details, in-app privacy route and public-hosting HTML copy;
  English/Arabic listing drafts, API 36 target, corrected R8 minification option,
  disabled Android automatic backup and explicit release-evidence gate.

Checks actually completed:

- `npm run typecheck`: passed.
- `npm test -- --runInBand`: **66 tests, 11 suites passed**. Includes modal Back/
  backdrop dismissal, reader Back behavior, safe-area hierarchy and all-page
  selection geometry. Earlier obsolete-reader tests were removed with that code.
- `navigation:verify`: 604 boundaries, 30 juz beginnings, 114 surah references/names.
- `lines:verify`: 604 atlases; 77,432 source-word records, 6,236 unique markers,
  114 headings, 112 basmalas, paired font fingerprints and every word bitmap.
- `tafsir:verify` and selection-map verify: all 6,236 references/source entries.
- `release:check`: passed. `release:gate`: fails intentionally for missing real
  evidence; no publication approval was fabricated.
- `expo prebuild --platform android --no-install`: passed. Generated properties
  include API 36, R8 and resource shrinking; source manifest disables backup and
  removes unnecessary permissions. Final merged binary manifest is not yet tested.
- Production Android Hermes export: passed; 637 files, 137,884,310 bytes, including
  the 604 atlases. This is not an APK/AAB or a Play-delivered size measurement.
- Browser visual review at 390x844: home mark, full-height page 54, long-press
  selection of 3:30, tafsir navigation to 3:31, dismissal and privacy route. No native
  device screenshot or native hardware/16 KB validation is implied.
- Python build/verification modules compiled successfully.

A source problem was found through visual review: commentary 3:31 contains the
apparent typo `صلى الله عيه وسلم`. Quran.com resource 16 independently returned the
same typo. Thus source equality and the earlier token-overlap checks cannot certify
editorial correctness. No religious prose was silently rewritten. Details and the
required editorial resolution are in `assets/licenses/TAFSIR-SOURCE.md`.

No Android SDK was found at the standard local location. No signed AAB/APK, native
release device test, public privacy hosting, Play screenshots or Play upload was
completed. Content rights, full Quran/Tafsir review and actual 16 KB compatibility
remain pending. See `release/README.md` and `release/publication-status.json`.

## Tafsir retained and source replaced — 2026-11-27

The owner confirmed Tafsir is required for version 1. It has not been removed,
disabled or postponed. Replaced the complete commentary dataset with QuranEnc's
`arabic_moyassar`, listed version 1.0.1 (updated 2026-11-09). Checked that listing
version both before and after downloading all 114 original surah responses.

All 6,236 entries are retained verbatim, including marks and whitespace. No manual
religious correction was applied. The previous commentary typo at 3:31 is absent
in the replacement source. Every surah/ayah/global ID and all source SHA-256 values
were verified. No footnotes or HTML were present; generation explicitly rejects
unhandled footnotes. Quoted Quran text remains byte-identical, and no Quran page
artwork, glyph, numbering or page layout was changed.

Archived QuranEnc's seven republication conditions, version evidence and original
response fingerprints. Added provider/version on the Tafsir sheet; About and store
listing identify the publisher, source and edition. Source restoration rejects
changed upstream data rather than silently updating the reviewed edition.

Saved the full old/new source comparison: 1,464 exact matches; 2,304 differences
limited to marks/spacing/honorific notation under diagnostic normalisation;
2,468 other source differences. This classification does not certify corrections.
The new runtime text is always exactly the pinned QuranEnc source, without using
the comparison normalisation. Full editorial review remains pending.

Validation completed:

- 67 tests in 11 suites passed, including the 3:31 source regression and visible
  provider/version credit, plus all-page selection checks.
- TypeScript, Python compilation, pinned-source verification and local release
  preflight passed. Git diff whitespace check passed.
- Production Android Hermes export passed with the replacement offline dataset:
  `.cache/tafsir-quranenc-android-export`. This is not a signed APK/AAB.
- Browser preview at 390x844 and 360x640: selected 3:31 from page 54, opened Tafsir,
  checked source/version credits, scrolled the full commentary including the
  source honorific glyphs, and dismissed the sheet. Native Samsung testing remains.

The specific old-source issue is resolved by replacement. Full scholarly review,
rights for the other Quran sources, signed native/device/16 KB verification,
privacy hosting, genuine screenshots and Play Console steps remain pending.
