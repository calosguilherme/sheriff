const timers = new Map<string, NodeJS.Timeout>();

export function scheduleTimer(key: string, delayMs: number, callback: () => void): void {
  clearTimer(key);
  const handle = setTimeout(() => {
    timers.delete(key);
    callback();
  }, delayMs);
  timers.set(key, handle);
}

export function hasTimer(key: string): boolean {
  return timers.has(key);
}

export function clearTimer(key: string): void {
  const existing = timers.get(key);
  if (existing) {
    clearTimeout(existing);
    timers.delete(key);
  }
}

export function clearAllTimersForMatch(matchId: string): void {
  clearTimer(matchId);
  clearTimer(`${matchId}:voteKick`);
  clearTimer(`${matchId}:bot`);
}
