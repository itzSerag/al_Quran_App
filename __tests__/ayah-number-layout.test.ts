import { ayahNumberLayout } from '../src/utils/ayah-number-layout';
import manifest from '../assets/line-pages/manifest.json';

describe('consistent ayah circles', () => {
  it('enlarges ordinary numbers by 16% while retaining their circle size', () => {
    const layout = ayahNumberLayout({ width: 23, height: 23, magnification: 1 },50,1);
    expect(layout.diameter).toBe(50);
    expect(layout.glyphHeight).toBeCloseTo(26.68);
    expect(layout.glyphWidth).toBeCloseTo(26.68);
  });

  it('caps three-digit enlargement before its crop reaches the circle outline', () => {
    const layout = ayahNumberLayout({ width: 44, height: 24, magnification: 0.87 },50,1);
    expect(layout.diameter).toBe(50);
    expect(Math.hypot(layout.glyphWidth,layout.glyphHeight)).toBeCloseTo(44);
  });
  it('keeps identical circle size for narrow, two-digit and three-digit source crops', () => {
    const crops = [
      { width: 7, height: 20, magnification: 1.25 },
      { width: 23, height: 23, magnification: 1.08 },
      { width: 44, height: 24, magnification: 0.86 },
    ];
    expect(crops.map(number => ayahNumberLayout(number,50,0.3).diameter)).toEqual([15,15,15]);
    expect(crops.map(number => ayahNumberLayout(number,50,0.48).diameter)).toEqual([24,24,24]);
  });

  it('centres every original number and fits its entire crop inside the circle', () => {
    for (const page of manifest.pages) {
      for (const band of page.bands) {
        for (const number of band.numbers) {
          const layout = ayahNumberLayout(number,page.numberDiameter,1);
          expect(layout.glyphLeft+layout.glyphWidth/2).toBeCloseTo(layout.diameter/2);
          expect(layout.glyphTop+layout.glyphHeight/2).toBeCloseTo(layout.diameter/2);
          expect(Math.hypot(layout.glyphWidth,layout.glyphHeight)).toBeLessThanOrEqual(layout.diameter-5.99999);
        }
      }
    }
  });
});
