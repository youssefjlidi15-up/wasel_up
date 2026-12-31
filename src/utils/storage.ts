import { AppState } from '../types';

const STORAGE_KEY = 'iltizem_app_v2';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateOffsetKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getTodayKey(d);
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

// A damaged or hand-edited save must never crash the app on startup.
function isUsableState(v: unknown): v is AppState {
  if (!isObj(v) || !isObj(v.user)) return false;
  if (!Array.isArray(v.habits)) return false;
  if (!v.habits.every((h) => isObj(h) && typeof h.id === 'string' && isObj(h.history ?? {}))) return false;
  if (v.dailyNotes !== undefined && !isObj(v.dailyNotes)) return false;
  if (v.sleepLogs !== undefined && !isObj(v.sleepLogs)) return false;
  if (v.completedWorkoutIds !== undefined && !Array.isArray(v.completedWorkoutIds)) return false;
  if (v.workoutLogs !== undefined && !Array.isArray(v.workoutLogs)) return false;
  if (v.lang !== 'ar' && v.lang !== 'en' && v.lang !== 'fr') return false;
  return true;
}

function keepCorruptCopy(raw: string) {
  try {
    localStorage.setItem(STORAGE_KEY + '_corrupt', raw);
  } catch {
    // ignore
  }
}

export function loadAppState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isUsableState(parsed)) return parsed;
    keepCorruptCopy(raw);
    return null;
  } catch {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) keepCorruptCopy(raw);
    } catch {
      // ignore
    }
    return null;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAppState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
