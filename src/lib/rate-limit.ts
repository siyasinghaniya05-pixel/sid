/**
 * Sliding-window rate limiter and failed-login lockout tracker.
 */

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 5;

const requestLog = new Map<string, number[]>();
const loginFailureLog = new Map<
  string,
  { count: number; lockedUntil: number; lastAttempt: number }
>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS
): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (requestLog.get(key) ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    requestLog.set(key, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  requestLog.set(key, timestamps);

  if (requestLog.size > 5000) {
    for (const [entryKey, entryTs] of requestLog.entries()) {
      if (entryTs.every((ts) => ts <= cutoff)) {
        requestLog.delete(entryKey);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export function checkLoginLockout(key: string): {
  locked: boolean;
  retryAfterSeconds: number;
} {
  const record = loginFailureLog.get(key);
  if (!record) return { locked: false, retryAfterSeconds: 0 };

  const now = Date.now();
  if (record.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  if (now - record.lastAttempt > LOGIN_LOCKOUT_MS) {
    loginFailureLog.delete(key);
  }

  return { locked: false, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string): {
  attempts: number;
  locked: boolean;
} {
  const now = Date.now();
  const existing = loginFailureLog.get(key);
  const count =
    existing && now - existing.lastAttempt <= LOGIN_LOCKOUT_MS
      ? existing.count + 1
      : 1;

  const locked = count >= LOGIN_MAX_FAILURES;
  loginFailureLog.set(key, {
    count,
    lockedUntil: locked ? now + LOGIN_LOCKOUT_MS : 0,
    lastAttempt: now,
  });

  return { attempts: count, locked };
}

export function clearLoginFailures(key: string): void {
  loginFailureLog.delete(key);
}
