export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
}

const globalForRateLimit = globalThis as unknown as {
  rateLimitStore?: Map<string, number[]>;
};

const store: Map<string, number[]> =
  globalForRateLimit.rateLimitStore ?? new Map<string, number[]>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.rateLimitStore = store;
}

/**
 * In-memory sliding-window rate limiter behind a RateLimiter interface
 * so it can be swapped for Redis / Upstash later without changing callers.
 */
export class InMemorySlidingWindowLimiter implements RateLimiter {
  async check(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - windowMs;
    const existing = store.get(key) ?? [];
    const active = existing.filter((ts) => ts > windowStart);

    if (active.length >= limit) {
      const oldest = active[0] ?? now;
      const resetAt = oldest + windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
      store.set(key, active);
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfterSeconds,
      };
    }

    active.push(now);
    store.set(key, active);

    // Opportunistic cleanup to keep memory bounded
    if (store.size > 5000) {
      for (const [k, timestamps] of store.entries()) {
        if (timestamps.every((ts) => ts <= windowStart)) {
          store.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - active.length),
      resetAt: now + windowMs,
      retryAfterSeconds: 0,
    };
  }
}

export const rateLimiter: RateLimiter = new InMemorySlidingWindowLimiter();

export function getClientIp(headersLike: Headers): string {
  const forwarded = headersLike.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headersLike.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "Retry-After": String(result.retryAfterSeconds),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
}
