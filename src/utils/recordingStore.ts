// Voice takes live ONLY on this device (IndexedDB). They are never uploaded:
// not to Firestore, not anywhere. If IndexedDB is unavailable (some private modes)
// takes are kept in memory for the current session so the feature still works.
export interface TakeRatings {
  fluency?: number; // 1..5, the user's own rating
  clarity?: number;
  confidence?: number;
  presence?: number; // video only: eye contact and posture
}

export interface SpeakingTake {
  kind?: 'audio' | 'video'; // missing on takes saved before video existed = audio
  /** The user's own notes after listening back. */
  note?: string;
  ratings?: TakeRatings;
  /** What the user chose to work on next time. */
  focus?: string[];
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: number; // epoch ms
  topicId: string;
  topicText: string; // in the language the topic was shown
  durationSec: number;
  mime: string;
  blob: Blob;
}

const DB_NAME = 'wasel-speaking';
const STORE = 'takes';
const memory = new Map<string, SpeakingTake>();

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function tx<T>(db: IDBDatabase, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

/** True when takes survive a reload (IndexedDB works). */
export async function isPersistent(): Promise<boolean> {
  return (await openDb()) !== null;
}

/** Asks the browser not to evict our takes under storage pressure (best effort). */
export async function requestPersistence(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // Not supported: fine
  }
}

export async function saveTake(take: SpeakingTake): Promise<'disk' | 'memory'> {
  const db = await openDb();
  if (db) {
    try {
      await tx(db, 'readwrite', (s) => s.put(take));
      return 'disk';
    } catch {
      // Quota or transaction failure: keep it for this session at least
    }
  }
  memory.set(take.id, take);
  return 'memory';
}

/** Saves the user's notes/ratings on an existing take. */
export async function updateTake(id: string, patch: Partial<Pick<SpeakingTake, 'note' | 'ratings' | 'focus'>>): Promise<void> {
  const mem = memory.get(id);
  if (mem) {
    memory.set(id, { ...mem, ...patch });
    return;
  }
  const db = await openDb();
  if (!db) return;
  try {
    const current = await tx(db, 'readonly', (s) => s.get(id) as IDBRequest<SpeakingTake | undefined>);
    if (!current) return;
    await tx(db, 'readwrite', (s) => s.put({ ...current, ...patch }));
  } catch {
    // Ignore: the take itself is already saved
  }
}

export async function listTakes(): Promise<SpeakingTake[]> {
  const db = await openDb();
  let disk: SpeakingTake[] = [];
  if (db) {
    try {
      disk = await tx(db, 'readonly', (s) => s.getAll() as IDBRequest<SpeakingTake[]>);
    } catch {
      disk = [];
    }
  }
  return [...disk, ...memory.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteTake(id: string): Promise<void> {
  memory.delete(id);
  const db = await openDb();
  if (db) {
    try {
      await tx(db, 'readwrite', (s) => s.delete(id));
    } catch {
      // Ignore
    }
  }
}

export async function clearTakes(): Promise<void> {
  memory.clear();
  const db = await openDb();
  if (db) {
    try {
      await tx(db, 'readwrite', (s) => s.clear());
    } catch {
      // Ignore
    }
  }
}
