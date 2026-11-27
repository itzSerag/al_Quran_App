import type { PreferenceStorage, ReadingStore } from '../src/state/reading-store';

function loadAdapter(available: boolean, raw: string | null = null) {
  jest.resetModules();
  const nativeProbe = jest.fn().mockReturnValue(available ? {} : null);
  const importedSQLite = jest.fn();
  const databaseCreated = jest.fn();
  const values = new Map<string,string>();
  if (raw) values.set('quran.reading.v1',raw);
  const getItem = jest.fn((key: string) => values.get(key) ?? null);
  const setItem = jest.fn((key: string,value: string) => { values.set(key,value); });
  jest.doMock('expo', () => ({ requireOptionalNativeModule: nativeProbe }));
  jest.doMock('expo-sqlite/kv-store', () => {
    importedSQLite();
    return { SQLiteStorage: class {
      constructor(name: string) { databaseCreated(name); }
      getItemSync = getItem;
      setItemSync = setItem;
    } };
  });
  let storage!: PreferenceStorage;
  let Store!: typeof ReadingStore;
  jest.isolateModules(() => {
    storage = require('../src/state/preference-storage').preferenceStorage;
    Store = require('../src/state/reading-store').ReadingStore;
  });
  return { storage, Store, nativeProbe, importedSQLite, databaseCreated, getItem, setItem, values };
}

describe('native preference storage startup', () => {
  it('opens without SQLite and never reports unsaved changes as persisted', () => {
    const adapter = loadAdapter(false);
    expect(adapter.nativeProbe).not.toHaveBeenCalled();
    expect(adapter.importedSQLite).not.toHaveBeenCalled();
    const store = new adapter.Store(adapter.storage);
    expect(store.getSnapshot()).toMatchObject({ error: 'unavailable', preferences: { lastPage: null, bookmarks: [] } });
    store.setLastPage(42); store.toggleBookmark(42); store.setAppearance('dark');
    expect(adapter.importedSQLite).not.toHaveBeenCalled();
    expect(adapter.setItem).not.toHaveBeenCalled();
    expect(store.getSnapshot().preferences).toMatchObject({ lastPage: null, appearance: 'beige', bookmarks: [] });
  });

  it('restores existing data after the native module becomes available, then saves normally', () => {
    const saved = JSON.stringify({ version: 1, appearance: 'dark', lastPage: 42, bookmarks: [42] });
    const adapter = loadAdapter(false,saved);
    const store = new adapter.Store(adapter.storage);
    adapter.nativeProbe.mockReturnValue({});
    store.retry();
    expect(store.getSnapshot()).toMatchObject({ error: null, preferences: { appearance: 'dark', lastPage: 42, bookmarks: [42] } });
    store.toggleBookmark(604);
    expect(adapter.databaseCreated).toHaveBeenCalledTimes(1);
    expect(adapter.databaseCreated).toHaveBeenCalledWith('reading-preferences.db');
    expect(JSON.parse(adapter.values.get('quran.reading.v1')!).bookmarks).toEqual([42,604]);
  });

  it('does not hide database read failures or overwrite unseen saved preferences', () => {
    const adapter = loadAdapter(true,'existing data');
    adapter.getItem.mockImplementationOnce(() => { throw new Error('database read failed'); });
    const store = new adapter.Store(adapter.storage);
    expect(store.getSnapshot().error).toBe('load');
    store.setLastPage(10);
    expect(adapter.setItem).not.toHaveBeenCalled();
    expect(adapter.values.get('quran.reading.v1')).toBe('existing data');
  });
});
