# Offline Quran App — Original Implementation Spec (superseded)

> The owner's instructions on 2026-11-20 replace this plan's scope and rendering approach.
> See `CURRENT_PLAN.md`: Arabic-only, three indexes (surahs, juz, pages), all opening
> the same 604-page Madani Hafs artwork reader. The old translation reader,
> component-preview phases, and exclusion of mushaf pages no longer apply.

**Audience:** AI coding agent (Antigravity). Implement phases in order (Section 9). After each phase, run its acceptance checks, report results, and **stop** until told "next".

---

## 1. Product & hard rules

**Product:** Android app, fully offline, no ads, no analytics, no accounts, no servers.

**MVP screens:** Surah list, Juz list, Reader (opened from a surah or a juz, Arabic + English), About.

**Out of scope (do NOT build):** search, bookmarks, last-read, audio, tafsir, settings screen, notifications, widgets, multiple translations, Mushaf page view, Tajweed colors.

**Hard rules**
1. **Never edit, retype, or "fix" Quran text by hand.** Text comes only from the build script (Section 4).
2. **No network at runtime.** Release APK must declare **zero** permissions (no `INTERNET`).
3. **No analytics, crash-reporting, ads, or remote-config SDKs.** No remote fonts, images, or APIs at runtime.
4. **Design:** no neon, no gradients, no glow, no heavy shadows, no emoji in UI, no bright saturated colors. Restrained, parchment-and-emerald, hairline gold ornaments.
5. Never use `letterSpacing` on Arabic text (it breaks letter joining).
6. Commit generated DB and raw source JSON so builds never depend on the network.

---

## 2. Stack

| Concern | Choice |
|---|---|
| Framework | Expo (latest stable SDK) + React Native + TypeScript (strict) |
| Navigation | Expo Router (file-based), `src/app` |
| Database | `expo-sqlite`, prebuilt read-only DB bundled as an asset |
| Fonts | `@expo-google-fonts/amiri-quran`, `@expo-google-fonts/amiri`, `@expo-google-fonts/lora` (all OFL, bundled in the app) |
| Graphics | `react-native-svg` |
| Styling | Plain `StyleSheet` + a small theme module. **No UI kit** (shadcn is web-only; no Figma needed) |
| Lists | `FlatList` (virtualized) |
| Build-time only | `better-sqlite3`, `tsx` |
| Tests | `jest-expo`, `@testing-library/react-native` |

If a font package is missing, download the TTF from the Google Fonts repo (OFL) into `assets/fonts/` and load it with `expo-font`.

---

## 3. Project setup (Phase 0)

```bash
npx create-expo-app@latest quran-app   # default template (TS + Expo Router)
cd quran-app
# remove example screens/components/hooks/constants from the template
npx expo install expo-sqlite expo-font expo-asset expo-splash-screen react-native-svg \
  react-native-safe-area-context react-native-screens expo-build-properties
npm i @expo-google-fonts/amiri-quran @expo-google-fonts/amiri @expo-google-fonts/lora
npm i -D better-sqlite3 @types/better-sqlite3 tsx jest-expo @testing-library/react-native
```

**app.json (key fields)**
```json
{
  "expo": {
    "name": "Quran",
    "slug": "quran-offline",
    "scheme": "quran",
    "orientation": "portrait",
    "userInterfaceStyle": "automatic",
    "android": {
      "package": "com.example.quran",
      "blockedPermissions": [
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        "android.permission.SYSTEM_ALERT_WINDOW",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.VIBRATE"
      ]
    },
    "plugins": [
      "expo-router",
      "expo-font",
      ["expo-build-properties", { "android": {
        "enableProguardInReleaseBuilds": true,
        "enableShrinkResourcesInReleaseBuilds": true } }]
    ]
  }
}
```
Placeholders to change by the owner: `name`, `package`.

**metro.config.js** — allow `.db` assets:
```js
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('db');
module.exports = config;
```

**package.json scripts:** `db:build` → `tsx scripts/build-db.ts`, `db:verify` → `tsx scripts/verify-db.ts`, `test` → `jest`, `typecheck` → `tsc --noEmit`.

---

## 4. Data pipeline (Phase 1)

