import { useEffect, useState } from 'react';

function formatLabel(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function useCountdown(deadlineMs?: number): { remainingMs: number | null; label: string; progress: number } {
  const [now, setNow] = useState(() => Date.now());
  const [totalMs, setTotalMs] = useState<number | null>(null);

  useEffect(() => {
    if (!deadlineMs) {
      setTotalMs(null);
      return;
    }
    setTotalMs(Math.max(1, deadlineMs - Date.now()));
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(interval);
  }, [deadlineMs]);

  if (!deadlineMs) {
    return { remainingMs: null, label: '', progress: 0 };
  }

  const remainingMs = Math.max(0, deadlineMs - now);
  const progress = totalMs ? Math.min(1, remainingMs / totalMs) : 1;
  return { remainingMs, label: formatLabel(remainingMs), progress };
}
