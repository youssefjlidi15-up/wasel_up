import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Dumbbell,
  Edit3,
  Globe,
  Loader2,
  LogOut,
  MailCheck,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { AppState, Lang } from '../types';
import { Translations } from '../i18n/translations';
import {
  getNotificationPermission,
  NotificationPermissionState,
  requestNotificationPermission,
  sendTestNotification,
} from '../utils/notifications';
import { PWAInstallButton } from './PWAInstallButton';

export type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error';

interface ProfileViewProps {
  state: AppState;
  t: Translations;
  lang: Lang;
  syncStatus: SyncStatus;
  onChangeLang: (lang: Lang) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onUpdateReminders: (patch: {
    remindersEnabled?: boolean;
    morningReminder?: string;
    eveningReminder?: string;
  }) => void;
  onToggleSound: () => void;
  onUpdateName: (firstName: string, lastName: string) => void;
  onSignOut: () => void;
  onDeleteAccount: () => Promise<{ ok: boolean; message?: string }>;
  onOpenOnboarding: (mode: 'full' | 'account' | 'otp' | 'test') => void;
  onOpenLanding: () => void;
  onResetAll: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  t,
  lang,
  syncStatus,
  onChangeLang,
  onChangeTheme,
  onUpdateReminders,
  onToggleSound,
  onUpdateName,
  onSignOut,
  onDeleteAccount,
  onOpenOnboarding,
  onOpenLanding,
  onResetAll,
}) => {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [firstDraft, setFirstDraft] = useState(state.user.firstName);
  const [lastDraft, setLastDraft] = useState(state.user.lastName);
  const [notifPerm, setNotifPerm] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );
  const [notifFeedback, setNotifFeedback] = useState('');

  const fullName = [state.user.firstName, state.user.lastName].filter(Boolean).join(' ');

  return (
    <div className="animate-state-rise space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.profile.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account summary card */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <User className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                {!editingName ? (
                  <>
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-lg font-bold text-[var(--ink-primary)]">
                        {fullName || t.profile.guestBadge}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setFirstDraft(state.user.firstName);
                          setLastDraft(state.user.lastName);
                          setEditingName(true);
                        }}
                        aria-label={t.common.edit}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="truncate text-xs text-[var(--ink-muted)]">
                      {state.user.email || t.profile.guestBadge}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                      {state.user.isGuest ? (
                        t.profile.guestBadge
                      ) : state.user.emailVerified ? (
                        <>
                          <MailCheck className="h-3.5 w-3.5" />
                          {t.profile.verifiedBadge}
                        </>
                      ) : (
                        t.profile.unverifiedBadge
                      )}
                    </p>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onUpdateName(firstDraft.trim(), lastDraft.trim());
                      setEditingName(false);
                    }}
                    className="space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        autoFocus
                        value={firstDraft}
                        onChange={(e) => setFirstDraft(e.target.value)}
                        placeholder={t.onboarding.firstName}
                        className="min-h-[36px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                      />
                      <input
                        type="text"
                        value={lastDraft}
                        onChange={(e) => setLastDraft(e.target.value)}
                        placeholder={t.onboarding.lastName}
                        className="min-h-[36px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        className="flex min-h-[32px] items-center gap-1 rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-ink)]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {t.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className="flex min-h-[32px] items-center justify-center rounded-lg border border-[var(--line-hairline)] px-2 text-xs text-[var(--ink-muted)]"
                        aria-label={t.common.cancel}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[var(--line-hairline)] rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] py-3.5 rtl:divide-x-reverse">
              <div className="px-3 text-center">
                <p className="flex items-center justify-center gap-1 font-mono text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                  <Award className="h-4 w-4 text-[var(--accent)]" />
                  {state.user.xp}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">{t.profile.xpTotal}</p>
              </div>
              <div className="px-3 text-center">
                <p className="text-base font-bold text-[var(--accent)]">
                  {t.levels[state.user.fitnessLevel]}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">{t.profile.fitnessLevel}</p>
              </div>
            </div>

            <div className="space-y-2">
              {state.user.isGuest ? (
                <button
                  type="button"
                  onClick={() => onOpenOnboarding('account')}
                  className="min-h-[46px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                >
                  {t.profile.createAccountNow}
                </button>
              ) : !state.user.emailVerified ? (
                <button
                  type="button"
                  onClick={() => onOpenOnboarding('otp')}
                  className="min-h-[46px] w-full rounded-2xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]"
                >
                  {t.profile.verifyEmailNow}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => onOpenOnboarding('full')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--line-hairline)] px-4 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                {t.profile.openOnboarding}
              </button>

              {!state.user.isGuest && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-red-500/25 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {lang === 'ar' ? 'تسجيل الخروج' : lang === 'fr' ? 'Se déconnecter' : 'Sign out'}
                </button>
              )}
            </div>
          </div>

          {/* Weekly grace rule explanation */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
              {t.profile.graceRuleTitle}
            </div>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t.profile.graceRuleBody}
            </p>
          </div>
        </section>

        {/* Preferences & Scientific Sources */}
        <section className="lg:col-span-7 space-y-4">
          {/* Language & Appearance */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                <Globe className="h-4 w-4 text-[var(--accent)]" />
                {t.profile.language}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { code: 'ar', label: 'العربية' },
                    { code: 'en', label: 'English' },
                    { code: 'fr', label: 'Français' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onChangeLang(item.code)}
                    className={`min-h-[44px] rounded-xl border text-sm font-semibold transition ${
                      lang === item.code
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--line-hairline)] pt-5 space-y-2.5">
              <p className="text-sm font-bold text-[var(--ink-primary)]">{t.profile.appearance}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                    state.theme === 'light'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  {t.profile.lightMode}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                    state.theme === 'dark'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  {t.profile.darkMode}
                </button>
              </div>
            </div>
          </div>

          {/* Reminders & Sound */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                  <Bell className="h-4 w-4 text-[var(--accent)]" />
                  {t.profile.remindersTitle}
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">{t.profile.remindersDesc}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateReminders({ remindersEnabled: !state.user.remindersEnabled })
                }
                aria-pressed={state.user.remindersEnabled}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  state.user.remindersEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--bg-subtle)]'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    state.user.remindersEnabled ? 'end-1' : 'start-1'
                  }`}
                />
              </button>
            </div>

            {state.user.remindersEnabled && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      {t.profile.morningTime}
                    </span>
                    <input
                      type="time"
                      value={state.user.morningReminder}
                      onChange={(e) => onUpdateReminders({ morningReminder: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      {t.profile.eveningTime}
                    </span>
                    <input
                      type="time"
                      value={state.user.eveningReminder}
                      onChange={(e) => onUpdateReminders({ eveningReminder: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {notifPerm === 'granted'
                      ? lang === 'ar'
                        ? 'إشعارات المتصفح مفعّلة ✓'
                        : lang === 'fr'
                          ? 'Notifications activées ✓'
                          : 'Browser notifications enabled ✓'
                      : notifPerm === 'denied'
                        ? lang === 'ar'
                          ? 'الإشعارات محظورة من إعدادات المتصفح.'
                          : lang === 'fr'
                            ? 'Notifications bloquées dans le navigateur.'
                            : 'Notifications blocked in browser settings.'
                        : notifPerm === 'unsupported'
                          ? lang === 'ar'
                            ? 'هذا المتصفح لا يدعم الإشعارات المباشرة.'
                            : lang === 'fr'
                              ? 'Notifications non prises en charge.'
                              : 'Browser notifications are not supported here.'
                          : lang === 'ar'
                            ? 'فعّل الإشعارات لتصلك التذكيرات فعلياً.'
                            : lang === 'fr'
                              ? 'Activez les notifications pour recevoir les rappels.'
                              : 'Enable notifications to receive real alerts.'}
                  </p>
                  {notifPerm === 'default' && (
                    <button
                      type="button"
                      onClick={() => {
                        void requestNotificationPermission().then((perm) => {
                          setNotifPerm(perm);
                          if (perm === 'granted') {
                            sendTestNotification(lang);
                            setNotifFeedback(
                              lang === 'ar'
                                ? 'أُرسل إشعار تجريبي.'
                                : lang === 'fr'
                                  ? 'Notification test envoyée.'
                                  : 'Test alert sent.'
                            );
                          }
                        });
                      }}
                      className="min-h-[34px] rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-ink)]"
                    >
                      {lang === 'ar' ? 'تفعيل الإشعارات' : lang === 'fr' ? 'Activer' : 'Enable'}
                    </button>
                  )}
                  {notifPerm === 'granted' && (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = sendTestNotification(lang);
                        setNotifFeedback(
                          ok
                            ? lang === 'ar'
                              ? 'أُرسل إشعار تجريبي.'
                              : lang === 'fr'
                                ? 'Notification test envoyée.'
                                : 'Test alert sent.'
                            : ''
                        );
                      }}
                      className="min-h-[34px] rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      {lang === 'ar' ? 'تجربة' : lang === 'fr' ? 'Tester' : 'Test'}
                    </button>
                  )}
                </div>
                {notifFeedback && (
                  <p className="text-[11px] font-medium text-[var(--accent)]">{notifFeedback}</p>
                )}
              </div>
            )}

            <div className="flex items-start justify-between gap-4 border-t border-[var(--line-hairline)] pt-5">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                  <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                  {t.profile.soundTitle}
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">{t.profile.soundDesc}</p>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={state.user.soundEnabled}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  state.user.soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--bg-subtle)]'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    state.user.soundEnabled ? 'end-1' : 'start-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Expandable Books & Scientific Sources */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <button
              type="button"
              onClick={() => setSourcesOpen((v) => !v)}
              className="flex min-h-[56px] w-full items-center justify-between px-5 py-3 text-start transition hover:bg-[var(--bg-canvas)]/60"
            >
              <span className="flex items-center gap-2.5 text-sm font-bold text-[var(--ink-primary)]">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                {t.profile.sourcesTitle}
              </span>
              {sourcesOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--ink-muted)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
              )}
            </button>
            {sourcesOpen && (
              <div className="space-y-3 border-t border-[var(--line-hairline)] p-5">
                <p className="text-xs text-[var(--ink-secondary)]">{t.profile.sourcesIntro}</p>
                <div className="space-y-2.5">
                  {t.profile.sourcesList.map((src, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <p className="text-sm font-bold text-[var(--ink-primary)]">{src.title}</p>
                      <p className="text-[11px] font-medium text-[var(--accent)]">{src.author}</p>
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">{src.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions & Reset */}
          <div className="rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">{t.profile.actionsTitle}</h3>
            <div className="flex flex-wrap gap-2.5">
              <PWAInstallButton lang={lang} />
              <button
                type="button"
                onClick={onOpenLanding}
                className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line-hairline)] px-4 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Globe className="h-4 w-4 text-[var(--accent)]" />
                {lang === 'ar'
                  ? 'الصفحة الرئيسية والتثبيت'
                  : lang === 'fr'
                    ? 'Page d’accueil & installation'
                    : 'Home & phone install'}
              </button>
              <button
                type="button"
                onClick={() => onOpenOnboarding('test')}
                className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line-hairline)] px-4 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                <Dumbbell className="h-4 w-4 text-[var(--accent)]" />
                {t.profile.retakeFitnessTest}
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                className="flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-500/30 px-4 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/10 dark:text-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
                {t.profile.resetData}
              </button>
              {!state.user.isGuest && (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError('');
                    setDeleteConfirmOpen(true);
                  }}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-red-500/30 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                  {lang === 'ar'
                    ? 'حذف الحساب'
                    : lang === 'fr'
                      ? 'Supprimer le compte'
                      : 'Delete account'}
                </button>
              )}
            </div>

            {state.user.isGuest ? (
              <p className="text-[11px] text-[var(--ink-muted)]">{t.profile.localStorageNote}</p>
            ) : (
              <p
                className={`flex items-center gap-1.5 text-[11px] font-medium ${
                  syncStatus === 'error'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[var(--accent)]'
                }`}
              >
                {syncStatus === 'syncing' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : syncStatus === 'error' ? (
                  <CloudOff className="h-3.5 w-3.5" />
                ) : (
                  <Cloud className="h-3.5 w-3.5" />
                )}
                {syncStatus === 'syncing'
                  ? lang === 'ar'
                    ? 'جارٍ المزامنة مع السحابة…'
                    : lang === 'fr'
                      ? 'Synchronisation en cours…'
                      : 'Syncing with cloud…'
                  : syncStatus === 'error'
                    ? lang === 'ar'
                      ? 'تعذّرت المزامنة — تم الحفظ محلياً.'
                      : lang === 'fr'
                        ? 'Synchronisation impossible — sauvegardé localement.'
                        : 'Cloud sync paused — saved locally.'
                    : lang === 'ar'
                      ? 'المزامنة السحابية نشطة — بياناتك محفوظة بأمان.'
                      : lang === 'fr'
                        ? 'Synchronisation cloud active — données sauvegardées.'
                        : 'Cloud sync active — your data is backed up.'}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Inline Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="animate-sheet-slide w-full max-w-sm space-y-4 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  {t.profile.resetConfirmTitle}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">{t.profile.resetConfirmBody}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-hairline)] text-xs font-medium text-[var(--ink-secondary)]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetConfirmOpen(false);
                  onResetAll();
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700"
              >
                {t.common.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Delete Account Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="animate-sheet-slide w-full max-w-sm space-y-4 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  {lang === 'ar'
                    ? 'حذف الحساب نهائياً؟'
                    : lang === 'fr'
                      ? 'Supprimer définitivement le compte ?'
                      : 'Permanently delete account?'}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {lang === 'ar'
                    ? 'سيُحذف حسابك وجميع بياناتك المتزامنة سحابياً نهائياً ولا يمكن التراجع عن ذلك.'
                    : lang === 'fr'
                      ? 'Votre compte et toutes vos données cloud seront supprimés définitivement.'
                      : 'Your account and all synced cloud data will be permanently deleted.'}
                </p>
              </div>
            </div>
            {deleteError && (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeleteConfirmOpen(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-hairline)] text-xs font-medium text-[var(--ink-secondary)] disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => {
                  setDeleteBusy(true);
                  setDeleteError('');
                  void onDeleteAccount().then((res) => {
                    setDeleteBusy(false);
                    if (res.ok) {
                      setDeleteConfirmOpen(false);
                    } else if (res.message) {
                      setDeleteError(res.message);
                    }
                  });
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {lang === 'ar' ? 'نعم، احذف الحساب' : lang === 'fr' ? 'Supprimer' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
