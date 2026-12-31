import { AppState, Habit, Lang, SleepLog } from '../types';
import { getDateOffsetKey, getTodayKey } from '../utils/storage';
import { TRANSLATIONS } from '../i18n/translations';
import { getWeekStartKey } from '../utils/notifications';

export function buildPresetHabits(lang: Lang, createdAt: string): Habit[] {
  const p = TRANSLATIONS[lang].habitPresets;
  return [
    {
      id: 'h-fajr',
      key: 'fajr',
      title: p.fajr.title,
      subtitle: p.fajr.subtitle,
      timeHint: p.fajr.timeHint,
      createdAt,
      paused: false,
      history: {},
    },
    {
      id: 'h-read',
      key: 'read',
      title: p.read.title,
      subtitle: p.read.subtitle,
      timeHint: p.read.timeHint,
      createdAt,
      paused: false,
      history: {},
    },
    {
      id: 'h-workout',
      key: 'workout',
      title: p.workout.title,
      subtitle: p.workout.subtitle,
      timeHint: p.workout.timeHint,
      createdAt,
      paused: false,
      history: {},
    },
    {
      id: 'h-study',
      key: 'study',
      title: p.study.title,
      subtitle: p.study.subtitle,
      timeHint: p.study.timeHint,
      createdAt,
      paused: false,
      history: {},
    },
    {
      id: 'h-sleep',
      key: 'sleep',
      title: p.sleep.title,
      subtitle: p.sleep.subtitle,
      timeHint: p.sleep.timeHint,
      createdAt,
      paused: false,
      history: {},
    },
  ];
}

// Deterministic realistic 27-day completion pattern (no random jitter across reloads)
function seedHistoryForHabit(habitIdx: number): Record<string, boolean> {
  const history: Record<string, boolean> = {};
  for (let d = 1; d <= 27; d++) {
    const key = getDateOffsetKey(d);
    const pattern = (d * 7 + habitIdx * 3) % 11;
    // Slight dip 2 days ago to demonstrate non-shaming streak reset cleanly if needed,
    // while keeping strong overall consistency (~74%-88%).
    if (d === 1 && habitIdx >= 2) {
      history[key] = false;
    } else if (d === 2 && habitIdx === 1) {
      history[key] = false;
    } else if (pattern === 0 || (habitIdx === 2 && pattern === 4)) {
      history[key] = false;
    } else {
      history[key] = true;
    }
  }
  return history;
}

export function createInitialState(lang: Lang = 'ar'): AppState {
  const today = getTodayKey();
  const created30Ago = getDateOffsetKey(30);
  const biweeklyAgo = getDateOffsetKey(15); // Shows bi-weekly check ready to try!
  const habits = buildPresetHabits(lang, created30Ago).map((habit, idx) => ({
    ...habit,
    history: {
      ...seedHistoryForHabit(idx),
      // Start today with 2 of 5 checked so the user is 1 tap away from the 60% "يومك محتسب ✓" threshold!
      [today]: idx === 0 || idx === 1,
    },
  }));

  return {
    lang,
    theme: 'light',
    onboardingComplete: true,
    user: {
      firstName: '',
      lastName: '',
      email: '',
      isGuest: true,
      emailVerified: false,
      fitnessLevel: 'beginner',
      hasHealthNote: false,
      xp: 420,
      bestStreak: 12,
      graceDaysUsedThisWeek: 0,
      daysActiveWithoutAccount: 8, // Triggers subtle guest nudge so user sees all 7 state messages in action
      lastLevelUpCheck: biweeklyAgo,
      soundEnabled: true,
      remindersEnabled: true,
      morningReminder: '06:30',
      eveningReminder: '21:00',
      preferredWorkoutDay: TRANSLATIONS[lang].weekdays[0],
      sevenHabitNudgeShown: false,
    },
    habits,
    dailyNotes: {
      [getDateOffsetKey(1)]: 'يوم مزدحم قليلًا، لكن قراءة صفحة واحدة قبل النوم حافظت على الإيقاع.',
      [today]: '',
    },
    sleepLogs: seedSleepLogs(),
    activeBedtimeAt: null,
    completedWorkoutIds: ['upper-a'],
    workoutLogs: [
      { date: getDateOffsetKey(6), planId: 'upper-a', durationMin: 22, xp: 50 },
      { date: getDateOffsetKey(4), planId: 'lower-a', durationMin: 20, xp: 50 },
      { date: getDateOffsetKey(2), planId: 'upper-b', durationMin: 24, xp: 55 },
      { date: getDateOffsetKey(1), planId: 'rest-1', durationMin: 30, xp: 30 },
    ],
    pausedSession: null,
    streakBrokenBannerDismissedForDate: null,
    missedDayPromptDismissed: false,
  };
}

