# Complete-line Quran artwork provenance

Active edition: 604-page Madani Hafs, KFGQPC 1405H / QPC V1.

- Layout and encoded whole-word glyph runs: [QUL V1 layout](https://qul.tarteel.ai/resources/mushaf-layout/15).
- Page fonts: [QUL QPC V1](https://qul.tarteel.ai/resources/font/238).
- Public font URL pattern published in its docs:
  `https://static-cdn.tarteel.ai/qul/fonts/quran_fonts/v1-optimized/ttf/p{page}.ttf`.
- Frozen layout: `data/reference/qpc-v1-layout.json`. Frozen fingerprints for all
  604 unmodified fonts: `data/reference/qpc-v1-fonts.json`.
- The font files identify King Fahd Complex as copyright holder. They are retained
  unchanged in the local build cache; the app bundles generated line images.
- QUL's resource licence page currently says it has no copyright information for
  this resource. Confirm distribution terms for this source and the generated
  artwork before publishing to Play. Public availability is not a licence grant.
  This is a release check, not a dependency on a Quran Foundation account: these
  files are downloaded from QUL, not Quran Foundation's font distribution.

HarfBuzz applies each page font's own glyph rules to the source's encoded word
runs, with FreeType rasterization. Complete words stay intact, including all
marks. Each source codepoint is checked against its matching font. Every line's
pixels must reconstruct from the frozen word records and font, with no clipping,
erasure, missing word, overlap between words, or ink beneath number circles.

Verse numbers come from the source's explicit end-marker references. Their
Arabic-Indic digit images use the bundled, unmodified SIL-OFL Noto Naskh Arabic
font. They occupy a separate strip in the atlas. The native reader draws uniform
blue circles and fits each digit image inside them.

All 114 calligraphic surah titles and the complete bismillah artwork retain source
images from the official 1441 archive described in `MUSHAF-SOURCE.md`. Original
source hashes are retained, with uniform scaling for the new line width.
Heading positions follow the V1 layout and can occur at the end of the preceding
page. Every page's first verse matches the existing verified navigation.

The layout is adapted for phone screens and is not an unchanged printed-page
facsimile. Automated metadata/pixel checks do not certify Quran correctness.
Qualified comparison of all 604 rendered pages against this edition remains a
publication requirement.
