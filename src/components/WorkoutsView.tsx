import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Clock,
  Dumbbell,
  Footprints,
  Info,
  RotateCcw,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { AppState, FitnessLevel, Lang, PausedWorkoutSession, WorkoutPlanDay } from '../types';
import { Translations } from '../i18n/translations';
import { targetLabel, WARMUP_EXERCISES, WORKOUT_PLAN } from '../data/workouts';
import { playTone } from '../utils/sound';
import { getTodayKey } from '../utils/storage';
import { getWeekStartKey } from '../utils/notifications';
import { FinishInfo, WorkoutPlayer } from './WorkoutPlayer';

interface WorkoutsViewProps {
  state: AppState;
  t: Translations;
  lang: Lang;
  autoResumeTrigger: number;
  onSavePausedSession: (session: PausedWorkoutSession | null) => void;
  onCompleteWorkout: (payload: {
    planId: string;
    durationMin: number;
    xp: number;
    startedAtDate: string;
    completedSets: number;
    totalSets: number;
  }) => void;
  onRetakeTest: () => void;
  onToggleSound: () => void;
  onUpdateLevel: (level: FitnessLevel) => void;
  onBackToToday: () => void;
}

interface BravoData {
  planTitle: string;
  actualMin: number;
  completedSets: number;
  xp: number;
  startedAtDate: string;
  counted: boolean;
  notes: string[];
}

const OV: Record<
  Lang,
  {
    title: string;
    how: string;
    how1: string;
    how2: string;
    how3: string;
    warmup: string;
    main: string;
    rest: string;
    steps: string;
    start: string;
    back: string;
    repeatNoXp: string;
    totalLabel: string;
    notCounted: string;
    partialXp: string;
    repeatNote: string;
  }
> = {
  ar: {
    title: 'ماذا ستفعل في هذه الحصة',
    how: 'كيف تسير الحصة',
    how1: 'تمارين التكرارات (الضغط، القرفصاء...): أدِّ العدد بإيقاعك ثم اضغط «أنهيت الجولة». لا يوجد عدّاد يستعجلك.',
    how2: 'تمارين الثبات (البلانك): عدّاد ينتهي وحده.',
    how3: 'بين الجولات راحة بعدّاد، ويمكنك إضافة 15 ثانية أو تخطّيها.',
    warmup: 'الإحماء',
    main: 'التمارين',
    rest: 'راحة',
    steps: 'الخطوات والخطأ الشائع',
    start: 'ابدأ بالإحماء',
    back: 'رجوع',
    repeatNoXp: 'أنجزت هذه الحصة هذا الأسبوع، فإعادتها لا تضيف خبرة جديدة.',
    totalLabel: 'جولات',
    notCounted: 'لم تُحتسب عادة الرياضة لأنك أنجزت أقل من نصف الحصة.',
    partialXp: 'الخبرة محسوبة بقدر ما أنجزت من الجولات.',
    repeatNote: 'هذه الحصة سُجّلت هذا الأسبوع من قبل، فلا خبرة إضافية للإعادة.',
  },
  en: {
    title: 'What you will do in this session',
    how: 'How the session works',
    how1: 'Rep exercises (push-ups, squats…): do the target at your own pace, then tap “Set done”. No timer rushing you.',
    how2: 'Hold exercises (plank): a countdown ends by itself.',
    how3: 'Rest between sets has a countdown; add 15 seconds or skip it.',
    warmup: 'Warm-up',
    main: 'Exercises',
    rest: 'rest',
    steps: 'Steps and common mistake',
    start: 'Start with the warm-up',
    back: 'Back',
    repeatNoXp: 'You already did this session this week, so repeating it earns no new XP.',
    totalLabel: 'sets',
    notCounted: 'The Workout habit was not ticked: you did less than half of the session.',
    partialXp: 'XP is counted for the sets you completed.',
    repeatNote: 'This session was already logged this week, so no extra XP for a repeat.',
  },
  fr: {
    title: 'Ce que vous allez faire',
    how: 'Comment se déroule la séance',
    how1: 'Exercices en répétitions (pompes, squats…) : faites l’objectif à votre rythme puis touchez « Série terminée ». Aucun chrono ne vous presse.',
    how2: 'Exercices de maintien (gainage) : un compte à rebours se termine tout seul.',
    how3: 'Le repos entre séries a un chrono ; ajoutez 15 secondes ou passez-le.',
    warmup: 'Échauffement',
    main: 'Exercices',
    rest: 'repos',
    steps: 'Étapes et erreur fréquente',
    start: 'Commencer par l’échauffement',
    back: 'Retour',
    repeatNoXp: 'Vous avez déjà fait cette séance cette semaine : la refaire ne rapporte pas d’XP.',
    totalLabel: 'séries',
    notCounted: 'L’habitude Sport n’a pas été validée : moins de la moitié de la séance faite.',
    partialXp: 'L’XP est calculée sur les séries réalisées.',
    repeatNote: 'Cette séance a déjà été validée cette semaine : pas d’XP en plus.',
  },
};

