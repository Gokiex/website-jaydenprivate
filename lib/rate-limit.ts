const bucket = new Map<string, number[]>();

export function isRateLimited(key: string, max = 4, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const history = (bucket.get(key) ?? []).filter((t) => now - t < windowMs);

  if (history.length >= max) {
    bucket.set(key, history);
    return true;
  }

  history.push(now);
  bucket.set(key, history);
  return false;
}
