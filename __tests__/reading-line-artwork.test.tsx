import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { ReadingPageArtwork } from '../src/components/ReadingPageArtwork';
import type { ReadingArtworkPage } from '../src/types/reading-artwork';

jest.mock('../src/state/ReadingPreferences', () => ({ useReadingAppearance: () => 'beige' }));
jest.mock('../src/utils/useReducedMotion', () => ({ useReducedMotion: () => true }));

const artwork: ReadingArtworkPage = {
  source: { uri: 'synthetic-layout-atlas' }, width: 1000, height: 330,
  numberDiameter: 42, layoutTop: 0, layoutHeight: 1200,
  bands: [
    { y: 0, height: 100, sourceTop: 0, paddingTop: 0, numbers: [] },
    { y: 100, height: 120, sourceTop: 300, paddingTop: 0, numbers: [] },
    { y: 220, height: 110, sourceTop: 900, paddingTop: 0, numbers: [] },
  ],
};
const metrics = [{ height: 100, baseline: 80 }, { height: 120, baseline: 90 }, { height: 110, baseline: 70 }];

function bandStyles() {
  return [0,1,2].map(i => StyleSheet.flatten(screen.getByTestId(`reading-band-54-${i}`,
    { includeHiddenElements: true }).props.style));
}

it('renders identified complete lines across the body height on an even baseline grid', async () => {
  await render(<ReadingPageArtwork artwork={{ ...artwork, lineMetrics: metrics }} page={54}
    size={{width:390,height:844}} zoom={false} onTap={() => {}} />);
  const styles = bandStyles();
  const scale = styles[0].width/artwork.width;
  expect(styles[0].top).toBeCloseTo(0);
  expect(styles[2].top+styles[2].height).toBeCloseTo(844-88);
  const baselines = styles.map((style,i) => style.top+metrics[i].baseline*scale);
  expect(baselines[1]-baselines[0]).toBeCloseTo(baselines[2]-baselines[1]);
  styles.forEach((style,i) => expect(style.height/artwork.bands[i].height).toBeCloseTo(scale));
});

it('keeps legacy multi-line groups in source positions until complete-line assets replace them', async () => {
  await render(<ReadingPageArtwork artwork={artwork} page={54}
    size={{width:390,height:844}} zoom={false} onTap={() => {}} />);
  bandStyles().forEach((style,i) => {
    expect(style.top).toBeCloseTo(artwork.bands[i].sourceTop*(390-28)/1000);
  });
});
