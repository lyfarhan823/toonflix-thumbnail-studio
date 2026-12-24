import { Router } from 'express';
import { cache, fetchWithRetry } from '../cache.js';
import { jikanLimiter } from '../rateLimiter.js';

export const jikanRouter = Router();

const JIKAN_BASE = 'https://api.jikan.moe/v4';

async function jikanGet(path: string, ttlMs = 10 * 60 * 1000) {
  const cached = cache.get<unknown>(`jikan:${path}`);
  if (cached) return cached;

  const data = await jikanLimiter.schedule(async () => {
    const res = await fetchWithRetry(`${JIKAN_BASE}${path}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'ToonFlixThumbnailStudio/1.0' },
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Jikan API ${res.status}: ${text.slice(0, 200) || res.statusText}`);
    }
    return res.json();
  });

  cache.set(`jikan:${path}`, data, ttlMs);
  return data;
}

jikanRouter.get('/top', async (req, res) => {
  try {
    const filter = typeof req.query.filter === 'string' ? req.query.filter : 'airing';
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 12));
    const params = new URLSearchParams({ limit: String(limit) });
    if (filter && filter !== 'all') params.set('filter', filter);
    const data = await jikanGet(`/top/anime?${params.toString()}`, 15 * 60 * 1000);
    res.json(data);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to fetch trending anime from Jikan.',
    });
  }
});

jikanRouter.get('/search', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 16));
    const page = Math.max(1, Number(req.query.page) || 1);

    if (!q) {
      res.status(400).json({ error: 'Search query "q" is required.' });
      return;
    }

    const params = new URLSearchParams({
      q,
      limit: String(limit),
      page: String(page),
      sfw: 'true',
    });
    if (type && ['tv', 'movie', 'ova', 'special', 'ona', 'music'].includes(type.toLowerCase())) {
      params.set('type', type.toLowerCase());
    }

    const data = await jikanGet(`/anime?${params.toString()}`, 8 * 60 * 1000);
    res.json(data);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to search anime on Jikan.',
    });
  }
});

jikanRouter.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid MyAnimeList ID.' });
      return;
    }
    const data = await jikanGet(`/anime/${id}/full`, 20 * 60 * 1000);
    res.json(data);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to fetch anime details from Jikan.',
    });
  }
});
