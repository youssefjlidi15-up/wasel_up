import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { AppState, Lang } from '../types';
import { db, FIREBASE_CONSOLE_AUTH_URL, handleFirestoreError, OperationType } from '../firebase';
import { getTodayKey } from './storage';

const safeStr = (val: string, max: number) => (val || '').slice(0, max);

const safeDateKey = (val: string | undefined | null): string => {
  if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  return getTodayKey();
};

const safeTimeKey = (val: string | undefined | null, fallback: string): string => {
  if (val && /^\d{2}:\d{2}$/.test(val)) return val;
  return fallback;
};

function buildProfilePayload(uid: string, state: AppState, includeCreatedAt: boolean) {
  const base = {
    ownerId: uid,
    firstName: safeStr(state.user.firstName, 80),
    lastName: safeStr(state.user.lastName, 80),
    lang: state.lang,
    theme: state.theme,
    fitnessLevel: state.user.fitnessLevel,
    hasHealthNote: Boolean(state.user.hasHealthNote),
    xp: Math.max(0, Math.min(10000000, Math.round(state.user.xp || 0))),
    bestStreak: Math.max(0, Math.min(10000, Math.round(state.user.bestStreak || 0))),
    graceDaysUsedThisWeek: Math.max(0, Math.min(7, Math.round(state.user.graceDaysUsedThisWeek || 0))),
    lastLevelUpCheck: safeDateKey(state.user.lastLevelUpCheck),
    soundEnabled: Boolean(state.user.soundEnabled),
    remindersEnabled: Boolean(state.user.remindersEnabled),
    morningReminder: safeTimeKey(state.user.morningReminder, '06:30'),
    eveningReminder: safeTimeKey(state.user.eveningReminder, '21:00'),
    preferredWorkoutDay: safeStr(state.user.preferredWorkoutDay, 40),
    sevenHabitNudgeShown: Boolean(state.user.sevenHabitNudgeShown),
    onboardingComplete: Boolean(state.onboardingComplete),
    updatedAt: serverTimestamp(),
  };
  return includeCreatedAt ? { ...base, createdAt: serverTimestamp() } : base;
}

// Firestore rules accept at most 400 entries in dailyNotes / sleepLogs.
// Keep the newest ones (date keys sort chronologically) so sync never starts failing.
const MAX_MAP_ENTRIES = 400;
function newestEntries<T>(map: Record<string, T> | undefined, map2?: (v: T) => T): Record<string, T> {
  const keys = Object.keys(map || {}).sort().slice(-MAX_MAP_ENTRIES);
  const out: Record<string, T> = {};
  for (const k of keys) out[k] = map2 ? map2((map as Record<string, T>)[k]) : (map as Record<string, T>)[k];
  return out;
}

function buildSyncPayload(uid: string, state: AppState) {
  return {
    ownerId: uid,
    habits: state.habits.slice(0, 30),
    dailyNotes: newestEntries(state.dailyNotes, (v) => safeStr(v, 2000)),
    sleepLogs: newestEntries(state.sleepLogs),
    activeBedtimeAt:
      typeof state.activeBedtimeAt === 'number' && state.activeBedtimeAt > 0
        ? Math.floor(state.activeBedtimeAt)
        : null,
    completedWorkoutIds: state.completedWorkoutIds.slice(0, 12),
    workoutLogs: state.workoutLogs.slice(-200),
    pausedSession: state.pausedSession ?? null,
    streakBrokenBannerDismissedForDate:
      state.streakBrokenBannerDismissedForDate &&
      /^\d{4}-\d{2}-\d{2}$/.test(state.streakBrokenBannerDismissedForDate)
        ? state.streakBrokenBannerDismissedForDate
        : null,
    updatedAt: serverTimestamp(),
  };
}

