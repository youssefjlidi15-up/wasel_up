import { AppState, Habit } from '../types';

const nonEmpty = (v: unknown) => typeof v === 'string' && v.trim() !== '';

function mergeHistory(a: Record<string, boolean>, b: Record<string, boolean>) {
  // A day done on either side stays done.
  const out: Record<string, boolean> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Boolean(out[k]) || Boolean(v);
  return out;
}

function mergeMaps<T>(remote: Record<string, T>, local: Record<string, T>, preferLocal: boolean, keep: (v: T) => boolean) {
  const out: Record<string, T> = {};
  const [first, second] = preferLocal ? [remote, local] : [local, remote];
  for (const [k, v] of Object.entries(first)) if (keep(v)) out[k] = v;
  for (const [k, v] of Object.entries(second)) if (keep(v)) out[k] = v;
  return out;
}

/** True when a guest/local state holds anything worth carrying into an account. */
export function hasMeaningfulData(s: AppState): boolean {
  return (
    s.habits.some((h) => Object.values(h.history).some(Boolean)) ||
    Object.values(s.dailyNotes || {}).some(nonEmpty) ||
    Object.keys(s.sleepLogs || {}).length > 0 ||
    s.workoutLogs.length > 0
  );
}

/**
 * Merges the cloud copy (`remote`) with what this device holds (`local`).
 * Nothing is dropped: habits are matched by id, completion days are unioned,
 * logs are unioned. `preferLocal` decides who wins on a plain field conflict
 * (titles, a note for the same day...).
 */
export function mergeStates(
  remote: Partial<AppState>,
  local: AppState,
  preferLocal: boolean
): Partial<AppState> {
  const remoteHabits = remote.habits ?? [];
  const byId = new Map(remoteHabits.map((h) => [h.id, h]));
  const habits: Habit[] = remoteHabits.map((rh) => {
    const lh = local.habits.find((h) => h.id === rh.id);
    if (!lh) return rh;
    const base = preferLocal ? { ...rh, ...lh } : { ...lh, ...rh };
    return { ...base, history: mergeHistory(rh.history || {}, lh.history || {}) };
  });
  for (const lh of local.habits) if (!byId.has(lh.id)) habits.push(lh);

  const seen = new Set<string>();
  const workoutLogs = [...(remote.workoutLogs ?? []), ...local.workoutLogs]
    .filter((w) => {
      const k = `${w.date}|${w.planId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    ...remote,
    habits,
    dailyNotes: mergeMaps(remote.dailyNotes ?? {}, local.dailyNotes ?? {}, preferLocal, nonEmpty),
    sleepLogs: mergeMaps(remote.sleepLogs ?? {}, local.sleepLogs ?? {}, preferLocal, () => true),
    workoutLogs,
    completedWorkoutIds: Array.from(
      new Set([...(remote.completedWorkoutIds ?? []), ...local.completedWorkoutIds])
    ),
    activeBedtimeAt: remote.activeBedtimeAt ?? local.activeBedtimeAt ?? null,
    pausedSession: preferLocal ? local.pausedSession ?? remote.pausedSession ?? null : remote.pausedSession ?? local.pausedSession ?? null,
    user: remote.user
      ? {
          ...remote.user,
          xp: Math.max(remote.user.xp ?? 0, local.user.xp),
          bestStreak: Math.max(remote.user.bestStreak ?? 0, local.user.bestStreak),
        }
      : undefined,
  } as Partial<AppState>;
}
