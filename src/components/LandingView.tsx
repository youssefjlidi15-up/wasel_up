import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Moon,
  Share,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { Lang } from '../types';
import { BrandLogo } from './BrandLogo';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface LandingViewProps {
  lang: Lang;
  theme: 'light' | 'dark';
  hasExistingProgress: boolean;
  onChangeLang: (lang: Lang) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onStartOnboarding: () => void;
  onOpenSignIn: () => void;
  onEnterApp: () => void;
}

const COPY = {
  ar: {
    brand: 'واصل',
    navFeatures: 'المزايا',
    navDownload: 'التثبيت',
    navHow: 'كيف يعمل',
    navCta: 'ابدأ الآن',
    navCtaReturn: 'افتح التطبيق',
    heroTitle: 'عاداتك وتمارينك في إيقاع يومي هادئ',
    heroBody:
      'واصل يساعدك على تثبيت عاداتك اليومية، متابعة نومك بدقة، وممارسة تمارين وزن الجسم في البيت بدون معدات أو إعلانات.',
    heroPrimary: 'ابدأ مجاناً',
    heroPrimaryReturn: 'العودة إلى يومك',
    heroSecondary: 'تسجيل الدخول',
    heroMeta: 'عربي · English · Français · يعمل دون اتصال · مزامنة سحابية',
    heroImgAlt: 'شاب يستعد لتمارين الصباح في غرفة هادئة ومشمسة',
    featuresTitle: 'كل ما تحتاجه لتستمر دون ضغط',
    featuresSub: 'أربع أدوات مترابطة بُنيت على قاعدة بسيطة: الاستمرارية أهم من الكمال.',
    f1Num: '01',
    f1Title: 'نظام العادات وعتبة 60%',
    f1Body:
      'لا تحتاج لإتمام 100% كل يوم لتحافظ على سلسلتك. إنجاز 60% يكفي لاحتساب يومك، مع يوم مسامحة أسبوعي واحد يحمي إيقاعك عند الظروف الطارئة.',
    f1Meta: 'يومك محتسب عند 60% · يوم مسامحة أسبوعي',
    f2Num: '02',
    f2Title: 'تتبّع النوم الفعلي',
    f2Body:
      'اضغط عند الاستلقاء على السرير وعند الاستيقاظ، ويحسب التطبيق مدة النوم الصافية تلقائياً بعد خصم 15 دقيقة كبداية نوم، مع منحنى لآخر 14 يوماً.',
    f2Meta: 'خصم 15 دقيقة تلقائياً · منحنى 14 يوماً',
    f3Num: '03',
    f3Title: 'تمارين وزن الجسم في البيت',
    f3Body:
      'خطة من 6 أيام بدون أي معدات مع مؤقّت حي، تنبيهات صوتية هادئة، حفظ للتقدم عند الإيقاف المؤقت، واختبار لياقة يضبط مستواك.',
    f3Meta: 'مبتدئ · متوسط · متقدم · 6 أيام',
    f4Num: '04',
    f4Title: 'تقويم الالتزام ومزامنة سحابية',
    f4Body:
      'شاهد كل شهر برموز واضحة لنسبة التزامك اليومي، واستخدم التطبيق دون إنترنت مع خيار ربط حسابك عبر Google أو البريد الإلكتروني.',
    f4Meta: 'حفظ محلي · مزامنة اختيارية · بدون تتبّع',
    downloadTitle: 'ثبّت واصل على هاتفك',
    downloadSub:
      'يعمل واصل كتطبيق مستقل مباشرة من المتصفح على Android و iOS — يفتح بملء الشاشة، يحفظ بياناتك، ويعمل حتى دون اتصال.',
    androidTitle: 'هاتف Android',
    androidBadge: 'Chrome · Edge · Samsung',
    androidStep1: 'افتح هذا الرابط في متصفح Chrome على هاتفك.',
    androidStep2: 'اضغط على زر التثبيت أدناه، أو من قائمة المتصفح (⋮) اختر «تثبيت التطبيق».',
    androidInstallNow: 'تثبيت على Android الآن',
    androidInstalled: 'التطبيق مثبّت على هذا الجهاز',
    iosTitle: 'هاتف iPhone / iPad',
    iosBadge: 'متصفح Safari',
    iosStep1: 'افتح الرابط داخل متصفح Safari ثم اضغط على زر المشاركة.',
    iosStep2: 'مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية» ليظهر بجانب تطبيقاتك.',
    iosGuideBtn: 'عرض خطوات iOS بالتفصيل',
    copyLink: 'نسخ رابط التطبيق لفتحه على الهاتف',
    copiedLink: 'تم نسخ الرابط',
    downloadNote: 'لا يتطلب متجر Google Play أو App Store — تحديثات تلقائية ومجاني بالكامل.',
    howTitle: 'ابدأ في أقل من دقيقة',
    s1Num: '01',
    s1Title: 'اختر عاداتك الأساسية',
    s1Body: 'ابدأ بـ 3 إلى 5 عادات بسيطة واضحة مثل القراءة أو النوم المبكر أو التمرين.',
    s2Num: '02',
    s2Title: 'حدّد مستواك الرياضي',
    s2Body: 'اختبار سريع من 4 أسئلة يضبط لك عدد المجموعات ومدة كل تمرين بما يناسبك.',
    s3Num: '03',
    s3Title: 'حافظ على الإيقاع لا الكمال',
    s3Body: 'تابع تقدمك في التقويم الشهري، وفعّل المزامنة السحابية وقتما أردت.',
    finalTitle: 'جاهز لبناء روتين يستمر معك؟',
    finalBody: 'ابدأ كضيف الآن أو اربط حسابك لحفظ تقدمك على كل أجهزتك.',
    footerCopy: '© 2026 واصل · جميع الحقوق محفوظة',
    footerOpenApp: 'الدخول للتطبيق',
    iosModalTitle: 'التثبيت على iPhone / iPad',
    iosModalStep1: 'افتح هذا الرابط داخل متصفح Safari (ليس Chrome أو المتصفح الداخلي).',
    iosModalStep2: 'اضغط على أيقونة المشاركة في شريط Safari بالأسفل.',
    iosModalStep3: 'مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».',
    iosModalClose: 'حسناً',
  },
  en: {
    brand: 'Wasel',
    navFeatures: 'Features',
    navDownload: 'Install',
    navHow: 'How it works',
    navCta: 'Start now',
    navCtaReturn: 'Open app',
    heroTitle: 'Daily habits and workouts in one calm rhythm',
    heroBody:
      'Wasel helps you keep consistent daily habits, measure real sleep duration, and train at home with zero equipment and zero ads.',
    heroPrimary: 'Start free',
    heroPrimaryReturn: 'Back to today',
    heroSecondary: 'Sign in',
    heroMeta: 'Arabic · English · French · Offline ready · Cloud sync',
    heroImgAlt: 'A calm athlete preparing for a morning bodyweight routine in a sunlit room',
    featuresTitle: 'Everything you need to stay consistent',
    featuresSub: 'Four connected tools built around one simple rule: steady rhythm beats perfection.',
    f1Num: '01',
    f1Title: 'Daily habits & 60% rule',
    f1Body:
      'You do not need 100% every day to protect your streak. Reaching 60% counts today, backed by one weekly grace day for busy days.',
    f1Meta: 'Day counted at 60% · Weekly grace day',
    f2Num: '02',
    f2Title: 'Real sleep tracking',
    f2Body:
      'Tap when you get into bed and when you wake up. Net sleep is calculated automatically after 15 minutes of onset latency, with a 14-day curve.',
    f2Meta: '15 min onset latency · 14-day curve',
    f3Num: '03',
    f3Title: 'Home bodyweight training',
    f3Body:
      'A 6-day no-equipment split with a live countdown player, subtle audio cues, saved paused sessions, and a short level check.',
    f3Meta: 'Beginner · Intermediate · Advanced · 6 days',
    f4Num: '04',
    f4Title: 'Commitment calendar & cloud sync',
    f4Body:
      'Review every month with clear daily symbols, work offline anytime, and optionally sync across devices with Google or email.',
    f4Meta: 'Offline first · Optional sync · No tracking',
    downloadTitle: 'Install Wasel on your phone',
    downloadSub:
      'Wasel runs as a standalone web app directly from your browser on Android and iOS — full screen, fast, and available offline.',
    androidTitle: 'Android phone',
    androidBadge: 'Chrome · Edge · Samsung',
    androidStep1: 'Open this link in Chrome on your Android phone.',
    androidStep2: 'Tap the install button below, or open the browser menu (⋮) and choose “Install app”.',
    androidInstallNow: 'Install on Android now',
    androidInstalled: 'App is installed on this device',
    iosTitle: 'iPhone / iPad',
    iosBadge: 'Safari browser',
    iosStep1: 'Open this link in Safari and tap the Share button.',
    iosStep2: 'Scroll down and choose “Add to Home Screen” to launch Wasel like a native app.',
    iosGuideBtn: 'View iOS install steps',
    copyLink: 'Copy app link to open on phone',
    copiedLink: 'Link copied',
    downloadNote: 'No app store download needed — free with automatic updates.',
    howTitle: 'Start in under a minute',
    s1Num: '01',
    s1Title: 'Pick your core habits',
    s1Body: 'Begin with 3 to 5 simple habits like reading, early sleep, or daily movement.',
    s2Num: '02',
    s2Title: 'Set your training level',
    s2Body: 'A 4-question check tunes your sets and timers safely to your current pace.',
    s3Num: '03',
    s3Title: 'Keep going, not perfect',
    s3Body: 'Track monthly consistency on the calendar and enable cloud sync whenever you want.',
    finalTitle: 'Ready to build a routine that sticks?',
    finalBody: 'Start as a guest right away or sign in to keep your progress synced.',
    footerCopy: '© 2026 Wasel · All rights reserved',
    footerOpenApp: 'Open app',
    iosModalTitle: 'Install on iPhone / iPad',
    iosModalStep1: 'Open this link in Safari (not Chrome or an in-app browser).',
    iosModalStep2: 'Tap the Share icon in the Safari toolbar.',
    iosModalStep3: 'Scroll down, tap “Add to Home Screen”, then confirm “Add”.',
    iosModalClose: 'Done',
  },
  fr: {
    brand: 'Wasel',
    navFeatures: 'Fonctions',
    navDownload: 'Installer',
    navHow: 'Fonctionnement',
    navCta: 'Commencer',
    navCtaReturn: 'Ouvrir l’app',
    heroTitle: 'Vos habitudes et séances dans un rythme calme',
    heroBody:
      'Wasel vous aide à tenir vos habitudes quotidiennes, mesurer votre vrai sommeil et vous entraîner à la maison sans matériel ni publicité.',
    heroPrimary: 'Commencer gratuitement',
    heroPrimaryReturn: 'Retour à aujourd’hui',
    heroSecondary: 'Se connecter',
    heroMeta: 'Arabe · English · Français · Hors ligne · Sync cloud',
    heroImgAlt: 'Un sportif se préparant calmement pour sa séance matinale dans une pièce lumineuse',
    featuresTitle: 'L’essentiel pour tenir sur la durée',
    featuresSub: 'Quatre outils reliés autour d’une règle simple : la régularité compte plus que la perfection.',
    f1Num: '01',
    f1Title: 'Habitudes & seuil à 60 %',
    f1Body:
      'Pas besoin de 100 % chaque jour. Atteindre 60 % valide la journée, avec un jour de grâce hebdomadaire pour garder votre rythme.',
    f1Meta: 'Journée validée à 60 % · Jour de grâce',
    f2Num: '02',
    f2Title: 'Suivi du sommeil réel',
    f2Body:
      'Appuyez en vous couchant et au réveil. La durée nette est calculée après 15 min d’endormissement, avec une courbe sur 14 jours.',
    f2Meta: '15 min d’endormissement · Courbe 14 jours',
    f3Num: '03',
    f3Title: 'Entraînement poids du corps',
    f3Body:
      'Un programme de 6 jours sans matériel avec minuteur en direct, repères sonores discrets et reprise de séance interrompue.',
    f3Meta: 'Débutant · Intermédiaire · Avancé · 6 jours',
    f4Num: '04',
    f4Title: 'Calendrier & synchro cloud',
    f4Body:
      'Consultez chaque mois avec des symboles clairs, utilisez l’app hors ligne et sauvegardez avec Google ou e-mail.',
    f4Meta: 'Hors ligne · Sync optionnelle · Sans suivi',
    downloadTitle: 'Installer Wasel sur votre téléphone',
    downloadSub:
      'Wasel fonctionne comme une application autonome sur Android et iOS directement depuis le navigateur — plein écran et hors ligne.',
    androidTitle: 'Téléphone Android',
    androidBadge: 'Chrome · Edge · Samsung',
    androidStep1: 'Ouvrez ce lien dans Chrome sur votre téléphone Android.',
    androidStep2: 'Appuyez sur le bouton ci-dessous, ou ouvrez le menu (⋮) puis « Installer l’application ».',
    androidInstallNow: 'Installer sur Android',
    androidInstalled: 'Application installée sur cet appareil',
    iosTitle: 'iPhone / iPad',
    iosBadge: 'Navigateur Safari',
    iosStep1: 'Ouvrez ce lien dans Safari puis touchez le bouton Partager.',
    iosStep2: 'Choisissez « Sur l’écran d’accueil » pour lancer Wasel comme une vraie app.',
    iosGuideBtn: 'Voir les étapes iOS',
    copyLink: 'Copier le lien pour l’ouvrir sur mobile',
    copiedLink: 'Lien copié',
    downloadNote: 'Aucun passage par le store requis — gratuit avec mises à jour automatiques.',
    howTitle: 'Prêt en moins d’une minute',
    s1Num: '01',
    s1Title: 'Choisissez vos habitudes',
    s1Body: 'Commencez par 3 à 5 habitudes simples comme la lecture, le sommeil ou le sport.',
    s2Num: '02',
    s2Title: 'Réglez votre niveau',
    s2Body: 'Un test rapide de 4 questions adapte vos séries et temps de repos.',
    s3Num: '03',
    s3Title: 'Continuez sans pression',
    s3Body: 'Suivez votre constance mensuelle et activez le cloud quand vous voulez.',
    finalTitle: 'Prêt à installer une routine durable ?',
    finalBody: 'Commencez immédiatement en invité ou connectez-vous pour synchroniser.',
    footerCopy: '© 2026 Wasel · Tous droits réservés',
    footerOpenApp: 'Ouvrir l’app',
    iosModalTitle: 'Installer sur iPhone / iPad',
    iosModalStep1: 'Ouvrez ce lien dans Safari (pas Chrome ni un navigateur intégré).',
    iosModalStep2: 'Touchez l’icône Partager dans la barre Safari.',
    iosModalStep3: 'Faites défiler, touchez « Sur l’écran d’accueil », puis « Ajouter ».',
    iosModalClose: 'Fermer',
  },
} as const;

