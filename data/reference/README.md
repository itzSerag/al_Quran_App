# Frozen Quran rendering and name references

`qpc-v1-layout.json` records QUL's paired 1405H / QPC V1 complete-line layout and
encoded source word runs for all 604 pages. `qpc-v1-fonts.json` pins every matching
public QUL font by SHA-256. The active reader uses generated line images, not the
raw JSON or TTF files. Every page start agrees with the existing navigation;
the source defines 6,236 verse markers, 114 surah headings and 112 basmalas.
V1 headings can occupy the preceding page's final row. The title-region page
numbers below describe the retained 1441 source, not their new V1 placements.
Source terms and publication checks are in `assets/licenses/QPC-LINE-SOURCE.md`.

## Surah name review

`surah-title-regions.json` separately records the 114 original title image regions
in the official source artwork: page, vertical bounds, horizontal ink bounds and
alpha checksum. All title page numbers match the corresponding navigation starts.
The reader decorates these retained images; it does not retype title calligraphy.
The build fails if the recorded source ink changes, and verification checks every
title region and its transparent padding. Visual sample review remains separate.

`surah-names-quran-com.json` records the 114 name pairs retrieved from
https://api.quran.com/api/v4/chapters?language=ar on 2026-11-20. The original
response checksum is recorded. This is a test reference and is not regenerated
by `navigation:build`.

All Arabic labels initially matched Tanzil and Quran.com, including آل عمران
(initial letter U+0622, ALEF WITH MADDA ABOVE). Agreement does not independently
establish correct spelling: these services can share upstream data.

The six standard Arabic UI spellings below were separately reviewed against
the surah list in King Saud University's Ayat guide:
https://daleel.ksu.edu.sa/sites/daleel.ksu.edu.sa/files/manuals/%D8%A7%D9%8A%D8%A7%D8%AA.pdf

| ID | Upstream label | Reviewed UI label |
| --- | --- | --- |
| 14 | ابراهيم | إبراهيم |
| 34 | سبإ | سبأ |
| 76 | الانسان | الإنسان |
| 78 | النبإ | النبأ |
| 82 | الإنفطار | الانفطار |
| 84 | الإنشقاق | الانشقاق |

Original upstream values are retained on the six reference entries. These are
ordinary navigation labels, not replacements inside the printed Quran artwork.
The implementation applies the six spellings in `surah-name-spellings.ts`;
the test reference records expected results separately.

The English checks allow four explicit transliteration variants: Ta-Ha, Al-Anbiya,
As-Saff and Ad-Duha. The existing Ali 'Imran corresponds to Āli ʿImrān; it was not
changed during this Arabic display correction.

The old verifier compared names with the same Tanzil file used by the generator.
Jest checked counts, page ranges and navigation boundaries, not all label values.
The new tests check all 114 bilingual names and explicitly preserve the maddah
in آل عمران. Text assertions cannot detect poor-looking or clipped font glyphs.
The new offline Noto Naskh Arabic font and label spacing need native Android
visual review as well as browser inspection.
