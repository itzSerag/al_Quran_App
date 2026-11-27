import { useMemo } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReadingPreferences } from '../state/ReadingPreferences';
import { appearances, ReaderTheme, readerThemes, useReaderTheme } from '../theme/reader';
import navigation from '../constants/navigation.json';
import { toArabicDigits as digits } from '../utils/digits';
import { useReducedMotion } from '../utils/useReducedMotion';

export function BookmarkIcon({ color, filled = false }: { color: string; filled?: boolean }) {
  return <Svg width={22} height={24} viewBox="0 0 24 24" fill="none">
    <Path d="M6 3h12v18l-6-4-6 4V3Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round" fill={filled ? color : 'none'} />
  </Svg>;
}
export function AppearanceIcon({ color }: { color: string }) {
  return <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.6} />
    <Path d="M12 3a9 9 0 0 0 0 18V3Z" fill={color} />
  </Svg>;
}

export function StorageNotice() {
  const { error, store } = useReadingPreferences();
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  if (!error) return null;
  return <View style={styles.notice}>
    <Text accessibilityRole="alert" style={styles.error}>{error === 'unavailable'
      ? 'يمكنك القراءة، لكن حفظ الموضع والعلامات غير متاح في هذه النسخة. افتح نسخة متوافقة لتفعيل الحفظ.'
      : error === 'load' ? 'تعذر تحميل بيانات القراءة المحفوظة' : 'تعذر حفظ التغييرات على الجهاز'}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Retry saving or loading reading preferences"
      onPress={store.retry} style={styles.smallButton}><Text style={styles.action}>إعادة المحاولة</Text></Pressable>
  </View>;
}

function Sheet({ visible, onClose, title, children }: {
  visible: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) {
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const reduced = useReducedMotion();
  return <Modal visible={visible} transparent animationType={reduced === false ? 'fade' : 'none'} onRequestClose={onClose}>
    <View style={styles.modal}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close panel" />
      <SafeAreaView edges={['bottom']} style={styles.sheet} accessibilityViewIsModal>
        <View style={styles.sheetHeader}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close panel" onPress={onClose} style={styles.smallButton}>
            <Text style={styles.action}>إغلاق</Text>
          </Pressable>
          <Text accessibilityRole="header" style={styles.sheetTitle}>{title}</Text>
        </View>
        {children}
      </SafeAreaView>
    </View>
  </Modal>;
}

export function AppearancePicker({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { preferences, store, canSave } = useReadingPreferences();
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return <Sheet visible={visible} onClose={onClose} title="المظهر">
    <View accessibilityRole="radiogroup">
      {appearances.map(option => <Pressable key={option.id} accessibilityRole="radio"
        accessibilityLabel={`${option.english} appearance`} accessibilityState={{ checked: preferences.appearance === option.id }}
        aria-checked={preferences.appearance === option.id}
        disabled={!canSave} onPress={() => store.setAppearance(option.id)} style={styles.option}>
        <View style={[styles.radio, preferences.appearance === option.id && { backgroundColor: theme.green }]} />
        <Text style={styles.optionLabel}>{option.label}</Text>
        <View style={[styles.swatch, { backgroundColor: readerThemes[option.id].background }]} />
      </Pressable>)}
    </View>
    <Text style={styles.caption}>ألوان مريحة للورق والحبر مع بقاء الحروف وأرقام الآيات كما في المصدر.</Text>
    <StorageNotice />
  </Sheet>;
}

export function BookmarksPanel({ visible, onClose, onOpenPage }: {
  visible: boolean; onClose: () => void; onOpenPage: (page: number) => void;
}) {
  const { preferences, store, canSave } = useReadingPreferences();
  const { theme } = useReaderTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return <Sheet visible={visible} onClose={onClose} title="العلامات المرجعية">
    <FlatList data={preferences.bookmarks} keyExtractor={page => String(page)}
      style={styles.bookmarks} contentContainerStyle={styles.bookmarkContent}
      ListEmptyComponent={<Text style={styles.empty}>لا توجد علامات بعد. أثناء القراءة، اضغط على الصفحة ثم اختر «حفظ علامة».</Text>}
      renderItem={({ item: page }) => <View style={styles.bookmarkRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove bookmark for page ${page}`}
          disabled={!canSave} onPress={() => store.toggleBookmark(page)} style={styles.smallButton}>
          <Text style={styles.remove}>إزالة</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open bookmarked page ${page}`}
          onPress={() => { onClose(); onOpenPage(page); }} style={styles.bookmarkOpen}>
          <Text style={[styles.optionLabel, { fontFamily: theme.surahArabic }]}>{navigation.surahs[navigation.pages[page - 1].surah - 1].nameAr}</Text>
          <Text style={styles.caption}>الصفحة {digits(page)}</Text>
        </Pressable>
        <BookmarkIcon filled color={theme.green} />
      </View>} />
    <StorageNotice />
  </Sheet>;
}

const createStyles = (ui: ReaderTheme) => StyleSheet.create({
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  sheet: { backgroundColor: ui.background, maxHeight: '80%', width: '100%', maxWidth: 680, alignSelf: 'center', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 20, paddingBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 64, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  sheetTitle: { fontFamily: ui.arabic, fontSize: 24, lineHeight: 42, color: ui.ink, textAlign: 'right' },
  smallButton: { minHeight: 48, minWidth: 64, justifyContent: 'center', alignItems: 'center' },
  action: { fontFamily: ui.arabic, fontSize: 18, lineHeight: 32, color: ui.green },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 70, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  optionLabel: { flex: 1, fontFamily: ui.arabic, fontSize: 22, lineHeight: 38, color: ui.ink, textAlign: 'right' },
  radio: { width: 18, height: 18, borderWidth: 1, borderColor: ui.green, borderRadius: 9 },
  swatch: { width: 42, height: 42, borderWidth: 1, borderColor: ui.muted, borderRadius: 8 },
  caption: { fontFamily: ui.arabic, fontSize: 16, lineHeight: 28, color: ui.muted, textAlign: 'right', paddingVertical: 8 },
  bookmarks: { flexGrow: 0, maxHeight: 420 },
  bookmarkContent: { paddingBottom: 12 },
  bookmarkRow: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: ui.border },
  bookmarkOpen: { flex: 1, alignItems: 'flex-end', minHeight: 64 },
  remove: { fontFamily: ui.arabic, fontSize: 17, lineHeight: 30, color: ui.danger },
  empty: { fontFamily: ui.arabic, fontSize: 19, lineHeight: 34, textAlign: 'right', color: ui.muted, paddingVertical: 24 },
  notice: { paddingHorizontal: 12, paddingVertical: 4, alignItems: 'center' },
  error: { fontFamily: ui.arabic, fontSize: 16, lineHeight: 28, textAlign: 'center', color: ui.danger },
});
