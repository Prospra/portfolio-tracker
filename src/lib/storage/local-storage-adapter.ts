import type { StorageAdapter } from "@/lib/storage/storage-adapter";

class NoopStorageAdapter implements StorageAdapter {
  getItem(key: string) {
    void key;
    return null;
  }

  setItem(key: string, value: string) {
    void key;
    void value;
  }

  removeItem(key: string) {
    void key;
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  private fallback = new NoopStorageAdapter();

  getItem(key: string) {
    if (typeof window === "undefined") {
      return this.fallback.getItem(key);
    }

    return window.localStorage.getItem(key);
  }

  setItem(key: string, value: string) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(key, value);
  }

  removeItem(key: string) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(key);
  }
}
