# Android release preparation

Developer: **Serag Eldien Mahmoud**  
Support: **serag.eldien.mahmoud@gmail.com**  
Android package: `com.serag.alquran` (keep this stable after first publication).

The project is prepared for release validation. It is **not yet cleared for public
publication**. Do not substitute passing code tests for content rights, scholarly
review, native device testing or Play Console approval.

## Prepared material

- `store-listing.json`: English/Arabic title, short and full descriptions.
- `store-assets/icon-512.png`: 512px RGBA Play icon.
- `store-assets/feature-1024x500.png`: 1024×500 RGB feature graphic.
- `privacy-policy.html`: public-hosting copy of the in-app policy. Host this at a
  stable public HTTPS address; record its real URL in `publication-status.json`.
- EAS production profile: Android App Bundle with incrementing version code.
- API 36 target/compile configuration, resource shrinking, minification, blocked
  unnecessary permissions, disabled Android automatic backup.

## Validate and build

```sh
npm ci
npm run typecheck
npm test -- --runInBand
npm run navigation:verify
npm run lines:verify
npm run tafsir:verify
npm run release:check
npx expo-doctor
npx eas-cli build --platform android --profile preview
# Install and test the standalone APK, then create the store bundle:
npx eas-cli build --platform android --profile production
```

EAS needs the owner's account, project association and signing setup. Review any
service costs or agreements before accepting them. Local Android builds require
a working JDK and Android SDK; neither Expo Go nor an `expo export` is a signed
release APK/AAB. Keep signing keys and service-account credentials out of Git.

## Required before uploading

1. Confirm redistribution rights for **QPC V1 fonts/glyph artwork, the 1441 title
   and bismillah artwork and the Quran text dataset**. Preserve compliance with
   QuranEnc's documented Muyassar republication conditions. Public
   download availability and attribution do not grant a licence. The QUL font
   licence information and embedded copyright notices do not establish public
   app redistribution permission. Record the actual permission/licence evidence.
2. Tafsir is retained and now uses QuranEnc Muyassar **version 1.0.1**, verbatim,
   with publisher/source/version credits and archived reuse conditions. The previous
   3:31 typo is absent from this source. Preserve those terms, check for new source
   editions before each release, and review the differences recorded in
   `data/reference/tafsir-source-comparison.json`. Have a qualified reviewer check
   the full 604-page output, all 114 names,
   diacritics, numbering and tafsir associations. Automated checks verify frozen
   source correspondence, not religious certification. Include long 2:282,
   first/last pages, surah transitions and surah 9 in device review.
3. Test a **release APK** on the Samsung: cutouts/system bars, page turns,
   smallest text, all themes, zoom, long-press tafsir, long tafsir scrolling,
   hardware Back, offline restart, bookmark persistence and storage failure.
4. Inspect the final merged release manifest (no unexpected permissions or
   exported components). Verify **16 KB native page-size compatibility** of the
   actual AAB/APKs using Android's documented tooling. SDK version alone is not
   evidence. Test cold startup and the final launcher/splash assets.
5. Host the privacy policy and add its URL in Play Console. Fill Data Safety
   accurately for the final binary; current intended answers are no collection
   or sharing, no ads, no account/login, all content accessible without credentials.
   Complete content rating, audience, app access, pricing/countries and rights
   declarations. Answer the account's actual questionnaires; do not infer a rating.
6. Capture at least two genuine phone screenshots from the release candidate
   (index, full reader and optionally tafsir). No fake device or untested native
   behavior is represented in the prepared graphics. Screenshots are still pending.
7. If this is a personal account created after 13 November 2023, follow the
   required closed test with at least 12 opted-in testers for 14 continuous days
   before applying for production access. Verify the requirement in this account.
8. Record real evidence/file paths in `publication-status.json`, run
   `npm run release:gate`, then review the signed bundle and listing in Play Console.
   The gate checks evidence presence; it does not inspect or approve the evidence.

## Source and policy references (checked 2026-11-27)

- [Current target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878): API 36 for new Android apps.
- [User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311): privacy policy in app and Play listing, even without data collection.
- [Store assets](https://support.google.com/googleplay/android-developer/answer/9866151): icon, feature graphic and screenshots.
- [16 KB native page sizes](https://developer.android.com/guide/practices/page-sizes).
- [Personal-account testing](https://support.google.com/googleplay/android-developer/answer/14151465).
- [QUL QPC V1 font licence page](https://qul.tarteel.ai/resources/font/238/licence).

No Play upload, public hosting, signing credentials or paid build has been performed.
