import { SQLiteStorage } from 'expo-sqlite/kv-store';
import { PreferenceStorage } from './reading-store';

// Separate user preferences from the immutable Quran content database.
const database = new SQLiteStorage('reading-preferences.db');
export const preferenceStorage: PreferenceStorage = {
  getItem: key => database.getItemSync(key),
  setItem: (key, value) => database.setItemSync(key, value),
};