**Sources (open data, fetched once at dev time, never at runtime)**
- Quran text (Uthmani): `https://api.alquran.cloud/v1/quran/quran-uthmani`
- English translation: `https://api.alquran.cloud/v1/quran/en.sahih` (Saheeh International). Make the edition a constant `EN_EDITION` so it can be swapped (e.g. `en.pickthall`).
- Surah metadata: `https://api.alquran.cloud/v1/surah`
- Fallback/cross-check text source: Tanzil (tanzil.net, Uthmani text, pipe-delimited `sura|aya|text`).

Response shape for the `quran/{edition}` endpoints: `data.surahs[].ayahs[]` with `number` (global 1–6236), `numberInSurah`, `text`, `juz`, `page`.

**`scripts/build-db.ts` must:**
1. Fetch the three endpoints; save raw JSON to `data/raw/` (commit it). If raw files exist, reuse them unless `--refresh` is passed.
2. Build `assets/db/quran_v1.db` (delete if exists) using the schema in Section 5.
3. **Surah names:** use the override map in Section 4.1 for `name_en`; use API `englishNameTranslation` for `name_en_translation`; strip a leading `سُورَةُ ` from the Arabic name if present into `name_ar`, and log how many were stripped.
4. **Bismillah:** for surahs 2–114, if ayah 1 text begins with the Bismillah (compare the first 4 space-separated tokens after removing diacritics against `بسم الله الرحمن الرحيم`), drop those 4 tokens and store the remainder. Surah 1 keeps it as ayah 1. Surah 9 has none. Assert the match; fail loudly otherwise. Do not touch text in any other way.
5. Derive `juz` table from ayah rows: start = first ayah with that `juz`, end = last, plus `ayah_count`.
6. Write `meta` rows: `db_version=1`, `text_source`, `translation_edition`, `translation_name`, `built_at`, `attribution` (human-readable credits for Tanzil/Quran text source and the translation).
7. Run `VACUUM`. Target DB size under 5 MB.

**`scripts/verify-db.ts` must exit non-zero unless all pass:**
- 114 surahs, 6236 ayahs, 30 juz; ayah `id` contiguous 1..6236
- Per surah, `ayah_count` equals actual rows; sum = 6236
- No empty `text_ar` or `text_en`; no Latin letters or HTML tags in `text_ar`
- No ayah 1 of surahs 2–114 starts with the Bismillah
- Juz start boundaries equal the canonical table below
- Juz `ayah_count` sums to 6236

**Canonical juz starts (surah:ayah)**
```
1 1:1     2 2:142   3 2:253   4 3:93    5 4:24
6 4:148   7 5:82    8 6:111   9 7:88   10 8:41
11 9:93  12 11:6   13 12:53  14 15:1   15 17:1
16 18:75 17 21:1   18 23:1   19 25:21  20 27:56
21 29:46 22 33:31  23 36:28  24 39:32  25 41:47
26 46:1  27 51:31  28 58:1   29 67:1   30 78:1
```

### 4.1 English surah name overrides (`src/constants/surah-names-en.ts`, index 0 = surah 1)
```ts
export const SURAH_NAMES_EN = [
"Al-Fatihah","Al-Baqarah","Ali 'Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus",
"Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Ta-Ha",
"Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-'Ankabut","Ar-Rum",
"Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir",
"Fussilat","Ash-Shuraa","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf",
"Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadila","Al-Hashr","Al-Mumtahanah",
"As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij",
"Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","'Abasa",
"At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad",
"Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh","At-Tin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat",
"Al-Qari'ah","At-Takathur","Al-'Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr",
"Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"
];
```
Assert length is 114.

---

## 5. Database schema (read-only at runtime)

```sql
CREATE TABLE surah (
  id INTEGER PRIMARY KEY,                 -- 1..114
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_en_translation TEXT NOT NULL,
  revelation_type TEXT NOT NULL CHECK (revelation_type IN ('Meccan','Medinan')),
  ayah_count INTEGER NOT NULL
);
CREATE TABLE ayah (
  id INTEGER PRIMARY KEY,                 -- global 1..6236
  surah_id INTEGER NOT NULL REFERENCES surah(id),
  number INTEGER NOT NULL,                -- number in surah
  juz INTEGER NOT NULL,
  page INTEGER,                           -- Madani page, reserved for later
  text_ar TEXT NOT NULL,
  text_en TEXT NOT NULL,
  UNIQUE (surah_id, number)
);
CREATE INDEX idx_ayah_surah ON ayah (surah_id, number);
CREATE INDEX idx_ayah_juz   ON ayah (juz, id);
CREATE TABLE juz (
  id INTEGER PRIMARY KEY,                 -- 1..30
  start_surah_id INTEGER NOT NULL, start_ayah INTEGER NOT NULL,
  end_surah_id INTEGER NOT NULL,   end_ayah INTEGER NOT NULL,
  ayah_count INTEGER NOT NULL
);
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```

