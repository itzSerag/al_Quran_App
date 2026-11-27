export function readingLayout(page: { width: number; layoutHeight: number }, width: number, height: number) {
  const horizontalPadding = 14;
  const contentHeight = Math.max(1, height - 88);
  const contentWidth = Math.max(1, width - horizontalPadding * 2);
  const scale = Math.min(contentWidth / page.width, contentHeight / page.layoutHeight);
  return {
    scale,
    artworkHeight: page.layoutHeight*scale,
    contentHeight,
    horizontalPadding,
  };
}

export function sourceBandTop(band: { sourceTop: number; paddingTop: number }, layoutTop: number, scale: number) {
  return (band.sourceTop-band.paddingTop-layoutTop)*scale;
}
