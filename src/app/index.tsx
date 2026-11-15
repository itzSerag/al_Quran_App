import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useTheme } from '../theme/useTheme';
import { typography } from '../theme/typography';
import { getSurahs, getJuzList } from '../db/repository';

export default function HomeScreen() {
  const { theme } = useTheme();
  const db = useSQLiteContext();
  const [status, setStatus] = useState('Loading database...');

  useEffect(() => {
    async function loadData() {
      try {
        const surahs = await getSurahs(db);
        const juzList = await getJuzList(db);
        console.log(`[Quran DB] Successfully loaded ${surahs.length} surahs and ${juzList.length} juz from SQLite!`);
        setStatus(`Quran DB Ready: ${surahs.length} Surahs, ${juzList.length} Juz loaded`);
      } catch (err) {
        console.error('[Quran DB Error]:', err);
        setStatus('Error loading database');
      }
    }
    loadData();
  }, [db]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.arabicTitle, typography.surahNameBanner, { color: theme.primary }]}>
        القرآن الكريم
      </Text>
      <Text style={[styles.englishSubtitle, typography.englishTitle, { color: theme.inkMuted }]}>
        The Holy Quran
      </Text>
      <Text style={[styles.statusText, typography.metaCaption, { color: theme.inkMuted }]}>
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  arabicTitle: {
    marginBottom: 8,
  },
  englishSubtitle: {
    marginBottom: 24,
  },
  statusText: {
    textAlign: 'center',
  },
});
