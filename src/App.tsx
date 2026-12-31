import { useEffect, useRef, useState } from 'react';
import { deleteUser, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  BarChart3,
  CheckCircle2,
  Dumbbell,
  Mic,
  Home,
  Moon,
  Play,
  RotateCcw,
  Sun,
  User,
} from 'lucide-react';
import {
  AppState,
  FitnessLevel,
  Habit,
  HabitKey,
  Lang,
  PausedWorkoutSession,
  SleepLog,
  TabId,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { WORKOUT_PLAN } from './data/workouts';
import { calculateStreak, createFreshState, getDayStats, pauseHabit, resumeHabit } from './data/seed';
import { hasMeaningfulData, mergeStates } from './utils/mergeState';
import { readSyncMeta, writeSyncMeta } from './utils/syncMeta';
import { clearAppState, getTodayKey, loadAppState, saveAppState } from './utils/storage';
import { playTone } from './utils/sound';
import { auth, testConnection } from './firebase';
import {
  createInitialCloudState,
  deleteUserCloudData,
  loadUserCloudState,
  saveUserCloudState,
} from './utils/cloudSync';
import { checkAndFireReminder, getWeekStartKey } from './utils/notifications';
import { TodayView } from './components/TodayView';
import { HabitsView } from './components/HabitsView';
import { WorkoutsView } from './components/WorkoutsView';
import { ProfileView, SyncStatus } from './components/ProfileView';
import { OnboardingFlow, OnboardingMode } from './components/OnboardingFlow';
import { SleepTrackerModal } from './components/SleepTrackerModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BrandLogo } from './components/BrandLogo';
import { LandingView } from './components/LandingView';
import { SpeakingView } from './components/SpeakingView';
import { clearTakes } from './utils/recordingStore';

const GRACE_WEEK_KEY = 'iltizem_grace_week_v1';

function formatHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [isFirstVisit] = useState(() => !loadAppState());
  const [state, setState] = useState<AppState>(() => {
    const fallback = createFreshState('ar');
    const saved = loadAppState();
    if (!saved) return fallback;
    const isOldSeededGuest =
      saved.user.isGuest &&
      saved.user.firstName === 'أمين' &&
      saved.user.lastName === 'بن علي';
    return {
      ...fallback,
      ...saved,
      user: isOldSeededGuest
        ? { ...saved.user, firstName: '', lastName: '' }
        : saved.user,
      sleepLogs: saved.sleepLogs ?? fallback.sleepLogs,
      activeBedtimeAt: saved.activeBedtimeAt ?? null,
    };
  });
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [habitsSubTab, setHabitsSubTab] = useState<'analytics' | 'manage'>('analytics');
  const [autoResumeTrigger, setAutoResumeTrigger] = useState(0);
  const [sleepModalOpen, setSleepModalOpen] = useState(false);

  // Landing page shown to brand-new visitors (no arrival popup) and reachable anytime via brand logo
  const [showLanding, setShowLanding] = useState(isFirstVisit);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingMode, setOnboardingMode] = useState<OnboardingMode>('full');
  const [onboardingAuthMode, setOnboardingAuthMode] = useState<'signup' | 'login'>('signup');

  // Toast for 60% threshold crossing
  const [toastMsg, setToastMsg] = useState<{ title: string; sub: string } | null>(null);

  // Once-only >7 habits bottom sheet
  const [pendingHabitOver7, setPendingHabitOver7] = useState<{
    key: HabitKey;
    title: string;
    subtitle: string;
    timeHint: string;
  } | null>(null);

  const t = TRANSLATIONS[state.lang];
  const isRtl = state.lang === 'ar';

  // Sync document dir, lang, and dark theme class
  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [state.lang, isRtl]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Firebase auth readiness & debounced cloud sync refs
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const cloudHydratedUidRef = useRef<string | null>(null);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  // Persist automatically to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Automatic weekly grace-day reset (resets every Monday)
  useEffect(() => {
    const currentWeek = getWeekStartKey();
    try {
      const storedWeek = localStorage.getItem(GRACE_WEEK_KEY);
      if (storedWeek !== currentWeek) {
        localStorage.setItem(GRACE_WEEK_KEY, currentWeek);
        if (storedWeek && stateRef.current.user.graceDaysUsedThisWeek > 0) {
          setState((prev) => ({
            ...prev,
            user: { ...prev.user, graceDaysUsedThisWeek: 0 },
          }));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Automatically keep bestStreak updated when live streak beats previous record
  useEffect(() => {
    const { current } = calculateStreak(state.habits, state.user.graceDaysUsedThisWeek);
    if (current > state.user.bestStreak) {
      setState((prev) =>
        current > prev.user.bestStreak
          ? { ...prev, user: { ...prev.user, bestStreak: current } }
          : prev
      );
    }
  }, [state.habits, state.user.graceDaysUsedThisWeek, state.user.bestStreak]);

  // Real browser reminder scheduler (checks every 30s)
  useEffect(() => {
    const tick = () => {
      const cur = stateRef.current;
      const todayStats = getDayStats(cur.habits, getTodayKey(), false);
      checkAndFireReminder({
        enabled: cur.user.remindersEnabled,
        morningHHMM: cur.user.morningReminder,
        eveningHHMM: cur.user.eveningReminder,
        lang: cur.lang,
        dayQualified: todayStats.qualified,
      });
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Startup Firestore connection check
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener: load cloud profile/habits or seed initial cloud doc atomically
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAuthUid(null);
        setSyncStatus('idle');
        cloudHydratedUidRef.current = null;
        return;
      }

      setAuthUid(fbUser.uid);
      setSyncStatus('syncing');
      try {
        const remote = await loadUserCloudState(fbUser.uid, stateRef.current);
        if (remote) {
          // Never let the cloud copy silently overwrite data this device has not uploaded yet:
          //  - 'local': same account, edits still waiting to sync (e.g. made offline)
          //  - 'guest': progress made as a guest before signing in
          const local = stateRef.current;
          const meta = readSyncMeta();
          const mode: 'local' | 'guest' | 'remote' =
            meta && meta.uid === fbUser.uid && meta.dirty
              ? 'local'
              : local.user.isGuest && hasMeaningfulData(local)
                ? 'guest'
                : 'remote';
          const merged = mode === 'remote' ? remote : mergeStates(remote, local, mode === 'local');
          if (mode !== 'remote') writeSyncMeta({ uid: fbUser.uid, dirty: true });
          cloudHydratedUidRef.current = fbUser.uid;
          setState((prev) => ({
            ...prev,
            ...merged,
            user: {
              ...prev.user,
              ...(merged.user || {}),
              email: fbUser.email || prev.user.email,
              isGuest: false,
              emailVerified: fbUser.emailVerified,
              daysActiveWithoutAccount: 0,
            },
          }));
          setSyncStatus('saved');
        } else {
          const nameParts = (fbUser.displayName || '').trim().split(/\s+/);
          const seedNext: AppState = {
            ...stateRef.current,
            user: {
              ...stateRef.current.user,
              firstName: stateRef.current.user.firstName || nameParts[0] || '',
              lastName: stateRef.current.user.lastName || nameParts.slice(1).join(' '),
              email: fbUser.email || stateRef.current.user.email,
              isGuest: false,
              emailVerified: fbUser.emailVerified,
              daysActiveWithoutAccount: 0,
            },
          };
          await createInitialCloudState(fbUser.uid, seedNext);
          cloudHydratedUidRef.current = fbUser.uid;
          setState(seedNext);
          setSyncStatus('saved');
        }
      } catch (err) {
        console.error('Cloud sync init failed:', err);
        setSyncStatus('error');
      }
    });
    return unsubscribe;
  }, []);

  // Debounced Firestore write when authenticated (avoids per-keystroke quota burn)
  useEffect(() => {
    if (!authUid || cloudHydratedUidRef.current !== authUid) return;
    setSyncStatus('syncing');
    writeSyncMeta({ uid: authUid, dirty: true });
    const timer = window.setTimeout(() => {
      void saveUserCloudState(authUid, state)
        .then(() => {
          // Only clean if nothing changed while the save was in flight
          if (stateRef.current === state) writeSyncMeta({ uid: authUid, dirty: false });
          setSyncStatus('saved');
        })
        .catch((err) => {
          console.error('Cloud sync save failed:', err);
          setSyncStatus('error');
        });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [authUid, state]);

  // Escape key smoothly closes open overlays/modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (sleepModalOpen) setSleepModalOpen(false);
      else if (onboardingOpen) setOnboardingOpen(false);
      else if (pendingHabitOver7) setPendingHabitOver7(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sleepModalOpen, onboardingOpen, pendingHabitOver7]);

  const navigateTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (title: string, sub: string) => {
    setToastMsg({ title, sub });
    window.setTimeout(() => {
      setToastMsg((prev) => (prev?.title === title ? null : prev));
    }, 3400);
  };

  const handleChangeLang = (newLang: Lang) => {
    const newPresets = TRANSLATIONS[newLang].habitPresets;
    setState((prev) => ({
      ...prev,
      lang: newLang,
      habits: prev.habits.map((h) => {
        if (h.key === 'custom') return h;
        const p = newPresets[h.key];
        if (!p) return h;
        return { ...h, title: p.title, subtitle: p.subtitle, timeHint: p.timeHint };
      }),
    }));
  };

  const handleChangeTheme = (theme: 'light' | 'dark') => {
    setState((prev) => ({ ...prev, theme }));
  };

  const handleToggleHabit = (habitId: string) => {
    const todayKey = getTodayKey();
    setState((prev) => {
      const before = getDayStats(prev.habits, todayKey, false);
      const nextHabits = prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextChecked = !h.history[todayKey];
        return { ...h, history: { ...h.history, [todayKey]: nextChecked } };
      });
      const after = getDayStats(nextHabits, todayKey, false);
      const justChecked = after.done > before.done;

      if (justChecked) {
        playTone('check', prev.user.soundEnabled);
      }

      if (!before.qualified && after.qualified) {
        window.setTimeout(() => {
          showToast(
            TRANSLATIONS[prev.lang].stateMessages.dayCounted60,
            TRANSLATIONS[prev.lang].stateMessages.dayCountedSub
          );
        }, 60);
      }

      return {
        ...prev,
        habits: nextHabits,
        user: {
          ...prev.user,
          xp: Math.max(0, prev.user.xp + (justChecked ? 10 : -10)),
        },
      };
    });
  };

  // A finished one-minute take ticks the speaking habit (if the user has it) once it is long enough.
  const handleSpeakingDone = ({ counted }: { durationSec: number; counted: boolean }) => {
    if (!counted) return;
    const todayKey = getTodayKey();
    setState((prev) => {
      const habit = prev.habits.find((h) => h.key === 'speak' && !h.paused);
      if (!habit) return prev;
      const alreadyChecked = Boolean(habit.history[todayKey]);
      const before = getDayStats(prev.habits, todayKey, false);
      const nextHabits = prev.habits.map((h) =>
        h.id === habit.id ? { ...h, history: { ...h.history, [todayKey]: true } } : h
      );
      const after = getDayStats(nextHabits, todayKey, false);
      if (!before.qualified && after.qualified) {
        window.setTimeout(() => {
          showToast(
            TRANSLATIONS[prev.lang].stateMessages.dayCounted60,
            TRANSLATIONS[prev.lang].stateMessages.dayCountedSub
          );
        }, 80);
      }
      if (!alreadyChecked) playTone('check', prev.user.soundEnabled);
      return {
        ...prev,
        habits: nextHabits,
        user: { ...prev.user, xp: prev.user.xp + (alreadyChecked ? 0 : 15) },
      };
    });
  };

  const handleAddSpeakingHabit = () => {
    const existing = state.habits.find((h) => h.key === 'speak');
    if (existing) {
      if (existing.paused) handleTogglePauseHabit(existing.id);
      return;
    }
    const p = t.habitPresets.speak;
    commitAddHabit({ key: 'speak', title: p.title, subtitle: p.subtitle, timeHint: p.timeHint });
  };

  const handleUpdateNote = (dateKey: string, note: string) => {
    setState((prev) => ({
      ...prev,
      dailyNotes: { ...prev.dailyNotes, [dateKey]: note },
    }));
  };

  const handleUseGraceDay = () => {
    const todayKey = getTodayKey();
    setState((prev) => {
      if (prev.user.graceDaysUsedThisWeek >= 1) return prev;
      return {
        ...prev,
        streakBrokenBannerDismissedForDate: todayKey,
        user: { ...prev.user, graceDaysUsedThisWeek: prev.user.graceDaysUsedThisWeek + 1 },
      };
    });
    showToast(t.today.graceDayLabel, t.today.graceDayHelp);
  };

  const handleAddHabit = (payload: {
    key: HabitKey;
    title: string;
    subtitle: string;
    timeHint: string;
  }) => {
    const activeCount = state.habits.filter((h) => !h.paused).length;
    if (activeCount >= 7 && !state.user.sevenHabitNudgeShown) {
      setPendingHabitOver7(payload);
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, sevenHabitNudgeShown: true },
      }));
      return;
    }
    commitAddHabit(payload);
  };

  const commitAddHabit = (payload: {
    key: HabitKey;
    title: string;
    subtitle: string;
    timeHint: string;
  }) => {
    const todayKey = getTodayKey();
    const newHabit: Habit = {
      id: `h-${payload.key}-${Date.now()}`,
      key: payload.key,
      title: payload.title,
      subtitle: payload.subtitle,
      timeHint: payload.timeHint,
      createdAt: todayKey,
      paused: false,
      history: {},
    };
    setState((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
  };

  const handleUpdateHabit = (
    id: string,
    patch: Partial<Pick<Habit, 'title' | 'subtitle' | 'timeHint'>>
  ) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  };

  const handleTogglePauseHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id ? (h.paused ? resumeHabit(h, getTodayKey()) : pauseHabit(h, getTodayKey())) : h
      ),
    }));
  };

  const handleDeleteHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  };

  const handleSavePausedSession = (session: PausedWorkoutSession | null) => {
    setState((prev) => ({ ...prev, pausedSession: session }));
  };

  const handleCompleteWorkout = (payload: {
    planId: string;
    durationMin: number;
    xp: number;
    startedAtDate: string;
    completedSets: number;
    totalSets: number;
  }) => {
    setState((prev) => {
      const before = getDayStats(prev.habits, payload.startedAtDate, false);
      // The Workout habit ticks only when at least half of the session was really done
      const ticks = payload.totalSets === 0 || payload.completedSets / payload.totalSets >= 0.5;
      const nextHabits = prev.habits.map((h) =>
        h.key === 'workout' && ticks
          ? { ...h, history: { ...h.history, [payload.startedAtDate]: true } }
          : h
      );
      const after = getDayStats(nextHabits, payload.startedAtDate, false);
      if (payload.startedAtDate === getTodayKey() && !before.qualified && after.qualified) {
        window.setTimeout(() => {
          showToast(
            TRANSLATIONS[prev.lang].stateMessages.dayCounted60,
            TRANSLATIONS[prev.lang].stateMessages.dayCountedSub
          );
        }, 120);
      }

      const nextCompletedIds =
        prev.completedWorkoutIds.includes(payload.planId) || !ticks
          ? prev.completedWorkoutIds
          : [...prev.completedWorkoutIds, payload.planId];

      return {
        ...prev,
        habits: nextHabits,
        completedWorkoutIds: nextCompletedIds,
        workoutLogs: [
          ...prev.workoutLogs,
          {
            date: payload.startedAtDate,
            planId: payload.planId,
            durationMin: payload.durationMin,
            xp: payload.xp,
          },
        ],
        pausedSession: null,
        user: { ...prev.user, xp: prev.user.xp + payload.xp },
      };
    });
  };

  const handleUpdateLevel = (level: FitnessLevel) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        fitnessLevel: level,
        lastLevelUpCheck: getTodayKey(),
      },
    }));
  };

  const openOnboarding = (mode: OnboardingMode) => {
    setOnboardingAuthMode('signup');
    setOnboardingMode(mode);
    setOnboardingOpen(true);
  };

  const handleResetAll = () => {
    const fresh = createFreshState(state.lang);
    if (authUid && auth.currentUser) {
      // Keep authenticated account intact while resetting habits/logs/progress
      setState({
        ...fresh,
        theme: state.theme,
        onboardingComplete: true,
        user: {
          ...fresh.user,
          firstName: state.user.firstName,
          lastName: state.user.lastName,
          email: auth.currentUser.email || state.user.email,
          isGuest: false,
          emailVerified: auth.currentUser.emailVerified,
        },
      });
    } else {
      clearAppState();
      setState({ ...fresh, theme: state.theme, onboardingComplete: true });
    }
    void clearTakes();
    setActiveTab('today');
  };

  const handleDeleteAccount = async (): Promise<{ ok: boolean; message?: string }> => {
    const fbUser = auth.currentUser;
    if (!fbUser) {
      return { ok: false };
    }
    const lastSignInMs = fbUser.metadata.lastSignInTime
      ? new Date(fbUser.metadata.lastSignInTime).getTime()
      : 0;
    const needsReauthMsg =
      state.lang === 'ar'
        ? 'لدواعي الأمان، سجّل الخروج ثم سجّل الدخول مجدداً قبل حذف الحساب.'
        : state.lang === 'fr'
          ? 'Par sécurité, déconnectez-vous puis reconnectez-vous avant de supprimer le compte.'
          : 'For security, please sign out and sign back in before deleting your account.';

    if (!lastSignInMs || Date.now() - lastSignInMs > 4 * 60 * 1000) {
      return { ok: false, message: needsReauthMsg };
    }

    try {
      await deleteUserCloudData(fbUser.uid);
      await deleteUser(fbUser);
      cloudHydratedUidRef.current = null;
      setAuthUid(null);
      setSyncStatus('idle');
      writeSyncMeta(null);
      void clearTakes();
      clearAppState();
      setState({ ...createFreshState(state.lang), onboardingComplete: true });
      setActiveTab('today');
      return { ok: true };
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        return { ok: false, message: needsReauthMsg };
      }
      console.error('Delete account failed:', err);
      return {
        ok: false,
        message:
          state.lang === 'ar'
            ? 'تعذّر حذف الحساب الآن. حاول مجدداً.'
            : state.lang === 'fr'
              ? 'Impossible de supprimer le compte maintenant.'
              : 'Could not delete account right now. Please try again.',
      };
    }
  };

  const navItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'today', label: t.nav.today, icon: Home },
    { id: 'workouts', label: t.nav.workouts, icon: Dumbbell },
    { id: 'speaking', label: t.nav.speaking, icon: Mic },
    { id: 'habits', label: t.nav.habits, icon: BarChart3 },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  const pausedPlan = state.pausedSession
    ? WORKOUT_PLAN.find((p) => p.id === state.pausedSession?.planId)
    : null;

  if (showLanding) {
    return (
      <>
        <LandingView
          lang={state.lang}
          theme={state.theme}
          hasExistingProgress={!isFirstVisit || state.onboardingComplete || !state.user.isGuest}
          onChangeLang={handleChangeLang}
          onChangeTheme={handleChangeTheme}
          onStartOnboarding={() => {
            setShowLanding(false);
            setOnboardingAuthMode('signup');
            setOnboardingMode('full');
            setOnboardingOpen(true);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onOpenSignIn={() => {
            setShowLanding(false);
            setOnboardingAuthMode('login');
            setOnboardingMode('account');
            setOnboardingOpen(true);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onEnterApp={() => {
            setShowLanding(false);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
        <OfflineIndicator lang={state.lang} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Desktop Sidebar Rail */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col justify-between border-e border-[var(--line-hairline)] bg-[var(--bg-surface)] px-4 py-6 lg:flex">
        <div className="space-y-5">
          <div className="border-b border-[var(--line-hairline)] px-2 pb-5">
            <button
              type="button"
              onClick={() => {
                setShowLanding(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex w-full items-center gap-2.5 rounded-xl text-start transition hover:opacity-85"
            >
              <BrandLogo className="h-9 w-9 shrink-0" />
              <div>
                <p className="font-display text-lg font-bold leading-tight text-[var(--ink-primary)]">
                  {t.appName}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">{t.nav[activeTab]}</p>
              </div>
            </button>
          </div>

          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showSleepDot = item.id === 'today' && Boolean(state.activeBedtimeAt);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="flex-1 text-start">{item.label}</span>
                  {showSleepDot && (
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[var(--line-hairline)] pt-4">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-canvas)] p-1">
            {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleChangeLang(code)}
                className={`min-h-[34px] rounded-lg text-xs font-semibold uppercase transition ${
                  state.lang === code
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {code === 'ar' ? 'عر' : code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleChangeTheme(state.theme === 'light' ? 'dark' : 'light')}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--line-hairline)] text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            {state.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{state.theme === 'light' ? t.profile.darkMode : t.profile.lightMode}</span>
          </button>

          <PWAInstallButton lang={state.lang} compact />
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--line-hairline)] bg-[var(--bg-surface)]/92 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => {
            setShowLanding(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 rounded-xl transition hover:opacity-85"
        >
          <BrandLogo className="h-8 w-8 shrink-0" />
          <span className="font-display text-base font-bold text-[var(--ink-primary)]">
            {t.appName}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              handleChangeLang(state.lang === 'ar' ? 'en' : state.lang === 'en' ? 'fr' : 'ar')
            }
            className="min-h-[36px] rounded-xl border border-[var(--line-hairline)] px-2.5 text-xs font-semibold text-[var(--ink-secondary)]"
            aria-label={t.profile.language}
          >
            {state.lang === 'ar' ? 'عر' : state.lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => handleChangeTheme(state.theme === 'light' ? 'dark' : 'light')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line-hairline)] text-[var(--ink-secondary)]"
            aria-label={t.profile.appearance}
          >
            {state.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Global 60% Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-drop fixed inset-x-4 top-16 z-50 mx-auto max-w-md rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] px-4 py-3 shadow-xl lg:top-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div>
              <p className="text-sm font-bold text-[var(--ink-primary)]">{toastMsg.title}</p>
              <p className="text-xs text-[var(--ink-secondary)]">{toastMsg.sub}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:ms-64 lg:w-auto lg:max-w-none lg:px-10 lg:pb-12 lg:pt-8">
        <div className="mx-auto max-w-5xl">
          {/* Persistent Paused Workout Resume Bar (visible on any tab) */}
          {state.pausedSession && pausedPlan && (
            <div className="animate-state-rise mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)]">
                  <Play className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--ink-primary)]">
                    {t.stateMessages.pausedSessionTitle}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {t.stateMessages.pausedSessionBody(pausedPlan.title[state.lang])}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSavePausedSession(null)}
                  className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.stateMessages.restartWorkout}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateTab('workouts');
                    setAutoResumeTrigger((n) => n + 1);
                  }}
                  className="min-h-[38px] rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-ink)]"
                >
                  {t.stateMessages.resumeWorkout}
                </button>
              </div>
            </div>
          )}

          <SpeakingView
            active={activeTab === 'speaking'}
            lang={state.lang}
            hasHabit={state.habits.some((h) => h.key === 'speak' && !h.paused)}
            onSessionDone={handleSpeakingDone}
            onAddHabit={handleAddSpeakingHabit}
          />
          {activeTab === 'today' && (
            <TodayView
              state={state}
              t={t}
              lang={state.lang}
              onToggleHabit={handleToggleHabit}
              onUpdateNote={handleUpdateNote}
              onUseGraceDay={handleUseGraceDay}
              onDismissStreakBanner={() =>
                setState((prev) => ({
                  ...prev,
                  streakBrokenBannerDismissedForDate: getTodayKey(),
                }))
              }
              onOpenWorkouts={() => navigateTab('workouts')}
              onOpenSleepTracker={() => setSleepModalOpen(true)}
              onOpenSpeaking={() => navigateTab('speaking')}
              onOpenManageHabits={() => {
                setHabitsSubTab('manage');
                navigateTab('habits');
              }}
              onOpenCreateAccount={() => openOnboarding('account')}
            />
          )}

          {activeTab === 'workouts' && (
            <WorkoutsView
              state={state}
              t={t}
              lang={state.lang}
              autoResumeTrigger={autoResumeTrigger}
              onSavePausedSession={handleSavePausedSession}
              onCompleteWorkout={handleCompleteWorkout}
              onRetakeTest={() => openOnboarding('test')}
              onToggleSound={() =>
                setState((prev) => ({
                  ...prev,
                  user: { ...prev.user, soundEnabled: !prev.user.soundEnabled },
                }))
              }
              onUpdateLevel={handleUpdateLevel}
              onBackToToday={() => setActiveTab('today')}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsView
              key={habitsSubTab}
              state={state}
              t={t}
              lang={state.lang}
              initialSubTab={habitsSubTab}
              onAddHabit={handleAddHabit}
              onUpdateHabit={handleUpdateHabit}
              onTogglePauseHabit={handleTogglePauseHabit}
              onDeleteHabit={handleDeleteHabit}
              onChangePreferredWorkoutDay={(day) =>
                setState((prev) => ({
                  ...prev,
                  user: { ...prev.user, preferredWorkoutDay: day },
                }))
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              t={t}
              lang={state.lang}
              syncStatus={syncStatus}
              onChangeLang={handleChangeLang}
              onChangeTheme={handleChangeTheme}
              onUpdateReminders={(patch) =>
                setState((prev) => ({
                  ...prev,
                  user: { ...prev.user, ...patch },
                }))
              }
              onToggleSound={() =>
                setState((prev) => ({
                  ...prev,
                  user: { ...prev.user, soundEnabled: !prev.user.soundEnabled },
                }))
              }
              onUpdateName={(firstName, lastName) =>
                setState((prev) => ({
                  ...prev,
                  user: { ...prev.user, firstName, lastName },
                }))
              }
              onSignOut={async () => {
                // Upload anything still pending first: sign-out clears this device,
                // so unsynced edits would otherwise be lost.
                const uid = authUid;
                if (uid && readSyncMeta()?.dirty) {
                  try {
                    await saveUserCloudState(uid, stateRef.current);
                  } catch {
                    showToast(
                      state.lang === 'ar'
                        ? 'لم نتمكن من رفع تعديلاتك'
                        : state.lang === 'fr'
                          ? 'Modifications non envoyées'
                          : 'Could not upload your changes',
                      state.lang === 'ar'
                        ? 'اتصل بالإنترنت ثم أعد المحاولة حتى لا تضيع بياناتك.'
                        : state.lang === 'fr'
                          ? 'Connectez-vous à Internet puis réessayez pour ne rien perdre.'
                          : 'Go online and try again so nothing is lost.'
                    );
                    return;
                  }
                }
                await signOut(auth);
                setAuthUid(null);
                setSyncStatus('idle');
                cloudHydratedUidRef.current = null;
                writeSyncMeta(null);
                // The account's data stays in the cloud. Start this device clean so the next
                // person who signs in here can never inherit it.
                setState((prev) => {
                  const fresh = createFreshState(prev.lang);
                  return {
                    ...fresh,
                    theme: prev.theme,
                    onboardingComplete: true,
                    user: {
                      ...fresh.user,
                      soundEnabled: prev.user.soundEnabled,
                      remindersEnabled: prev.user.remindersEnabled,
                      morningReminder: prev.user.morningReminder,
                      eveningReminder: prev.user.eveningReminder,
                    },
                  };
                });
                setActiveTab('today');
              }}
              onDeleteAccount={handleDeleteAccount}
              onOpenOnboarding={openOnboarding}
              onOpenLanding={() => {
                setShowLanding(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onResetAll={handleResetAll}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom 4-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line-hairline)] bg-[var(--bg-surface)]/95 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 px-2 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const showSleepDot = item.id === 'today' && Boolean(state.activeBedtimeAt);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl pb-1.5 pt-1 text-[11px] font-semibold transition-all duration-150 active:scale-[0.94] ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                  {showSleepDot && (
                    <span
                      className="absolute -end-1 -top-0.5 h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span>{item.label}</span>
                <span
                  className={`absolute bottom-0.5 h-[3px] w-7 rounded-full bg-[var(--accent)] transition-all duration-200 ${
                    active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </nav>

      {/* Once-only >7 Habits Bottom Sheet */}
      {pendingHabitOver7 && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-sheet-slide w-full max-w-md space-y-4 rounded-t-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:rounded-3xl">
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[var(--ink-primary)]">
                {t.stateMessages.moreThan7Title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {t.stateMessages.moreThan7Body}
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setPendingHabitOver7(null)}
                className="min-h-[46px] flex-1 rounded-xl border border-[var(--line-strong)] text-sm font-semibold text-[var(--ink-primary)]"
              >
                {t.common.later}
              </button>
              <button
                type="button"
                onClick={() => {
                  commitAddHabit(pendingHabitOver7);
                  setPendingHabitOver7(null);
                }}
                className="min-h-[46px] flex-1 rounded-xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]"
              >
                {t.common.addAnyway}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding / Account / OTP / Fitness Test Modal */}
      <OnboardingFlow
        open={onboardingOpen}
        mode={onboardingMode}
        initialAuthMode={onboardingAuthMode}
        lang={state.lang}
        t={t}
        initialEmail={state.user.email}
        initialFirstName={state.user.isGuest ? '' : state.user.firstName}
        initialLastName={state.user.isGuest ? '' : state.user.lastName}
        existingHabits={state.habits}
        sevenHabitNudgeShown={state.user.sevenHabitNudgeShown}
        onChangeLang={handleChangeLang}
        onClose={() => setOnboardingOpen(false)}
        onCompleteAccount={(acc) =>
          setState((prev) => ({
            ...prev,
            user: {
              ...prev.user,
              firstName: acc.firstName,
              lastName: acc.lastName,
              email: acc.email,
              isGuest: acc.isGuest,
              emailVerified: acc.emailVerified,
              daysActiveWithoutAccount: acc.isGuest ? prev.user.daysActiveWithoutAccount : 0,
            },
          }))
        }
        onApplyHabits={(habits, nudgeShown) =>
          setState((prev) => ({
            ...prev,
            habits,
            user: { ...prev.user, sevenHabitNudgeShown: nudgeShown },
          }))
        }
        onCompleteTest={(level, hasHealthNote) =>
          setState((prev) => ({
            ...prev,
            user: {
              ...prev.user,
              fitnessLevel: level,
              hasHealthNote,
              lastLevelUpCheck: getTodayKey(),
            },
          }))
        }
        onFinishFull={() => {
          setState((prev) => ({ ...prev, onboardingComplete: true }));
          setActiveTab('today');
        }}
      />

      {/* Sleep Duration Tracker Modal (+15 min sleep onset latency + 14-day curve) */}
      <SleepTrackerModal
        open={sleepModalOpen}
        lang={state.lang}
        sleepLogs={state.sleepLogs}
        activeBedtimeAt={state.activeBedtimeAt}
        onClose={() => setSleepModalOpen(false)}
        onStartBedtime={() =>
          setState((prev) => ({ ...prev, activeBedtimeAt: Date.now() }))
        }
        onCancelBedtime={() =>
          setState((prev) => ({ ...prev, activeBedtimeAt: null }))
        }
        onFinishBedtime={() => {
          const nowMs = Date.now();
          const wakeDate = new Date(nowMs);
          const todayKey = getTodayKey(wakeDate);
          setState((prev) => {
            if (!prev.activeBedtimeAt) return prev;
            const bedDate = new Date(prev.activeBedtimeAt);
            const onsetMs = prev.activeBedtimeAt + 15 * 60 * 1000;
            const netMin = Math.max(0, Math.round((nowMs - onsetMs) / 60000));
            const durationHours = Math.round((netMin / 60) * 100) / 100;
            const log: SleepLog = {
              date: todayKey,
              bedtimeHHMM: formatHHMM(bedDate),
              wakeHHMM: formatHHMM(wakeDate),
              latencyMin: 15,
              durationHours,
            };
            const before = getDayStats(prev.habits, todayKey, false);
            const nextHabits = prev.habits.map((h) =>
              h.key === 'sleep' ? { ...h, history: { ...h.history, [todayKey]: true } } : h
            );
            const after = getDayStats(nextHabits, todayKey, false);
            if (!before.qualified && after.qualified) {
              window.setTimeout(() => {
                showToast(
                  TRANSLATIONS[prev.lang].stateMessages.dayCounted60,
                  TRANSLATIONS[prev.lang].stateMessages.dayCountedSub
                );
              }, 80);
            }
            const alreadyChecked = prev.habits.some((h) => h.key === 'sleep' && h.history[todayKey]);
            playTone('check', prev.user.soundEnabled);
            return {
              ...prev,
              activeBedtimeAt: null,
              sleepLogs: { ...prev.sleepLogs, [todayKey]: log },
              habits: nextHabits,
              user: { ...prev.user, xp: prev.user.xp + (alreadyChecked ? 0 : 10) },
            };
          });
        }}
        onSaveManualSleep={(log) => {
          setState((prev) => {
            const before = getDayStats(prev.habits, log.date, false);
            const alreadyChecked = prev.habits.some((h) => h.key === 'sleep' && h.history[log.date]);
            const nextHabits = prev.habits.map((h) =>
              h.key === 'sleep' ? { ...h, history: { ...h.history, [log.date]: true } } : h
            );
            const after = getDayStats(nextHabits, log.date, false);
            if (log.date === getTodayKey() && !before.qualified && after.qualified) {
              window.setTimeout(() => {
                showToast(
                  TRANSLATIONS[prev.lang].stateMessages.dayCounted60,
                  TRANSLATIONS[prev.lang].stateMessages.dayCountedSub
                );
              }, 80);
            }
            playTone('check', prev.user.soundEnabled);
            return {
              ...prev,
              sleepLogs: { ...prev.sleepLogs, [log.date]: log },
              habits: nextHabits,
              user: { ...prev.user, xp: prev.user.xp + (alreadyChecked ? 0 : 10) },
            };
          });
        }}
      />
      <OfflineIndicator lang={state.lang} />
    </div>
  );
}
