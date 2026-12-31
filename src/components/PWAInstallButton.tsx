import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Lang } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Lang;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const label =
    lang === 'ar' ? 'تثبيت التطبيق' : lang === 'fr' ? 'Installer l’app' : 'Install app';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-soft)] px-3 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]'
            : 'flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--line-hairline)] px-3 text-xs font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)]'
              : 'flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line-hairline)] px-4 text-xs font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]'
          }
        >
          <Share className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span>{label}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
          >
            <div className="animate-sheet-slide w-full max-w-sm space-y-4 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  {lang === 'ar'
                    ? 'التثبيت على iPhone / iPad'
                    : lang === 'fr'
                      ? 'Installer sur iPhone / iPad'
                      : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {lang === 'ar' ? (
                  <>
                    <li>1. اضغط على زر <strong>المشاركة (Share)</strong> أسفل Safari.</li>
                    <li>2. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>.</li>
                  </>
                ) : lang === 'fr' ? (
                  <>
                    <li>1. Appuyez sur le bouton <strong>Partager</strong> dans Safari.</li>
                    <li>2. Choisissez <strong>Sur l’écran d’accueil</strong>.</li>
                  </>
                ) : (
                  <>
                    <li>1. Tap the <strong>Share</strong> button in Safari.</li>
                    <li>2. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  </>
                )}
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[42px] w-full rounded-xl bg-[var(--accent)] text-xs font-semibold text-[var(--accent-ink)]"
              >
                {lang === 'ar' ? 'حسناً' : lang === 'fr' ? 'Fermer' : 'Done'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
