import React, { useEffect, useMemo, useState } from 'react';
import { BedDouble, Check, Clock, Moon, Sunrise, X } from 'lucide-react';
import { Lang, SleepLog } from '../types';
import { formatShortDate } from '../data/seed';
import { getDateOffsetKey, getTodayKey } from '../utils/storage';

interface SleepTrackerModalProps {
  open: boolean;
  lang: Lang;
  sleepLogs: Record<string, SleepLog>;
  activeBedtimeAt: number | null;
  onClose: () => void;
  onStartBedtime: () => void;
  onCancelBedtime: () => void;
  onFinishBedtime: () => void;
  onSaveManualSleep: (log: SleepLog) => void;
}

const SLEEP_LATENCY_MIN = 15;

const COPY: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    avgLabel: string;
    lastNightLabel: string;
    targetLabel: string;
    curveTitle: string;
    targetLine: string;
    liveMode: string;
    manualMode: string;
    inBedBtn: string;
    inBedHint: string;
    sleepingNowTitle: string;
    bedAtLabel: string;
    onsetAtLabel: string;
    netSoFarLabel: string;
    wakeBtn: string;
    cancelSession: string;
    manualTimesLabel: string;
    bedTimeField: string;
    wakeTimeField: string;
    netComputedLabel: string;
    saveSleepBtn: string;
    hoursShort: string;
    minsShort: string;
    scienceNote: string;
    savedFeedback: string;
    noLogYet: string;
  }
> = {
  ar: {
    title: 'تتبّع النوم وساعاته',
    subtitle: 'تبدأ الحسبة تلقائيًا بعد 15 دقيقة من الاستلقاء على السرير.',
    avgLabel: 'متوسط النوم',
    lastNightLabel: 'آخر تسجيل',
    targetLabel: 'النطاق الصحي',
    curveTitle: 'منحنى متوسط ساعات النوم (آخر 14 يومًا)',
    targetLine: 'هدف 7.5 س',
    liveMode: 'الاستلقاء / الاستيقاظ',
    manualMode: 'تسجيل يدوي',
    inBedBtn: 'دخلتُ إلى السرير الآن',
    inBedHint: 'اضغط عند الاستلقاء. سنضيف 15 دقيقة تلقائيًا لبداية النوم ثم نبدأ العد.',
    sleepingNowTitle: 'جلسة نوم قيد التسجيل',
    bedAtLabel: 'وقت الاستلقاء',
    onsetAtLabel: 'بداية النوم (+15 د)',
    netSoFarLabel: 'النوم الصافي حتى الآن',
    wakeBtn: 'استيقظتُ الآن — احسب نومي',
    cancelSession: 'إلغاء التسجيل الحالي',
    manualTimesLabel: 'أدخل وقت الدخول إلى السرير ووقت الاستيقاظ (تُخصم 15 دقيقة تلقائيًا):',
    bedTimeField: 'وقت الدخول إلى السرير',
    wakeTimeField: 'وقت الاستيقاظ',
    netComputedLabel: 'صافي ساعات النوم',
    saveSleepBtn: 'حفظ وتحديد عادة النوم',
    hoursShort: 'س',
    minsShort: 'د',
    scienceNote: 'المتوسط الطبيعي للدخول في النوم نحو 15 دقيقة، ويحتاج الشباب (18–25) بين 7 و9 ساعات يوميًا (NSF / WHO).',
    savedFeedback: 'تم حفظ ساعات نومك وتحديد العادة.',
    noLogYet: '—',
  },
  en: {
    title: 'Sleep Duration Tracker',
    subtitle: 'Counting automatically starts 15 minutes after you lie down in bed.',
    avgLabel: 'Average sleep',
    lastNightLabel: 'Last logged',
    targetLabel: 'Healthy range',
    curveTitle: 'Sleep Duration Curve (Last 14 Days)',
    targetLine: '7.5h goal',
    liveMode: 'Bed / Wake Button',
    manualMode: 'Manual Entry',
    inBedBtn: 'I’m in bed now',
    inBedHint: 'Tap when you lie down. We add 15 min sleep-onset latency before counting.',
    sleepingNowTitle: 'Sleep session active',
    bedAtLabel: 'In bed at',
    onsetAtLabel: 'Sleep onset (+15m)',
    netSoFarLabel: 'Net sleep so far',
    wakeBtn: 'I’m awake — calculate sleep',
    cancelSession: 'Cancel active session',
    manualTimesLabel: 'Enter bedtime and wake time (15 min latency is automatically subtracted):',
    bedTimeField: 'Bedtime',
    wakeTimeField: 'Wake time',
    netComputedLabel: 'Net sleep duration',
    saveSleepBtn: 'Save & check Sleep habit',
    hoursShort: 'h',
    minsShort: 'm',
    scienceNote: 'Typical sleep-onset latency is ~15 min. Young adults (18–25) generally need 7–9 hours (NSF / WHO).',
    savedFeedback: 'Sleep logged and habit checked.',
    noLogYet: '—',
  },
  fr: {
    title: 'Suivi du sommeil',
    subtitle: 'Le calcul démarre automatiquement 15 minutes après s’être couché.',
    avgLabel: 'Moyenne',
    lastNightLabel: 'Dernière nuit',
    targetLabel: 'Plage saine',
    curveTitle: 'Courbe du sommeil (14 derniers jours)',
    targetLine: 'Obj. 7,5 h',
    liveMode: 'Coucher / Réveil',
    manualMode: 'Saisie manuelle',
    inBedBtn: 'Je suis au lit',
    inBedHint: 'Appuyez en vous couchant. 15 min sont ajoutées avant le décompte.',
    sleepingNowTitle: 'Session en cours',
    bedAtLabel: 'Couché à',
    onsetAtLabel: 'Endormissement (+15m)',
    netSoFarLabel: 'Sommeil net écoulé',
    wakeBtn: 'Je suis réveillé — calculer',
    cancelSession: 'Annuler la session',
    manualTimesLabel: 'Entrez l’heure du coucher et du réveil (15 min déduites automatiquement) :',
    bedTimeField: 'Coucher',
    wakeTimeField: 'Réveil',
    netComputedLabel: 'Durée nette',
    saveSleepBtn: 'Enregistrer et valider',
    hoursShort: 'h',
    minsShort: 'm',
    scienceNote: 'Le délai d’endormissement moyen est ~15 min ; recommandé : 7–9 h/nuit (NSF / OMS).',
    savedFeedback: 'Sommeil enregistré et habitude validée.',
    noLogYet: '—',
  },
};

function formatHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function formatDuration(hours: number, hLabel: string, mLabel: string): string {
  const totalMin = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (m === 0) return `${h} ${hLabel}`;
  return `${h} ${hLabel} ${m} ${mLabel}`;
}

function computeNetHoursFromHHMM(bedHHMM: string, wakeHHMM: string): number {
  const [bh, bm] = bedHHMM.split(':').map(Number);
  const [wh, wm] = wakeHHMM.split(':').map(Number);
  if (Number.isNaN(bh) || Number.isNaN(bm) || Number.isNaN(wh) || Number.isNaN(wm)) return 0;
  const bedMin = bh * 60 + bm;
  let wakeMin = wh * 60 + wm;
  if (wakeMin <= bedMin) wakeMin += 24 * 60;
  const netMin = Math.max(0, wakeMin - bedMin - SLEEP_LATENCY_MIN);
  return Math.round((netMin / 60) * 100) / 100;
}

/** Build smooth cubic bezier SVG path through data points */
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const SleepTrackerModal: React.FC<SleepTrackerModalProps> = ({
  open,
  lang,
  sleepLogs,
  activeBedtimeAt,
  onClose,
  onStartBedtime,
  onCancelBedtime,
  onFinishBedtime,
  onSaveManualSleep,
}) => {
  const copy = COPY[lang];
  const todayKey = getTodayKey();

  const [mode, setMode] = useState<'live' | 'manual'>(activeBedtimeAt ? 'live' : 'live');
  const [bedInput, setBedInput] = useState(sleepLogs[todayKey]?.bedtimeHHMM || '23:15');
  const [wakeInput, setWakeInput] = useState(sleepLogs[todayKey]?.wakeHHMM || '06:45');
  const [selectedKey, setSelectedKey] = useState<string>(todayKey);
  const [nowTick, setNowTick] = useState(Date.now());
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!open || !activeBedtimeAt) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [open, activeBedtimeAt]);

  useEffect(() => {
    if (open) {
      setJustSaved(false);
      if (activeBedtimeAt) setMode('live');
    }
  }, [open, activeBedtimeAt]);

  // Last 14 days series
  const series = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const key = getDateOffsetKey(13 - i);
      return { key, log: sleepLogs[key] || null };
    });
  }, [sleepLogs]);

  const loggedSeries = series.filter((s) => s.log !== null);
  const avgHours = useMemo(() => {
    if (loggedSeries.length === 0) return 0;
    const sum = loggedSeries.reduce((acc, s) => acc + (s.log?.durationHours || 0), 0);
    return Math.round((sum / loggedSeries.length) * 10) / 10;
  }, [loggedSeries]);

  const latestLog = loggedSeries.length > 0 ? loggedSeries[loggedSeries.length - 1].log : null;

  // Chart geometry
  const W = 440;
  const H = 148;
  const padX = 18;
  const padTop = 18;
  const padBottom = 20;
  const minH = 4;
  const maxH = 10;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const yForHours = (hrs: number) => {
    const clamped = Math.max(minH, Math.min(maxH, hrs));
    return padTop + ((maxH - clamped) / (maxH - minH)) * plotH;
  };

  const plotPoints = useMemo(() => {
    const pts: Array<{ key: string; x: number; y: number; log: SleepLog }> = [];
    series.forEach((item, idx) => {
      if (!item.log) return;
      const x = padX + (idx / (series.length - 1)) * plotW;
      const y = yForHours(item.log.durationHours);
      pts.push({ key: item.key, x, y, log: item.log });
    });
    return pts;
  }, [series, plotW]);

  const linePath = buildSmoothPath(plotPoints);
  const areaPath =
    plotPoints.length > 1
      ? `${linePath} L ${plotPoints[plotPoints.length - 1].x} ${H - padBottom} L ${plotPoints[0].x} ${H - padBottom} Z`
      : '';
  const targetY = yForHours(7.5);

  const selectedEntry =
    plotPoints.find((p) => p.key === selectedKey) || plotPoints[plotPoints.length - 1] || null;

  if (!open) return null;

  const manualHours = computeNetHoursFromHHMM(bedInput, wakeInput);

  // Live session calculations
  const bedDate = activeBedtimeAt ? new Date(activeBedtimeAt) : null;
  const onsetDate = activeBedtimeAt ? new Date(activeBedtimeAt + SLEEP_LATENCY_MIN * 60000) : null;
  const netLiveHours = activeBedtimeAt
    ? Math.max(0, (nowTick - (activeBedtimeAt + SLEEP_LATENCY_MIN * 60000)) / 3600000)
    : 0;

  const handleManualSave = () => {
    const log: SleepLog = {
      date: todayKey,
      bedtimeHHMM: bedInput,
      wakeHHMM: wakeInput,
      latencyMin: SLEEP_LATENCY_MIN,
      durationHours: manualHours,
    };
    onSaveManualSleep(log);
    setSelectedKey(todayKey);
    setJustSaved(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-sheet-slide relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line-hairline)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--ink-primary)] sm:text-lg">
                {copy.title}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--ink-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* 3 Compact KPI Stats */}
          <div className="grid grid-cols-3 divide-x divide-[var(--line-hairline)] rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] py-3.5 rtl:divide-x-reverse">
            <div className="px-2 text-center">
              <p className="font-mono text-lg font-bold tabular-nums text-[var(--accent)] sm:text-xl">
                {avgHours > 0 ? `${avgHours} ${copy.hoursShort}` : copy.noLogYet}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)] sm:text-[11px]">{copy.avgLabel}</p>
            </div>
            <div className="px-2 text-center">
              <p className="font-mono text-lg font-bold tabular-nums text-[var(--ink-primary)] sm:text-xl">
                {latestLog
                  ? formatDuration(latestLog.durationHours, copy.hoursShort, copy.minsShort)
                  : copy.noLogYet}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)] sm:text-[11px]">
                {copy.lastNightLabel}
              </p>
            </div>
            <div className="px-2 text-center">
              <p className="font-mono text-lg font-bold tabular-nums text-[var(--ink-primary)] sm:text-xl">
                7–9 {copy.hoursShort}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)] sm:text-[11px]">
                {copy.targetLabel}
              </p>
            </div>
          </div>

          {/* Sleep Average Curve (SVG) */}
          <section className="rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[var(--ink-primary)]">{copy.curveTitle}</h3>
              {selectedEntry && (
                <span className="font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                  {formatShortDate(selectedEntry.key, lang)} ·{' '}
                  <strong className="text-[var(--accent)]">
                    {formatDuration(selectedEntry.log.durationHours, copy.hoursShort, copy.minsShort)}
                  </strong>
                  {' '}({selectedEntry.log.bedtimeHHMM}→{selectedEntry.log.wakeHHMM})
                </span>
              )}
            </div>

            <div className="mt-3 w-full" dir="ltr">
              <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full overflow-visible">
                <defs>
                  <linearGradient id="sleepAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal subtle grid lines (6h, 8h) */}
                {[6, 8].map((h) => (
                  <g key={h}>
                    <line
                      x1={padX}
                      x2={W - padX}
                      y1={yForHours(h)}
                      y2={yForHours(h)}
                      stroke="var(--line-hairline)"
                      strokeWidth="1"
                    />
                    <text
                      x={4}
                      y={yForHours(h) + 3}
                      fontSize="9"
                      fill="var(--ink-muted)"
                      fontFamily="var(--font-mono)"
                    >
                      {h}h
                    </text>
                  </g>
                ))}

                {/* 7.5h Target Dashed Line */}
                <line
                  x1={padX}
                  x2={W - padX}
                  y1={targetY}
                  y2={targetY}
                  stroke="var(--accent)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  opacity="0.55"
                />
                <text
                  x={W - padX}
                  y={targetY - 4}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--accent)"
                  fontWeight="600"
                >
                  {copy.targetLine}
                </text>

                {/* Area + Smooth Curve */}
                {areaPath && <path d={areaPath} fill="url(#sleepAreaGrad)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}

                {/* Interactive Data Points */}
                {plotPoints.map((pt) => {
                  const active = selectedEntry?.key === pt.key;
                  return (
                    <g
                      key={pt.key}
                      onClick={() => setSelectedKey(pt.key)}
                      onMouseEnter={() => setSelectedKey(pt.key)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={active ? 5 : 3.2}
                        fill={active ? 'var(--accent)' : 'var(--bg-surface)'}
                        stroke="var(--accent)"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Mode Toggle: Live Bed/Wake vs Manual */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('live');
                setJustSaved(false);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                mode === 'live'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {copy.liveMode}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('manual');
                setJustSaved(false);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-semibold transition ${
                mode === 'manual'
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {copy.manualMode}
            </button>
          </div>

          {/* LIVE BED / WAKE MODE */}
          {mode === 'live' && (
            <div className="rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-5 space-y-4">
              {!activeBedtimeAt ? (
                <>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {copy.inBedHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setJustSaved(false);
                      onStartBedtime();
                    }}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                  >
                    <BedDouble className="h-5 w-5" />
                    {copy.inBedBtn}
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--accent)]">
                    <Moon className="h-4 w-4 animate-pulse" />
                    <span>{copy.sleepingNowTitle}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-3 text-center">
                    <div>
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--ink-primary)]">
                        {bedDate ? formatHHMM(bedDate) : '—'}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">{copy.bedAtLabel}</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--accent)]">
                        {onsetDate ? formatHHMM(onsetDate) : '—'}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
                        {copy.onsetAtLabel}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold tabular-nums text-[var(--ink-primary)]">
                        {formatDuration(netLiveHours, copy.hoursShort, copy.minsShort)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
                        {copy.netSoFarLabel}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onFinishBedtime();
                      setSelectedKey(todayKey);
                      setJustSaved(true);
                    }}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                  >
                    <Sunrise className="h-5 w-5" />
                    {copy.wakeBtn}
                  </button>

                  <button
                    type="button"
                    onClick={onCancelBedtime}
                    className="block w-full text-center text-xs font-medium text-[var(--ink-muted)] hover:text-red-600 dark:hover:text-red-400"
                  >
                    {copy.cancelSession}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MANUAL ENTRY MODE */}
          {mode === 'manual' && (
            <div className="rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-5 space-y-4">
              <p className="text-xs text-[var(--ink-secondary)]">{copy.manualTimesLabel}</p>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                    <BedDouble className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {copy.bedTimeField}
                  </span>
                  <input
                    type="time"
                    value={bedInput}
                    onChange={(e) => {
                      setBedInput(e.target.value);
                      setJustSaved(false);
                    }}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                    <Sunrise className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    {copy.wakeTimeField}
                  </span>
                  <input
                    type="time"
                    value={wakeInput}
                    onChange={(e) => {
                      setWakeInput(e.target.value);
                      setJustSaved(false);
                    }}
                    className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm">
                <span className="flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                  {copy.netComputedLabel} (−15 {copy.minsShort})
                </span>
                <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
                  {formatDuration(manualHours, copy.hoursShort, copy.minsShort)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleManualSave}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                <Check className="h-4 w-4" />
                {copy.saveSleepBtn}
              </button>
            </div>
          )}

          {justSaved && (
            <p className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent)]">
              {copy.savedFeedback}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">{copy.scienceNote}</p>
        </div>
      </div>
    </div>
  );
};
