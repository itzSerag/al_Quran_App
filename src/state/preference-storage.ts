import { requireOptionalNativeModule } from 'expo';
import type { SQLiteStorage } from 'expo-sqlite/kv-store';
import { PreferenceStorage, PreferenceStorageUnavailableError } from './reading-store';

// Separate user preferences from the immutable Quran content database.
let database: SQLiteStorage | undefined;
function getDatabase(): SQLiteStorage {
  if (!database) {
    // The SQLite package requires its native module during import. Load it only
    // after probing, inside ReadingStore's guarded read, so incompatible Expo Go
    // clients can still open the reader. Keep the existing database and key.
    if (!requireOptionalNativeModule('ExpoSQLite')) throw new PreferenceStorageUnavailableError();
    const { SQLiteStorage: Storage } = require('expo-sqlite/kv-store') as typeof import('expo-sqlite/kv-store');
    database = new Storage('reading-preferences.db');
  }
  return database;
}
export const preferenceStorage: PreferenceStorage = {
  getItem: key => getDatabase().getItemSync(key),
  setItem: (key, value) => getDatabase().setItemSync(key, value),
};
