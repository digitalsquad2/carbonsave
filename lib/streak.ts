// Pure streak calculation. All dates are ISO date strings (YYYY-MM-DD) so the
// logic is deterministic and testable — the caller supplies "today".

function daysBetween(a: string, b: string): number {
  const ms = Date.parse(b) - Date.parse(a)
  return Math.round(ms / 86_400_000)
}

export function nextStreak(
  currentStreak: number,
  lastTripDate: string | null,
  today: string
): number {
  if (!lastTripDate) return 1

  const gap = daysBetween(lastTripDate, today)
  if (gap === 0) return currentStreak // already counted today
  if (gap === 1) return currentStreak + 1 // consecutive day
  return 1 // missed a day — reset
}
