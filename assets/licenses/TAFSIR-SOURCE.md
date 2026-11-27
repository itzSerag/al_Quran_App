# Tafsir Al-Muyassar — QuranEnc source

Tafsir is required for version 1 and remains available offline.

- Publisher: King Fahd Glorious Quran Printing Complex.
- Provider/source: https://quranenc.com/ar/browse/arabic_moyassar
- Edition key: `arabic_moyassar`.
- Version: **1.0.1**, listed on QuranEnc's home page as updated 2026-11-09.
- Retrieved: 2026-11-27.
- API documentation: https://quranenc.com/ar/home/api
- Source terms: https://quranenc.com/ar/home

## Unchanged content and evidence

All 114 original API responses are retained under `data/raw/quranenc-muyassar/`.
Its manifest records each URL and SHA-256. The API rows do not embed an edition
version; the version is taken from QuranEnc's listing for this key. The listing
version was checked before and after retrieval. Evidence is recorded in
`data/reference/quranenc-muyassar-version.json`.

The runtime commentary reproduces every source string exactly, including marks,
punctuation and whitespace. No AI prose, manual corrections or normalisation is
applied. All 6,236 surah/ayah/global IDs are checked against the existing reference.
This source has no footnotes; the builder rejects unexpected footnotes so future
content cannot be silently omitted. Quoted verses continue to use the unchanged,
separately pinned Uthmani reference. Quran page artwork is unchanged.

The developer utility `tafsir:download` restores missing source responses only if
they match pinned fingerprints. Changed upstream responses require source review;
they are never silently accepted. `tafsir:build` regenerates runtime files, while
`tafsir:verify` proves exact correspondence with every pinned source entry.

## Republication conditions

QuranEnc permits downloading/republication under seven stated conditions. The
full Arabic conditions and the retrieved page fingerprint are retained in
`data/reference/quranenc-muyassar-terms.txt`:

1. Preserve content without alteration, additions or deletions.
2. Clearly identify the publisher and QuranEnc.com as the source.
3. State the edition version.
4. Preserve edition information supplied in the document.
5. Inform QuranEnc of observations about its content.
6. Follow new editions issued by the source.
7. Do not display inappropriate advertising alongside the content.

The sheet shows provider/version, and About identifies the publisher, version,
source link and conditions. The app has no ads. Before each app release, inspect
the source listing for updates and review/adopt new editions as required. Report
any newly discovered source issue through the owner's authorised contact workflow;
no message has been sent by this agent. These conditions concern the QuranEnc
commentary; rights for other Quran artwork/text sources remain separate.

## Resolution of the previous 3:31 issue

The former Al-Quran Cloud `ar.muyassar` dataset contained an apparent missing
letter in the commentary for 3:31 (`صلى الله عيه وسلم`). Quran.com resource 16
returned the same spelling. QuranEnc's entry uses its own intact honorific and
does not contain that typo. The entire dataset was replaced from the versioned
source, rather than applying a handwritten patch to one entry.

The old raw response remains for audit only and is not imported by the app.
`data/reference/tafsir-source-comparison.json` records all 6,236 comparisons:
1,464 exact matches, 2,304 differences limited to marks/spacing/honorific notation
under diagnostic normalisation, and 2,468 other source differences. Those other
differences are not automatically labelled corrections. Runtime text is always
verbatim from the new source, regardless of diagnostic classification.

Full editorial review remains required. Source equality, versioning and publisher
attribution do not constitute scholarly certification or a zero-error guarantee.
