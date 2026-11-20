import { parsePageNumber } from '../src/utils/pages';
import navigation from '../src/constants/navigation.json';

describe('page references', () => {
  test.each(['1', '604', '١', '٦٠٤', '۶۰۴', ' 42 '])('accepts page %s', input => {
    expect(parsePageNumber(input)).not.toBeNull();
  });
  test.each(['', '0', '605', '-1', '1.5', '1e2', '0x10', '12abc', '1 2'])('rejects invalid input %s', input => {
    expect(parsePageNumber(input)).toBeNull();
  });
  it('rejects duplicated route parameters', () => expect(parsePageNumber(['1', '2'])).toBeNull());
  it('preserves all 604 page numbers in order', () => {
    expect(navigation.pages.map(p => p.page)).toEqual(Array.from({ length: 604 }, (_, i) => i + 1));
  });
  it('maps surahs and juz beginnings to an existing page', () => {
    expect(navigation.surahs).toHaveLength(114);
    expect(navigation.juz).toHaveLength(30);
    for (const item of [...navigation.surahs, ...navigation.juz]) {
      expect(item.page).toBeGreaterThanOrEqual(1);
      expect(item.page).toBeLessThanOrEqual(604);
    }
    expect(navigation.surahs[0].page).toBe(1);
    expect(navigation.surahs[1].page).toBe(2);
    expect(navigation.surahs[113].page).toBe(604);
    expect(navigation.juz[29]).toMatchObject({ page: 582, surah: 78, ayah: 1 });
  });
  it('reports pages spanning juz or surah boundaries without mislabelling them', () => {
    expect(navigation.pages[120]).toMatchObject({ juz: 6, endJuz: 7 });
    expect(navigation.pages[292]).toMatchObject({ surah: 17, endSurah: 18 });
    expect(navigation.pages[603]).toMatchObject({ surah: 112, endSurah: 114 });
  });
});
