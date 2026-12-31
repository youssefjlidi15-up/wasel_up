import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Dumbbell,
  Pause,
  Play,
  Plus,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FitnessLevel, Lang, PausedWorkoutSession, WorkoutExercise, WorkoutPlanDay } from '../types';
import { Translations } from '../i18n/translations';
import { targetLabel, WARMUP_EXERCISES } from '../data/workouts';
import { playTone } from '../utils/sound';

type Phase = 'warmup' | 'intro' | 'exercise' | 'rest';

export interface PlayerState {
  phase: Phase;
  exIdx: number;
  setIdx: number;
  remaining: number;
  total: number;
  completedSets: number;
  finished: boolean;
}

type Action =
  | { type: 'next'; how: 'auto' | 'done' | 'skip' }
  | { type: 'tick'; remaining: number }
  | { type: 'add'; sec: number }
  | { type: 'skipWarmup' };

const SET_SEC_ADD = 15;

function enter(
  plan: WorkoutPlanDay,
  level: FitnessLevel,
  completedSets: number,
  phase: Phase,
  exIdx: number,
  setIdx: number
): PlayerState {
  let remaining = 0;
  if (phase === 'warmup') {
    const w = WARMUP_EXERCISES[exIdx];
    remaining = w.mode === 'time' ? w.durationSec[level] : 0;
  } else if (phase === 'exercise') {
    const e = plan.exercises[exIdx];
    remaining = e.mode === 'time' ? e.durationSec[level] : 0;
  } else if (phase === 'rest') {
    remaining = plan.exercises[exIdx].restSec;
  }
  return { phase, exIdx, setIdx, remaining, total: remaining, completedSets, finished: false };
}

/** Pure state machine for a session. Skipping never counts a set as done. */
export function nextPlayerState(
  s: PlayerState,
  plan: WorkoutPlanDay,
  level: FitnessLevel,
  how: 'auto' | 'done' | 'skip'
): PlayerState {
  const exs = plan.exercises;
  switch (s.phase) {
    case 'warmup':
      return s.exIdx + 1 < WARMUP_EXERCISES.length
        ? enter(plan, level, s.completedSets, 'warmup', s.exIdx + 1, 1)
        : enter(plan, level, s.completedSets, 'intro', 0, 1);
    case 'intro':
      if (how === 'skip') {
        return s.exIdx + 1 < exs.length
          ? enter(plan, level, s.completedSets, 'intro', s.exIdx + 1, 1)
          : { ...s, finished: true };
      }
      return enter(plan, level, s.completedSets, 'exercise', s.exIdx, 1);
    case 'exercise': {
      if (how === 'skip') {
        return s.exIdx + 1 < exs.length
          ? enter(plan, level, s.completedSets, 'intro', s.exIdx + 1, 1)
          : { ...s, finished: true };
      }
      const cs = s.completedSets + 1;
      const lastSet = s.setIdx >= exs[s.exIdx].sets[level];
      const lastEx = s.exIdx >= exs.length - 1;
      if (lastSet && lastEx) return { ...s, completedSets: cs, finished: true };
      return enter(plan, level, cs, 'rest', s.exIdx, s.setIdx);
    }
    case 'rest': {
      if (s.setIdx < exs[s.exIdx].sets[level]) {
        return enter(plan, level, s.completedSets, 'exercise', s.exIdx, s.setIdx + 1);
      }
      return s.exIdx + 1 < exs.length
        ? enter(plan, level, s.completedSets, 'intro', s.exIdx + 1, 1)
        : { ...s, finished: true };
    }
  }
}

const COPY: Record<
  Lang,
  {
    getReady: string;
    target: string;
    howTo: string;
    mistake: string;
    startSet: (n: number) => string;
    repsHint: string;
    setDone: string;
    holdHint: string;
    doneEarly: string;
    skipRest: string;
    plus: string;
    nextUp: string;
    setN: (n: number, total: number) => string;
    warmupDone: string;
    perSets: (n: number) => string;
    resting: string;
    hold: string;
    pauseBtn: string;
  }