/** Clean fresh state for brand-new visitors or account resets (no demo history). */
export function createFreshState(lang: Lang = 'ar'): AppState {
  const today = getTodayKey();
  return {
    lang,
    theme: 'light',
    onboardingComplete: false,
    user: {
      firstName: '',
      lastName: '',
      email: '',
      isGuest: true,
      emailVerified: false,
      fitnessLevel: 'beginner',
      hasHealthNote: false,
      xp: 0,
      bestStreak: 0,
      graceDaysUsedThisWeek: 0,
      daysActiveWithoutAccount: 0,
      lastLevelUpCheck: today,
      soundEnabled: true,
      remindersEnabled: true,
      morningReminder: '06:30',
      eveningReminder: '21:00',
      preferredWorkoutDay: TRANSLATIONS[lang].weekdays[0],
      sevenHabitNudgeShown: false,
    },
    habits: buildPresetHabits(lang, today),
    dailyNotes: {},
    sleepLogs: {},
    activeBedtimeAt: null,
    completedWorkoutIds: [],
    workoutLogs: [],
    pausedSession: null,
    streakBrokenBannerDismissedForDate: null,
    missedDayPromptDismissed: false,
  };
}

function seedSleepLogs(): Record<string, SleepLog> {
  const sample: Array<{ bed: string; wake: string; hrs: number }> = [
    { bed: '23:15', wake: '06:45', hrs: 7.25 },
    { bed: '23:45', wake: '06:30', hrs: 6.5 },
    { bed: '23:00', wake: '07:00', hrs: 7.75 },
    { bed: '00:15', wake: '06:30', hrs: 6.0 },
    { bed: '22:50', wake: '06:50', hrs: 7.75 },
    { bed: '23:10', wake: '07:10', hrs: 7.75 },
    { bed: '23:30', wake: '07:45', hrs: 8.0 },
    { bed: '23:20', wake: '06:35', hrs: 7.0 },
    { bed: '00:05', wake: '06:20', hrs: 6.0 },
    { bed: '22:45', wake: '06:45', hrs: 7.75 },
    { bed: '23:00', wake: '07:15', hrs: 8.0 },
    { bed: '23:15', wake: '06:45', hrs: 7.25 },
    { bed: '22:55', wake: '07:10', hrs: 8.0 },
  ];
  const logs: Record<string, SleepLog> = {};
  sample.forEach((entry, idx) => {
    const daysAgo = sample.length - idx;
    const key = getDateOffsetKey(daysAgo);
    logs[key] = {
      date: key,
      bedtimeHHMM: entry.bed,
      wakeHHMM: entry.wake,
      latencyMin: 15,
      durationHours: entry.hrs,
    };
  });
  return logs;
}

/** Pauses a habit from `todayKey` on (earlier days are untouched). */
export function pauseHabit(h: Habit, todayKey: string): Habit {
  const pauses = (h.pauses ?? []).filter((p) => p.to !== null);
  return { ...h, paused: true, pauses: [...pauses, { from: todayKey, to: null }] };
}

/** Resumes a habit: closes its open pause period at `todayKey` (exclusive). */
export function resumeHabit(h: Habit, todayKey: string): Habit {
  const pauses = (h.pauses ?? []).map((p) => (p.to === null ? { ...p, to: todayKey } : p));
  return { ...h, paused: false, pauses };
}

function isPausedOn(h: Habit, dateKey: string, includePaused: boolean): boolean {
  if (h.pauses && h.pauses.length > 0) {
    // Dated pause periods decide, whatever the caller asks for.
    return h.pauses.some((p) => dateKey >= p.from && (p.to === null || dateKey < p.to));
  }
  // Legacy habits paused before pause periods existed.
  return !includePaused && h.paused;
}

/** Habits eligible on a given date: created on/before it, and not paused on that date. */
export function getEligibleHabitsForDate(habits: Habit[], dateKey: string, includePaused = false): Habit[] {
  return habits.filter((h) => {
    if (h.createdAt > dateKey) return false;
    if (isPausedOn(h, dateKey, includePaused)) return false;
    return true;
  });
}

export function getDayStats(habits: Habit[], dateKey: string, includePaused = false) {
  const eligible = getEligibleHabitsForDate(habits, dateKey, includePaused);
  const total = eligible.length;
  const done = eligible.filter((h) => Boolean(h.history[dateKey])).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const qualified = total > 0 && pct >= 60;
  return { done, total, pct, qualified };
}

