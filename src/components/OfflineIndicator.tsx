import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Lang } from '../types';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 start-4 z-50 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500 px-3 py-2 text-xs font-semibold text-white shadow-lg lg:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {lang === 'ar'
          ? 'دون اتصال — يتم الحفظ محلياً'
          : lang === 'fr'
            ? 'Hors ligne — sauvegarde locale'
            : 'Offline — saving locally'}
      </span>
    </div>
  );
};