export async function loadUserCloudState(
  uid: string,
  fallback: AppState
): Promise<Partial<AppState> | null> {
  const profilePath = `users/${uid}`;
  const syncPath = `users/${uid}/sync/state`;

  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (!profileSnap.exists()) {
    return null;
  }

  const p = profileSnap.data();
  let syncData: Record<string, unknown> | null = null;
  try {
    const syncSnap = await getDoc(doc(db, 'users', uid, 'sync', 'state'));
    if (syncSnap.exists()) {
      syncData = syncSnap.data();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, syncPath);
  }

  return {
    lang: (p.lang as AppState['lang']) || fallback.lang,
    theme: (p.theme as AppState['theme']) || fallback.theme,
    onboardingComplete: Boolean(p.onboardingComplete),
    user: {
      ...fallback.user,
      firstName: typeof p.firstName === 'string' ? p.firstName : fallback.user.firstName,
      lastName: typeof p.lastName === 'string' ? p.lastName : fallback.user.lastName,
      isGuest: false,
      fitnessLevel: (p.fitnessLevel as AppState['user']['fitnessLevel']) || fallback.user.fitnessLevel,
      hasHealthNote: Boolean(p.hasHealthNote),
      xp: typeof p.xp === 'number' ? p.xp : fallback.user.xp,
      bestStreak: typeof p.bestStreak === 'number' ? p.bestStreak : fallback.user.bestStreak,
      graceDaysUsedThisWeek:
        typeof p.graceDaysUsedThisWeek === 'number' ? p.graceDaysUsedThisWeek : 0,
      lastLevelUpCheck:
        typeof p.lastLevelUpCheck === 'string' ? p.lastLevelUpCheck : fallback.user.lastLevelUpCheck,
      soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
      remindersEnabled: typeof p.remindersEnabled === 'boolean' ? p.remindersEnabled : true,
      morningReminder:
        typeof p.morningReminder === 'string' ? p.morningReminder : fallback.user.morningReminder,
      eveningReminder:
        typeof p.eveningReminder === 'string' ? p.eveningReminder : fallback.user.eveningReminder,
      preferredWorkoutDay:
        typeof p.preferredWorkoutDay === 'string'
          ? p.preferredWorkoutDay
          : fallback.user.preferredWorkoutDay,
      sevenHabitNudgeShown: Boolean(p.sevenHabitNudgeShown),
      daysActiveWithoutAccount: 0,
    },
    ...(syncData
      ? {
          habits: Array.isArray(syncData.habits) ? (syncData.habits as AppState['habits']) : fallback.habits,
          dailyNotes:
            syncData.dailyNotes && typeof syncData.dailyNotes === 'object'
              ? (syncData.dailyNotes as AppState['dailyNotes'])
              : fallback.dailyNotes,
          sleepLogs:
            syncData.sleepLogs && typeof syncData.sleepLogs === 'object'
              ? (syncData.sleepLogs as AppState['sleepLogs'])
              : fallback.sleepLogs,
          activeBedtimeAt:
            typeof syncData.activeBedtimeAt === 'number' ? syncData.activeBedtimeAt : null,
          completedWorkoutIds: Array.isArray(syncData.completedWorkoutIds)
            ? (syncData.completedWorkoutIds as string[])
            : fallback.completedWorkoutIds,
          workoutLogs: Array.isArray(syncData.workoutLogs)
            ? (syncData.workoutLogs as AppState['workoutLogs'])
            : fallback.workoutLogs,
          pausedSession: (syncData.pausedSession as AppState['pausedSession']) ?? null,
          streakBrokenBannerDismissedForDate:
            typeof syncData.streakBrokenBannerDismissedForDate === 'string'
              ? syncData.streakBrokenBannerDismissedForDate
              : null,
        }
      : {}),
  };
}

export async function createInitialCloudState(uid: string, state: AppState): Promise<void> {
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), buildProfilePayload(uid, state, true));
    batch.set(doc(db, 'users', uid, 'sync', 'state'), buildSyncPayload(uid, state));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserCloudState(uid: string, state: AppState): Promise<void> {
  const profilePath = `users/${uid}`;
  const syncPath = `users/${uid}/sync/state`;
  try {
    await setDoc(doc(db, 'users', uid), buildProfilePayload(uid, state, false), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }
  try {
    // Full replace (no merge): a merge would keep deep-map keys we trimmed or the user deleted,
    // and the 400-entry rule would eventually reject every save.
    await setDoc(doc(db, 'users', uid, 'sync', 'state'), buildSyncPayload(uid, state));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, syncPath);
  }
}

export async function deleteUserCloudData(uid: string): Promise<void> {
  const syncPath = `users/${uid}/sync/state`;
  const profilePath = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sync', 'state'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, syncPath);
  }
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, profilePath);
  }
}

