import { PreferenceStorage } from './reading-store';

export const preferenceStorage: PreferenceStorage = {
  getItem: key => typeof window === 'undefined' ? null : window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};
