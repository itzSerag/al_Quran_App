# Quran app — current direction

Owner confirmed on 2026-11-20: 604-page Madani mushaf, Hafs narration, Arabic-only reading.

## User experience

Open to three tabs: السور (114 surahs), الأجزاء (30 juz beginnings), الصفحات (604 pages).
Every entry opens the same page reader. Surah and juz entries open the page containing
their beginning. The juz list also gives the exact surah and verse reference, since
the beginning can fall within a page. Read with previous/next controls or rightward
swipe to advance with native horizontal paging. The reader opens with controls hidden;
tap a page to fade the overlay controls in or out without resizing the reader.
Use a clean, borderless page on full-screen paper. The owner rejected the large
top/bottom margins on all pages. The target is complete, identified lines on an
even baseline grid spanning the reader body. Uniformly scale glyphs without
stretching or clipping. Do not independently spread packed multi-line groups.
The complete-line renderer is active for all 604 pages. It spaces whole lines
through the available height and leaves no large outer margins. Source word
glyphs and their internal marks stay together. The temporary tap-hint overlay
has been removed so it cannot cover the last line.
Enlarge the page when needed.
Back returns to the index. Respect the device's reduced-motion setting for button-driven turns.

Offer beige (default), white, and dark interface appearances with restrained green labels.
Paper and ink adapt to the chosen appearance. Original glyph shapes are retained.
Interface labels use bundled Amiri and Noto Naskh Arabic. No translation,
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

Use the paired KFGQPC 1405H / QPC V1 page fonts and complete-line layout published
by QUL. Freeze all source word codes, verse references, layout rows and 604 font
fingerprints. HarfBuzz applies each source page font's glyph rules; FreeType
rasterizes complete encoded words into line images. Never move individual marks
or infer verse numbers from glyph order. The app bundles lossless line atlases;
font shaping and source-font downloads happen only during the build.

All 77,432 word records, 6,236 explicit verse markers, 114 headings and 112 basmalas
are checked. Every line must reconstruct from its frozen source words and font.
Numbers use Noto Naskh Arabic digit images from the explicit verse IDs, with
uniform blue circles, fitted crops and checked blank space. Complete-line metrics
keep the baselines even and the glyph scale uniform at all supported viewport sizes.

Retain original 1441 title and bismillah artwork, its source hashes, and the old
complete-page references. The official source archive SHA-256 remains
`C2FA8D93A7C4F689B58EB32756E1AE56CD1B7CE4826F63E09723BE8B092224FB`.
Title placement follows the V1 source, including headings on a preceding page.
Do not retype Quran verses, use generic fonts for Quran words, stretch letters,
clip marks, or generate Quran imagery with AI. This is an adapted screen layout,
not an unchanged facsimile of a printed page.

See `assets/licenses/QPC-LINE-SOURCE.md` for source attribution and the outstanding
publication-rights check. The source used by this local build is QUL; the earlier
Quran Foundation account condition does not apply to this chosen distribution.
Hashes and metadata checks do not certify religious correctness or replace review.

Navigation is generated from the existing Al-Quran Cloud Uthmani raw data and source
surah names from Tanzil metadata. Independently compare all page starts, juz starts,
surah names, verse counts, and surah starting pages with the frozen Tanzil XML.
Keep source provenance and Amiri's font license. The old SQLite text reader remains
in the repository for reference and is no longer used by the app's reading screens.

## Publication acceptance

- Automated: navigation cross-checks, 604 matching font/layout/output checksums,
  source-word pixel reconstruction, line/number clearance, all-page layout fit at phone sizes, file dimensions,
  page-input boundaries, TypeScript, unit tests, and an Android JavaScript bundle.
- Visual: inspect representative converted pages including the first two, dense pages,
  juz and surah transitions, At-Tawbah, sajdah markers, and the final page.
- Before publishing: confirm the QUL/KFGQPC source distribution terms.
- Before publishing: a qualified Quran reviewer must inspect all 604 rendered pages
  and navigation against this exact printed edition. Record findings and approval.
- Test the installed release on real Android devices: page changes, zoom, gestures,
  hardware Back, font scaling, airplane-mode clean install, and memory on older phones.
- The open-book emblem is used on the home screen, launcher icon, and native splash.
  Routes, tabs, panels, and reader controls have reduced-motion-aware transitions.
- Prepare release signing, store artwork, privacy policy,
  and current Play Console requirements. Inspect the actual release manifest and
  downloaded app size. Do not call a browser preview or JS bundle a release APK test.

The app is a development build until these release checks have been completed.

## Complete-line renderer — active

All 604 atlases are generated and selected by `src/app/reader.tsx`.
The independent asset verifier checks matching font fingerprints, every word
bitmap, source records, circle clearance, all titles/basmalas and runtime references.
Geometry tests cover all 604 pages at four viewport sizes. The previous image
atlases remain in the repository as references and are not imported by the reader.
Before Play publication, complete the source-rights confirmation, qualified
604-page comparison against the V1 edition, and real Android release-device checks.


## 2026-11-27 release review

Offline Tafsir Al-Muyassar is included with long-press ayah selection and navigation.
The new vector identity is an ivory mushaf/arch on deep green with a gold spine.
Only the current complete-line reader ships; obsolete image atlases, SQLite Quran
reader code and unused fonts were removed. SQLite remains for private preferences.
Release preparation and explicit outstanding evidence: `release/README.md`.


### Tafsir remains required for version 1 (owner confirmed 2026-11-27)

Do not remove or postpone Tafsir to simplify publication. It remains offline and
selectable by ayah. The current source is QuranEnc arabic_moyassar 1.0.1, retained
verbatim with source/publisher/version credits. The previous Cloud/Quran.com 3:31
transcription issue is absent in this edition. All 6,236 source entries, global
IDs and quotation references are checked; full editorial review remains pending.
