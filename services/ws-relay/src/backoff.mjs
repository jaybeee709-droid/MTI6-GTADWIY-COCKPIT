// Reconnect backoff + circuit breaker (lane12 design: 1s->2->4 cap 30s,
// full jitter; 5 failed connects or any 429 in 5min -> open 60s doubling
// to 900s cap; half-open = single attempt). Pure + injectable rng/clock.
export function backoffDelayMs(attempt, { baseMs = 1_000, capMs = 30_000, rng = Math.random } = {}) {
  const ceiling = Math.min(capMs, baseMs * 2 ** Math.max(0, attempt));
  return Math.floor(rng() * ceiling); // full jitter
}

export class CircuitBreaker {
  constructor({ failureThreshold = 5, windowMs = 300_000, openMs = 60_000, maxOpenMs = 900_000, now = Date.now } = {}) {
    this.failureThreshold = failureThreshold;
    this.windowMs = windowMs;
    this.baseOpenMs = openMs;
    this.maxOpenMs = maxOpenMs;
    this.now = now;
    this.failures = [];       // timestamps inside window
    this.openUntil = 0;
    this.currentOpenMs = openMs;
    this.halfOpenInFlight = false;
  }
  get isOpen() { return this.now() < this.openUntil; }
  // May a connect attempt start now?
  canAttempt() {
    if (this.isOpen) return false;
    if (this.halfOpenInFlight) return false; // one half-open probe at a time
    return true;
  }
  beginAttempt() {
    if (this.openUntil !== 0 && !this.isOpen) this.halfOpenInFlight = true; // half-open probe
  }
  recordSuccess() {
    this.failures = [];
    this.openUntil = 0;
    this.currentOpenMs = this.baseOpenMs;
    this.halfOpenInFlight = false;
  }
  // rateLimited=true (HTTP 429 / provider throttle) opens immediately.
  recordFailure({ rateLimited = false } = {}) {
    const t = this.now();
    this.halfOpenInFlight = false;
    this.failures = this.failures.filter((f) => t - f < this.windowMs);
    this.failures.push(t);
    if (rateLimited || this.failures.length >= this.failureThreshold) {
      this.openUntil = t + this.currentOpenMs;
      this.currentOpenMs = Math.min(this.maxOpenMs, this.currentOpenMs * 2);
      this.failures = [];
      return { opened: true, openUntil: this.openUntil };
    }
    return { opened: false, openUntil: this.openUntil };
  }
  retryAfterMs() { return Math.max(0, this.openUntil - this.now()); }
  snapshot() {
    return {
      open: this.isOpen,
      openUntil: this.openUntil || null,
      retryAfterMs: this.retryAfterMs(),
      failuresInWindow: this.failures.length,
    };
  }
}
