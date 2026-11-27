import { PAGE_COUNT } from '../utils/pages';

export type Appearance = 'beige' | 'white' | 'dark';
export interface ReadingPreferences {
  version: 1;
  appearance: Appearance;
  lastPage: number | null;
  bookmarks: number[];
}
export interface PreferenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export class PreferenceStorageUnavailableError extends Error {
  constructor() {
    super('Reading preference storage is unavailable in this app runtime.');
    this.name = 'PreferenceStorageUnavailableError';
  }
}
export const PREFERENCES_KEY = 'quran.reading.v1';
const defaults = (): ReadingPreferences => ({ version: 1, appearance: 'beige', lastPage: null, bookmarks: [] });
const validPage = (value: unknown): value is number => typeof value === 'number'
  && Number.isInteger(value) && value >= 1 && value <= PAGE_COUNT;

export function decodePreferences(raw: string | null): ReadingPreferences {
  if (!raw) return defaults();
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1) return defaults();
    const stored = value as Partial<ReadingPreferences>;
    return {
      version: 1,
      appearance: ['beige', 'white', 'dark'].includes(stored.appearance ?? '') ? stored.appearance! : 'beige',
      lastPage: validPage(stored.lastPage) ? stored.lastPage : null,
      bookmarks: Array.isArray(stored.bookmarks) ? [...new Set(stored.bookmarks.filter(validPage))].sort((a, b) => a - b) : [],
    };
  } catch { return defaults(); }
}

interface Snapshot { preferences: ReadingPreferences; error: 'load' | 'save' | 'unavailable' | null }

// A small, synchronous local write completes before an action returns. This prevents
// an older page save racing a newer bookmark/theme change or a normal app close.
export class ReadingStore {
  private snapshot: Snapshot = { preferences: defaults(), error: null };
  private listeners = new Set<() => void>();
  constructor(private storage: PreferenceStorage) { this.load(); }
  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private emit(snapshot: Snapshot) {
    this.snapshot = snapshot;
    this.listeners.forEach(listener => listener());
  }
  private load() {
    try {
      this.emit({ preferences: decodePreferences(this.storage.getItem(PREFERENCES_KEY)), error: null });
    } catch (error) {
      this.emit({ ...this.snapshot, error: error instanceof PreferenceStorageUnavailableError ? 'unavailable' : 'load' });
    }
  }
  private save(preferences: ReadingPreferences) {
    // A failed read must not be followed by an overwrite of unseen saved data.
    if (this.snapshot.error === 'load' || this.snapshot.error === 'unavailable') return;
    try {
      this.storage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
      this.emit({ preferences, error: null });
    } catch { this.emit({ preferences, error: 'save' }); }
  }
  setLastPage = (page: number) => {
    if (!validPage(page) || this.snapshot.preferences.lastPage === page) return;
    this.save({ ...this.snapshot.preferences, lastPage: page });
  };
  setAppearance = (appearance: Appearance) => {
    if (!['beige', 'white', 'dark'].includes(appearance)) return;
    this.save({ ...this.snapshot.preferences, appearance });
  };
  toggleBookmark = (page: number) => {
    if (!validPage(page)) return;
    const bookmarks = this.snapshot.preferences.bookmarks.includes(page)
      ? this.snapshot.preferences.bookmarks.filter(saved => saved !== page)
      : [...this.snapshot.preferences.bookmarks, page].sort((a, b) => a - b);
    this.save({ ...this.snapshot.preferences, bookmarks });
  };
  retry = () => this.snapshot.error === 'load' || this.snapshot.error === 'unavailable'
    ? this.load() : this.save(this.snapshot.preferences);
}
