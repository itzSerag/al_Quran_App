export interface ThemeColors {
  bg: string;
  surface: string;
  ink: string;
  inkMuted: string;
  primary: string;
  onPrimary: string;
  gold: string;
  line: string;
}

export const palette: { light: ThemeColors; dark: ThemeColors } = {
  light: {
    bg: '#F5EEDC',
    surface: '#FBF7EC',
    ink: '#1E2A23',
    inkMuted: '#6A6858',
    primary: '#0F4C3A',
    onPrimary: '#F5EEDC',
    gold: '#A8842F',
    line: '#DFD2B0',
  },
  dark: {
    bg: '#0E1512',
    surface: '#15201A',
    ink: '#EDE6D3',
    inkMuted: '#A39F8C',
    primary: '#4E9A7E',
    onPrimary: '#0E1512',
    gold: '#C8A85A',
    line: '#26332B',
  },
};
