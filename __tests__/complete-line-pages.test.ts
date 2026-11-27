import manifest from '../assets/line-pages/manifest.json';
import { linePageLayout } from '../src/utils/line-page-layout';
import { ayahNumberLayout } from '../src/utils/ayah-number-layout';
import navigation from '../src/constants/navigation.json';

test.each([[360,640],[390,844],[412,915],[844,390]])(
  'fills all 604 complete-line pages at %i × %i without clipping or overlapping', (width,height) => {
    expect(manifest.pages).toHaveLength(604);
    for (const page of manifest.pages) {
      const layout = linePageLayout({width:page.width,lines:page.lineMetrics},width,height);
      expect(page.bands).toHaveLength(page.page <= 2 ? 8 : 15);
      expect(layout.tops[0]).toBeCloseTo(0);
      const last = page.bands.length-1;
      expect(layout.tops[last]+page.bands[last].height*layout.scale).toBeCloseTo(layout.contentHeight);
      for (const [index,band] of page.bands.entries()) {
        expect(layout.tops[index]).toBeGreaterThanOrEqual(-1e-6);
        expect(layout.tops[index]+band.height*layout.scale).toBeLessThanOrEqual(layout.contentHeight+1e-6);
        if (index) {
          expect(layout.tops[index]).toBeGreaterThanOrEqual(layout.tops[index-1]+page.bands[index-1].height*layout.scale-1e-6);
          const baseline = layout.tops[index]+band.baseline*layout.scale;
          const previous = layout.tops[index-1]+page.bands[index-1].baseline*layout.scale;
          expect(baseline-previous).toBeCloseTo(layout.baselinePitch);
        }
        for (const marker of band.numbers) {
          const number = ayahNumberLayout(marker,page.numberDiameter,layout.scale);
          expect(number.diameter).toBeCloseTo(page.numberDiameter*layout.scale);
          expect(Math.hypot(number.glyphWidth,number.glyphHeight)).toBeLessThanOrEqual((page.numberDiameter-6)*layout.scale+1e-6);
          const cy = (marker.y+marker.height/2)*layout.scale;
          expect(cy-number.diameter/2).toBeGreaterThanOrEqual(-1e-6);
          expect(cy+number.diameter/2).toBeLessThanOrEqual(band.height*layout.scale+1e-6);
        }
      }
    }
  });

test('contains every verse marker once, with all headings and bismillah rows', () => {
  const ends = manifest.pages.flatMap(page => page.bands.flatMap(band => band.numbers.map(number => number.verse)));
  expect(ends).toHaveLength(6236);
  expect(new Set(ends).size).toBe(6236);
  expect(new Set(ends)).toEqual(new Set(navigation.surahs.flatMap(surah =>
    Array.from({length:surah.ayahCount},(_,i) => `${surah.id}:${i+1}`))));
  const bands = manifest.pages.flatMap(page => page.bands);
  expect(bands.filter(band => band.type === 'bismillah')).toHaveLength(112);
  expect(bands.flatMap(band => 'title' in band ? [band.title!.surah] : [])).toEqual(Array.from({length:114},(_,i)=>i+1));
});