**Queries (`src/db/repository.ts`, all via `db.getAllAsync<T>` with bound params)**
- `getSurahs()` → `SELECT * FROM surah ORDER BY id`
- `getJuzList()` → juz joined with start surah and its first ayah:
  `SELECT j.*, s.name_ar AS start_name_ar, s.name_en AS start_name_en, a.text_ar AS first_text_ar FROM juz j JOIN surah s ON s.id=j.start_surah_id JOIN ayah a ON a.surah_id=j.start_surah_id AND a.number=j.start_ayah ORDER BY j.id`
- `getSurah(id)`, `getSurahAyahs(id)` → `WHERE surah_id=? ORDER BY number`
- `getJuzAyahs(id)` → ayah joined with surah `WHERE juz=? ORDER BY ayah.id`
- `getMeta()` → all rows (for About)

**DB provider (`src/app/_layout.tsx`)**
```tsx
<SQLiteProvider
  databaseName="quran_v1.db"
  assetSource={{ assetId: require('../../assets/db/quran_v1.db') }}>
```
The DB file is copied once on first launch. For future content changes, rename to `quran_v2.db` (new name = new copy). Do not write to this DB.

---

## 6. Design system

**Mood:** a printed Mushaf / old manuscript. Calm, warm, high contrast, lots of whitespace.

**Palette (`src/theme/colors.ts`)**
```ts
export const palette = {
  light: { bg:'#F5EEDC', surface:'#FBF7EC', ink:'#1E2A23', inkMuted:'#6A6858',
           primary:'#0F4C3A', onPrimary:'#F5EEDC', gold:'#A8842F', line:'#DFD2B0' },
  dark:  { bg:'#0E1512', surface:'#15201A', ink:'#EDE6D3', inkMuted:'#A39F8C',
           primary:'#4E9A7E', onPrimary:'#0E1512', gold:'#C8A85A', line:'#26332B' },
};
```
`gold` is **decorative only** (borders, ornaments), never used for body text. Follow system light/dark via `useColorScheme`. Expose a `useTheme()` hook.

**Typography (`src/theme/typography.ts`)**
| Role | Font | Size / line height |
|---|---|---|
| Ayah (Arabic) | `AmiriQuran_400Regular` | 28 / 56 |
| Surah name in list / banner | `AmiriQuran_400Regular` | 24 / 40 · 34 / 56 |
| Arabic UI label | `Amiri_700Bold` | 18 / 30 |
| English title | `Lora_600SemiBold` | 17 / 24 |
| English translation | `Lora_400Regular` | 16 / 25 |
| Meta / caption | `Lora_400Regular` | 13 / 18, `inkMuted` |

Arabic text style: `writingDirection:'rtl'`, `textAlign:'right'` (centered where noted), `maxFontSizeMultiplier: 1.4`, and **no** `includeFontPadding:false` (it clips diacritics).

**Spacing / shape:** 4pt grid (4, 8, 12, 16, 24, 32). Corner radius max 6. No shadows; separate with 1px `line` borders. Touch targets ≥ 48dp.

**Ornaments (react-native-svg)**
- `StarBadge` — eight-pointed star (Rub el Hizb: two overlapping squares) holding a number. Outline `gold`, fill `surface`, number in `Amiri_700Bold`.
```tsx
const star = (cx:number, cy:number, R:number) => {
  const r = R * 0.765; // inner radius for two overlapping squares
  return Array.from({length:16}, (_, i) => {
    const a = (Math.PI/8)*i - Math.PI/2, rad = i % 2 ? r : R;
    return `${cx + rad*Math.cos(a)},${cy + rad*Math.sin(a)}`;
  }).join(' ');
}; // <Polygon points={star(20,20,18)} .../>
```
- `OrnamentDivider` — 1px gold line, small star centered, 1px gold line.
- `SurahBanner` — double-line frame (outer 1px `gold`, inner 1px `gold` inset 4dp), surah Arabic name (34) centered, English name + translation beneath, then Bismillah (`AmiriQuran` 28) for surahs except 1 and 9.

