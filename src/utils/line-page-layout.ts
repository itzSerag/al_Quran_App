export interface SourceLine {
  height: number;
  baseline: number;
}

/** Place complete source lines on an even baseline grid, with uniform glyph scale. */
export function linePageLayout(page: { width: number; lines: readonly SourceLine[] }, width: number, height: number) {
  if (page.width <= 0 || !Number.isFinite(page.width) || !page.lines.length ||
      page.lines.some(line => !Number.isFinite(line.height) || !Number.isFinite(line.baseline) ||
        line.height <= 0 || line.baseline < 0 || line.baseline > line.height)) {
    throw new Error('Invalid source line dimensions');
  }
  const horizontalPadding = 14;
  const contentWidth = Math.max(1, width - horizontalPadding * 2);
  const contentHeight = Math.max(1, height - 88);
  const firstAscent = page.lines[0].baseline;
  const last = page.lines[page.lines.length - 1];
  const lastDescent = last.height - last.baseline;
  const minimumPitch = Math.max(0, ...page.lines.slice(1).map((line, index) =>
    page.lines[index].height - page.lines[index].baseline + line.baseline));
  const minimumHeight = page.lines.length === 1 ? last.height :
    firstAscent + lastDescent + minimumPitch * (page.lines.length - 1);
  const scale = Math.min(contentWidth / page.width, contentHeight / minimumHeight);
  const baselinePitch = page.lines.length === 1 ? 0 :
    (contentHeight - (firstAscent + lastDescent) * scale) / (page.lines.length - 1);
  const firstBaseline = page.lines.length === 1 ?
    (contentHeight - last.height * scale) / 2 + firstAscent * scale : firstAscent * scale;
  return {
    scale, horizontalPadding, contentHeight, firstBaseline, baselinePitch,
    tops: page.lines.map((line, index) => firstBaseline + index * baselinePitch - line.baseline * scale),
  };
}
