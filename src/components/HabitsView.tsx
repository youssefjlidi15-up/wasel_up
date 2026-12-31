import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  Pause,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AppState, Habit, HabitKey, Lang } from '../types';
import { TRANSLATIONS, Translations } from '../i18n/translations';
import {
  didMissPreferredWorkoutTwice,
  formatShortDate,
  getAnnualSummaryCounts,
  getDayStats,
  getHabitRate,
} from '../data/seed';
import { getDateOffsetKey, getTodayKey } from '../utils/storage';
import { CommitmentCalendar } from './CommitmentCalendar';

interface HabitsViewProps {
  state: AppState;
  t: Translations;
  lang: Lang;
  initialSubTab?: 'analytics' | 'manage';
  onAddHabit: (habit: { key: HabitKey; title: string; subtitle: string; timeHint: string }) => void;
  onUpdateHabit: (id: string, patch: Partial<Pick<Habit, 'title' | 'subtitle' | 'timeHint'>>) => void;
  onTogglePauseHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onChangePreferredWorkoutDay: (day: string) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  state,
  t,
  lang,
  initialSubTab = 'analytics',
  onAddHabit,
  onUpdateHabit,
  onTogglePauseHabit,
  onDeleteHabit,
  onChangePreferredWorkoutDay,
}) => {
  const [subTab, setSubTab] = useState<'analytics' | 'manage'>(initialSubTab);
  const [selectedDayKey, setSelectedDayKey] = useState<string>(getTodayKey());
  const [annualOpen, setAnnualOpen] = useState(false);
  const [dayPickerOpen, setDayPickerOpen] = useState(false);
  const [dayChangedToast, setDayChangedToast] = useState('');

  // Manage state
  const [addingOpen, setAddingOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newTime, setNewTime] = useState('');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  // 27-day series (only count days with active obligations starting the day after creation)
  const todayKey = getTodayKey();
  const days27 = Array.from({ length: 27 }, (_, i) => {
    const key = getDateOffsetKey(26 - i);
    const raw = getDayStats(state.habits, key, true);
    const eligibleCounted = state.habits.filter((h) => {
      if (key < h.createdAt) return false;
      // On creation day itself, only include in stats if user already completed it
      if (key === h.createdAt && !h.history[key]) return false;
      return true;
    }).length;
    const isStarted = raw.total > 0 && eligibleCounted > 0;
    return {
      key,
      done: raw.done,
      total: isStarted ? eligibleCounted : 0,
      pct: isStarted ? Math.round((Math.min(raw.done, eligibleCounted) / eligibleCounted) * 100) : 0,
      qualified: isStarted ? Math.round((Math.min(raw.done, eligibleCounted) / eligibleCounted) * 100) >= 60 : false,
      isBeforeStart: key < todayKey && raw.total === 0,
      isDayZeroPending: raw.total > 0 && eligibleCounted === 0,
    };
  });

  const eligibleDays27 = days27.filter((d) => d.total > 0);
  const avgMonthlyPct =
    eligibleDays27.length === 0
      ? 0
      : Math.round(eligibleDays27.reduce((sum, d) => sum + d.pct, 0) / eligibleDays27.length);
  const countedDays27 = eligibleDays27.filter((d) => d.qualified).length;
  const selectedDay = days27.find((d) => d.key === selectedDayKey) || days27[days27.length - 1];

  const missedWorkoutTwice = didMissPreferredWorkoutTwice(
    state.habits,
    state.workoutLogs,
    state.user.preferredWorkoutDay,
    [TRANSLATIONS.ar.weekdays, TRANSLATIONS.en.weekdays, TRANSLATIONS.fr.weekdays]
  );

  const annualSummary = getAnnualSummaryCounts(state.habits, state.workoutLogs);

  const activeHabits = state.habits.filter((h) => !h.paused);
  const pausedHabits = state.habits.filter((h) => h.paused);

  const habitRates = state.habits
    .map((h) => ({ habit: h, rate: getHabitRate(h, 27) }))
    .sort((a, b) => b.rate - a.rate);
  const topHabit = habitRates[0];

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddHabit({
      key: 'custom',
      title: newTitle.trim(),
      subtitle: newSub.trim() || t.common.today,
      timeHint: newTime.trim(),
    });
    setNewTitle('');
    setNewSub('');
    setNewTime('');
    setAddingOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHabit || !editingHabit.title.trim()) return;
    onUpdateHabit(editingHabit.id, {
      title: editingHabit.title.trim(),
      subtitle: editingHabit.subtitle.trim(),
      timeHint: editingHabit.timeHint.trim(),
    });
    setEditingHabit(null);
  };

  const missingSuggestions = (['speak', 'water', 'noPhone'] as const).filter(
    (k) => !state.habits.some((h) => h.key === k)
  );

  return (
    <div className="animate-state-rise space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {t.habits.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.habits.subtitle}</p>
        </div>

        {/* Segmented sub-tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setSubTab('analytics')}
            className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold transition ${
              subTab === 'analytics'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.habits.tabAnalytics}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('manage')}
            className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold transition ${
              subTab === 'manage'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.habits.tabManage}
          </button>
        </div>
      </div>

      {/* ANALYTICS TAB */}
      {subTab === 'analytics' && (
        <div className="space-y-6">
          {/* Top KPI row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">{t.habits.monthlyRate}</p>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--ink-primary)]">
                {avgMonthlyPct}%
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{t.habits.consistencyNote}</p>
            </div>
            <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">{t.habits.annualDaysCounted}</p>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">
                {countedDays27}
                <span className="ms-1 text-base font-medium text-[var(--ink-muted)]">
                  / {Math.max(eligibleDays27.length, 1)}
                </span>
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{t.today.thresholdLabel}</p>
            </div>
            <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
              <p className="text-xs font-medium text-[var(--ink-muted)]">{t.habits.graceDaysThisWeek}</p>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--ink-primary)]">
                {state.user.graceDaysUsedThisWeek}
                <span className="ms-1 text-base font-medium text-[var(--ink-muted)]">/ 1</span>
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{t.today.graceDayLabel}</p>
            </div>
          </div>

          {/* 27-day interactive bar chart */}
          <section className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
                <h2 className="text-base font-bold text-[var(--ink-primary)]">{t.habits.last27Days}</h2>
              </div>
              <p className="font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                {selectedDay
                  ? selectedDay.total === 0
                    ? `${formatShortDate(selectedDay.key, lang)} · ${
                        selectedDay.isDayZeroPending
                          ? lang === 'ar'
                            ? 'يبدأ الحساب غداً'
                            : lang === 'fr'
                              ? 'Compte dès demain'
                              : 'Counts from tomorrow'
                          : lang === 'ar'
                            ? 'قبل البدء'
                            : lang === 'fr'
                              ? 'Avant le début'
                              : 'Before start'
                      }`
                    : t.habits.dayBreakdown(
                        formatShortDate(selectedDay.key, lang),
                        selectedDay.done,
                        selectedDay.total,
                        selectedDay.pct
                      )
                  : t.habits.tapDayHint}
              </p>
            </div>

            <div className="relative mt-6 h-44 w-full">
              {/* 60% qualification dashed hairline */}
              <div
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--accent)]/50"
                style={{ bottom: '60%' }}
              >
                <span className="absolute -top-5 end-0 font-mono text-[10px] font-medium text-[var(--accent)]">
                  60%
                </span>
              </div>

              <div className="flex h-full items-end justify-between gap-[3px] sm:gap-1.5">
                {days27.map((d) => {
                  const active = selectedDayKey === d.key;
                  const notCounted = d.total === 0;
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setSelectedDayKey(d.key)}
                      onMouseEnter={() => setSelectedDayKey(d.key)}
                      className="group relative flex h-full flex-1 flex-col justify-end focus:outline-none"
                      aria-label={
                        notCounted
                          ? formatShortDate(d.key, lang)
                          : t.habits.dayBreakdown(formatShortDate(d.key, lang), d.done, d.total, d.pct)
                      }
                    >
                      <span
                        style={{ height: notCounted ? '4px' : `${Math.max(d.pct, 6)}%` }}
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          notCounted
                            ? 'bg-[var(--line-hairline)]'
                            : d.qualified
                              ? active
                                ? 'bg-[var(--accent)]'
                                : 'bg-[var(--accent)]/75 group-hover:bg-[var(--accent)]'
                              : active
                                ? 'bg-amber-500/80'
                                : 'bg-[var(--bg-subtle)] group-hover:bg-amber-500/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
              <span>{formatShortDate(days27[0].key, lang)}</span>
              <span>{t.habits.tapDayHint}</span>
              <span>{formatShortDate(days27[days27.length - 1].key, lang)}</span>
            </div>
          </section>

          {/* Per-habit % breakdown + Missed-twice day change card */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-7 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <h2 className="text-base font-bold text-[var(--ink-primary)]">{t.habits.byHabit}</h2>
              <div className="mt-4 space-y-4">
                {habitRates.map(({ habit, rate }) => (
                  <div key={habit.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-[var(--ink-primary)]">
                        {habit.title}
                        {habit.paused && (
                          <span className="ms-2 text-xs text-[var(--ink-muted)]">
                            ({t.habits.statusPaused})
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[var(--ink-primary)]">
                        {rate}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 space-y-4">
              {/* Compact Monthly Commitment Calendar */}
              <CommitmentCalendar
                habits={state.habits}
                dailyNotes={state.dailyNotes}
                lang={lang}
              />

              {/* Preferred workout day card — ONLY shows missed-twice warning when genuinely missed twice in the past */}
              <div
                className={`rounded-3xl border p-5 space-y-3 ${
                  missedWorkoutTwice
                    ? 'border-amber-500/30 bg-amber-500/10'
                    : 'border-[var(--line-hairline)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CalendarClock
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      missedWorkoutTwice
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-[var(--accent)]'
                    }`}
                  />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                      {missedWorkoutTwice
                        ? t.stateMessages.missedTwiceTitle(state.user.preferredWorkoutDay)
                        : lang === 'ar'
                          ? `يوم الحصة المفضّل: ${state.user.preferredWorkoutDay}`
                          : lang === 'fr'
                            ? `Jour de séance préféré : ${state.user.preferredWorkoutDay}`
                            : `Preferred workout day: ${state.user.preferredWorkoutDay}`}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {missedWorkoutTwice
                        ? t.stateMessages.missedTwiceBody
                        : lang === 'ar'
                          ? 'تُراقب الحصة فقط بعد مرور يومها الفعلي — يمكنك تغييره متى شئت.'
                          : lang === 'fr'
                            ? 'Le suivi commence uniquement après le passage réel de la journée.'
                            : 'Only past scheduled days are checked — adjust your day anytime.'}
                    </p>
                  </div>
                </div>

                {!dayPickerOpen ? (
                  <button
                    type="button"
                    onClick={() => setDayPickerOpen(true)}
                    className="min-h-[42px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
                  >
                    {missedWorkoutTwice ? t.stateMessages.missedTwiceCta : t.habits.changeWorkoutDay}
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {t.weekdays.map((day) => {
                      const active = state.user.preferredWorkoutDay === day;
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            onChangePreferredWorkoutDay(day);
                            setDayPickerOpen(false);
                            setDayChangedToast(t.habits.workoutDayChanged(day));
                            window.setTimeout(() => setDayChangedToast(''), 3200);
                          }}
                          className={`min-h-[38px] rounded-xl border px-2 text-xs font-semibold transition ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--line-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                )}

                {dayChangedToast && (
                  <p className="text-xs font-semibold text-[var(--accent)]">{dayChangedToast}</p>
                )}
              </div>

              {/* Annual Summary Preview (real counts only) */}
              <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAnnualOpen((v) => !v)}
                  className="flex min-h-[54px] w-full items-center justify-between px-5 py-3 text-start transition hover:bg-[var(--bg-canvas)]/60"
                >
                  <span className="text-sm font-bold text-[var(--ink-primary)]">
                    {t.habits.annualSummary}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                    {annualOpen ? t.habits.annualToggleHide : t.habits.annualToggleShow}
                    {annualOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </span>
                </button>
                {annualOpen && (
                  <div className="grid grid-cols-2 gap-3 border-t border-[var(--line-hairline)] p-5">
                    <div className="rounded-2xl bg-[var(--bg-canvas)] p-3.5">
                      <p className="text-[11px] text-[var(--ink-muted)]">{t.habits.annualDaysCounted}</p>
                      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                        {annualSummary.countedDays}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[var(--bg-canvas)] p-3.5">
                      <p className="text-[11px] text-[var(--ink-muted)]">{t.habits.annualWorkoutsDone}</p>
                      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                        {annualSummary.workoutsDone}
                      </p>
                    </div>
                    {topHabit && (
                      <div className="col-span-2 rounded-2xl bg-[var(--accent-soft)] p-3.5">
                        <p className="text-[11px] text-[var(--ink-secondary)]">{t.habits.annualTopHabit}</p>
                        <p className="mt-0.5 text-sm font-bold text-[var(--ink-primary)]">
                          {topHabit.habit.title} ·{' '}
                          <span className="font-mono tabular-nums text-[var(--accent)]">
                            {topHabit.rate}%
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* MANAGE HABITS TAB */}
      {subTab === 'manage' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[var(--ink-secondary)]">
              {t.habits.activeCount(activeHabits.length)}
            </p>
            <button
              type="button"
              onClick={() => setAddingOpen((v) => !v)}
              className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              {t.habits.addHabit}
            </button>
          </div>

          {/* Add new habit card */}
          {addingOpen && (
            <form
              onSubmit={handleSaveNew}
              className="animate-state-rise rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--ink-primary)]">{t.habits.addHabitTitle}</h2>
                <button
                  type="button"
                  onClick={() => setAddingOpen(false)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.habits.habitTitlePlaceholder}
                  className="min-h-[46px] rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="text"
                  value={newSub}
                  onChange={(e) => setNewSub(e.target.value)}
                  placeholder={t.habits.habitSubPlaceholder}
                  className="min-h-[46px] rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder={t.habits.habitTimePlaceholder}
                  className="min-h-[46px] rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <p className="text-xs text-[var(--ink-muted)]">{t.habits.createdFromNotice}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingOpen(false)}
                  className="min-h-[42px] rounded-xl border border-[var(--line-hairline)] px-4 text-sm font-medium text-[var(--ink-secondary)]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)]"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          )}

          {/* Quick preset suggestions */}
          {missingSuggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--ink-muted)]">{t.habits.suggestedHabits}:</span>
              {missingSuggestions.map((k) => {
                const preset = t.habitPresets[k];
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      onAddHabit({
                        key: k,
                        title: preset.title,
                        subtitle: preset.subtitle,
                        timeHint: preset.timeHint,
                      })
                    }
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {preset.title}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active habits list */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <ul className="divide-y divide-[var(--line-hairline)]">
              {activeHabits.map((habit) => {
                const rate = getHabitRate(habit, 27);
                return (
                  <li
                    key={habit.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--ink-primary)] sm:text-[15px]">
                        {habit.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                        {habit.subtitle} · {t.habits.sinceDate(formatShortDate(habit.createdAt, lang))} ·{' '}
                        <span className="font-mono font-semibold text-[var(--accent)]">{rate}%</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingHabit({ ...habit })}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line-hairline)] px-3 text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePauseHabit(habit.id)}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line-hairline)] px-3 text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                        title={t.habits.pauseKeepsHistory}
                      >
                        <Pause className="h-3.5 w-3.5" />
                        {t.habits.pauseHabit}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(habit)}
                        className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-500/25 px-3 text-xs font-semibold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.habits.deleteWithHistory}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Paused habits section */}
          {pausedHabits.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[var(--ink-muted)]">{t.habits.pausedSection}</h3>
              <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
                <ul className="divide-y divide-[var(--line-hairline)]">
                  {pausedHabits.map((habit) => {
                    const rate = getHabitRate(habit, 27);
                    return (
                      <li
                        key={habit.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[var(--ink-secondary)]">{habit.title}</p>
                          <p className="text-xs font-mono text-[var(--ink-muted)]">
                            {t.habits.statusPaused} · {rate}%
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onTogglePauseHabit(habit.id)}
                            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-ink)]"
                          >
                            <Play className="h-3.5 w-3.5" />
                            {t.habits.resumeHabit}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(habit)}
                            className="flex min-h-[38px] items-center justify-center rounded-xl border border-red-500/25 px-3 text-xs font-semibold text-red-600 dark:text-red-400"
                            aria-label={t.common.delete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}

          {/* Inline Edit Modal */}
          {editingHabit && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
              <form
                onSubmit={handleSaveEdit}
                className="animate-sheet-slide w-full max-w-md space-y-4 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl"
              >
                <h3 className="text-lg font-bold text-[var(--ink-primary)]">{t.habits.editHabitTitle}</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    value={editingHabit.title}
                    onChange={(e) => setEditingHabit({ ...editingHabit, title: e.target.value })}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    type="text"
                    value={editingHabit.subtitle}
                    onChange={(e) => setEditingHabit({ ...editingHabit, subtitle: e.target.value })}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    type="text"
                    value={editingHabit.timeHint}
                    onChange={(e) => setEditingHabit({ ...editingHabit, timeHint: e.target.value })}
                    placeholder={t.habits.habitTimePlaceholder}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingHabit(null)}
                    className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-hairline)] text-sm font-medium text-[var(--ink-secondary)]"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]"
                  >
                    <Check className="h-4 w-4" />
                    {t.common.save}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Delete-with-history confirmation modal */}
          {deleteTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
              <div className="animate-sheet-slide w-full max-w-md space-y-4 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">
                      {t.habits.deleteConfirmTitle}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {t.habits.deleteConfirmBody(deleteTarget.title)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePauseHabit(deleteTarget.id);
                      setDeleteTarget(null);
                    }}
                    className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-strong)] px-3 text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    {t.habits.pauseHabit}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-hairline)] px-3 text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteHabit(deleteTarget.id);
                      setDeleteTarget(null);
                    }}
                    className="min-h-[44px] flex-1 rounded-xl bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    {t.common.delete}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
