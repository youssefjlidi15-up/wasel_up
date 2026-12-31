import { Lang } from '../types';
import { getTodayKey } from './storage';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

const SENT_LOG_KEY = 'iltizem_notif_sent_v1';

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return getNotificationPermission();
  }
}

export function showAppNotification(title: string, body: string, tag?: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      void navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag,
          })
        )
        .catch(() => {
          new Notification(title, { body, icon: '/pwa-192x192.png', tag });
        });
      return true;
    }
    new Notification(title, { body, icon: '/pwa-192x192.png', tag });
    return true;
  } catch {
    return false;
  }
}

export function sendTestNotification(lang: Lang): boolean {
  const title = lang === 'ar' ? 'واصل — تذكير تجريبي' : lang === 'fr' ? 'Wasel — Rappel test' : 'Wasel — Test reminder';
  const body =
    lang === 'ar'
      ? 'التنبيهات مفعّلة بنجاح. سنذكّرك بلطف في أوقاتك المحددة.'
      : lang === 'fr'
        ? 'Les notifications sont actives. Nous vous rappellerons doucement aux heures choisies.'
        : 'Notifications are active. We will gently remind you at your chosen times.';
  return showAppNotification(title, body, 'iltizem-test');
}

function readSentLog(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(SENT_LOG_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function markSent(key: string): void {
  try {
    const today = getTodayKey();
    const log = readSentLog();
    const pruned: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(log)) {
      if (k.startsWith(today)) pruned[k] = v;
    }
    pruned[key] = true;
    localStorage.setItem(SENT_LOG_KEY, JSON.stringify(pruned));
  } catch {
    // Ignore storage errors
  }
}

export function checkAndFireReminder(params: {
  enabled: boolean;
  morningHHMM: string;
  eveningHHMM: string;
  lang: Lang;
  dayQualified: boolean;
}): 'morning' | 'evening' | null {
  if (!params.enabled) return null;
  if (getNotificationPermission() !== 'granted') return null;

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = getTodayKey(now);
  const sent = readSentLog();

  const morningKey = `${today}:morning`;
  if (hhmm === params.morningHHMM && !sent[morningKey]) {
    const title =
      params.lang === 'ar'
        ? 'صباح الإنجاز — واصل'
        : params.lang === 'fr'
          ? 'Bonjour — Wasel'
          : 'Morning check-in — Wasel';
    const body =
      params.lang === 'ar'
        ? 'ابدأ بعادة صغيرة واحدة اليوم لتثبت إيقاعك.'
        : params.lang === 'fr'
          ? 'Commencez par une petite habitude aujourd’hui.'
          : 'Start with one small habit today to set your rhythm.';
    if (showAppNotification(title, body, morningKey)) {
      markSent(morningKey);
      return 'morning';
    }
  }

  const eveningKey = `${today}:evening`;
  if (hhmm === params.eveningHHMM && !sent[eveningKey] && !params.dayQualified) {
    const title =
      params.lang === 'ar'
        ? 'ختام اليوم — واصل'
        : params.lang === 'fr'
          ? 'Fin de journée — Wasel'
          : 'Evening check-in — Wasel';
    const body =
      params.lang === 'ar'
        ? 'ما زال بإمكانك الوصول إلى 60% لاحتساب يومك.'
        : params.lang === 'fr'
          ? 'Vous pouvez encore atteindre 60 % pour valider votre journée.'
          : 'You can still hit 60% to count today.';
    if (showAppNotification(title, body, eveningKey)) {
      markSent(eveningKey);
      return 'evening';
    }
  }

  return null;
}

/** Returns YYYY-MM-DD for the Monday of the week containing the given date. */
export function getWeekStartKey(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return getTodayKey(d);
}
