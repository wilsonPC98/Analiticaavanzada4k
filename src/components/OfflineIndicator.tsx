import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-panel fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-amber-950 shadow-lg border border-amber-400/60"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <span>Sin internet · Usando tus notas guardadas</span>
    </div>
  );
}
