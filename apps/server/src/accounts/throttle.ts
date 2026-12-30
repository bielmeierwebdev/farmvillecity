/** Eimer-Verfahren je Schlüssel (Adresse oder E-Mail): `burst` Versuche sofort, danach `perMinute` neue je Minute. */
export function throttle(perMinute: number, burst: number, now: () => number) {
  const buckets = new Map<string, { tokens: number; at: number }>(), fullAfter = (burst / perMinute) * 60_000;
  return (key: string): boolean => {
    const t = now();
    if (buckets.size > 10_000) for (const [k, b] of buckets) if (t - b.at > fullAfter) buckets.delete(k);
    const b = buckets.get(key) ?? { tokens: burst, at: t };
    const tokens = Math.min(burst, b.tokens + ((t - b.at) / 60_000) * perMinute), ok = tokens >= 1;
    buckets.set(key, { tokens: ok ? tokens - 1 : tokens, at: t });
    return ok;
  };
}
