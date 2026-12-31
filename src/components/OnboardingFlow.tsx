import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Globe,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { FitnessLevel, Habit, HabitKey, Lang } from '../types';
import { Translations } from '../i18n/translations';
import { getTodayKey } from '../utils/storage';
import { resumeHabit } from '../data/seed';
import { auth, googleProvider } from '../firebase';
import { mapAuthError } from '../utils/cloudSync';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type OnboardingMode = 'full' | 'account' | 'otp' | 'test';

interface OnboardingFlowProps {
  open: boolean;
  mode: OnboardingMode;
  /** Which tab of the account form opens first (default: signup). */
  initialAuthMode?: 'signup' | 'login';
  lang: Lang;
  t: Translations;
  initialEmail?: string;
  initialFirstName?: string;
  initialLastName?: string;
  existingHabits: Habit[];
  sevenHabitNudgeShown: boolean;
  onChangeLang: (lang: Lang) => void;
  onClose: () => void;
  onCompleteAccount: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    isGuest: boolean;
    emailVerified: boolean;
  }) => void;
  onApplyHabits: (habits: Habit[], nudgeShown: boolean) => void;
  onCompleteTest: (level: FitnessLevel, hasHealthNote: boolean) => void;
  onFinishFull: () => void;
}

const CORE_KEYS: HabitKey[] = ['fajr', 'read', 'workout', 'study', 'sleep'];
const OPTIONAL_KEYS: HabitKey[] = ['speak', 'water', 'noPhone'];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  open,
  mode,
  initialAuthMode = 'signup',
  lang,
  t,
  initialEmail = '',
  initialFirstName = '',
  initialLastName = '',
  existingHabits,
  sevenHabitNudgeShown,
  onChangeLang,
  onClose,
  onCompleteAccount,
  onApplyHabits,
  onCompleteTest,
  onFinishFull,
}) => {
  const isRtl = lang === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const NextIcon = isRtl ? ArrowLeft : ArrowRight;

  // Step index within full flow: 0=Lang, 1=Account, 2=OTP, 3=Habits, 4=FitnessTest, 5=Result
  const [step, setStep] = useState(0);
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [accountError, setAccountError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Email verification state
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [resentMsg, setResentMsg] = useState(false);

  // Habit selection state
  const [selectedPresetKeys, setSelectedPresetKeys] = useState<HabitKey[]>(CORE_KEYS);
  const [customHabits, setCustomHabits] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [showNudgeInline, setShowNudgeInline] = useState(false);
  const [nudgeShownLocal, setNudgeShownLocal] = useState(sevenHabitNudgeShown);
  const [pendingCustomTitle, setPendingCustomTitle] = useState('');

  // Fitness test state
  const [q1, setQ1] = useState<number>(0);
  const [q2, setQ2] = useState<number>(0);
  const [q3, setQ3] = useState<number>(0);
  const [hasHealthNote, setHasHealthNote] = useState<boolean>(false);
  const [computedLevel, setComputedLevel] = useState<FitnessLevel>('beginner');

  useEffect(() => {
    if (!open) return;
    setAuthMode(initialAuthMode);
    setPassword('');
    setAccountError('');
    setOtpError('');
    setResentMsg(false);
    setResetSent(false);
    setAuthBusy(false);
    setShowNudgeInline(false);
    setPendingCustomTitle('');
    setNudgeShownLocal(sevenHabitNudgeShown);
    setFirstName(initialFirstName);
    setLastName(initialLastName);
    setEmail(initialEmail);
    setResendTimer(30);

    if (mode === 'account') setStep(1);
    else if (mode === 'otp') setStep(2);
    else if (mode === 'test') setStep(4);
    else setStep(0);
    // Only re-initialise when the dialog opens or its mode changes. The initial*
    // props change as soon as sign-in succeeds (the app stores the account), and
    // depending on them used to throw the user back to step 0 right after login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode]);

  useEffect(() => {
    if (!open || step !== 2 || resendTimer <= 0) return;
    const id = window.setInterval(() => setResendTimer((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [open, step, resendTimer]);

  if (!open) return null;

  const totalSteps = mode === 'full' ? 5 : mode === 'account' ? 2 : 1;
  const displayStep =
    mode === 'full'
      ? Math.min(step + 1, 5)
      : mode === 'account'
        ? step === 2
          ? 2
          : 1
        : 1;

  const handleGoogleSignIn = async () => {
    setAccountError('');
    setResetSent(false);
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const parts = (u.displayName || '').trim().split(/\s+/);
      onCompleteAccount({
        firstName: parts[0] || (u.email ? u.email.split('@')[0] : ''),
        lastName: parts.slice(1).join(' '),
        email: u.email || '',
        isGuest: false,
        emailVerified: u.emailVerified,
      });
      if (mode === 'account') onClose();
      else setStep(3);
    } catch (err) {
      setAccountError(mapAuthError(err, lang).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setAccountError(
        lang === 'ar'
          ? 'أدخل بريدك الإلكتروني أولًا لإرسال رابط إعادة التعيين.'
          : lang === 'fr'
            ? 'Saisissez votre e-mail d’abord.'
            : 'Enter your email first to receive a reset link.'
      );
      return;
    }
    setAccountError('');
    setResetSent(false);
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetSent(true);
    } catch (err) {
      setAccountError(mapAuthError(err, lang).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setAccountError(
        lang === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح.'
          : lang === 'fr'
            ? 'Veuillez saisir un e-mail valide.'
            : 'Please enter a valid email.'
      );
      return;
    }
    if (authMode === 'signup' && !firstName.trim()) {
      setAccountError(
        lang === 'ar'
          ? 'يرجى إدخال الاسم.'
          : lang === 'fr'
            ? 'Veuillez saisir votre prénom.'
            : 'Please enter your first name.'
      );
      return;
    }
    if (!password || (authMode === 'signup' && password.length < 6)) {
      setAccountError(
        lang === 'ar'
          ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'
          : lang === 'fr'
            ? 'Mot de passe trop court (6 caractères min).'
            : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setAccountError(mapAuthError({ code: 'auth/network-request-failed' }, lang).message);
      return;
    }
    setAccountError('');
    setResetSent(false);
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const u = cred.user;
        const parts = (u.displayName || '').trim().split(/\s+/);
        onCompleteAccount({
          firstName: firstName.trim() || parts[0] || trimmedEmail.split('@')[0],
          lastName: lastName.trim() || parts.slice(1).join(' '),
          email: u.email || trimmedEmail,
          isGuest: false,
          emailVerified: u.emailVerified,
        });
        if (mode === 'account') onClose();
        else setStep(3);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
        if (fullName) {
          await updateProfile(cred.user, { displayName: fullName }).catch(() => {});
        }
        let verifyFailed: unknown = null;
        await sendEmailVerification(cred.user).catch((e) => {
          verifyFailed = e;
        });
        onCompleteAccount({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: cred.user.email || trimmedEmail,
          isGuest: false,
          emailVerified: cred.user.emailVerified,
        });
        setResendTimer(verifyFailed ? 0 : 30);
        setOtpError(verifyFailed ? mapAuthError(verifyFailed, lang).message : '');
        setStep(2);
      }
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      if (authMode === 'signup' && code === 'auth/email-already-in-use') setAuthMode('login');
      setAccountError(mapAuthError(err, lang).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGuestContinue = () => {
    onCompleteAccount({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: '',
      isGuest: true,
      emailVerified: false,
    });
    if (mode === 'account') onClose();
    else setStep(3);
  };

  const handleResendVerification = async () => {
    const u = auth.currentUser;
    if (!u) return;
    setOtpError('');
    setAuthBusy(true);
    try {
      await sendEmailVerification(u);
      setResendTimer(30);
      setResentMsg(true);
    } catch (err) {
      setOtpError(mapAuthError(err, lang).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckEmailVerified = async () => {
    const u = auth.currentUser;
    if (!u) {
      onClose();
      return;
    }
    setOtpError('');
    setAuthBusy(true);
    try {
      await u.reload();
      if (u.emailVerified) {
        onCompleteAccount({
          firstName: firstName.trim() || initialFirstName || (u.displayName || '').split(' ')[0] || '',
          lastName: lastName.trim() || initialLastName,
          email: u.email || email.trim() || initialEmail,
          isGuest: false,
          emailVerified: true,
        });
        if (mode === 'account' || mode === 'otp') onClose();
        else setStep(3);
      } else {
        setOtpError(
          lang === 'ar'
            ? 'لم يتم تأكيد البريد بعد. افتح الرسالة واضغط على الرابط ثم جرّب مجددًا.'
            : lang === 'fr'
              ? 'E-mail pas encore vérifié. Cliquez sur le lien reçu puis réessayez.'
              : 'Email not verified yet. Click the link in your inbox, then check again.'
        );
      }
    } catch (err) {
      setOtpError(mapAuthError(err, lang).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const togglePreset = (key: HabitKey) => {
    setSelectedPresetKeys((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1 && customHabits.length === 0) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const handleAddCustom = () => {
    const title = customInput.trim();
    if (!title) return;
    const totalCount = selectedPresetKeys.length + customHabits.length + 1;
    if (totalCount > 7 && !nudgeShownLocal) {
      setPendingCustomTitle(title);
      setShowNudgeInline(true);
      setNudgeShownLocal(true);
      return;
    }
    setCustomHabits((prev) => [...prev, title]);
    setCustomInput('');
  };

  const handleHabitsNext = () => {
    const today = getTodayKey();
    const mappedPresets: Habit[] = selectedPresetKeys.map((key) => {
      const existing = existingHabits.find((h) => h.key === key);
      const preset = t.habitPresets[key as keyof typeof t.habitPresets];
      if (existing) {
        return existing.paused ? resumeHabit(existing, today) : existing;
      }
      return {
        id: `h-${key}`,
        key,
        title: preset.title,
        subtitle: preset.subtitle,
        timeHint: preset.timeHint,
        createdAt: today,
        paused: false,
        history: {},
      };
    });

    const mappedCustom: Habit[] = customHabits.map((title, idx) => ({
      id: `h-custom-${Date.now()}-${idx}`,
      key: 'custom',
      title,
      subtitle: t.common.today,
      timeHint: '',
      createdAt: today,
      paused: false,
      history: {},
    }));

    onApplyHabits([...mappedPresets, ...mappedCustom], nudgeShownLocal);
    setStep(4);
  };

  const handleFinishTest = () => {
    const score = q1 + q2 + q3;
    let level: FitnessLevel = 'beginner';
    if (hasHealthNote) {
      level = 'beginner';
    } else if (score >= 5) {
      level = 'advanced';
    } else if (score >= 3) {
      level = 'intermediate';
    }
    setComputedLevel(level);
    onCompleteTest(level, hasHealthNote);
    setStep(5);
  };

  const handleFinalDone = () => {
    if (mode === 'full') onFinishFull();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-sheet-slide relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] shadow-2xl sm:rounded-3xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--line-hairline)] px-5 py-4">
          <div className="flex items-center gap-3">
            {mode === 'full' && step > 0 && step < 5 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 && authMode === 'login' ? 1 : Math.max(0, s - 1)))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-hairline)] text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)]"
                aria-label={t.common.back}
              >
                <BackIcon className="h-4 w-4" />
              </button>
            )}
            <div>
              <p className="text-xs font-medium text-[var(--ink-muted)] font-mono tabular-nums">
                {step === 5 ? t.onboarding.resultTitle : t.onboarding.stepOf(displayStep, totalSteps)}
              </p>
              <div className="mt-1 flex gap-1.5">
                {Array.from({ length: totalSteps }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i < displayStep ? 'w-6 bg-[var(--accent)]' : 'w-2 bg-[var(--bg-subtle)]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Step 0: Language */}
          {step === 0 && (
            <div className="animate-state-rise space-y-6">
              <div className="space-y-1.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Globe className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-2xl font-bold text-[var(--ink-primary)]">{t.onboarding.langTitle}</h2>
                <p className="text-sm text-[var(--ink-secondary)]">{t.onboarding.langSubtitle}</p>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    { code: 'ar', label: 'العربية', sub: 'الفصحى الواضحة · RTL' },
                    { code: 'en', label: 'English', sub: 'Clean international · LTR' },
                    { code: 'fr', label: 'Français', sub: 'Clair et naturel · LTR' },
                  ] as const
                ).map((item) => {
                  const active = lang === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => onChangeLang(item.code)}
                      className={`flex min-h-[60px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-start transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--line-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">{item.label}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{item.sub}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--line-strong)]'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                {t.common.next}
                <NextIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Step 1: Account */}
          {step === 1 && (
            <form onSubmit={handleAccountSubmit} className="animate-state-rise space-y-5">
              <div className="space-y-1.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <User className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-2xl font-bold text-[var(--ink-primary)]">{t.onboarding.accountTitle}</h2>
                <p className="text-sm text-[var(--ink-secondary)]">{t.onboarding.accountSubtitle}</p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setResetSent(false);
                    setAccountError('');
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-medium transition ${
                    authMode === 'signup'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {t.onboarding.modeSignup}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setResetSent(false);
                    setAccountError('');
                  }}
                  className={`min-h-[40px] rounded-lg text-sm font-medium transition ${
                    authMode === 'login'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {t.onboarding.modeLogin}
                </button>
              </div>

              {authMode === 'signup' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">{t.onboarding.firstName}</span>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent)]"
                      placeholder={lang === 'ar' ? 'مثال: أمين' : 'e.g. Amine'}
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">{t.onboarding.lastName}</span>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent)]"
                      placeholder={lang === 'ar' ? 'مثال: بن علي' : 'e.g. Ben Ali'}
                    />
                  </label>
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">{t.onboarding.email}</span>
                <input
                  type="email"
                  name="email"
                  dir="ltr"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent)]"
                  placeholder="name@example.com"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">{t.onboarding.password}</span>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleForgotPassword}
                      className="text-[11px] font-semibold text-[var(--accent)] hover:underline disabled:opacity-50"
                    >
                      {lang === 'ar'
                        ? 'نسيت كلمة المرور؟'
                        : lang === 'fr'
                          ? 'Mot de passe oublié ?'
                          : 'Forgot password?'}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  name="password"
                  dir="ltr"
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent)]"
                  placeholder="••••••••"
                />
              </label>

              {accountError && (
                <p className="break-words rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {accountError}
                </p>
              )}

              {resetSent && (
                <p className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent)]">
                  {lang === 'ar'
                    ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
                    : lang === 'fr'
                      ? 'Lien de réinitialisation envoyé par e-mail.'
                      : 'Password reset link sent to your email.'}
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {authMode === 'signup' ? t.onboarding.submitSignup : t.onboarding.submitLogin}
                  {!authBusy && <NextIcon className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleGoogleSignIn}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)] disabled:opacity-60"
                >
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {lang === 'ar'
                    ? 'المتابعة باستخدام Google'
                    : lang === 'fr'
                      ? 'Continuer avec Google'
                      : 'Continue with Google'}
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleGuestContinue}
                  className="flex min-h-[42px] w-full items-center justify-center rounded-2xl border border-[var(--line-hairline)] px-5 text-sm font-medium text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  {t.onboarding.continueGuest}
                </button>
              </div>
            </form>
          )}

          {/* Step 2: Real Firebase Email Verification Link */}
          {step === 2 && (
            <div className="animate-state-rise space-y-6">
              <div className="space-y-1.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Mail className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-2xl font-bold text-[var(--ink-primary)]">
                  {lang === 'ar'
                    ? 'تأكيد البريد الإلكتروني'
                    : lang === 'fr'
                      ? 'Vérifiez votre e-mail'
                      : 'Verify your email'}
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {lang === 'ar'
                    ? `أرسلنا رابط تأكيد حقيقي إلى ${email.trim() || initialEmail || auth.currentUser?.email || ''}. افتح الرسالة واضغط على الرابط لتوثيق حسابك.`
                    : lang === 'fr'
                      ? `Un lien de confirmation a été envoyé à ${email.trim() || initialEmail || auth.currentUser?.email || ''}.`
                      : `We sent a real verification link to ${email.trim() || initialEmail || auth.currentUser?.email || ''}. Open your inbox and click the link.`}
                </p>
              </div>

              {otpError && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {otpError}
                </p>
              )}

              {resentMsg && (
                <p className="text-xs font-medium text-[var(--accent)]">
                  {lang === 'ar'
                    ? 'أُعيد إرسال رابط التأكيد إلى بريدك.'
                    : lang === 'fr'
                      ? 'Lien de confirmation renvoyé.'
                      : 'Verification link resent.'}
                </p>
              )}

              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>
                  {resendTimer > 0
                    ? t.onboarding.otpResendIn(resendTimer)
                    : lang === 'ar'
                      ? 'لم تصلك الرسالة؟'
                      : lang === 'fr'
                        ? 'Pas reçu ?'
                        : 'Didn’t receive it?'}
                </span>
                <button
                  type="button"
                  disabled={resendTimer > 0 || authBusy}
                  onClick={handleResendVerification}
                  className="font-semibold text-[var(--accent)] disabled:opacity-40"
                >
                  {lang === 'ar' ? 'إعادة إرسال الرابط' : lang === 'fr' ? 'Renvoyer le lien' : 'Resend link'}
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleCheckEmailVerified}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {authBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  {lang === 'ar'
                    ? 'تم التأكيد — تحقّق الآن'
                    : lang === 'fr'
                      ? 'J’ai confirmé — vérifier'
                      : 'I verified — check now'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'account' || mode === 'otp') onClose();
                    else setStep(3);
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[var(--line-hairline)] text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {lang === 'ar' ? 'المتابعة لاحقًا' : lang === 'fr' ? 'Continuer plus tard' : 'Continue for now'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Habit selection */}
          {step === 3 && (
            <div className="animate-state-rise space-y-5">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[var(--ink-primary)]">{t.onboarding.habitsTitle}</h2>
                <p className="text-sm text-[var(--ink-secondary)]">{t.onboarding.habitsSubtitle}</p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">{t.onboarding.coreLabel}</p>
                {CORE_KEYS.map((key) => {
                  const preset = t.habitPresets[key as keyof typeof t.habitPresets];
                  const active = selectedPresetKeys.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => togglePreset(key)}
                      className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl border px-4 py-2.5 text-start transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--line-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">{preset.title}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{preset.subtitle}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--line-strong)]'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--ink-muted)]">{t.onboarding.optionalLabel}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {OPTIONAL_KEYS.map((key) => {
                    const preset = t.habitPresets[key as keyof typeof t.habitPresets];
                    const active = selectedPresetKeys.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => togglePreset(key)}
                        className={`flex min-h-[50px] items-center justify-between rounded-2xl border px-3.5 py-2 text-start transition ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--line-hairline)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <span className="text-sm font-medium text-[var(--ink-primary)]">{preset.title}</span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--line-strong)]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {customHabits.length > 0 && (
                <div className="space-y-2">
                  {customHabits.map((title, idx) => (
                    <div
                      key={idx}
                      className="flex min-h-[44px] items-center justify-between rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm"
                    >
                      <span className="font-medium text-[var(--ink-primary)]">{title}</span>
                      <button
                        type="button"
                        onClick={() => setCustomHabits((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        aria-label={t.common.delete}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustom();
                    }
                  }}
                  placeholder={t.onboarding.addCustomPlaceholder}
                  className="min-h-[46px] flex-1 rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[var(--line-strong)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <Plus className="h-4 w-4" />
                  {t.onboarding.addCustomBtn}
                </button>
              </div>

              {showNudgeInline && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">{t.stateMessages.moreThan7Title}</p>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{t.stateMessages.moreThan7Body}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNudgeInline(false);
                        setPendingCustomTitle('');
                        setCustomInput('');
                      }}
                      className="min-h-[40px] flex-1 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      {t.common.later}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (pendingCustomTitle) {
                          setCustomHabits((prev) => [...prev, pendingCustomTitle]);
                        }
                        setShowNudgeInline(false);
                        setPendingCustomTitle('');
                        setCustomInput('');
                      }}
                      className="min-h-[40px] flex-1 rounded-xl bg-[var(--accent)] text-xs font-semibold text-[var(--accent-ink)]"
                    >
                      {t.common.addAnyway}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleHabitsNext}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                {t.common.next}
                <NextIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Step 4: 4-question Fitness Test */}
          {step === 4 && (
            <div className="animate-state-rise space-y-6">
              <div className="space-y-1.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-2xl font-bold text-[var(--ink-primary)]">{t.onboarding.testTitle}</h2>
                <p className="text-sm text-[var(--ink-secondary)]">{t.onboarding.testSubtitle}</p>
              </div>

              {[
                { label: t.onboarding.q1, opts: t.onboarding.q1Opts, value: q1, setter: setQ1 },
                { label: t.onboarding.q2, opts: t.onboarding.q2Opts, value: q2, setter: setQ2 },
                { label: t.onboarding.q3, opts: t.onboarding.q3Opts, value: q3, setter: setQ3 },
              ].map((q, qi) => (
                <div key={qi} className="space-y-2.5">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    <span className="font-mono text-[var(--accent)]">{qi + 1}. </span>
                    {q.label}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {q.opts.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => q.setter(oi)}
                        className={`min-h-[48px] rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                          q.value === oi
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border-[var(--line-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  <span className="font-mono text-[var(--accent)]">4. </span>
                  {t.onboarding.q4}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setHasHealthNote(false)}
                    className={`min-h-[46px] rounded-xl border text-sm font-semibold transition ${
                      !hasHealthNote
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--line-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {t.onboarding.q4No}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasHealthNote(true)}
                    className={`min-h-[46px] rounded-xl border text-sm font-semibold transition ${
                      hasHealthNote
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-[var(--line-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {t.onboarding.q4Yes}
                  </button>
                </div>
                {hasHealthNote && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{t.onboarding.q4Warning}</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleFinishTest}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                {t.common.done}
                <Check className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Step 5: Test result */}
          {step === 5 && (
            <div className="animate-state-rise flex flex-col items-center space-y-5 py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Sparkles className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-[var(--ink-primary)]">{t.onboarding.resultTitle}</h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {t.onboarding.resultBody(t.levels[computedLevel])}
                </p>
              </div>
              <div className="w-full rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-4 text-start text-xs leading-relaxed text-[var(--ink-secondary)]">
                {t.workouts.medicalDisclaimer}
              </div>
              <button
                type="button"
                onClick={handleFinalDone}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                {t.onboarding.startJourney}
                <NextIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