> = {
  ar: {
    getReady: 'جهّز نفسك',
    target: 'الهدف',
    howTo: 'كيف تؤدّيه',
    mistake: 'خطأ شائع',
    startSet: (n) => `ابدأ الجولة ${n}`,
    repsHint: 'أدِّ التكرارات بإيقاعك وبشكل نظيف، ثم اضغط عند الانتهاء. توقّف عندما يضيع الشكل.',
    setDone: 'أنهيت الجولة',
    holdHint: 'اثبت حتى ينتهي العدّاد.',
    doneEarly: 'أنهيت مبكرًا',
    skipRest: 'تخطّي الراحة',
    plus: `+${SET_SEC_ADD} ث`,
    nextUp: 'التالي',
    setN: (n, total) => `الجولة ${n} من ${total}`,
    warmupDone: 'أنهيت',
    perSets: (n) => `${n} جولات`,
    resting: 'استراحة',
    hold: 'ثبّت',
    pauseBtn: 'إيقاف مؤقت',
  },
  en: {
    getReady: 'Get ready',
    target: 'Target',
    howTo: 'How to do it',
    mistake: 'Common mistake',
    startSet: (n) => `Start set ${n}`,
    repsHint: 'Do the reps at your own pace with clean form, then tap when done. Stop when form breaks.',
    setDone: 'Set done',
    holdHint: 'Hold until the timer ends.',
    doneEarly: 'Done early',
    skipRest: 'Skip rest',
    plus: `+${SET_SEC_ADD} s`,
    nextUp: 'Up next',
    setN: (n, total) => `Set ${n} of ${total}`,
    warmupDone: 'Done',
    perSets: (n) => `${n} sets`,
    resting: 'Rest',
    hold: 'Hold',
    pauseBtn: 'Pause',
  },
  fr: {
    getReady: 'Préparez-vous',
    target: 'Objectif',
    howTo: 'Comment le faire',
    mistake: 'Erreur fréquente',
    startSet: (n) => `Démarrer la série ${n}`,
    repsHint: 'Faites les répétitions à votre rythme, proprement, puis touchez à la fin. Arrêtez quand la posture se dégrade.',
    setDone: 'Série terminée',
    holdHint: 'Tenez jusqu’à la fin du chrono.',
    doneEarly: 'Terminé plus tôt',
    skipRest: 'Passer le repos',
    plus: `+${SET_SEC_ADD} s`,
    nextUp: 'Ensuite',
    setN: (n, total) => `Série ${n} sur ${total}`,
    warmupDone: 'Terminé',
    perSets: (n) => `${n} séries`,
    resting: 'Repos',
    hold: 'Tenez',
    pauseBtn: 'Pause',
  },
};

export interface FinishInfo {
  completedSets: number;
  totalSets: number;
  elapsedSec: number;
}

interface WorkoutPlayerProps {
  plan: WorkoutPlanDay;
  level: FitnessLevel;
  lang: Lang;
  t: Translations;
  soundEnabled: boolean;
  startedAtDate: string;
  initial: PausedWorkoutSession | null;
  onToggleSound: () => void;
  onPauseExit: (session: PausedWorkoutSession) => void;
  onDiscard: () => void;
  onFinish: (info: FinishInfo) => void;
}

