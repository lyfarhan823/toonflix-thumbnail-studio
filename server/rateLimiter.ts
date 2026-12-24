// Serialized queue limiter for Jikan API (max ~2.5 req/sec to stay safely under 3 req/sec)
class AsyncQueueLimiter {
  private lastRun = 0;
  private chain: Promise<void> = Promise.resolve();

  constructor(private readonly minIntervalMs: number) {}

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.chain = this.chain.then(async () => {
        const now = Date.now();
        const wait = Math.max(0, this.minIntervalMs - (now - this.lastRun));
        if (wait > 0) {
          await new Promise((r) => setTimeout(r, wait));
        }
        this.lastRun = Date.now();
        try {
          resolve(await fn());
        } catch (err) {
          reject(err);
        }
      });
    });
  }
}

export const jikanLimiter = new AsyncQueueLimiter(420);

// Simple IP-based sliding window rate limiter for our own API routes
import type { Request, Response, NextFunction } from 'express';

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please slow down and try again shortly.',
      });
      return;
    }
    recent.push(now);
    hits.set(ip, recent);
    next();
  };
}
