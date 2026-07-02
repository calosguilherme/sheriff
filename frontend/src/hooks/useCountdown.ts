import { useEffect, useState } from 'react';

function formatLabel(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function useCountdown(deadlineMs?: number): { remainingMs: number | null; label: string } {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!deadlineMs) return;
    const interval = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(interval);
  }, [deadlineMs]);

  if (!deadlineMs) {
    return { remainingMs: null, label: '' };
  }

  const remainingMs = Math.max(0, deadlineMs - now);
  return { remainingMs, label: formatLabel(remainingMs) };
}
