const DB_NAME = "vaultx";
const DB_VERSION = 1;

export type StoreName = "meta" | "entries" | "categories" | "settings";
const STORE_NAMES: StoreName[] = ["meta", "entries", "categories", "settings"];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORE_NAMES) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

function tx<T>(store: StoreName, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    db =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = run(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result as T);
        request.onerror = () => reject(request.error);
      }),
  );
}

export function dbGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  return tx<T | undefined>(store, "readonly", s => s.get(key));
}

export function dbGetAll<T>(store: StoreName): Promise<T[]> {
  return tx<T[]>(store, "readonly", s => s.getAll());
}

export function dbPut(store: StoreName, key: string, value: unknown): Promise<unknown> {
  return tx(store, "readwrite", s => s.put(value, key));
}

export function dbDelete(store: StoreName, key: string): Promise<unknown> {
  return tx(store, "readwrite", s => s.delete(key));
}

export function dbClear(store: StoreName): Promise<unknown> {
  return tx(store, "readwrite", s => s.clear());
}
