# Quran app — current direction

Owner confirmed on 2026-11-20: 604-page Madani mushaf, Hafs narration, Arabic-only reading.

## User experience

Open to three tabs: السور (114 surahs), الأجزاء (30 juz beginnings), الصفحات (604 pages).
Every entry opens the same page reader. Surah and juz entries open the page containing
their beginning. The juz list also gives the exact surah and verse reference, since
the beginning can fall within a page. Read with previous/next controls or rightward
swipe to advance with native horizontal paging. The reader opens with controls hidden;
tap a page to show or hide them. Fit the entire page to the largest available area,
preserving its aspect ratio and all content. Enlarge the artwork when needed.
Back returns to the index. Respect the device's reduced-motion setting for button-driven turns.

Offer beige (default), white, and dark interface appearances with restrained green labels.
The page artwork keeps the original source colors. Interface labels use bundled Amiri. No translation,
audio, accounts, ads, analytics, settings, or runtime content downloads in this version.

## Saved reading

Show a continue-reading card on the home screen once a valid page has been opened.
Remember the latest page during reading. Let users save/remove a page bookmark from
the reader controls and open saved pages from the home-screen bookmark button.
Keep the original three navigation tabs.

Save the last page, unique page bookmarks, and appearance preference locally using
a separate SQLite key/value database on Android and browser localStorage for web
previews. Validate restored page references, avoid writes after a failed initial
read, and show a retry notice if reading or writing preferences fails. No cloud sync.
The appearance picker is available from the home screen and reader controls.

## Content and rendering

Use the King Fahd Glorious Quran Printing Complex's official 1441 Hafs Illustrator
archive, linked from https://qurancomplex.gov.sa/mushaf-printing. The published SHA-256 is
`C2FA8D93A7C4F689B58EB32756E1AE56CD1B7CE4826F63E09723BE8B092224FB`.

Verify that complete archive before using its PDF-compatible AI files. Render their
original artwork with Poppler, remove only blank outer margins, and package as lossless
WebP pages after comparing every decoded RGB pixel with the rendered PNG. Do not
retype Quran text, shape verses with a substitute font, regenerate
verse markers, recolor artwork, or invent page layouts. No AI-generated Quran imagery.

Commit all 604 pages and the manifest with source and output hashes. The original
archive and download chunks stay in ignored `.cache/`. Builds from the committed
assets require no content download. Hashes detect file changes; they do not prove
religious accuracy or guarantee a renderer has no defects.

Navigation is generated from the existing Al-Quran Cloud Uthmani raw data and source
surah names from Tanzil metadata. Independently compare all page starts, juz starts,
surah names, verse counts, and surah starting pages with the frozen Tanzil XML.
Keep source provenance and Amiri's font license. The old SQLite text reader remains
in the repository for reference and is no longer used by the app's reading screens.

## Publication acceptance

- Automated: navigation cross-checks, 604 source/output page checksums, file dimensions,
  page-input boundaries, TypeScript, unit tests, and an Android JavaScript bundle.
- Visual: inspect representative converted pages including the first two, dense pages,
  juz and surah transitions, At-Tawbah, sajdah markers, and the final page.
- Before publishing: a qualified Quran reviewer must inspect all 604 rendered pages
  and navigation against this exact printed edition. Record findings and approval.
- Test the installed release on real Android devices: page changes, zoom, gestures,
  hardware Back, font scaling, airplane-mode clean install, and memory on older phones.
- Prepare release signing, a final app icon/splash, store artwork, privacy policy,
  and current Play Console requirements. Inspect the actual release manifest and
  downloaded app size. Do not call a browser preview or JS bundle a release APK test.

The app is a development build until these release checks have been completed.
