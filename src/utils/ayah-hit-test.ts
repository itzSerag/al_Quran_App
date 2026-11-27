import ayahSpansJson from '../constants/ayah-spans.json';
import type { ReadingArtworkPage } from '../types/reading-artwork';
import { linePageLayout } from './line-page-layout';
import { readingLayout, sourceBandTop } from './reading-layout';

export interface AyahRef {
  surah: number;
  ayah: number;
}

export type AyahSpanTuple = [surah: number, ayah: number, left: number, right: number];

const ayahSpans = ayahSpansJson as AyahSpanTuple[][][];

const HEADER_HEIGHT = 36;
const VERTICAL_PADDING = 12;

export function getPageAyahSpans(page: number): AyahSpanTuple[][] {
  return ayahSpans[page - 1] ?? [];
}

export function hitTestAyah(
  page: number,
  locationX: number,
  locationY: number,
  artwork: ReadingArtworkPage,
  width: number,
  height: number
): AyahRef | null {
  const pageSpans = getPageAyahSpans(page);
  if (!pageSpans.length || width <= 0 || height <= 0) return null;

  const sourceLayout = readingLayout(artwork, width, height);
  const lineLayout = artwork.lineMetrics
    ? linePageLayout({ width: artwork.width, lines: artwork.lineMetrics }, width, height)
    : undefined;
  const scale = lineLayout?.scale ?? sourceLayout.scale;
  const artworkHeight = lineLayout?.contentHeight ?? sourceLayout.artworkHeight;
  const artworkWidth = artwork.width * scale;

  const artworkLeft = (width - artworkWidth) / 2;
  const artworkTop = VERTICAL_PADDING + HEADER_HEIGHT + (sourceLayout.contentHeight - artworkHeight) / 2;

  const localX = locationX - artworkLeft;
  const localY = locationY - artworkTop;
  if (localX < 0 || localX > artworkWidth || localY < 0 || localY > artworkHeight) {
    return null;
  }

  let bandIndex = -1;
  for (let i = 0; i < artwork.bands.length; i++) {
    const bandTop = lineLayout?.tops[i] ?? sourceBandTop(artwork.bands[i], artwork.layoutTop, scale);
    const bandBottom = bandTop + artwork.bands[i].height * scale;
    if (localY >= bandTop && localY <= bandBottom) {
      bandIndex = i;
      break;
    }
  }
  if (bandIndex < 0) return null;

  const spans = pageSpans[bandIndex] ?? [];
  if (!spans.length) return null;

  const atlasX = localX / scale;
  for (const [surah, ayah, left, right] of spans) {
    if (atlasX >= left && atlasX <= right) {
      return { surah, ayah };
    }
  }

  // Small horizontal tolerance for spaces between words of an ayah or near edges
  let best: AyahRef | null = null;
  let bestDistance = 14;
  for (const [surah, ayah, left, right] of spans) {
    const distance = atlasX < left ? left - atlasX : atlasX - right;
    if (distance <= bestDistance) {
      bestDistance = distance;
      best = { surah, ayah };
    }
  }
  return best;
}

export function getAyahHighlightRects(
  page: number,
  selected: AyahRef,
  artwork: ReadingArtworkPage,
  scale: number,
  tops?: number[]
): { left: number; top: number; width: number; height: number }[] {
  const pageSpans = getPageAyahSpans(page);
  const rects: { left: number; top: number; width: number; height: number }[] = [];

  for (let i = 0; i < artwork.bands.length; i++) {
    const bandSpans = pageSpans[i];
    if (!bandSpans) continue;
    const bandTop = tops?.[i] ?? sourceBandTop(artwork.bands[i], artwork.layoutTop, scale);
    const bandHeight = artwork.bands[i].height * scale;

    for (const [surah, ayah, left, right] of bandSpans) {
      if (surah === selected.surah && ayah === selected.ayah) {
        rects.push({
          left: left * scale,
          top: bandTop,
          width: (right - left) * scale,
          height: bandHeight,
        });
      }
    }
  }

  return rects;
}
