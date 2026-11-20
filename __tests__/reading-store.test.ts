import { decodePreferences, PREFERENCES_KEY, PreferenceStorage, ReadingStore } from '../src/state/reading-store';

function memoryStorage() {
  const values = new Map<string, string>();
  const storage: PreferenceStorage = {
    getItem: jest.fn(key => values.get(key) ?? null),
    setItem: jest.fn((key, value) => { values.set(key, value); }),
  };
  return { storage, values };
}

describe('saved reading preferences', () => {
  it('starts with beige and no invented reading history', () => {
    const { storage } = memoryStorage();
    const store = new ReadingStore(storage);
    expect(store.getSnapshot().preferences).toEqual({ version: 1, appearance: 'beige', lastPage: null, bookmarks: [] });
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('restores the latest page, appearance and bookmarks together after a restart', () => {
    const { storage } = memoryStorage();
    const first = new ReadingStore(storage);
    first.setLastPage(22);
    first.toggleBookmark(22);
    first.setAppearance('dark');
    first.setLastPage(604);
    first.toggleBookmark(1);
    const restarted = new ReadingStore(storage);
    expect(restarted.getSnapshot().preferences).toEqual({ version: 1, appearance: 'dark', lastPage: 604, bookmarks: [1, 22] });
    restarted.toggleBookmark(22);
    expect(new ReadingStore(storage).getSnapshot().preferences.bookmarks).toEqual([1]);
  });

  it('does not save out-of-range or fractional page references', () => {
    const { storage } = memoryStorage();
    const store = new ReadingStore(storage);
    for (const page of [0, 605, -1, 1.2, NaN, Infinity]) {
      store.setLastPage(page); store.toggleBookmark(page);
    }
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('filters invalid persisted values and duplicate bookmarks', () => {
    expect(decodePreferences(JSON.stringify({ version: 1, appearance: 'unknown', lastPage: 605,
      bookmarks: [604, 2, 2, 0, '3', 3.5, null, 605] }))).toEqual({
      version: 1, appearance: 'beige', lastPage: null, bookmarks: [2, 604],
    });
    for (const raw of ['{broken', 'null', '[]', '{"version":2}', '"text"']) {
      expect(decodePreferences(raw).lastPage).toBeNull();
      expect(decodePreferences(raw).bookmarks).toEqual([]);
    }
  });

  it('never overwrites saved data when the initial storage read fails', () => {
    const { storage, values } = memoryStorage();
    values.set(PREFERENCES_KEY, JSON.stringify({ version: 1, appearance: 'white', lastPage: 42, bookmarks: [42] }));
    jest.mocked(storage.getItem).mockImplementationOnce(() => { throw new Error('storage unavailable'); });
    const store = new ReadingStore(storage);
    expect(store.getSnapshot().error).toBe('load');
    store.setLastPage(1); store.toggleBookmark(1); store.setAppearance('dark');
    expect(storage.setItem).not.toHaveBeenCalled();
    store.retry();
    expect(store.getSnapshot()).toMatchObject({ error: null, preferences: { lastPage: 42, bookmarks: [42], appearance: 'white' } });
  });

  it('reports a failed save and retries the complete latest state', () => {
    const { storage } = memoryStorage();
    const store = new ReadingStore(storage);
    store.setLastPage(22);
    jest.mocked(storage.setItem).mockImplementationOnce(() => { throw new Error('disk full'); });
    store.toggleBookmark(22);
    expect(store.getSnapshot().error).toBe('save');
    expect(new ReadingStore(storage).getSnapshot().preferences.bookmarks).toEqual([]);
    store.retry();
    expect(store.getSnapshot().error).toBeNull();
    expect(new ReadingStore(storage).getSnapshot().preferences).toMatchObject({ lastPage: 22, bookmarks: [22] });
  });

  it('notifies active screens of changes and stops after unsubscribe', () => {
    const { storage } = memoryStorage();
    const store = new ReadingStore(storage);
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);
    store.setAppearance('white');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.setLastPage(10);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
