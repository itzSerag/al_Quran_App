import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import policy from '../constants/privacy-policy.json';
import { useReaderTheme } from '../theme/reader';

export default function PrivacyScreen() {
  const router = useRouter();
  const { theme } = useReaderTheme();
  const styles = useMemo(() => StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.background },
    content: { padding: 24, maxWidth: 760, width: '100%', alignSelf: 'center' },
    back: { minHeight: 48, paddingHorizontal: 24, justifyContent: 'center' },
    link: { color: theme.green, fontSize: 16 },
    title: { color: theme.ink, fontSize: 26, marginBottom: 16 },
    heading: { color: theme.ink, fontSize: 20, fontWeight: '600', marginTop: 24, marginBottom: 8 },
    body: { color: theme.ink, fontSize: 16, lineHeight: 26 },
  }), [theme]);
  return <SafeAreaView style={styles.safe}>
    <Pressable accessibilityRole="button" accessibilityLabel="Back" style={styles.back}
      onPress={() => router.canGoBack() ? router.back() : router.replace('/about')}>
      <Text style={styles.link}>‹ Back · رجوع</Text>
    </Pressable>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{policy.title}</Text>
      <Text style={styles.body}>Updated: {policy.updated}{'\n'}{policy.developer}{'\n'}{policy.email}</Text>
      {policy.sections.map(section => <Text key={section.title}>
        <Text style={styles.heading}>{'\n\n'}{section.title}{'\n'}</Text>
        <Text style={styles.body}>{section.body}</Text>
      </Text>)}
    </ScrollView>
  </SafeAreaView>;
}
