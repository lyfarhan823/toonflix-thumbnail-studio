import { Router } from 'express';
import { cache, fetchWithRetry } from '../cache.js';
import { config, isTmdbConfigured } from '../config.js';
import { scoreTmdbCandidates, type TmdbCandidate } from '../utils/matcher.js';

export const tmdbRouter = Router();

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';

function requireTmdbConfig(): boolean {
  return isTmdbConfigured();
}

async function tmdbGet<T = Record<string, unknown>>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  ttlMs = 15 * 60 * 1000
): Promise<T> {
  if (!requireTmdbConfig()) {
    const err = new Error(
      'TMDB is not configured. Add TMDB_API_KEY or TMDB_READ_ACCESS_TOKEN to your backend .env file.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (config.tmdbReadAccessToken) {
    headers.Authorization = `Bearer ${config.tmdbReadAccessToken}`;
  } else if (config.tmdbApiKey) {
    sp.set('api_key', config.tmdbApiKey);
  }

  const cacheKey = `tmdb:${path}?${sp.toString().replace(/api_key=[^&]+/, 'api_key=***')}`;
  const cached = cache.get<T>(cacheKey);
  if (cached) return cached;

  const url = `${TMDB_BASE}${path}${sp.toString() ? `?${sp.toString()}` : ''}`;
  const res = await fetchWithRetry(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`TMDB API ${res.status}: ${body.slice(0, 220) || res.statusText}`) as Error & { status?: number };
    err.status = res.status === 401 ? 401 : 502;
    throw err;
  }

  const json = (await res.json()) as T;
  cache.set(cacheKey, json, ttlMs);
  return json;
}

function enrichImage(path: string | null | undefined, size = 'original') {
  return path ? `${TMDB_IMG}/${size}${path}` : null;
}

tmdbRouter.get('/search', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const mediaType = typeof req.query.type === 'string' ? req.query.type : 'multi';
    const year = typeof req.query.year === 'string' ? req.query.year : undefined;

    if (!q) {
      res.status(400).json({ error: 'Search query "q" is required.' });
      return;
    }

    const endpoint =
      mediaType === 'movie'
        ? '/search/movie'
        : mediaType === 'tv'
        ? '/search/tv'
        : '/search/multi';

    const params: Record<string, string | undefined> = {
      query: q,
      include_adult: 'false',
      language: 'en-US',
      page: String(Math.max(1, Number(req.query.page) || 1)),
    };
    if (year && mediaType === 'movie') params.year = year;
    if (year && mediaType === 'tv') params.first_air_date_year = year;

    const data = await tmdbGet<{ results?: TmdbCandidate[]; total_results?: number }>(
      endpoint,
      params,
      8 * 60 * 1000
    );

    const results = (data.results || [])
      .filter((r) => (mediaType === 'multi' ? r.media_type === 'movie' || r.media_type === 'tv' : true))
      .map((r) => ({
        ...r,
        media_type: (r.media_type || (mediaType === 'movie' ? 'movie' : 'tv')) as 'movie' | 'tv',
        poster_url: enrichImage(r.poster_path, 'w500'),
        poster_original_url: enrichImage(r.poster_path, 'original'),
        backdrop_url: enrichImage(r.backdrop_path, 'w1280'),
        backdrop_original_url: enrichImage(r.backdrop_path, 'original'),
      }));

    res.json({ results, total_results: data.total_results || results.length });
  } catch (err) {
    const status = (err as { status?: number }).status || 502;
    res.status(status).json({ error: err instanceof Error ? err.message : 'TMDB search failed.' });
  }
});

tmdbRouter.post('/match', async (req, res) => {
  try {
    const {
      title,
      englishTitle,
      originalTitle,
      altTitles,
      year,
      type,
      season,
    } = req.body || {};

    if (!title && !englishTitle && !originalTitle) {
      res.status(400).json({ error: 'At least one title is required for matching.' });
      return;
    }

    const searchQueries = Array.from(
      new Set(
        [englishTitle, title, originalTitle]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .map((s) =>
            s
              .replace(/\b(season|cour|part)\s*\d+\b/gi, '')
              .replace(/\b\d+(st|nd|rd|th)\s+season\b/gi, '')
              .replace(/[:\-–—]\s*$/, '')
              .trim()
          )
      )
    ).slice(0, 2);

    const candidateMap = new Map<string, TmdbCandidate>();
    const isMovie = /movie|film/i.test(String(type || ''));
    const primaryEndpoint = isMovie ? '/search/movie' : '/search/tv';

    for (const q of searchQueries) {
      const data = await tmdbGet<{ results?: TmdbCandidate[] }>(primaryEndpoint, {
        query: q,
        include_adult: 'false',
        language: 'en-US',
      });
      for (const r of data.results || []) {
        const mt = isMovie ? 'movie' : 'tv';
        candidateMap.set(`${mt}:${r.id}`, { ...r, media_type: mt });
      }
      // Also query multi if few results
      if (candidateMap.size < 3) {
        const multi = await tmdbGet<{ results?: TmdbCandidate[] }>('/search/multi', {
          query: q,
          include_adult: 'false',
          language: 'en-US',
        });
        for (const r of multi.results || []) {
          if (r.media_type === 'movie' || r.media_type === 'tv') {
            candidateMap.set(`${r.media_type}:${r.id}`, r);
          }
        }
      }
    }

    const scored = scoreTmdbCandidates(
      {
        title: String(title || englishTitle || originalTitle),
        englishTitle,
        originalTitle,
        altTitles: Array.isArray(altTitles) ? altTitles : [],
        year: year ? Number(year) : null,
        type,
        season: season ? Number(season) : null,
      },
      Array.from(candidateMap.values())
    ).map((m) => ({
      ...m,
      poster_url: enrichImage(m.poster_path, 'w500'),
      poster_original_url: enrichImage(m.poster_path, 'original'),
      backdrop_url: enrichImage(m.backdrop_path, 'w1280'),
      backdrop_original_url: enrichImage(m.backdrop_path, 'original'),
    }));

    const topMatch = scored[0] || null;
    const autoConfirmed = Boolean(topMatch && topMatch.confidence >= 82);

    res.json({
      autoConfirmed,
      bestMatch: autoConfirmed ? topMatch : null,
      candidates: scored.slice(0, 10),
    });
  } catch (err) {
    const status = (err as { status?: number }).status || 502;
    res.status(status).json({ error: err instanceof Error ? err.message : 'TMDB match failed.' });
  }
});

