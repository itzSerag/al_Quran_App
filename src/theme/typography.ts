import { TextStyle } from 'react-native';

export const typography = {
  ayahArabic: {
    fontFamily: 'AmiriQuran_400Regular',
    fontSize: 28,
    lineHeight: 56,
    writingDirection: 'rtl',
    textAlign: 'right',
  } satisfies TextStyle,

  surahNameBanner: {
    fontFamily: 'AmiriQuran_400Regular',
    fontSize: 34,
    lineHeight: 56,
    writingDirection: 'rtl',
    textAlign: 'center',
  } satisfies TextStyle,

  surahNameList: {
    fontFamily: 'AmiriQuran_400Regular',
    fontSize: 24,
    lineHeight: 40,
    writingDirection: 'rtl',
    textAlign: 'right',
  } satisfies TextStyle,

  arabicLabel: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 18,
    lineHeight: 30,
    writingDirection: 'rtl',
    textAlign: 'right',
  } satisfies TextStyle,

  englishTitle: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 17,
    lineHeight: 24,
  } satisfies TextStyle,

  englishTranslation: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    lineHeight: 25,
  } satisfies TextStyle,

  metaCaption: {
    fontFamily: 'Lora_400Regular',
    fontSize: 13,
    lineHeight: 18,
  } satisfies TextStyle,
};

export const MAX_FONT_SIZE_MULTIPLIER = 1.4;
