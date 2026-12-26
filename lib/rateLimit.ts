export function retryDelayMs(status: number, retryAfter: string | null, attempt: number): number {
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.max(1000, Math.min(60_000, seconds * 1000));
    const date = Date.parse(retryAfter);
    if (Number.isFinite(date)) return Math.max(1000, Math.min(60_000, date - Date.now()));
  }
  const multiplier = status === 429 ? 2 : 1;
  return Math.min(30_000, 1000 * multiplier * 2 ** Math.max(0, attempt));
}

export function rateLimitMessage(seconds: number): string {
  return `Too many requests — retrying in ${seconds}s.`;
}

export function isRateLimitError(error: unknown): boolean {
  return error instanceof Error && /\b429\b|too many requests|rate.?limit/i.test(error.message);
}
