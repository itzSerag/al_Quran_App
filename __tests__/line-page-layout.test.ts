import { linePageLayout } from '../src/utils/line-page-layout';

describe('complete-line page layout', () => {
  test.each([[360,640],[390,844],[412,915],[844,390]])(
    'fills a %i × %i viewport without clipping or overlapping source lines', (width,height) => {
      for (const count of [8,15]) {
        // Deliberately different ascenders/descenders, including a taller title.
        const lines = Array.from({ length: count }, (_,i) => ({
          height: i === 3 ? 145 : 105+i%4*7, baseline: i === 3 ? 90 : 78+i%3*5,
        }));
        const result = linePageLayout({ width: 1200, lines },width,height);
        expect(result.scale).toBeGreaterThan(0);
        expect(1200*result.scale).toBeLessThanOrEqual(width-28+1e-8);
        expect(result.tops[0]).toBeCloseTo(0);
        expect(result.tops[count-1]+lines[count-1].height*result.scale).toBeCloseTo(result.contentHeight);
        lines.forEach((line,i) => {
          expect(result.tops[i]).toBeGreaterThanOrEqual(-1e-8);
          expect(result.tops[i]+line.height*result.scale).toBeLessThanOrEqual(result.contentHeight+1e-8);
          if (i) {
            expect(result.tops[i]).toBeGreaterThanOrEqual(result.tops[i-1]+lines[i-1].height*result.scale-1e-8);
            const baseline = result.tops[i]+line.baseline*result.scale;
            const previous = result.tops[i-1]+lines[i-1].baseline*result.scale;
            expect(baseline-previous).toBeCloseTo(result.baselinePitch);
          }
        });
      }
    });
  it('uses additional height between complete lines instead of outer margins', () => {
    const page = { width: 1200, lines: Array.from({ length: 15 }, () => ({ height: 100, baseline: 75 })) };
    const short = linePageLayout(page,390,700);
    const tall = linePageLayout(page,390,915);
    expect(tall.scale).toBe(short.scale);
    expect(tall.baselinePitch-short.baselinePitch).toBeCloseTo(215/14);
    expect(tall.tops[0]).toBe(0);
  });
  it('centres a single complete line', () => {
    const result = linePageLayout({width:1200,lines:[{height:100,baseline:75}]},390,844);
    expect(result.tops[0]*2+100*result.scale).toBeCloseTo(result.contentHeight);
  });
  it('rejects incomplete or invalid line metadata', () => {
    expect(() => linePageLayout({width:1200,lines:[]},390,844)).toThrow();
    expect(() => linePageLayout({width:1200,lines:[{height:100,baseline:101}]},390,844)).toThrow();
  });
});