export function mapAuthError(error: unknown, lang: Lang): { message: string; needsProviderToggle?: boolean } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/operation-not-allowed') {
    return {
      needsProviderToggle: true,
      message:
        lang === 'ar'
          ? `يلزم تفعيل خيار Email/Password في Firebase Console (${FIREBASE_CONSOLE_AUTH_URL}).`
          : lang === 'fr'
            ? `Activez Email/Password dans la console Firebase (${FIREBASE_CONSOLE_AUTH_URL}).`
            : `Please enable Email/Password inside Firebase Console (${FIREBASE_CONSOLE_AUTH_URL}).`,
    };
  }
  if (code === 'auth/email-already-in-use') {
    return {
      message:
        lang === 'ar'
          ? 'هذا البريد مسجّل بالفعل. جرّب تسجيل الدخول.'
          : lang === 'fr'
            ? 'Cet e-mail est déjà utilisé. Connectez-vous.'
            : 'This email is already registered. Try logging in.',
    };
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return {
      message:
        lang === 'ar'
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
          : lang === 'fr'
            ? 'E-mail ou mot de passe incorrect.'
            : 'Incorrect email or password.',
    };
  }
  if (code === 'auth/weak-password') {
    return {
      message:
        lang === 'ar'
          ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'
          : lang === 'fr'
            ? 'Le mot de passe doit contenir au moins 6 caractères.'
            : 'Password must be at least 6 characters.',
    };
  }
  if (code === 'auth/invalid-email') {
    return {
      message:
        lang === 'ar'
          ? 'صيغة البريد الإلكتروني غير صحيحة.'
          : lang === 'fr'
            ? 'Format d’e-mail invalide.'
            : 'Invalid email address.',
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      message:
        lang === 'ar'
          ? 'لا يوجد اتصال بالإنترنت. تحقق من الشبكة وحاول مجددًا.'
          : lang === 'fr'
            ? 'Pas de connexion Internet. Vérifiez votre réseau et réessayez.'
            : 'No internet connection. Check your network and try again.',
    };
  }
  if (code === 'auth/too-many-requests') {
    return {
      message:
        lang === 'ar'
          ? 'محاولات كثيرة. انتظر بضع دقائق ثم حاول مجددًا، أو أعد تعيين كلمة المرور.'
          : lang === 'fr'
            ? 'Trop de tentatives. Patientez quelques minutes ou réinitialisez le mot de passe.'
            : 'Too many attempts. Wait a few minutes, or reset your password.',
    };
  }
  if (code === 'auth/user-disabled') {
    return {
      message:
        lang === 'ar'
          ? 'تم تعطيل هذا الحساب.'
          : lang === 'fr'
            ? 'Ce compte a été désactivé.'
            : 'This account has been disabled.',
    };
  }
  if (code === 'auth/popup-blocked') {
    return {
      message:
        lang === 'ar'
          ? 'المتصفح منع نافذة Google. اسمح بالنوافذ المنبثقة أو سجّل بالبريد.'
          : lang === 'fr'
            ? 'Le navigateur a bloqué la fenêtre Google. Autorisez-la ou utilisez l’e-mail.'
            : 'The browser blocked the Google window. Allow pop-ups or use email instead.',
    };
  }
  if (code === 'auth/cancelled-popup-request') {
    return {
      message:
        lang === 'ar'
          ? 'أُلغيت نافذة تسجيل الدخول.'
          : lang === 'fr'
            ? 'Connexion annulée.'
            : 'Sign-in window was closed.',
    };
  }
  if (code === 'auth/unauthorized-domain') {
    return {
      message:
        lang === 'ar'
          ? 'هذا النطاق غير مصرّح به لتسجيل الدخول. أضفه في Firebase Authentication > Settings > Authorized domains.'
          : lang === 'fr'
            ? 'Domaine non autorisé. Ajoutez-le dans Firebase Authentication > Settings > Authorized domains.'
            : 'This domain is not authorized for sign-in. Add it in Firebase Authentication > Settings > Authorized domains.',
    };
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return {
      message:
        lang === 'ar'
          ? 'هذا البريد مسجّل بطريقة أخرى (بريد وكلمة مرور أو Google). جرّب الطريقة الأخرى.'
          : lang === 'fr'
            ? 'Cet e-mail existe avec une autre méthode (mot de passe ou Google). Essayez l’autre.'
            : 'This email is registered with a different method (password or Google). Try the other one.',
    };
  }
  if (code === 'auth/missing-password') {
    return {
      message:
        lang === 'ar'
          ? 'أدخل كلمة المرور.'
          : lang === 'fr'
            ? 'Saisissez le mot de passe.'
            : 'Enter your password.',
    };
  }
  if (code === 'auth/missing-email') {
    return {
      message:
        lang === 'ar'
          ? 'أدخل بريدك الإلكتروني.'
          : lang === 'fr'
            ? 'Saisissez votre e-mail.'
            : 'Enter your email.',
    };
  }
  if (code === 'auth/requires-recent-login') {
    return {
      message:
        lang === 'ar'
          ? 'لأمان حسابك، سجّل الدخول من جديد ثم أعد المحاولة.'
          : lang === 'fr'
            ? 'Pour votre sécurité, reconnectez-vous puis réessayez.'
            : 'For security, sign in again and retry.',
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      message:
        lang === 'ar'
          ? 'أُلغيت نافذة تسجيل الدخول.'
          : lang === 'fr'
            ? 'Connexion annulée.'
            : 'Sign-in window was closed.',
    };
  }
  return {
    message:
      lang === 'ar'
        ? 'تعذّر إتمام العملية الآن. تأكد من الاتصال وحاول مجددًا.'
        : lang === 'fr'
          ? 'Impossible de continuer pour le moment. Réessayez.'
          : 'Could not complete sign-in right now. Please try again.',
  };
}
