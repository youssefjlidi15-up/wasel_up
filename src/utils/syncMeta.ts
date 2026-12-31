// Tracks whether this device holds edits the cloud has not received yet.
// Used on the next load to MERGE instead of letting the cloud copy overwrite them.
const KEY = 'wasel_sync_meta_v1';

export interface SyncMeta {
  uid: string;
  dirty: boolean;
}

export function readSyncMeta(): SyncMeta | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<SyncMeta>;
    return typeof p.uid === 'string' ? { uid: p.uid, dirty: Boolean(p.dirty) } : null;
  } catch {
    return null;
  }
}

export function writeSyncMeta(meta: SyncMeta | null): void {
  try {
    if (meta) localStorage.setItem(KEY, JSON.stringify(meta));
    else localStorage.removeItem(KEY);
  } catch {
    // Ignore storage errors
  }
}