tmdbRouter.get('/:type/:id/images', async (req, res) => {
  try {
    const mediaType = req.params.type === 'movie' ? 'movie' : req.params.type === 'tv' ? 'tv' : null;
    const id = Number(req.params.id);
    if (!mediaType || !Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid TMDB type or ID.' });
      return;
    }

    const data = await tmdbGet<{
      posters?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
      backdrops?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
      logos?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
    }>(`/${mediaType}/${id}/images`, {
      include_image_language: 'en,ja,hi,null',
    });

    const sortImages = <T extends { iso_639_1: string | null; vote_average: number; width: number }>(
      arr: T[] = [],
      preferNoText = false
    ) =>
      [...arr]
        .sort((a, b) => {
          if (preferNoText) {
            const aNull = a.iso_639_1 === null ? 1 : 0;
            const bNull = b.iso_639_1 === null ? 1 : 0;
            if (aNull !== bNull) return bNull - aNull;
          }
          const aScore = (a.iso_639_1 === 'en' ? 3 : a.iso_639_1 === null ? 2 : 1) * 10 + a.vote_average;
          const bScore = (b.iso_639_1 === 'en' ? 3 : b.iso_639_1 === null ? 2 : 1) * 10 + b.vote_average;
          if (Math.abs(bScore - aScore) > 0.2) return bScore - aScore;
          return b.width - a.width;
        })
        .slice(0, 30);

    res.json({
      posters: sortImages(data.posters, false).map((p) => ({
        ...p,
        previewUrl: enrichImage(p.file_path, 'w500'),
        url: enrichImage(p.file_path, 'original'),
      })),
      backdrops: sortImages(data.backdrops, true).map((b) => ({
        ...b,
        previewUrl: enrichImage(b.file_path, 'w780'),
        url: enrichImage(b.file_path, 'original'),
      })),
      logos: sortImages(data.logos, false).map((l) => ({
        ...l,
        previewUrl: enrichImage(l.file_path, 'w500'),
        url: enrichImage(l.file_path, 'original'),
      })),
    });
  } catch (err) {
    const status = (err as { status?: number }).status || 502;
    res.status(status).json({ error: err instanceof Error ? err.message : 'TMDB images failed.' });
  }
});

tmdbRouter.get('/:type/:id', async (req, res) => {
  try {
    const mediaType = req.params.type === 'movie' ? 'movie' : req.params.type === 'tv' ? 'tv' : null;
    const id = Number(req.params.id);
    if (!mediaType || !Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid TMDB type or ID.' });
      return;
    }

    const details = await tmdbGet<Record<string, unknown>>(`/${mediaType}/${id}`, {
      language: 'en-US',
      append_to_response: 'images,alternative_titles',
      include_image_language: 'en,ja,hi,null',
    });

    const images = (details.images as {
      posters?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
      backdrops?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
      logos?: Array<{ file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number }>;
    }) || {};

    res.json({
      ...details,
      media_type: mediaType,
      poster_url: enrichImage(details.poster_path as string | null, 'original'),
      backdrop_url: enrichImage(details.backdrop_path as string | null, 'original'),
      images: {
        posters: (images.posters || []).slice(0, 30).map((p) => ({
          ...p,
          previewUrl: enrichImage(p.file_path, 'w500'),
          url: enrichImage(p.file_path, 'original'),
        })),
        backdrops: (images.backdrops || []).slice(0, 30).map((b) => ({
          ...b,
          previewUrl: enrichImage(b.file_path, 'w780'),
          url: enrichImage(b.file_path, 'original'),
        })),
        logos: (images.logos || []).slice(0, 20).map((l) => ({
          ...l,
          previewUrl: enrichImage(l.file_path, 'w500'),
          url: enrichImage(l.file_path, 'original'),
        })),
      },
    });
  } catch (err) {
    const status = (err as { status?: number }).status || 502;
    res.status(status).json({ error: err instanceof Error ? err.message : 'TMDB details failed.' });
  }
});
