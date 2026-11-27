import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import tafsirEdition from '../src/constants/tafsir-edition.json';
import reviewedSurah from '../data/raw/quranenc-muyassar/003.json';
import navigation from '../src/constants/navigation.json';
import { readingPages } from '../src/constants/line-pages';
import { ReadingPreferencesProvider } from '../src/state/ReadingPreferences';
import { AyahActionMenu } from '../src/components/AyahActionMenu';
import { TafsirSheet } from '../src/components/TafsirSheet';
import { getAyahHighlightRects, getPageAyahSpans, hitTestAyah } from '../src/utils/ayah-hit-test';
import { linePageLayout } from '../src/utils/line-page-layout';
import { readingLayout } from '../src/utils/reading-layout';
import { getAyahTafsir, stepAyah } from '../src/utils/tafsir';

describe('Al-Tafsir Al-Muyassar data integrity', () => {
  it('covers all 6,236 ayahs with clean Arabic text and tafsir', () => {
    let count = 0;
    for (const surah of navigation.surahs) {
      for (let ayah = 1; ayah <= surah.ayahCount; ayah++) {
        const entry = getAyahTafsir(surah.id, ayah);
        expect(entry).not.toBeNull();
        expect(entry!.textAr.length).toBeGreaterThan(0);
        expect(entry!.tafsirAr.length).toBeGreaterThan(0);
        expect(entry!.tafsirAr).not.toMatch(/<[^>]+>/);
        expect(entry!.tafsirAr).not.toMatch(/[A-Za-z]/);
        count++;
      }
    }
    expect(count).toBe(6236);
  });

  it('preserves the reviewed QuranEnc 3:31 entry rather than the previous transcription', () => {
    expect(tafsirEdition.provider).toBe('QuranEnc.com');
    expect(tafsirEdition.version).toBe('1.0.1');
    expect(getAyahTafsir(3,31)!.tafsirAr).toBe(reviewedSurah.result[30].translation);
    expect(getAyahTafsir(3,31)!.tafsirAr).not.toContain('عيه');
  });

  it.each([[0,1],[115,1],[1,0],[1,8],[1,1.5],[NaN,1],[2,NaN]])('rejects invalid references %s:%s', (surah, ayah) => {
    expect(getAyahTafsir(surah, ayah)).toBeNull();
    expect(stepAyah(surah, ayah, 1)).toBeNull();
  });

  it('steps across surah boundaries cleanly', () => {
    expect(stepAyah(1, 1, -1)).toBeNull();
    expect(stepAyah(1, 7, 1)).toEqual({ surah: 2, ayah: 1 });
    expect(stepAyah(2, 1, -1)).toEqual({ surah: 1, ayah: 7 });
    expect(stepAyah(114, 6, 1)).toBeNull();
  });
});

describe('Ayah hit-testing and highlight geometry', () => {
  it('hit-tests and highlights ayahs accurately across all 604 pages', () => {
    const width = 390;
    const height = 844;

    for (const pageNum of Array.from({ length: 604 }, (_, i) => i + 1)) {
      const artwork = readingPages[pageNum - 1];
      const sourceLayout = readingLayout(artwork, width, height);
      const lineLayout = linePageLayout({ width: artwork.width, lines: artwork.lineMetrics! }, width, height);
      const scale = lineLayout.scale;
      const artworkLeft = (width - artwork.width * scale) / 2;
      const artworkTop = 12 + 36 + (sourceLayout.contentHeight - lineLayout.contentHeight) / 2;

      const pageSpans = getPageAyahSpans(pageNum);
      for (let bandIdx = 0; bandIdx < pageSpans.length; bandIdx++) {
        for (const [surah, ayah, left, right] of pageSpans[bandIdx]) {
          const tapX = artworkLeft + ((left + right) / 2) * scale;
          const tapY = artworkTop + lineLayout.tops[bandIdx] + (artwork.bands[bandIdx].height * scale) / 2;
          expect(hitTestAyah(pageNum, tapX, tapY, artwork, width, height)).toEqual({ surah, ayah });

          const rects = getAyahHighlightRects(pageNum, { surah, ayah }, artwork, scale, lineLayout.tops);
          expect(rects.length).toBeGreaterThanOrEqual(1);
        }
      }
    }

    // Outside margins should return null
    expect(hitTestAyah(1, 2, 2, readingPages[0], width, height)).toBeNull();
  });
});

describe('AyahActionMenu & TafsirSheet UI', () => {
  it('shows AyahActionMenu first, then renders ~45% height TafsirSheet with label, stepping, and close', async () => {
    const onOpenTafsir = jest.fn();
    const onClose = jest.fn();
    const onSelectAyah = jest.fn();

    const { getByTestId, getByText, getByLabelText, rerender } = await render(
      <ReadingPreferencesProvider>
        <AyahActionMenu ayah={{ surah: 1, ayah: 7 }} onOpenTafsir={onOpenTafsir} onClose={onClose} />
      </ReadingPreferencesProvider>
    );

    expect(getByText('سورة الفاتحة · الآية ٧')).toBeTruthy();
    await fireEvent.press(getByLabelText('Show Tafsir Al-Muyassar'));
    expect(onOpenTafsir).toHaveBeenCalledTimes(1);

    await rerender(
      <ReadingPreferencesProvider>
        <TafsirSheet
          ayah={{ surah: 1, ayah: 1 }}
          viewportHeight={844}
          onClose={onClose}
          onSelectAyah={onSelectAyah}
        />
      </ReadingPreferencesProvider>
    );

    const sheet = getByTestId('tafsir-sheet');
    expect(StyleSheet.flatten(sheet.props.style).height).toBe(Math.round(844 * 0.45));
    expect(getByText('التفسير الميسر — مجمع الملك فهد')).toBeTruthy();
    expect(getByText('QuranEnc.com · v1.0.1')).toBeTruthy();
    expect(getByText('سورة الفاتحة · الآية ١')).toBeTruthy();

    await fireEvent.press(getByLabelText('Next ayah tafsir'));
    expect(onSelectAyah).toHaveBeenCalledWith({ surah: 1, ayah: 2 });

    await fireEvent.press(getByLabelText('Close tafsir'));
    expect(onClose).toHaveBeenCalledTimes(1);
    await fireEvent(getByTestId('tafsir-modal'), 'requestClose');
    expect(onClose).toHaveBeenCalledTimes(2);
    await fireEvent.press(getByLabelText('Dismiss tafsir', { includeHiddenElements: true }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
