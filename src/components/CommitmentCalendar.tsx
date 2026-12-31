import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Minus,
  Star,
} from 'lucide-react';
import { Habit, Lang } from '../types';
import { formatShortDate, getDayStats } from '../data/seed';
import { getTodayKey } from '../utils/storage';

interface CommitmentCalendarProps {
  habits: Habit[];
  dailyNotes: Record<string, string>;
  lang: Lang;
}

const COPY: Record<
  Lang,
  {
    title: string;
    todayBtn: string;
    weekdays: string[];
    full: string;
    counted: string;
    partial: string;
    missed: string;
    future: string;
    prevMonth: string;
    nextMonth: string;
  }
> = {
  ar: {
    title: 'تقويم الالتزام',
    todayBtn: 'اليوم',
    weekdays: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'],
    full: 'مكتمل 100%',
    counted: 'محتسب ≥60%',
    partial: 'جزئي',
    missed: 'لم يُسجّل',
    future: 'قادم',
    prevMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
  },
  en: {
    title: 'Commitment Calendar',
    todayBtn: 'Today',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    full: '100% done',
    counted: 'Counted ≥60%',
    partial: 'Partial',
    missed: 'Unlogged',
    future: 'Upcoming',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
  },
  fr: {
    title: 'Calendrier',
    todayBtn: 'Aujourd’hui',
    weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    full: '100 %',
    counted: 'Validé ≥60 %',
    partial: 'Partiel',
    missed: 'Non coché',
    future: 'À venir',
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
  },
};

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const CommitmentCalendar: React.FC<CommitmentCalendarProps> = ({
  habits,
  dailyNotes,
  lang,
}) => {
  const isRtl = lang === 'ar';
  const copy = COPY[lang];
  const todayKey = getTodayKey();
  const now = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString(
      lang === 'ar' ? 'ar-TN' : lang === 'fr' ? 'fr-FR' : 'en-US',
      { month: 'long', year: 'numeric' }
    );
  }, [viewYear, viewMonth, lang]);

  // Build Monday-first calendar cells
  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

    const list: Array<{ day: number; key: string } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ day: d, key: toDateKey(viewYear, viewMonth, d) });
    }
    return list;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedKey(todayKey);
  };

  const selectedStats = getDayStats(habits, selectedKey, true);
  const selectedIsFuture = selectedKey > todayKey;
  const selectedNote = dailyNotes[selectedKey]?.trim();

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <h2 className="truncate text-sm font-bold text-[var(--ink-primary)]">
            {copy.title}
          </h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={goToday}
              className="me-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-soft)]"
            >
              {copy.todayBtn}
            </button>
          )}
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label={copy.prevMonth}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line-hairline)] text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <PrevIcon className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[84px] text-center text-xs font-semibold text-[var(--ink-primary)]">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label={copy.nextMonth}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line-hairline)] text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <NextIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Weekday Row */}
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {copy.weekdays.map((wd, idx) => (
          <span
            key={idx}
            className="text-[10px] font-semibold text-[var(--ink-muted)]"
          >
            {wd}
          </span>
        ))}
      </div>

      {/* Compact Day Grid */}
      <div className="mt-1.5 grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`b-${idx}`} className="h-9" />;

          const isToday = cell.key === todayKey;
          const isFuture = cell.key > todayKey;
          const isSelected = cell.key === selectedKey;
          const stats = getDayStats(habits, cell.key, true);
          const hasData = !isFuture && stats.total > 0;

          let tier: 'full' | 'counted' | 'partial' | 'missed' | 'none' = 'none';
          if (hasData) {
            if (stats.pct === 100) tier = 'full';
            else if (stats.pct >= 60) tier = 'counted';
            else if (stats.pct > 0) tier = 'partial';
            else tier = 'missed';
          }

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => setSelectedKey(cell.key)}
              title={
                hasData
                  ? `${formatShortDate(cell.key, lang)} · ${stats.done}/${stats.total} (${stats.pct}%)`
                  : formatShortDate(cell.key, lang)
              }
              className={`relative flex h-9 flex-col items-center justify-center rounded-xl border text-[11px] leading-none transition ${
                isSelected
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/35'
                  : isToday
                    ? 'border-[var(--line-strong)]'
                    : 'border-transparent hover:border-[var(--line-hairline)]'
              } ${
                tier === 'full'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : tier === 'counted'
                    ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                    : tier === 'partial'
                      ? 'bg-amber-500/12 text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)]'
              }`}
            >
              <span className="font-mono text-[10px] font-semibold tabular-nums">
                {cell.day}
              </span>
              <span className="mt-0.5 flex h-2.5 items-center justify-center">
                {tier === 'full' && (
                  <Star className="h-2.5 w-2.5 fill-current" strokeWidth={2.2} />
                )}
                {tier === 'counted' && (
                  <Check className="h-2.5 w-2.5 text-[var(--accent)]" strokeWidth={3} />
                )}
                {tier === 'partial' && (
                  <Minus className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" strokeWidth={3} />
                )}
                {tier === 'missed' && (
                  <Circle className="h-1.5 w-1.5 text-[var(--ink-muted)] opacity-45" strokeWidth={2.5} />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Readout (compact single strip) */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-canvas)] px-3 py-2 text-[11px]">
        <span className="font-semibold text-[var(--ink-primary)]">
          {formatShortDate(selectedKey, lang)}
        </span>
        {selectedIsFuture || selectedStats.total === 0 ? (
          <span className="text-[var(--ink-muted)]">{copy.future}</span>
        ) : (
          <span className="flex items-center gap-1.5 font-mono tabular-nums">
            <span className="text-[var(--ink-secondary)]">
              {selectedStats.done}/{selectedStats.total}
            </span>
            <span
              className={`font-bold ${
                selectedStats.pct >= 60
                  ? 'text-[var(--accent)]'
                  : selectedStats.pct > 0
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[var(--ink-muted)]'
              }`}
            >
              {selectedStats.pct}%
            </span>
          </span>
        )}
      </div>
      {selectedNote && (
        <p className="mt-1.5 truncate px-1 text-[11px] text-[var(--ink-muted)]">
          “{selectedNote}”
        </p>
      )}

      {/* Tiny 1-line Symbol Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[var(--line-hairline)] pt-2.5 text-[10px] text-[var(--ink-muted)]">
        <span className="flex items-center gap-1">
          <Star className="h-2.5 w-2.5 fill-[var(--accent)] text-[var(--accent)]" />
          100%
        </span>
        <span className="flex items-center gap-1">
          <Check className="h-2.5 w-2.5 text-[var(--accent)]" strokeWidth={3} />
          ≥60%
        </span>
        <span className="flex items-center gap-1">
          <Minus className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" strokeWidth={3} />
          1–59%
        </span>
        <span className="flex items-center gap-1">
          <Circle className="h-2 w-2 opacity-50" strokeWidth={2.5} />
          0%
        </span>
      </div>
    </div>
  );
};
