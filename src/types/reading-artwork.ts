import { ImageSourcePropType } from 'react-native';
import type { SourceLine } from '../utils/line-page-layout';
export interface AyahNumberArtwork { x: number; y: number; width: number; height: number; magnification: number; atlasX: number; atlasY: number }
export interface ReadingPage { source: ImageSourcePropType; width: number; height: number; numberDiameter: number; layoutTop: number; layoutHeight: number; bands: { y: number; height: number; sourceTop: number; paddingTop: number; numbers: AyahNumberArtwork[]; title?: { surah: number; left: number; right: number } }[] }
export type ReadingArtworkPage = ReadingPage & { lineMetrics?: readonly SourceLine[] };
