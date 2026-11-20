# Development validation — 2026-11-20

## Saved reading, bookmarks, and appearances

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

## Reader appearance and paging update

Light beige background, full-screen reading by default, tap-to-toggle controls,
and native horizontal paging with rightward advance. All original artwork remains
unchanged. Whole-page fit uses the largest area available without stretching or
cropping. Button-driven scrolling respects the system reduced-motion preference.

Revalidated TypeScript, all 24 tests, and the Android production export after this
update. Browser checks at 390 × 844 and 412 × 915 verified full-width artwork,
next-page movement, preserving the current page while hiding controls and resizing,
enlargement, and directly opening page 604 with Next disabled. The feel of native
touch swiping and Android status-bar behaviour still require an installed-device check.

## Passed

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

Page assets total approximately 113.5 MiB before Android application packaging.
The size of an installed APK or Play-delivered download has not been measured.
The local preview is served at http://localhost:8081 while Expo remains running.

## Still required before publication

Full review of all 604 pages by a qualified Quran reviewer; real Android release
testing, including offline clean install, gestures, hardware Back, zoom/panning,
memory and system font sizes; inspection of the final Android manifest; final
branding, privacy policy, signing, and Play listing preparation.

No signed APK/AAB has been built or uploaded. No religious certification or
zero-error guarantee is established by these technical checks.
