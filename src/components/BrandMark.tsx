import Svg, { Path, Rect } from 'react-native-svg';
import mark from '../../assets/brand/mark.json';

// Original vector artwork shared with the launcher and Play Store asset builder.
export function BrandMark({ size = 64 }: { size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="Quran app emblem">
    <Rect width={100} height={100} rx={24} fill={mark.background} />
    {mark.paths.map((path, index) => <Path key={index}
      d={path.commands.map(command => command.join(' ')).join(' ')} fill={path.fill}
      stroke={'stroke' in path ? path.stroke : undefined}
      strokeWidth={'strokeWidth' in path ? path.strokeWidth : undefined}
      strokeLinecap="round" strokeLinejoin="round" />)}
  </Svg>;
}
