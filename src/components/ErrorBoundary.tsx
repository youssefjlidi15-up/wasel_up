import { Component, ErrorInfo, ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { failed: boolean };

const COPY = {
  ar: {
    title: 'حصل خطأ غير متوقع',
    body: 'بياناتك محفوظة على جهازك. جرّب إعادة تحميل الصفحة.',
    reload: 'إعادة التحميل',
    reset: 'مسح بيانات هذا الجهاز والبدء من جديد',
    confirm: 'سيتم حذف كل بيانات التطبيق على هذا الجهاز. متأكد؟',
  },
  en: {
    title: 'Something went wrong',
    body: 'Your data is safe on this device. Try reloading the page.',
    reload: 'Reload',
    reset: 'Erase data on this device and start over',
    confirm: 'This erases all app data on this device. Are you sure?',
  },
  fr: {
    title: 'Une erreur est survenue',
    body: 'Vos données restent sur cet appareil. Rechargez la page.',
    reload: 'Recharger',
    reset: 'Effacer les données de cet appareil et recommencer',
    confirm: 'Toutes les données de l’app seront effacées sur cet appareil. Sûr ?',
  },
} as const;

function currentLang(): keyof typeof COPY {
  try {
    const raw = localStorage.getItem('iltizem_app_v2');
    const l = raw ? (JSON.parse(raw) as { lang?: string }).lang : undefined;
    if (l === 'ar' || l === 'en' || l === 'fr') return l;
  } catch {
    // ignore
  }
  const n = (navigator.language || 'ar').slice(0, 2);
  return n === 'fr' ? 'fr' : n === 'en' ? 'en' : 'ar';
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const lang = currentLang();
    const c = COPY[lang];
    return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          fontFamily: 'system-ui, sans-serif',
          background: '#f6f6f4',
          color: '#1b1b1b',
        }}
      >
        <div style={{ maxWidth: 360, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>{c.title}</h1>
          <p style={{ fontSize: 14, color: '#555', marginBottom: 20 }}>{c.body}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ width: '100%', minHeight: 48, borderRadius: 16, border: 0, background: '#0f766e', color: '#fff', fontSize: 15, fontWeight: 600 }}
          >
            {c.reload}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!window.confirm(c.confirm)) return;
              try {
                localStorage.removeItem('iltizem_app_v2');
              } catch {
                // ignore
              }
              window.location.reload();
            }}
            style={{ marginTop: 12, background: 'none', border: 0, fontSize: 12, color: '#777', textDecoration: 'underline' }}
          >
            {c.reset}
          </button>
        </div>
      </div>
    );
  }
}