export const LandingView: React.FC<LandingViewProps> = ({
  lang,
  theme,
  hasExistingProgress,
  onChangeLang,
  onChangeTheme,
  onStartOnboarding,
  onOpenSignIn,
  onEnterApp,
}) => {
  const c = COPY[lang];
  const isRtl = lang === 'ar';
  const ArrowNext = isRtl ? ArrowLeft : ArrowRight;
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [workoutImgFailed, setWorkoutImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [iosModalOpen, setIosModalOpen] = useState(false);

  const handleCopyUrl = () => {
    const url = window.location.origin;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      void navigator.clipboard
        .writeText(url)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2400);
        })
        .catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Top Bar Contract: exactly 3 zones (wordmark — links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 border-b border-[var(--line-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand mark + single-line wordmark */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[var(--ink-primary)]"
          >
            <BrandLogo className="h-8 w-8 shrink-0" />
            <span className="font-display">{c.brand}</span>
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-[var(--ink-secondary)] md:flex"
          >
            <a
              href="#features"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink-primary)]"
            >
              {c.navFeatures}
            </a>
            <a
              href="#download"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink-primary)]"
            >
              {c.navDownload}
            </a>
            <a
              href="#how"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink-primary)]"
            >
              {c.navHow}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={hasExistingProgress ? onEnterApp : onStartOnboarding}
              className="min-h-[40px] whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              {hasExistingProgress ? c.navCtaReturn : c.navCta}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section 1: Hero Split */}
        <section className="grid grid-cols-1 items-stretch gap-8 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <h1
              className="font-display font-bold leading-[1.15] tracking-tight text-[var(--ink-primary)]"
              style={{ fontSize: 'clamp(2.1rem, 4.1vw, 3.4rem)' }}
            >
              {c.heroTitle}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[17px]">
              {c.heroBody}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={hasExistingProgress ? onEnterApp : onStartOnboarding}
                className="flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <span>{hasExistingProgress ? c.heroPrimaryReturn : c.heroPrimary}</span>
                <ArrowNext className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenSignIn}
                className="min-h-[48px] whitespace-nowrap rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
              >
                {c.heroSecondary}
              </button>

              <a
                href="#download"
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap px-2 text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{c.navDownload}</span>
              </a>
            </div>

            <p className="pt-2 text-xs text-[var(--ink-muted)]">{c.heroMeta}</p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-subtle)] sm:min-h-[340px]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/wasel_hero_morning_1798398497535.jpg"
                  alt={c.heroImgAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-4 bg-[var(--accent-soft)] p-8 text-center">
                  <BrandLogo className="h-16 w-16" />
                  <p className="font-display text-xl font-bold text-[var(--ink-primary)]">
                    {c.brand}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Core Capabilities Asymmetric Bento */}
        <section id="features" className="scroll-mt-20 border-t border-[var(--line-hairline)] py-14 sm:py-20">
          <div className="max-w-2xl space-y-2 pb-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              {c.featuresTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {c.featuresSub}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* 01 Wide card */}
            <article className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
              <div className="space-y-3">
                <p className="font-mono text-xs font-medium tabular-nums text-[var(--accent)]">
                  {c.f1Num}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  {c.f1Title}
                </h3>
                <p className="max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {c.f1Body}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line-hairline)] pt-5">
                <p className="text-xs text-[var(--ink-muted)]">{c.f1Meta}</p>
                {/* Clean inline visual: 60% progress arc */}
                <div className="flex items-center gap-3" aria-hidden="true">
                  <svg viewBox="0 0 48 48" className="h-11 w-11 -rotate-90">
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      fill="none"
                      stroke="var(--bg-subtle)"
                      strokeWidth="5"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 18}
                      strokeDashoffset={2 * Math.PI * 18 * 0.4}
                    />
                  </svg>
                  <span className="font-mono text-lg font-semibold tabular-nums text-[var(--ink-primary)]">
                    60%
                  </span>
                </div>
              </div>
            </article>

            {/* 02 Sleep curve card */}
            <article className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-3">
                <p className="font-mono text-xs font-medium tabular-nums text-[var(--accent)]">
                  {c.f2Num}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  {c.f2Title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{c.f2Body}</p>
              </div>
              <div className="space-y-3 border-t border-[var(--line-hairline)] pt-5">
                <svg
                  viewBox="0 0 260 56"
                  className="h-14 w-full"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="26"
                    x2="260"
                    y2="26"
                    stroke="var(--line-strong)"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <path
                    d="M6 34 C 34 42, 54 18, 86 24 C 118 30, 140 40, 170 20 C 198 6, 224 18, 254 14"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="254" cy="14" r="4" fill="var(--accent)" />
                </svg>
                <p className="text-xs text-[var(--ink-muted)]">{c.f2Meta}</p>
              </div>
            </article>

            {/* 03 Male bodyweight workout card */}
            <article className="flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] lg:col-span-5">
              <div className="space-y-3 p-6 pb-0 sm:p-8 sm:pb-0">
                <p className="font-mono text-xs font-medium tabular-nums text-[var(--accent)]">
                  {c.f3Num}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  {c.f3Title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{c.f3Body}</p>
                <p className="text-xs text-[var(--ink-muted)]">{c.f3Meta}</p>
              </div>
              <div className="mt-2 h-44 w-full overflow-hidden border-t border-[var(--line-hairline)] bg-[var(--bg-subtle)]">
                {!workoutImgFailed ? (
                  <img
                    src="/src/assets/images/male_pushup_1798390038716.jpg"
                    alt={c.f3Title}
                    referrerPolicy="no-referrer"
                    onError={() => setWorkoutImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[var(--accent-soft)] text-xs font-medium text-[var(--accent)]">
                    {c.f3Title}
                  </div>
                )}
              </div>
            </article>

            {/* 04 Calendar + sync card */}
            <article className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
              <div className="space-y-3">
                <p className="font-mono text-xs font-medium tabular-nums text-[var(--accent)]">
                  {c.f4Num}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  {c.f4Title}
                </h3>
                <p className="max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {c.f4Body}
                </p>
              </div>
              <div className="space-y-4 border-t border-[var(--line-hairline)] pt-5">
                <div className="grid grid-cols-7 gap-2 font-mono text-xs tabular-nums" aria-hidden="true">
                  {['★', '✓', '✓', '−', '★', '✓', '★', '✓', '★', '✓', '✓', '·', '✓', '★'].map(
                    (sym, idx) => (
                      <div
                        key={idx}
                        className={`flex h-9 items-center justify-center rounded-xl border border-[var(--line-hairline)] ${
                          sym === '★'
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : sym === '✓'
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'bg-[var(--bg-canvas)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {sym}
                      </div>
                    )
                  )}
                </div>
                <p className="text-xs text-[var(--ink-muted)]">{c.f4Meta}</p>
              </div>
            </article>
          </div>
        </section>

        {/* Section 3: Download / Install on Android & iOS */}
        <section id="download" className="scroll-mt-20 border-t border-[var(--line-hairline)] py-14 sm:py-20">
          <div className="max-w-2xl space-y-2 pb-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              {c.downloadTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {c.downloadSub}
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
            {/* Android Card */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="flex items-center gap-2.5 font-display text-xl font-bold text-[var(--ink-primary)]">
                      <Smartphone className="h-5 w-5 text-[var(--accent)]" />
                      {c.androidTitle}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">{c.androidBadge}</span>
                  </div>
                </div>
                <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  <li className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                      1.
                    </span>
                    <span>{c.androidStep1}</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                      2.
                    </span>
                    <span>{c.androidStep2}</span>
                  </li>
                </ol>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                {isInstalled ? (
                  <p className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent)]">
                    <Check className="h-4 w-4" />
                    {c.androidInstalled}
                  </p>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={() => void install()}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                  >
                    <Download className="h-4 w-4" />
                    {c.androidInstallNow}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? c.copiedLink : c.copyLink}
                  </button>
                )}
              </div>
            </div>

            {/* iOS Card */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="flex items-center gap-2.5 font-display text-xl font-bold text-[var(--ink-primary)]">
                      <Share className="h-5 w-5 text-[var(--accent)]" />
                      {c.iosTitle}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">{c.iosBadge}</span>
                  </div>
                </div>
                <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  <li className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                      1.
                    </span>
                    <span>{c.iosStep1}</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                      2.
                    </span>
                    <span>{c.iosStep2}</span>
                  </li>
                </ol>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIosModalOpen(true)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-canvas)] px-5 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <ExternalLink className="h-4 w-4 text-[var(--accent)]" />
                  {c.iosGuideBtn}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-[var(--ink-muted)]">{c.downloadNote}</p>
        </section>

        {/* Section 4: How it works + Final CTA */}
        <section id="how" className="scroll-mt-20 border-t border-[var(--line-hairline)] py-14 sm:py-20">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            {c.howTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 divide-y divide-[var(--line-hairline)] border-y border-[var(--line-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
            {[
              { num: c.s1Num, title: c.s1Title, body: c.s1Body },
              { num: c.s2Num, title: c.s2Title, body: c.s2Body },
              { num: c.s3Num, title: c.s3Title, body: c.s3Body },
            ].map((item) => (
              <div key={item.num} className="space-y-2 py-6 md:px-6 md:first:ps-0 md:last:pe-0">
                <p className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                  {item.num}
                </p>
                <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-7 sm:flex-row sm:items-center sm:p-10">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                {c.finalTitle}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">{c.finalBody}</p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={hasExistingProgress ? onEnterApp : onStartOnboarding}
                className="flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)]"
              >
                <span>{hasExistingProgress ? c.heroPrimaryReturn : c.heroPrimary}</span>
                <ArrowNext className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with language & theme toggles */}
      <footer className="border-t border-[var(--line-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <BrandLogo className="h-7 w-7" />
              <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                {c.brand}
              </span>
            </div>
            <span className="text-xs text-[var(--ink-muted)]">{c.footerCopy}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEnterApp}
              className="text-xs font-semibold text-[var(--ink-secondary)] transition hover:text-[var(--ink-primary)]"
            >
              {c.footerOpenApp}
            </button>
            <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-canvas)] p-1">
              {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`min-h-[30px] rounded-lg px-2.5 text-xs font-semibold uppercase transition ${
                    lang === code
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
              onClick={() => onChangeTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line-hairline)] text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </footer>

      {/* iOS Safari Install Guide Modal */}
      {iosModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-sheet-slide w-full max-w-sm space-y-5 rounded-3xl border border-[var(--line-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo className="h-9 w-9 shrink-0" />
                <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                  {c.iosModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIosModalOpen(false)}
                aria-label={c.iosModalClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
              <li className="flex gap-2.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                  1.
                </span>
                <span>{c.iosModalStep1}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                  2.
                </span>
                <span>{c.iosModalStep2}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                  3.
                </span>
                <span>{c.iosModalStep3}</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="min-h-[44px] w-full rounded-xl bg-[var(--accent)] text-sm font-semibold text-[var(--accent-ink)]"
            >
              {c.iosModalClose}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
