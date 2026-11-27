import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

/** Side ornaments surround the retained title image; never draw over its ink. */
export const SurahTitleFrame = React.memo(function SurahTitleFrame({ width, height, left, right, color }: {
  width: number; height: number; left: number; right: number; color: string;
}) {
  const wing = Math.max(0,Math.min(width*0.22,left-8,width-right-8));
  return <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
    <Svg width={width} height={height}>
      <Rect x={0.5} y={0.5} width={Math.max(0,width-1)} height={Math.max(0,height-1)} fill="none" stroke={color} strokeWidth={0.8} />
      {wing > 0 && [false,true].map(mirror => <G key={String(mirror)}
        transform={`translate(${mirror ? width-1 : 1} 1) scale(${mirror ? -wing/100 : wing/100} ${(height-2)/40})`}>
        <Path d="M0 20C18 4 32 4 48 20S78 36 100 20M0 20C18 36 32 36 48 20S78 4 100 20M0 2C22 2 18 20 40 20S70 2 100 2M0 38C22 38 18 20 40 20S70 38 100 38"
          fill="none" stroke={color} strokeWidth={1.1} />
        <Path d="M14 20C9 12 21 7 25 15C29 7 41 12 36 20C41 28 29 33 25 25C21 33 9 28 14 20Z M48 13Q49 3 60 5Q57 15 48 13Z M48 27Q49 37 60 35Q57 25 48 27Z M70 20Q79 10 88 12Q88 22 70 20Z M8 5Q15 5 16 12Q8 13 8 5Z M8 35Q15 35 16 28Q8 27 8 35Z"
          fill={color} />
      </G>)}
    </Svg>
  </View>;
});
