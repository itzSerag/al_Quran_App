import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AyahNumberArtwork as NumberRegion, ReadingPage } from '../types/reading-artwork';
import { ReaderTheme } from '../theme/reader';
import { ayahNumberLayout } from '../utils/ayah-number-layout';

/** Magnify the original number pixels inside their verified clear space. */
export const AyahNumberArtwork = React.memo(function AyahNumberArtwork({ number, artwork, scale, theme }: {
  number: NumberRegion; artwork: ReadingPage; scale: number; theme: ReaderTheme;
}) {
  const { diameter, glyphScale, glyphWidth: w, glyphHeight: h, glyphLeft, glyphTop } = ayahNumberLayout(number,artwork.numberDiameter,scale);
  const width = diameter;
  const height = diameter;
  return <View pointerEvents="none" accessible={false} style={{ position: 'absolute',
    left: (number.x+number.width/2)*scale-width/2,
    top: (number.y+number.height/2)*scale-height/2, width, height }}>
    <Svg width={diameter} height={diameter}>
      <Circle cx={diameter/2} cy={diameter/2} r={Math.max(0,diameter/2-0.55)}
        fill={theme.paper} stroke={theme.quranAccent} strokeWidth={0.9} />
    </Svg>
    <View style={{ position: 'absolute', left: glyphLeft, top: glyphTop, width: w, height: h,
      overflow: 'hidden' }}>
      <Image source={artwork.source} accessible={false} fadeDuration={0} style={{ position: 'absolute',
        width: artwork.width*glyphScale, height: artwork.height*glyphScale,
        left: -number.atlasX*glyphScale, top: -number.atlasY*glyphScale, tintColor: theme.quranAccent }} />
    </View>
  </View>;
});
