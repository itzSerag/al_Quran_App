import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import ReaderScreen from '../src/app/reader';

let mockInsets = { top: 36, bottom: 24, left: 0, right: 0 };

// Model the library's padding contract; the native device still supplies the
// real insets. This regression checks the actual ReaderScreen overlay hierarchy.
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children, style, edges = ['top','bottom','left','right'] }: any) => {
    const { View } = require('react-native');
    return <View testID="test-device-safe-area" style={[style, {
      paddingTop: edges.includes('top') ? mockInsets.top : 0,
      paddingBottom: edges.includes('bottom') ? mockInsets.bottom : 0,
      paddingLeft: edges.includes('left') ? mockInsets.left : 0,
      paddingRight: edges.includes('right') ? mockInsets.right : 0,
    }]}>{children}</View>;
  },
}));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
  useLocalSearchParams: () => ({ page: '1' }),
  useRouter: () => ({ canGoBack: () => false, replace: jest.fn(), back: jest.fn() }),
}));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('../src/constants/line-pages', () => ({ readingPages: [{}] }));
jest.mock('../src/components/ReadingPageArtwork', () => ({ ReadingPageArtwork: ({ onTap }: any) => {
  const { Pressable } = require('react-native');
  return <Pressable testID="mock-page-tap" onPress={onTap} />;
} }));
jest.mock('../src/components/ScreenTransition', () => ({ ScreenTransition: ({ children }: any) => children }));
jest.mock('../src/components/ReadingTools', () => ({
  AppearancePicker: () => null, BookmarkIcon: () => null, StorageNotice: () => null,
}));
jest.mock('../src/utils/useReducedMotion', () => ({ useReducedMotion: () => true }));
jest.mock('../src/state/ReadingPreferences', () => ({
  useReadingAppearance: () => 'beige',
  useReadingPreferences: () => ({ preferences: { bookmarks: [], lastPage: null }, store: {}, canSave: false }),
}));

test.each([
  { top: 36, bottom: 24, left: 0, right: 0 },
  { top: 0, bottom: 24, left: 40, right: 16 },
])('keeps both reader toolbars inside the safe viewport with insets %o', async insets => {
  mockInsets = insets;
  await render(<ReaderScreen />);
  expect(screen.getByTestId('test-device-safe-area')).toHaveStyle({
    paddingTop: insets.top, paddingBottom: insets.bottom,
    paddingLeft: insets.left, paddingRight: insets.right,
  });
  const viewport = screen.getByTestId('reader-safe-viewport');
  expect(viewport).toHaveStyle({ overflow: 'hidden' });
  // These queries fail with the old placement outside the inset viewport.
  const content = within(viewport);
  expect(content.getByLabelText('Return to index', { includeHiddenElements: true })).toBeTruthy();
  expect(content.getByLabelText('Hide reading controls', { includeHiddenElements: true })).toBeTruthy();
  expect(content.getByLabelText('Next page', { includeHiddenElements: true })).toBeTruthy();
  expect(content.getByLabelText('Previous page', { includeHiddenElements: true })).toBeTruthy();
});


test('Android Back closes zoom and controls before allowing route navigation', async () => {
  let onBack: () => boolean | null | undefined = () => false;
  const remove = jest.fn();
  const listener = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, callback) => {
    onBack = () => callback({ type: 'hardwareBackPress', timeStamp: 0 }); return { remove };
  });
  try {
    const result = await render(<ReaderScreen />);
    expect(onBack()).toBe(false);
    await fireEvent(screen.getByTestId('reader-safe-viewport'), 'layout', { nativeEvent: { layout: { width: 390, height: 844 } } });
    await fireEvent.press(screen.getByTestId('mock-page-tap'));
    await fireEvent.press(screen.getByLabelText('Enlarge page'));
    await act(() => { expect(onBack()).toBe(true); });
    expect(screen.getByLabelText('Enlarge page')).toBeTruthy();
    await act(() => { expect(onBack()).toBe(true); });
    expect(onBack()).toBe(false);
    await result.unmount();
    expect(remove).toHaveBeenCalled();
  } finally { listener.mockRestore(); }
});