export function getHabitRate(habit: Habit, days = 27): number {
  let possible = 0;
  let completed = 0;
  for (let i = 0; i < days; i++) {
    const key = getDateOffsetKey(i);
    if (key < habit.createdAt) continue;
    // Start counting obligations from the day AFTER creation (Day 0 only counts if completed)
    if (key === habit.createdAt && !habit.history[key]) continue;
    possible++;
    if (habit.history[key]) completed++;
  }
  return possible === 0 ? 0 : Math.round((completed / possible) * 100);
}

/**
 * Checks if the user actually missed the 2 most recent STRICTLY PAST occurrences
 * of their preferred workout weekday — and only after the workout habit's creation day.
 */
export function didMissPreferredWorkoutTwice(
  habits: Habit[],
  workoutLogs: { date: string }[],
  preferredWorkoutDay: string,
  weekdaysByLang: string[][]
): boolean {
  const workoutHabit = habits.find((h) => h.key === 'workout' && !h.paused);
  if (!workoutHabit) return false;

  // Match label across AR/EN/FR weekday arrays (index 0=Monday .. 6=Sunday)
  let monIdx = -1;
  for (const list of weekdaysByLang) {
    const found = list.indexOf(preferredWorkoutDay);
    if (found !== -1) {
      monIdx = found;
      break;
    }
  }
  if (monIdx === -1) return false;
  const targetJsDay = monIdx === 6 ? 0 : monIdx + 1; // Convert Mon=0..Sun=6 to JS Sun=0..Sat=6

  const loggedDates = new Set(workoutLogs.map((w) => w.date));
  const today = new Date();
  let checkedCount = 0;
  let missedCount = 0;

  // Start at d=1 (yesterday) so today and future days can NEVER count as missed
  for (let d = 1; d <= 35 && checkedCount < 2; d++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - d);
    if (date.getDay() !== targetJsDay) continue;
    const key = getTodayKey(date);
    // Only count days strictly after creation day (starts counting from the day after)
    if (key <= workoutHabit.createdAt) break;

    checkedCount++;
    const done = Boolean(workoutHabit.history[key]) || loggedDates.has(key);
    if (!done) missedCount++;
  }

  return checkedCount === 2 && missedCount === 2;
}

/** Computes real qualified days (>=60%) and completed workouts for the current calendar year. */
export function getAnnualSummaryCounts(
  habits: Habit[],
  workoutLogs: { date: string }[]
): { countedDays: number; workoutsDone: number } {
  const today = new Date();
  const yearPrefix = `${today.getFullYear()}-`;
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const daysElapsed = Math.floor((today.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));

  let countedDays = 0;
  for (let d = 0; d <= daysElapsed; d++) {
    const key = getDateOffsetKey(d);
    if (!key.startsWith(yearPrefix)) break;
    const s = getDayStats(habits, key, true);
    if (s.total > 0 && s.qualified) countedDays++;
  }

  const workoutsDone = workoutLogs.filter((w) => w.date.startsWith(yearPrefix)).length;
  return { countedDays, workoutsDone };
}

/** Calculates current streak allowing 60% daily threshold and 1 weekly grace day. */
export function calculateStreak(habits: Habit[], graceDaysUsedThisWeek: number): {
  current: number;
  isBrokenYesterday: boolean;
} {
  const todayKey = getTodayKey();
  const todayStats = getDayStats(habits, todayKey);
  let streak = todayStats.qualified ? 1 : 0;
  let missedYesterday = false;

  // One grace day per calendar week (Mon-Sun). Past weeks always have their one day;
  // the current week has whatever the user has not already spent.
  const currentWeek = getWeekStartKey();
  const graceLeft = new Map<string, number>();
  const takeGrace = (date: Date): boolean => {
    const week = getWeekStartKey(date);
    if (!graceLeft.has(week)) {
      graceLeft.set(week, week === currentWeek ? Math.max(0, 1 - graceDaysUsedThisWeek) : 1);
    }
    const left = graceLeft.get(week) ?? 0;
    if (left <= 0) return false;
    graceLeft.set(week, left - 1);
    return true;
  };

  for (let d = 1; d <= 800; d++) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    const key = getTodayKey(date);
    const stats = getDayStats(habits, key, true);
    if (stats.total === 0) break;
    if (stats.qualified) {
      streak++;
    } else if (takeGrace(date)) {
      streak++;
    } else {
      if (d === 1) missedYesterday = true;
      break;
    }
  }

  return {
    current: streak,
    isBrokenYesterday: missedYesterday && !todayStats.qualified,
  };
}

export function formatShortDate(dateKey: string, lang: Lang): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString(lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-FR' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(dateKey: string, lang: Lang): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString(lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-FR' : 'en-US', {
    weekday: 'short',
  });
}