export const WorkoutsView: React.FC<WorkoutsViewProps> = ({
  state,
  t,
  lang,
  autoResumeTrigger,
  onSavePausedSession,
  onCompleteWorkout,
  onRetakeTest,
  onToggleSound,
  onUpdateLevel,
  onBackToToday,
}) => {
  const isRtl = lang === 'ar';
  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const level = state.user.fitnessLevel;
  const ov = OV[lang];

  const [previewPlan, setPreviewPlan] = useState<WorkoutPlanDay | null>(null);
  const [activePlan, setActivePlan] = useState<WorkoutPlanDay | null>(null);
  const [resumeFrom, setResumeFrom] = useState<PausedWorkoutSession | null>(null);
  const [startedAtDate, setStartedAtDate] = useState(getTodayKey());
  const [bravo, setBravo] = useState<BravoData | null>(null);
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});
  const [biweeklyFeedback, setBiweeklyFeedback] = useState(false);

  // "This week" is computed from the logs, so it resets by itself every Monday.
  const weekStart = getWeekStartKey();
  const weekLogs = useMemo(() => state.workoutLogs.filter((l) => l.date >= weekStart), [state.workoutLogs, weekStart]);
  const doneIds = useMemo(() => new Set(weekLogs.map((l) => l.planId)), [weekLogs]);
  const walkLoggedToday = (planId: string) =>
    state.workoutLogs.some((l) => l.planId === planId && l.date === getTodayKey());

  const isBiweeklyDue = useMemo(() => {
    const last = new Date(state.user.lastLevelUpCheck).getTime();
    if (Number.isNaN(last)) return false;
    return (Date.now() - last) / (1000 * 60 * 60 * 24) >= 14 && !biweeklyFeedback;
  }, [state.user.lastLevelUpCheck, biweeklyFeedback]);

  const logWalk = (plan: WorkoutPlanDay) => {
    const today = getTodayKey();
    if (walkLoggedToday(plan.id)) return;
    const repeat = doneIds.has(plan.id);
    const xp = repeat ? 0 : plan.xpReward;
    onCompleteWorkout({ planId: plan.id, durationMin: plan.durationMin, xp, startedAtDate: today, completedSets: 1, totalSets: 1 });
    playTone('finish', state.user.soundEnabled);
    setBravo({
      planTitle: plan.title[lang],
      actualMin: plan.durationMin,
      completedSets: 1,
      xp,
      startedAtDate: today,
      counted: true,
      notes: repeat ? [ov.repeatNote] : [],
    });
  };

  const beginPlan = (plan: WorkoutPlanDay) => {
    setBravo(null);
    setPreviewPlan(null);
    setResumeFrom(null);
    setStartedAtDate(getTodayKey());
    setActivePlan(plan);
    onSavePausedSession(null);
    playTone('start', state.user.soundEnabled);
  };

  const resumeSavedSession = (saved: PausedWorkoutSession) => {
    const plan = WORKOUT_PLAN.find((p) => p.id === saved.planId);
    if (!plan) return;
    setBravo(null);
    setPreviewPlan(null);
    setResumeFrom(saved);
    setStartedAtDate(saved.startedAtDate);
    setActivePlan(plan);
  };

  useEffect(() => {
    if (autoResumeTrigger > 0 && state.pausedSession && !activePlan) {
      resumeSavedSession(state.pausedSession);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoResumeTrigger]);

  const handleFinish = (info: FinishInfo) => {
    const plan = activePlan;
    if (!plan) return;
    setActivePlan(null);
    setResumeFrom(null);
    onSavePausedSession(null);
    // Nothing done: don't log anything
    if (info.completedSets === 0) return;

    const ratio = info.totalSets > 0 ? Math.min(1, info.completedSets / info.totalSets) : 1;
    const repeat = doneIds.has(plan.id);
    const xp = repeat ? 0 : Math.round(plan.xpReward * ratio);
    const counted = ratio >= 0.5;
    const actualMin = Math.max(1, Math.round(info.elapsedSec / 60));
    onCompleteWorkout({
      planId: plan.id,
      durationMin: actualMin,
      xp,
      startedAtDate,
      completedSets: info.completedSets,
      totalSets: info.totalSets,
    });
    playTone('finish', state.user.soundEnabled);
    const notes: string[] = [];
    if (repeat) notes.push(ov.repeatNote);
    else if (ratio < 1) notes.push(ov.partialXp);
    if (!counted) notes.push(ov.notCounted);
    setBravo({
      planTitle: plan.title[lang],
      actualMin,
      completedSets: info.completedSets,
      xp,
      startedAtDate,
      counted,
      notes,
    });
  };

  const nextLevel: FitnessLevel = level === 'beginner' ? 'intermediate' : 'advanced';

  // ==================== BRAVO SUMMARY (Screen N) ====================
  if (bravo) {
    return (
      <div className="animate-state-rise mx-auto max-w-lg py-8">
        <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-7 text-center space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Sparkles className="h-10 w-10" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold text-[var(--ink-primary)]">{t.workouts.bravoTitle}</h1>
            <p className="text-sm font-medium text-[var(--accent)]">{bravo.planTitle}</p>
            <p className="text-sm text-[var(--ink-secondary)]">{bravo.counted ? t.workouts.bravoBody : ''}</p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--line-hairline)] rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] py-4 rtl:divide-x-reverse">
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                {bravo.actualMin}
                <span className="ms-0.5 text-xs font-medium text-[var(--ink-muted)]">{t.common.min}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.workouts.bravoMinutes}</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                {bravo.completedSets}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.workouts.bravoSets}</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
                +{bravo.xp}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{t.workouts.bravoXp}</p>
            </div>
          </div>

          {bravo.notes.map((n) => (
            <p key={n} className="rounded-2xl bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {n}
            </p>
          ))}

          <p className="text-xs font-mono text-[var(--ink-muted)]">
            {t.workouts.pausedDateNote(bravo.startedAtDate)}
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setBravo(null);
                onBackToToday();
              }}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
            >
              {t.workouts.backToToday}
              <ArrowNext className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setBravo(null)}
              className="min-h-[48px] rounded-2xl border border-[var(--line-hairline)] px-5 text-sm font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              {t.workouts.weeklyPlan}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE WORKOUT PLAYER ====================
  if (activePlan) {
    return (
      <WorkoutPlayer
        key={`${activePlan.id}-${startedAtDate}-${resumeFrom ? 'r' : 'n'}`}
        plan={activePlan}
        level={level}
        lang={lang}
        t={t}
        soundEnabled={state.user.soundEnabled}
        startedAtDate={startedAtDate}
        initial={resumeFrom}
        onToggleSound={onToggleSound}
        onPauseExit={(session) => {
          onSavePausedSession(session);
          setActivePlan(null);
          setResumeFrom(null);
        }}
        onDiscard={() => {
          onSavePausedSession(null);
          setActivePlan(null);
          setResumeFrom(null);
        }}
        onFinish={handleFinish}
      />
    );
  }

  // ==================== PRE-SESSION OVERVIEW ====================
  if (previewPlan) {
    const plan = previewPlan;
    const totalSets = plan.exercises.reduce((a, e) => a + e.sets[level], 0);
    const repeat = doneIds.has(plan.id);
    return (
      <div className="animate-state-rise mx-auto max-w-2xl space-y-5 pb-10">
        <button
          type="button"
          onClick={() => setPreviewPlan(null)}
          className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <X className="h-4 w-4" />
          {ov.back}
        </button>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-[var(--accent)]">{ov.title}</p>
          <h1 className="text-2xl font-bold text-[var(--ink-primary)]">{plan.title[lang]}</h1>
          <p className="text-sm text-[var(--ink-secondary)]">{plan.subtitle[lang]}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {t.workouts.durationLabel(plan.durationMin)}
            </span>
            <span>
              {totalSets} {ov.totalLabel}
            </span>
            <span className="flex items-center gap-1 text-[var(--accent)]">
              <Award className="h-3.5 w-3.5" />+{repeat ? 0 : plan.xpReward} {t.common.xp}
            </span>
          </div>
          {repeat && <p className="pt-1 text-xs text-[var(--ink-muted)]">{ov.repeatNoXp}</p>}
        </div>

        <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-3 text-sm font-bold text-[var(--ink-primary)]">{ov.warmup}</h2>
          <ul className="space-y-2">
            {WARMUP_EXERCISES.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-[var(--ink-primary)]">{w.name[lang]}</span>
                <span className="shrink-0 font-mono text-xs text-[var(--ink-muted)]">{targetLabel(w, level, lang)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-3 text-sm font-bold text-[var(--ink-primary)]">{ov.main}</h2>
          <ol className="space-y-3">
            {plan.exercises.map((ex, i) => (
              <li key={`${ex.id}-${i}`} className="rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)]">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)]">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[var(--ink-primary)]">{ex.name[lang]}</span>
                      <span className="block font-mono text-xs text-[var(--ink-muted)]">
                        {ex.sets[level]} × {targetLabel(ex, level, lang)} · {ov.rest} {ex.restSec}
                        {lang === 'ar' ? ' ث' : ' s'}
                      </span>
                    </span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition group-open:rotate-180" />
                  </summary>
                  <div className="space-y-2.5 border-t border-[var(--line-hairline)] px-4 py-3">
                    <p className="text-xs font-bold text-[var(--ink-primary)]">{ov.steps}</p>
                    <ol className="list-decimal space-y-1.5 ps-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {ex.steps[lang].map((s, k) => (
                        <li key={k}>{s}</li>
                      ))}
                    </ol>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      <strong className="text-[var(--ink-primary)]">⚠ </strong>
                      {ex.mistake[lang]}
                    </p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-2 text-sm font-bold text-[var(--ink-primary)]">{ov.how}</h2>
          <ul className="list-disc space-y-1.5 ps-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <li>{ov.how1}</li>
            <li>{ov.how2}</li>
            <li>{ov.how3}</li>
          </ul>
        </div>

        <button
          type="button"
          data-testid="overview-start"
          onClick={() => beginPlan(plan)}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
        >
          {ov.start}
          <ArrowNext className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // ==================== WEEKLY MAP (Screen L) ====================
  return (
    <div className="animate-state-rise space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {t.workouts.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.workouts.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs">
            <span className="text-[var(--ink-muted)]">{t.workouts.currentLevel}: </span>
            <span className="font-bold text-[var(--accent)]">{t.levels[level]}</span>
          </div>
          <button
            type="button"
            onClick={onRetakeTest}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.workouts.retakeTest}
          </button>
        </div>
      </div>

      {/* Bi-weekly level-up check */}
      {isBiweeklyDue && (
        <div className="flex flex-col gap-4 rounded-3xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-[var(--ink-primary)]">{t.workouts.biweeklyTitle}</h2>
              <p className="text-xs text-[var(--ink-secondary)]">{t.workouts.biweeklyBody}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateLevel(level);
                setBiweeklyFeedback(true);
              }}
              className="min-h-[40px] rounded-xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--ink-primary)]"
            >
              {t.workouts.biweeklyStay}
            </button>
            {level !== 'advanced' && (
              <button
                type="button"
                onClick={() => {
                  onUpdateLevel(nextLevel);
                  setBiweeklyFeedback(true);
                }}
                className="min-h-[40px] rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)]"
              >
                {t.workouts.biweeklyUp} ({t.levels[nextLevel]})
              </button>
            )}
          </div>
        </div>
      )}

      {biweeklyFeedback && (
        <p className="text-xs font-semibold text-[var(--accent)]">{t.workouts.biweeklyDone}</p>
      )}

      {/* Weekly 6-day plan grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">{t.workouts.weeklyPlan}</h2>
          <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
            {t.workouts.completedCount(doneIds.size, WORKOUT_PLAN.length)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORKOUT_PLAN.map((plan) => {
            const done = doneIds.has(plan.id);
            const isRest = plan.exercises.length === 0;
            const totalSets = plan.exercises.reduce((acc, ex) => acc + ex.sets[level], 0);
            const previewImage = plan.exercises[0]?.image;

            return (
              <article
                key={plan.id}
                className={`flex flex-col overflow-hidden rounded-3xl border bg-[var(--bg-surface)] transition ${
                  done ? 'border-[var(--accent)]/40' : 'border-[var(--line-hairline)]'
                }`}
              >
                {!isRest && previewImage && !imgErrorMap[previewImage] ? (
                  <div className="relative h-32 w-full overflow-hidden bg-[#eff2ee] dark:bg-[#1a221f]">
                    <img
                      src={previewImage}
                      alt={plan.title[lang]}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrorMap((p) => ({ ...p, [previewImage]: true }))}
                      className="h-full w-full object-cover"
                    />
                    {done && (
                      <div className="absolute end-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow">
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex h-32 w-full items-center justify-between bg-[var(--bg-canvas)] px-5">
                    <Footprints className="h-10 w-10 text-[var(--accent)] opacity-75" />
                    {done && (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[var(--ink-primary)]">
                        {plan.title[lang]}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                        {plan.subtitle[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {t.workouts.durationLabel(plan.durationMin)}
                    </span>
                    {!isRest && <span>{t.workouts.setsLabel(totalSets)}</span>}
                    <span className="flex items-center gap-1 text-[var(--accent)]">
                      <Award className="h-3.5 w-3.5" />+{plan.xpReward} {t.common.xp}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => (isRest ? logWalk(plan) : setPreviewPlan(plan))}
                    disabled={isRest && walkLoggedToday(plan.id)}
                    className={`mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition disabled:cursor-default disabled:opacity-70 ${
                      done
                        ? 'border border-[var(--line-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                        : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                    }`}
                  >
                    {isRest ? (
                      done ? t.workouts.walkCompleted : t.workouts.completeWalk
                    ) : done ? (
                      t.workouts.repeatSession
                    ) : (
                      <>
                        {t.workouts.startSession}
                        <ArrowNext className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Transparent Back Warning + Medical Disclaimer + WHO/ACSM/NHS Sources */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex items-start gap-3 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              {t.workouts.backWarningTitle}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t.workouts.backWarningBody}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <p>
              <strong className="text-[var(--ink-primary)]">{t.workouts.sourcesTitle}: </strong>
              {t.workouts.sourcesBody}
            </p>
            <p className="text-[var(--ink-muted)]">{t.workouts.medicalDisclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