**Numerals:** Arabic UI shows Arabic-Indic digits (`utils/digits.ts`: map `0–9` → `٠–٩`); English UI shows Latin digits.

**Icon / splash:** 1024px emerald (`#0F4C3A`) background with a gold (`#C8A85A`) outlined eight-pointed star; adaptive-icon foreground inside the central 66% safe zone. Splash: parchment `#F5EEDC` with the same star. Generate with an SVG → PNG script (`sharp` as a dev dependency), no external assets.

---

## 7. Screens

**Navigation:** root Stack → `(tabs)` and `reader`. Stack header: background `bg`, no shadow, tint `primary`, title in `Lora_600SemiBold`. Status/navigation bar styles follow the theme.

**Tabs** (bottom, `surface` background, 1px top `line`): "Surahs · السور" and "Juz · الأجزاء"; active `primary`, inactive `inkMuted`.

**Surah list (`(tabs)/index.tsx`)**
- `ListHeader`: "القرآن الكريم" (AmiriQuran 34, centered), "The Holy Quran" caption, `OrnamentDivider`; small (i) icon button → About.
- Row (min height 72): left `StarBadge(id)`; center: English name (title), line 2 `name_en_translation · Meccan/Medinan · N verses` (caption); right: Arabic name (AmiriQuran 24). 1px `line` separator. Pressed state: `surface` background (no ripple color other than `line`).
- Tap → `/reader?type=surah&id=N`.

**Juz list (`(tabs)/juz.tsx`)**
- Same header treatment. Row: `StarBadge(juz)`; center: "Juz N" (title) + "Starts at {name_en} {start_ayah}" (caption); right: "الجزء {ordinal}" (Amiri bold 18) over the first 3–4 words of `first_text_ar` (AmiriQuran 20, `inkMuted`).
- Tap → `/reader?type=juz&id=N`.
- Arabic ordinals array (index 0 = juz 1): الأول، الثاني، الثالث، الرابع، الخامس، السادس، السابع، الثامن، التاسع، العاشر، الحادي عشر، الثاني عشر، الثالث عشر، الرابع عشر، الخامس عشر، السادس عشر، السابع عشر، الثامن عشر، التاسع عشر، العشرون، الحادي والعشرون، الثاني والعشرون، الثالث والعشرون، الرابع والعشرون، الخامس والعشرون، السادس والعشرون، السابع والعشرون، الثامن والعشرون، التاسع والعشرون، الثلاثون.

**Reader (`reader.tsx`)**
- One `FlatList` of `ReaderItem = {kind:'banner', surah} | {kind:'ayah', ayah}`.
- Surah mode: one banner, then all ayahs. Juz mode: insert a banner before every ayah with `number === 1`.
- Ayah block: top row `StarBadge(number)` (small, 28dp) aligned left; Arabic text full width right-aligned; English text below (`Lora` 16, `ink`); 1px `line` divider; vertical padding 16, horizontal 20.
- Header title: surah → `{name_en}`; juz → `Juz N`. Header right: Arabic name / "الجزء N".
- List config: `initialNumToRender={10}`, `windowSize={7}`, `maxToRenderPerBatch={10}`, `removeClippedSubviews`, memoized row components, stable `keyExtractor` (`b-{surahId}` / `a-{ayahId}`).
- Build items in a pure function `buildReaderItems(mode, surahs, ayahs)` in `src/utils/reader-items.ts` (unit-tested).

**About (modal route)**
- Text: "Free. No ads. No tracking. Works fully offline." + the `meta.attribution` text (Quran text source and translation credits) + app version. Close button. Nothing else.

---

## 8. Folder structure

