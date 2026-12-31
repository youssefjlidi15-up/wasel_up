import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Flame,
  Mic,
  Moon,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { AppState, Habit, Lang } from '../types';
import { Translations } from '../i18n/translations';
import {
  calculateStreak,
  formatWeekdayShort,
  getDayStats,
  getEligibleHabitsForDate,
} from '../data/seed';
import { getDateOffsetKey, getTodayKey } from '../utils/storage';

interface TodayViewProps {
  state: AppState;
  t: Translations;
  lang: Lang;
  onToggleHabit: (habitId: string) => void;
  onUpdateNote: (dateKey: string, note: string) => void;
  onUseGraceDay: () => void;
  onDismissStreakBanner: () => void;
  onOpenWorkouts: () => void;
  onOpenSleepTracker: () => void;
  onOpenSpeaking: () => void;
  onOpenManageHabits: () => void;
  onOpenCreateAccount: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  t,
  lang,
  onToggleHabit,
  onUpdateNote,
  onUseGraceDay,
  onDismissStreakBanner,
  onOpenWorkouts,
  onOpenSleepTracker,
  onOpenSpeaking,
  onOpenManageHabits,
  onOpenCreateAccount,
}) => {
  const isRtl = lang === 'ar';
  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const todayKey = getTodayKey();
  const [noteOpen, setNoteOpen] = useState(Boolean(state.dailyNotes[todayKey]));

  const activeHabits = getEligibleHabitsForDate(state.habits, todayKey, false);
  const stats = getDayStats(state.habits, todayKey, false);
  const { current: currentStreak, isBrokenYesterday } = calculateStreak(
    state.habits,
    state.user.graceDaysUsedThisWeek
  );

  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? t.today.greetingMorning
      : hour < 18
        ? t.today.greetingAfternoon
        : t.today.greetingEvening;

  const formattedDate = new Date().toLocaleDateString(
    lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-FR' : 'en-US',
    { weekday: 'long', month: 'long', day: 'numeric' }
  );

  const requiredFor60 = Math.ceil(stats.total * 0.6);
  const remainingToQualify = Math.max(0, requiredFor60 - stats.done);
  const allDone = stats.total > 0 && stats.done === stats.total;
  const graceAvailable = state.user.graceDaysUsedThisWeek < 1;

  // Progress ring math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.pct / 100) * circumference;

  const last7Keys = Array.from({ length: 7 }, (_, i) => getDateOffsetKey(6 - i));

  const showStreakReset =
    isBrokenYesterday && state.streakBrokenBannerDismissedForDate !== todayKey;
  const showGuestNudge = state.user.isGuest && state.user.daysActiveWithoutAccount >= 7;
  const showEveningReminder = !stats.qualified && stats.total > 0 && remainingToQualify > 0;

  return (
    <div className="animate-state-rise space-y-6 pb-8">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--ink-muted)]">{formattedDate}</p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {state.user.firstName.trim()
              ? `${greeting}${lang === 'ar' ? '،' : ','} ${state.user.firstName.trim()}`
              : greeting}
          </h1>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
          <Award className="h-4 w-4 text-[var(--accent)]" />
          <span className="font-semibold text-[var(--ink-primary)]">{state.user.xp}</span>
          <span>{t.common.xp}</span>
        </div>
      </div>

      {/* Main 2-column desktop layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Hero Progress Card */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center gap-5">
              <div className="relative h-[126px] w-[126px] shrink-0">
                <svg viewBox="0 0 124 124" className="h-full w-full -rotate-90">
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="var(--bg-subtle)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                    {stats.pct}%
                  </span>
                  <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {t.today.dailyProgress}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-lg font-bold text-[var(--ink-primary)] font-mono tabular-nums">
                  {t.today.habitsCompleted(stats.done, stats.total)}
                </p>
                {stats.qualified ? (
                  <p className="text-sm font-semibold text-[var(--accent)]">
                    {t.today.dayQualified}
                  </p>
                ) : (
                  <p className="text-sm text-[var(--ink-secondary)]">
                    {t.today.remainingToCount(remainingToQualify)}
                  </p>
                )}
                <p className="text-xs text-[var(--ink-muted)]">{t.today.thresholdLabel}</p>
              </div>
            </div>

            {/* 3-metric inline summary */}
            <div className="mt-6 grid grid-cols-3 divide-x divide-[var(--line-hairline)] border-t border-[var(--line-hairline)] pt-5 rtl:divide-x-reverse">
              <div className="px-2 text-center first:ps-0">
                <div className="flex items-center justify-center gap-1 text-[var(--accent)]">
                  <Flame className="h-4 w-4" />
                  <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                    {currentStreak}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.today.streakLabel}</p>
              </div>

              <div className="px-2 text-center">
                <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                  {Math.max(state.user.bestStreak, currentStreak)}
                </span>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.today.bestLabel}</p>
              </div>

              <div className="px-2 text-center last:pe-0">
                <div className="flex items-center justify-center gap-1">
                  <ShieldCheck
                    className={`h-4 w-4 ${
                      graceAvailable ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                    }`}
                  />
                  <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                    {graceAvailable ? '1' : '0'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.today.graceDayLabel}</p>
              </div>
            </div>

            {/* Subtle Grace Day action */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-canvas)] px-3.5 py-2.5">
              <p className="text-xs text-[var(--ink-secondary)]">
                {graceAvailable ? t.today.graceDayAvail : t.today.graceDayUsed}
              </p>
              {graceAvailable && !stats.qualified && (
                <button
                  type="button"
                  onClick={onUseGraceDay}
                  className="shrink-0 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  {t.today.useGraceDay}
                </button>
              )}
            </div>
          </div>

          {/* All-done celebration card (Screen J) */}
          {allDone && (
            <div className="animate-state-rise rounded-3xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[var(--ink-primary)]">{t.today.allDoneTitle}</h2>
                  <p className="text-sm text-[var(--ink-secondary)]">{t.today.allDoneBody}</p>
                  <p className="pt-1 font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                    {t.today.allDoneXp(stats.total * 10)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Contextual calm state messages (no clutter, only shown when relevant) */}
          {showStreakReset && (
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t.stateMessages.streakResetTitle(Math.max(state.user.bestStreak, 12))}
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {t.stateMessages.streakResetBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onDismissStreakBanner}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-black/5"
                aria-label={t.common.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {showGuestNudge && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-start gap-3">
                <UserPlus className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    {t.stateMessages.guestNudgeTitle}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {t.stateMessages.guestNudgeBody}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCreateAccount}
                className="min-h-[40px] shrink-0 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                {t.stateMessages.createAccount}
              </button>
            </div>
          )}
        </section>

        {/* Habits checklist + Note column */}
        <section className="lg:col-span-7 space-y-4">
          {showEveningReminder && (
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-[var(--ink-secondary)]">
                {remainingToQualify === 1
                  ? t.stateMessages.eveningReminderOneLeft
                  : t.stateMessages.eveningReminderManyLeft(remainingToQualify)}
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--line-hairline)] px-5 py-4">
              <h2 className="text-base font-bold text-[var(--ink-primary)]">
                {t.common.today}
              </h2>
              <button
                type="button"
                onClick={onOpenManageHabits}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                {t.habits.tabManage}
              </button>
            </div>

            {activeHabits.length === 0 ? (
              <div className="flex flex-col items-center space-y-3 px-6 py-12 text-center">
                <p className="text-sm text-[var(--ink-secondary)]">{t.today.noActiveHabits}</p>
                <button
                  type="button"
                  onClick={onOpenManageHabits}
                  className="min-h-[44px] rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)]"
                >
                  {t.today.goManageHabits}
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--line-hairline)]">
                {activeHabits.map((habit: Habit) => {
                  const checked = Boolean(habit.history[todayKey]);
                  const isWorkout = habit.key === 'workout';
                  const isSleep = habit.key === 'sleep';
                  const todaySleep = isSleep ? state.sleepLogs?.[todayKey] : undefined;
                  const sleepActive = isSleep && Boolean(state.activeBedtimeAt);

                  const sleepSubText = sleepActive
                    ? lang === 'ar'
                      ? 'أنت في السرير الآن · اضغط عند الاستيقاظ'
                      : lang === 'fr'
                        ? 'En cours · appuyez au réveil'
                        : 'In bed now · tap when you wake'
                    : todaySleep
                      ? lang === 'ar'
                        ? `تم تسجيل ${todaySleep.durationHours.toFixed(1)} س (${todaySleep.bedtimeHHMM}→${todaySleep.wakeHHMM})`
                        : `${todaySleep.durationHours.toFixed(1)}h logged (${todaySleep.bedtimeHHMM}→${todaySleep.wakeHHMM})`
                      : lang === 'ar'
                        ? 'اضغط لتسجيل النوم والمنحنى'
                        : lang === 'fr'
                          ? 'Appuyez pour suivre le sommeil'
                          : 'Tap to log sleep & view curve';

                  const sleepBtnLabel = sleepActive
                    ? lang === 'ar'
                      ? 'استيقظت'
                      : lang === 'fr'
                        ? 'Réveil'
                        : 'Wake up'
                    : todaySleep
                      ? `${todaySleep.durationHours.toFixed(1)}${lang === 'ar' ? ' س' : 'h'}`
                      : lang === 'ar'
                        ? 'النوم'
                        : lang === 'fr'
                          ? 'Suivi'
                          : 'Track';

                  return (
                    <li
                      key={habit.id}
                      className={`group transition-colors ${
                        checked ? 'bg-[var(--accent-soft)]/35' : 'hover:bg-[var(--bg-canvas)]/70'
                      }`}
                    >
                      <div className="flex min-h-[68px] items-center gap-3.5 px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => (isSleep ? onOpenSleepTracker() : onToggleHabit(habit.id))}
                          aria-pressed={checked}
                          aria-label={habit.title}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-150 ${
                            checked
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] scale-[1.02]'
                              : sleepActive
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--line-strong)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--accent)]'
                          }`}
                        >
                          {sleepActive && !checked ? (
                            <Moon className="h-4 w-4 animate-pulse" />
                          ) : (
                            <Check className="h-5 w-5" strokeWidth={2.5} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => (isSleep ? onOpenSleepTracker() : onToggleHabit(habit.id))}
                          className="min-w-0 flex-1 text-start"
                        >
                          <div className="flex items-center gap-2">
                            <p
                              className={`text-sm font-semibold transition sm:text-[15px] ${
                                checked
                                  ? 'text-[var(--ink-muted)] line-through decoration-[var(--accent)]/60'
                                  : 'text-[var(--ink-primary)]'
                              }`}
                            >
                              {habit.title}
                            </p>
                            {isSleep && (
                              <Moon
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  sleepActive ? 'text-[var(--accent)] animate-pulse' : 'text-[var(--ink-muted)]'
                                }`}
                              />
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--ink-muted)]">
                            <span>{isSleep ? sleepSubText : habit.subtitle}</span>
                            {habit.timeHint && !isSleep && (
                              <span className="font-mono">{habit.timeHint}</span>
                            )}
                          </div>
                        </button>

                        {/* 7-day micro-dots (desktop/tablet) */}
                        <div className="hidden items-center gap-1 sm:flex" aria-label={t.today.last7Days}>
                          {last7Keys.map((dk) => {
                            const eligible = dk >= habit.createdAt;
                            const done = Boolean(habit.history[dk]);
                            return (
                              <span
                                key={dk}
                                title={`${formatWeekdayShort(dk, lang)}`}
                                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                                  !eligible
                                    ? 'bg-transparent border border-dashed border-[var(--line-hairline)]'
                                    : done
                                      ? 'bg-[var(--accent)]'
                                      : 'bg-[var(--bg-subtle)]'
                                }`}
                              />
                            );
                          })}
                        </div>

                        {isSleep && (
                          <button
                            type="button"
                            onClick={onOpenSleepTracker}
                            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                              sleepActive
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border-[var(--line-hairline)] bg-[var(--bg-surface)] text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]'
                            }`}
                          >
                            <Moon className="h-3.5 w-3.5" />
                            <span className="font-mono tabular-nums">{sleepBtnLabel}</span>
                          </button>
                        )}

                        {habit.key === 'speak' && (
                          <button
                            type="button"
                            onClick={onOpenSpeaking}
                            className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                          >
                            <Mic className="h-3.5 w-3.5" />
                            <span>{t.common.start}</span>
                          </button>
                        )}

                        {isWorkout && (
                          <button
                            type="button"
                            onClick={onOpenWorkouts}
                            className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                            title={t.today.workoutLoggedAuto}
                          >
                            <Dumbbell className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">{t.nav.workouts}</span>
                            <ArrowNext className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Entry point to the speaking practice for people who have not made it a habit yet */}
          {!state.habits.some((h) => h.key === 'speak' && !h.paused) && (
            <button
              type="button"
              onClick={onOpenSpeaking}
              className="flex w-full items-center gap-3.5 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-5 py-4 text-start transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Mic className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[var(--ink-primary)]">
                  {t.habitPresets.speak.title}
                </span>
                <span className="block text-xs text-[var(--ink-secondary)]">
                  {t.habitPresets.speak.subtitle}
                </span>
              </span>
              <ArrowNext className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </button>
          )}

          {/* Expandable daily note */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <button
              type="button"
              onClick={() => setNoteOpen((v) => !v)}
              className="flex min-h-[52px] w-full items-center justify-between px-5 py-3 text-start transition hover:bg-[var(--bg-canvas)]/60"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-[var(--ink-primary)]">
                <NotebookPen className="h-4 w-4 text-[var(--accent)]" />
                {t.today.noteLabel}
              </span>
              {noteOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--ink-muted)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
              )}
            </button>
            {noteOpen && (
              <div className="border-t border-[var(--line-hairline)] p-4">
                <textarea
                  rows={3}
                  value={state.dailyNotes[todayKey] || ''}
                  onChange={(e) => onUpdateNote(todayKey, e.target.value)}
                  placeholder={t.today.notePlaceholder}
                  className="w-full resize-none rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