function initialState(plan: WorkoutPlanDay, level: FitnessLevel, saved: PausedWorkoutSession | null): PlayerState {
  if (saved && saved.planId === plan.id) {
    const okIdx =
      saved.phase === 'warmup'
        ? saved.exerciseIndex >= 0 && saved.exerciseIndex < WARMUP_EXERCISES.length
        : saved.exerciseIndex >= 0 && saved.exerciseIndex < plan.exercises.length;
    if (okIdx) {
      return {
        phase: saved.phase,
        exIdx: saved.exerciseIndex,
        setIdx: Math.max(1, saved.setIndex),
        remaining: Math.max(0, saved.remainingSec),
        total: Math.max(1, saved.totalSec ?? saved.remainingSec),
        completedSets: saved.completedSets,
        finished: false,
      };
    }
  }
  return enter(plan, level, 0, 'warmup', 0, 1);
}

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({
  plan,
  level,
  lang,
  t,
  soundEnabled,
  startedAtDate,
  initial,
  onToggleSound,
  onPauseExit,
  onDiscard,
  onFinish,
}) => {
  const copy = COPY[lang];
  const totalSets = useMemo(() => plan.exercises.reduce((a, e) => a + e.sets[level], 0), [plan, level]);

  const reducer = useMemo(
    () => (s: PlayerState, a: Action): PlayerState => {
      if (s.finished) return s;
      switch (a.type) {
        case 'next':
          return nextPlayerState(s, plan, level, a.how);
        case 'tick':
          return { ...s, remaining: a.remaining };
        case 'add':
          return { ...s, remaining: s.remaining + a.sec, total: s.total + a.sec };
        case 'skipWarmup':
          return enter(plan, level, s.completedSets, 'intro', 0, 1);
      }
    },
    [plan, level]
  );
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(plan, level, initial));
  const [running, setRunning] = useState(true);
  const [showExit, setShowExit] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const exercise: WorkoutExercise =
    state.phase === 'warmup' ? WARMUP_EXERCISES[state.exIdx] : plan.exercises[state.exIdx];
  const timed = state.phase === 'rest' || exercise.mode === 'time';
  const inCountdown = timed && state.phase !== 'intro';

  // ---- Deadline-based countdown: correct even if the tab is throttled or the screen locks
  const remainingRef = useRef(state.remaining);
  const deadlineRef = useRef(0);
  useEffect(() => {
    remainingRef.current = state.remaining;
  });
  useEffect(() => {
    if (!inCountdown || !running) return;
    deadlineRef.current = Date.now() + remainingRef.current * 1000;
    const id = window.setInterval(() => {
      const ms = deadlineRef.current - Date.now();
      if (ms <= 0) {
        window.clearInterval(id);
        dispatch({ type: 'next', how: 'auto' });
        return;
      }
      const rem = Math.ceil(ms / 1000);
      if (rem !== remainingRef.current) {
        remainingRef.current = rem;
        dispatch({ type: 'tick', remaining: rem });
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [inCountdown, running, state.phase, state.exIdx, state.setIdx]);

  // ---- Session clock
  const elapsedMsRef = useRef((initial?.elapsedSec ?? 0) * 1000);
  const [elapsedSec, setElapsedSec] = useState(initial?.elapsedSec ?? 0);
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const id = window.setInterval(() => {
      const n = Date.now();
      elapsedMsRef.current += n - last;
      last = n;
      setElapsedSec(Math.floor(elapsedMsRef.current / 1000));
    }, 500);
    return () => {
      window.clearInterval(id);
      elapsedMsRef.current += Date.now() - last;
    };
  }, [running]);

  // ---- Sounds
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    playTone(state.phase === 'rest' ? 'rest' : 'start', soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.exIdx, state.setIdx]);
  useEffect(() => {
    if (inCountdown && running && state.remaining >= 1 && state.remaining <= 3) playTone('tick', soundEnabled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.remaining]);

  // ---- Keep the screen on while training (best effort)
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    void navigator.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => {
      void lock?.release().catch(() => {});
    };
  }, []);

  // ---- Report the end exactly once
  const reported = useRef(false);
  useEffect(() => {
    if (state.finished && !reported.current) {
      reported.current = true;
      onFinish({ completedSets: state.completedSets, totalSets, elapsedSec: Math.round(elapsedMsRef.current / 1000) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.finished]);

  const finishNow = () => {
    if (reported.current) return;
    reported.current = true;
    onFinish({ completedSets: state.completedSets, totalSets, elapsedSec: Math.round(elapsedMsRef.current / 1000) });
  };

  const pauseAndExit = () => {
    onPauseExit({
      planId: plan.id,
      startedAtDate,
      phase: state.phase,
      exerciseIndex: state.exIdx,
      setIndex: state.setIdx,
      remainingSec: state.remaining,
      totalSec: state.total,
      elapsedSec: Math.round(elapsedMsRef.current / 1000),
      totalSets,
      completedSets: state.completedSets,
    });
  };

  const addRest = () => {
    deadlineRef.current += SET_SEC_ADD * 1000;
    dispatch({ type: 'add', sec: SET_SEC_ADD });
  };

  // ---- Derived UI values
  const setsForEx = state.phase === 'warmup' ? 1 : exercise.sets[level];
  const nextUp = (() => {
    if (state.phase !== 'rest') return '';
    if (state.setIdx < setsForEx) return `${exercise.name[lang]} · ${copy.setN(state.setIdx + 1, setsForEx)}`;
    const nx = plan.exercises[state.exIdx + 1];
    return nx ? `${nx.name[lang]} · ${copy.perSets(nx.sets[level])}` : '';
  })();

  const phaseLabel =
    state.phase === 'warmup'
      ? t.workouts.playerWarmup
      : state.phase === 'rest'
        ? t.workouts.playerRest
        : state.phase === 'intro'
          ? copy.getReady
          : t.workouts.playerMain;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progressPct = state.total > 0 ? Math.min(100, ((state.total - state.remaining) / state.total) * 100) : 0;
  const dashOffset = circumference - (progressPct / 100) * circumference;
  const mmss = `${Math.floor(elapsedSec / 60)}:${String(elapsedSec % 60).padStart(2, '0')}`;
  const showImage = !imgFailed[exercise.image];

  const Ring = (
    <div className="flex flex-col items-center">
      <div className="relative h-44 w-44" dir="ltr">
        <svg viewBox="0 0 156 156" className="h-full w-full -rotate-90">
          <circle cx="78" cy="78" r={radius} fill="none" stroke="var(--bg-subtle)" strokeWidth="10" />
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke={state.phase === 'rest' ? '#d97706' : 'var(--accent)'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span data-testid="player-remaining" className="font-mono text-5xl font-bold tabular-nums text-[var(--ink-primary)]">
            {state.remaining}
          </span>
          <span className="mt-1 text-xs font-semibold text-[var(--ink-muted)]">
            {state.phase === 'rest' ? copy.resting : copy.hold}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="animate-state-rise mx-auto max-w-2xl space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowExit(true)}
          className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <X className="h-4 w-4" />
          <span>{plan.title[lang]}</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            aria-label={soundEnabled ? t.workouts.soundOn : t.workouts.soundOff}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">{mmss}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)]">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#eff2ee] dark:bg-[#1a221f]">
          {showImage ? (
            <img
              src={exercise.image}
              alt={exercise.name[lang]}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed((p) => ({ ...p, [exercise.image]: true }))}
              className={`h-full w-full object-cover transition-opacity duration-300 ${
                state.phase === 'rest' ? 'opacity-45 grayscale' : 'opacity-100'
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[var(--accent)]">
              <Dumbbell className="h-14 w-14 opacity-40" />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-4 text-white">
            <p className="text-xs font-medium opacity-90">
              {phaseLabel} · {exercise.muscleGroup[lang]}
            </p>
            <h2 className="text-xl font-bold">{exercise.name[lang]}</h2>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
            <span>
              {state.phase === 'warmup'
                ? t.workouts.exerciseOf(state.exIdx + 1, WARMUP_EXERCISES.length)
                : t.workouts.exerciseOf(state.exIdx + 1, plan.exercises.length)}
            </span>
            <span className="font-mono tabular-nums">
              {state.phase === 'warmup'
                ? targetLabel(exercise, level, lang)
                : `${copy.setN(state.setIdx, setsForEx)} · ${targetLabel(exercise, level, lang)}`}
            </span>
          </div>

          {/* ---- INTRO: know what you are about to do ---- */}
          {state.phase === 'intro' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-center">
                <p className="text-[11px] font-semibold text-[var(--accent)]">{copy.target}</p>
                <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {copy.perSets(setsForEx)} × {targetLabel(exercise, level, lang)}
                </p>
              </div>
              <div>
                <p className="mb-2 text-xs font-bold text-[var(--ink-primary)]">{copy.howTo}</p>
                <ol className="space-y-2">
                  {exercise.steps[lang].map((step, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] font-mono text-[11px] font-bold text-[var(--ink-primary)]">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <p className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-primary)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                <span>
                  <strong>{copy.mistake}: </strong>
                  {exercise.mistake[lang]}
                </span>
              </p>
              <p className="text-center text-xs text-[var(--ink-muted)]">
                {exercise.mode === 'time' ? copy.holdHint : copy.repsHint}
              </p>
              <button
                type="button"
                data-testid="player-primary"
                onClick={() => dispatch({ type: 'next', how: 'done' })}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <Play className="h-5 w-5" />
                {copy.startSet(1)}
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'next', how: 'skip' })}
                className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--accent)]"
              >
                <SkipForward className="h-3.5 w-3.5" />
                {t.workouts.skipExercise}
              </button>
            </div>
          )}

          {/* ---- REPS: no countdown, the user finishes the set ---- */}
          {state.phase !== 'intro' && state.phase !== 'rest' && exercise.mode === 'reps' && (
            <div className="space-y-4 text-center">
              <div>
                <p className="font-display text-5xl font-bold tabular-nums text-[var(--accent)]" data-testid="player-target">
                  {targetLabel(exercise, level, lang)}
                </p>
              </div>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">{exercise.tip[lang]}</p>
              <p className="text-xs text-[var(--ink-muted)]">{copy.repsHint}</p>
              <button
                type="button"
                data-testid="player-primary"
                onClick={() => dispatch({ type: 'next', how: 'done' })}
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-base font-bold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <Check className="h-5 w-5" strokeWidth={2.5} />
                {state.phase === 'warmup' ? copy.warmupDone : copy.setDone}
              </button>
              <div className="flex items-center justify-center gap-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {running ? t.common.pause : t.common.resume}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'next', how: state.phase === 'warmup' ? 'done' : 'skip' })}
                  className="flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  {state.phase === 'warmup' ? t.common.skip : t.workouts.skipExercise}
                </button>
              </div>
            </div>
          )}

          {/* ---- TIMED work or rest ---- */}
          {inCountdown && (
            <div className="space-y-4">
              {Ring}
              {state.phase === 'rest' ? (
                <div className="space-y-1 text-center">
                  <p className="text-sm text-[var(--ink-secondary)]">{t.workouts.restTip}</p>
                  {nextUp && (
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">
                      {copy.nextUp}: <span className="text-[var(--accent)]">{nextUp}</span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-1 text-center">
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">{exercise.tip[lang]}</p>
                  <p className="text-xs text-[var(--ink-muted)]">{copy.holdHint}</p>
                </div>
              )}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="col-span-2 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                >
                  {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  {running ? t.common.pause : t.common.resume}
                </button>
                {state.phase === 'rest' ? (
                  <button
                    type="button"
                    onClick={addRest}
                    className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Plus className="h-4 w-4" />
                    {copy.plus}
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="player-primary"
                    onClick={() => dispatch({ type: 'next', how: 'done' })}
                    className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Check className="h-4 w-4" />
                    {state.phase === 'warmup' ? t.common.skip : copy.doneEarly}
                  </button>
                )}
              </div>
              {state.phase === 'rest' && (
                <button
                  type="button"
                  data-testid="player-skip-rest"
                  onClick={() => dispatch({ type: 'next', how: 'skip' })}
                  className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  {copy.skipRest}
                </button>
              )}
              {state.phase === 'exercise' && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'next', how: 'skip' })}
                  className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  {t.workouts.skipExercise}
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-hairline)] pt-4 text-xs">
            <span className="text-[var(--ink-muted)]">{t.workouts.autoCheckNotice}</span>
            <div className="flex items-center gap-3">
              {state.phase === 'warmup' && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'skipWarmup' })}
                  className="font-semibold text-[var(--accent)] hover:underline"
                >
                  {t.workouts.skipWarmup}
                </button>
              )}
              <button
                type="button"
                data-testid="player-finish-now"
                onClick={finishNow}
                className="font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)]"
              >
                {t.workouts.finishNow}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-sheet-slide w-full max-w-sm space-y-3 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[var(--ink-primary)]">{t.workouts.leaveSessionConfirm}</h3>
            <p className="font-mono text-xs text-[var(--ink-muted)]">{t.workouts.pausedDateNote(startedAtDate)}</p>
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => setShowExit(false)}
                className="min-h-[46px] w-full rounded-xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]"
              >
                {t.workouts.keepGoing}
              </button>
              <button
                type="button"
                onClick={pauseAndExit}
                className="min-h-[46px] w-full rounded-xl border border-[var(--line-strong)] text-sm font-semibold text-[var(--ink-primary)]"
              >
                {t.workouts.pauseAndExit}
              </button>
              <button
                type="button"
                onClick={onDiscard}
                className="min-h-[44px] w-full rounded-xl text-sm font-medium text-red-600 dark:text-red-400"
              >
                {t.workouts.discardSession}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