```
quran-app/
├─ app.json  metro.config.js  tsconfig.json  package.json
├─ assets/ { db/quran_v1.db, icon.png, adaptive-icon.png, splash.png }
├─ data/raw/            # raw API JSON (committed)
├─ scripts/ { build-db.ts, verify-db.ts, make-icons.ts }
├─ src/
│  ├─ app/ { _layout.tsx, reader.tsx, about.tsx, (tabs)/{_layout.tsx,index.tsx,juz.tsx} }
│  ├─ components/ { StarBadge, OrnamentDivider, SurahBanner, SurahRow, JuzRow, AyahBlock, ListHeader }
│  ├─ constants/ { surah-names-en.ts, juz-ordinals-ar.ts }
│  ├─ db/ { repository.ts, types.ts }
│  ├─ theme/ { colors.ts, typography.ts, useTheme.ts }
│  └─ utils/ { digits.ts, reader-items.ts }
└─ __tests__/
```

---

## 9. Phases & acceptance checks

**Phase 0 — Setup:** Section 3 complete, template examples removed, `app.json` and `metro.config.js` configured.
✔ `npx expo start` launches; `npm run typecheck` passes.

**Phase 1 — Data:** `build-db.ts` and `verify-db.ts` per Section 4; DB committed.
✔ `npm run db:build` then `npm run db:verify` exit 0; DB under 5 MB; print 5 sample ayahs (1:1, 2:255, 36:1, 112:1, 114:6) with Arabic and English for the owner to eyeball.

**Phase 2 — Foundation:** theme, fonts (gate rendering with `useFonts` + splash screen until loaded), `SQLiteProvider`, repository, utils (`digits`, `reader-items`).
✔ App boots to a themed empty screen; console logs 114 surahs and 30 juz from the DB; unit tests for `digits` and `reader-items` pass.

**Phase 3 — Components:** `StarBadge`, `OrnamentDivider`, `SurahBanner`, `SurahRow`, `JuzRow`, `AyahBlock`, `ListHeader`.
✔ Temporary preview screen shows each component in light and dark; no layout overflow with Arabic text.

**Phase 4 — Screens:** tabs, lists, reader (surah and juz modes), About.
✔ Surah list shows 114 rows; Juz list shows 30; opening Al-Fatihah shows 7 ayahs with no separate Bismillah banner line; Al-Baqarah shows banner + Bismillah + 286 ayahs; At-Tawbah shows no Bismillah; Juz 30 shows banners at each surah start; back navigation works.

**Phase 5 — Polish:** dark mode, accessibility (content descriptions on rows, contrast ≥ 4.5:1 for text, font scaling up to 1.4x without clipping), icon + splash, remove debug code.
✔ Scroll Al-Baqarah and Juz 2 on a low-end emulator (API 26, 2 GB RAM) without visible jank; diacritics are not clipped at line top/bottom.

**Phase 6 — Release build:** Section 11.
✔ Release APK lists no permissions; app works in airplane mode on a clean install.

---

## 10. QA checklist (manual)
- Compare against a printed Mushaf: 1:1–7, 2:1–5, 2:255, 18:1–10, 36:1–12, 55:1–13, 112–114 (every diacritic and waqf sign).
- Check Arabic rendering on at least two devices/emulators (Android 8 and a recent version): joined letters, dagger alif, small high marks, alef wasla.
- Light and dark mode; system font size at default and largest.
- Cold start time under ~2 s on the low-end emulator; first launch includes the one-time DB copy.
- Airplane mode on a clean install: all screens work.

---

## 11. Release (Phase 6)
```bash
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease     # test APK
aapt dump permissions app/build/outputs/apk/release/app-release.apk   # must list none
./gradlew bundleRelease       # AAB for Play
```
- Create an upload keystore (`keytool -genkey -v -keystore upload.jks ...`), keep it and its passwords **outside the repo** (`~/.gradle/gradle.properties`), and back it up.
- Play Console: privacy policy URL (a free GitHub Pages page stating "no data collected"), Data safety = no data collected/shared, content rating questionnaire, 512px icon, 1024×500 feature graphic, 2+ phone screenshots.
- Cost note: no server costs; Google Play developer account is a one-time $25 fee.

---

## 12. Open decisions for the owner
1. **English translation license:** default is Saheeh International (`en.sahih`). Confirm its redistribution terms before Play release; fallback is `en.pickthall` (set `EN_EDITION`).
2. **App name and package id** (placeholders: `Quran`, `com.example.quran`).
3. **Quran text source:** confirm attribution requirements (Tanzil requires keeping the text unmodified and crediting the source); the About screen shows them from `meta.attribution`.
