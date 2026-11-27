export function ayahNumberLayout(number: { width: number; height: number; magnification: number }, numberDiameter: number, scale: number) {
  const diameter = numberDiameter*scale;
  // Enlarge the glyph inside its existing circle, capped at the verified inner
  // diameter so wide numbers cannot touch the outline. Circle/text layout stays fixed.
  const magnification = Math.min(number.magnification*1.16,
    (numberDiameter-6)/Math.hypot(number.width,number.height));
  const glyphScale = magnification*scale;
  const glyphWidth = number.width*glyphScale;
  const glyphHeight = number.height*glyphScale;
  return { diameter, glyphScale, glyphWidth, glyphHeight,
    glyphLeft: (diameter-glyphWidth)/2, glyphTop: (diameter-glyphHeight)/2 };
}
