import React, { createContext, useContext, useState, useSyncExternalStore } from 'react';
import { ReadingStore } from './reading-store';
import { preferenceStorage } from './preference-storage';

const Context = createContext<ReadingStore | null>(null);
export function ReadingPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new ReadingStore(preferenceStorage));
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useReadingPreferences() {
  const store = useContext(Context);
  if (!store) throw new Error('ReadingPreferencesProvider is required');
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { ...snapshot, store, canSave: snapshot.error !== 'load' && snapshot.error !== 'unavailable' };
}

// Reading progress changes frequently. Theme-only consumers should not redraw
// page artwork whenever a page/bookmark is saved.
export function useReadingAppearance() {
  const store = useContext(Context);
  if (!store) throw new Error('ReadingPreferencesProvider is required');
  const appearance = () => store.getSnapshot().preferences.appearance;
  return useSyncExternalStore(store.subscribe, appearance, appearance);
}
