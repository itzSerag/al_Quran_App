import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette, ThemeColors } from '../theme/colors';
import {
  AyahBlock,
  JuzRow,
  ListHeader,
  OrnamentDivider,
  StarBadge,
  SurahBanner,
  SurahRow,
} from '../components';
import { Ayah, JuzListItem, Surah } from '../db/types';

export default function ComponentPreviewScreen() {
  const [isDarkPreview, setIsDarkPreview] = useState(false);
  const currentTheme: ThemeColors = isDarkPreview ? palette.dark : palette.light;

  const sampleSurah1: Surah = {
    id: 1,
    name_ar: 'ٱلْفَاتِحَةِ',
    name_en: 'Al-Fatihah',
    name_en_translation: 'The Opening',
    revelation_type: 'Meccan',
    ayah_count: 7,
  };

  const sampleSurah2: Surah = {
    id: 2,
    name_ar: 'البَقَرَةِ',
    name_en: 'Al-Baqarah',
    name_en_translation: 'The Cow',
    revelation_type: 'Medinan',
    ayah_count: 286,
  };

  const sampleJuz: JuzListItem = {
    id: 1,
    start_surah_id: 1,
    start_ayah: 1,
    end_surah_id: 2,
    end_ayah: 141,
    ayah_count: 148,
    start_name_ar: 'ٱلْفَاتِحَةِ',
    start_name_en: 'Al-Fatihah',
    first_text_ar: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  };

  const sampleAyah: Ayah = {
    id: 262,
    surah_id: 2,
    number: 255,
    juz: 3,
    page: 42,
    text_ar:
      'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍۢ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ',
    text_en:
      'Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence...',
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: currentTheme.bg }]}>
      {/* Mode toggle bar */}
      <View style={[styles.modeBar, { borderBottomColor: currentTheme.line }]}>
        <Text style={[styles.modeLabel, { color: currentTheme.ink }]}>
          Component Preview ({isDarkPreview ? 'Dark Mode' : 'Light Mode'})
        </Text>
        <TouchableOpacity
          onPress={() => setIsDarkPreview(!isDarkPreview)}
          style={[styles.toggleBtn, { backgroundColor: currentTheme.primary }]}
        >
          <Text style={[styles.toggleBtnText, { color: currentTheme.onPrimary }]}>
            Toggle {isDarkPreview ? 'Light' : 'Dark'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 1. ListHeader */}
        <ListHeader onAboutPress={() => console.log('About pressed')} />

        {/* 2. StarBadge preview */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            1. StarBadge (Rub el Hizb)
          </Text>
          <View style={styles.badgeRow}>
            <StarBadge number={1} size={42} useArabicDigits={true} />
            <StarBadge number={255} size={36} useArabicDigits={true} />
            <StarBadge number={6236} size={28} useArabicDigits={true} />
            <StarBadge number={114} size={42} useArabicDigits={false} />
          </View>
        </View>

        {/* 3. OrnamentDivider */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            2. OrnamentDivider
          </Text>
          <OrnamentDivider />
        </View>

        {/* 4. SurahBanner (Surah 1: No separate Bismillah line) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            3. SurahBanner (Surah 1: Al-Fatihah)
          </Text>
          <SurahBanner surah={sampleSurah1} />
        </View>

        {/* 5. SurahBanner (Surah 2: With Bismillah line) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            4. SurahBanner (Surah 2: Al-Baqarah)
          </Text>
          <SurahBanner surah={sampleSurah2} />
        </View>

        {/* 6. SurahRow */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            5. SurahRow
          </Text>
          <SurahRow surah={sampleSurah1} onPress={() => console.log('Surah 1 pressed')} />
          <SurahRow surah={sampleSurah2} onPress={() => console.log('Surah 2 pressed')} />
        </View>

        {/* 7. JuzRow */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            6. JuzRow
          </Text>
          <JuzRow juz={sampleJuz} onPress={() => console.log('Juz 1 pressed')} />
        </View>

        {/* 8. AyahBlock (Pure Arabic Mushaf) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.inkMuted }]}>
            7. AyahBlock (Pure Arabic Mushaf)
          </Text>
          <AyahBlock ayah={sampleAyah} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  modeBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginVertical: 8,
  },
});
