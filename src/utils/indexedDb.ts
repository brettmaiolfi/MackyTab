import { get, set, del, keys } from 'idb-keyval';

export const storage = {
  async getItem<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const value = await get<T>(key);
      return value !== undefined ? value : defaultValue;
    } catch (err) {
      console.warn(`Error reading ${key} from IndexedDB:`, err);
      return defaultValue;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await set(key, value);
    } catch (err) {
      console.error(`Error saving ${key} to IndexedDB:`, err);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await del(key);
    } catch (err) {
      console.error(`Error removing ${key} from IndexedDB:`, err);
    }
  },

  async clearAll(): Promise<void> {
    try {
      const allKeys = await keys();
      for (const k of allKeys) {
        await del(k);
      }
    } catch (err) {
      console.error('Error clearing IndexedDB:', err);
    }
  }
};
