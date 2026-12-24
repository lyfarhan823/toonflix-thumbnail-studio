import { getSavedBackendUrl } from './storage';
import type {
  ServerStatus,
  TmdbImageItem,
  TmdbMatchCandidate,
  UnifiedSearchResult,
} from '../types/studio';

function apiBase(): string {
  return getSavedBackendUrl();
}

function mapJikanAnime(item: Record<string, unknown>): UnifiedSearchResult {
  const images = (item.images as { jpg?: { large_image_url?: string; image_url?: string } }) || {};
  const genres = Array.isArray(item.genres)
    ? item.genres.map((g: { name?: string }) => g.name || '').filter(Boolean)
    : [];
  const themes = Array.isArray(item.themes)
    ? item.themes.map((g: { name?: string }) => g.name || '').filter(Boolean)
    : [];
  const studios = Array.isArray(item.studios)
    ? item.studios.map((s: { name?: string }) => s.name || '').filter(Boolean)
    : [];
  const titles = Array.isArray(item.titles)
    ? item.titles.map((t: { title?: string }) => t.title || '').filter(Boolean)
    : [];
  const aired = (item.aired as { prop?: { from?: { year?: number } } }) || {};
  const yearVal = item.year || aired.prop?.from?.year || '';
  const durationRaw = String(item.duration || '');
  const minMatch = durationRaw.match(/(\d+)\s*min/);
  const hrMatch = durationRaw.match(/(\d+)\s*hr/);
  const runtime = hrMatch && minMatch
    ? `${hrMatch[1]}h ${minMatch[1]}m`
    : hrMatch
    ? `${hrMatch[1]}h`
    : minMatch
    ? `${minMatch[1]} min`
    : durationRaw || '24 min';

  return {
    key: `jikan:${item.mal_id}`,
    source: 'jikan',
    malId: Number(item.mal_id),
    title: String(item.title_english || item.title || 'Untitled'),
    englishTitle: String(item.title_english || item.title || ''),
    originalTitle: String(item.title || ''),
    japaneseTitle: String(item.title_japanese || ''),
    altTitles: titles,
    year: yearVal ? String(yearVal) : '',
    type: String(item.type || 'TV'),
    rating: item.score ? Number(item.score).toFixed(1) : '',
    status: String(item.status || 'Released'),
    episodes: item.episodes ? String(item.episodes) : '',
    runtime,
    language: 'Japanese Audio • Dual Audio',
    genres,
    themes,
    studios,
    description: String(item.synopsis || '').replace(/\s*\[Written by MAL Rewrite\]\s*/i, '').trim(),
    posterUrl: images.jpg?.large_image_url || images.jpg?.image_url || '',
    backdropUrl: '',
    trailerUrl: (item.trailer as { url?: string })?.url || '',
    rank: typeof item.rank === 'number' ? item.rank : null,
  };
}

function mapTmdbItem(item: Record<string, unknown>): UnifiedSearchResult {
  const mt = (item.media_type === 'movie' ? 'movie' : 'tv') as 'movie' | 'tv';
  const dateStr = String(item.release_date || item.first_air_date || '');
  const year = dateStr ? dateStr.slice(0, 4) : '';
  const genres = Array.isArray(item.genres)
    ? item.genres.map((g: { name?: string }) => g.name || '').filter(Boolean)
    : [];
  const runtimeNum = Number(item.runtime || (Array.isArray(item.episode_run_time) ? item.episode_run_time[0] : 0));
  const runtime = runtimeNum
    ? runtimeNum >= 60
      ? `${Math.floor(runtimeNum / 60)}h ${runtimeNum % 60}m`
      : `${runtimeNum} min`
    : mt === 'movie'
    ? '120 min'
    : '24 min';

  return {
    key: `tmdb:${mt}:${item.id}`,
    source: 'tmdb',
    tmdbId: Number(item.id),
    tmdbType: mt,
    title: String(item.title || item.name || 'Untitled'),
    englishTitle: String(item.title || item.name || ''),
    originalTitle: String(item.original_title || item.original_name || ''),
    japaneseTitle: item.original_language === 'ja' ? String(item.original_title || item.original_name || '') : '',
    altTitles: [],
    year,
    type: mt === 'movie' ? 'Movie' : 'TV Series',
    rating: item.vote_average ? Number(item.vote_average).toFixed(1) : '',
    status: String(item.status || (mt === 'movie' ? 'Released' : 'Airing')),
    episodes: item.number_of_episodes ? String(item.number_of_episodes) : '',
    runtime,
    language: item.original_language ? String(item.original_language).toUpperCase() : 'EN',
    genres,
    themes: [],
    studios: [],
    description: String(item.overview || ''),
    posterUrl: String(item.poster_original_url || item.poster_url || ''),
    backdropUrl: String(item.backdrop_original_url || item.backdrop_url || ''),
  };
}

export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    const res = await fetch(`${apiBase()}/api/status`);
    if (!res.ok) throw new Error('status error');
    return (await res.json()) as ServerStatus;
  } catch {
    return {
      ok: false,
      tmdbConfigured: false,
      tmdbAuthMode: 'none',
      telegramConfigured: false,
      defaultChannelId: '',
      jikanAvailable: true,
      offlineFallback: true,
    };
  }
}

export async function fetchTrendingAnime(limit = 10): Promise<UnifiedSearchResult[]> {
  try {
    const res = await fetch(`${apiBase()}/api/jikan/top?filter=airing&limit=${limit}`);
    if (!res.ok) throw new Error('backend unavailable');
    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    return (json.data || []).map(mapJikanAnime);
  } catch {
    // Direct CORS-friendly Jikan v4 fallback (great for standalone APK)
    const res = await fetch(`https://api.jikan.moe/v4/top/anime?filter=airing&limit=${limit}`);
    if (!res.ok) throw new Error(`Jikan API failed (${res.status})`);
    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    return (json.data || []).map(mapJikanAnime);
  }
}

export async function searchJikan(query: string, type = ''): Promise<UnifiedSearchResult[]> {
  const sp = new URLSearchParams({ q: query, limit: '16' });
  if (type) sp.set('type', type);
  try {
    const res = await fetch(`${apiBase()}/api/jikan/search?${sp.toString()}`);
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || `Search failed (${res.status})`);
    }
    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    return (json.data || []).map(mapJikanAnime);
  } catch {
    // Direct Jikan fallback if backend isn't reachable
    const directSp = new URLSearchParams({ q: query, limit: '16', sfw: 'true' });
    if (type) directSp.set('type', type.toLowerCase());
    const res = await fetch(`https://api.jikan.moe/v4/anime?${directSp.toString()}`);
    if (!res.ok) throw new Error(`Jikan API returned ${res.status}`);
    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    return (json.data || []).map(mapJikanAnime);
  }
}

export async function fetchJikanDetails(malId: number): Promise<UnifiedSearchResult> {
  try {
    const res = await fetch(`${apiBase()}/api/jikan/${malId}`);
    if (!res.ok) throw new Error('fallback');
    const json = (await res.json()) as { data: Record<string, unknown> };
    return mapJikanAnime(json.data);
  } catch {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/full`);
    if (!res.ok) throw new Error(`Jikan details failed (${res.status})`);
    const json = (await res.json()) as { data: Record<string, unknown> };
    return mapJikanAnime(json.data);
  }
}

export async function searchTmdb(
  query: string,
  type: 'multi' | 'movie' | 'tv' = 'multi'
): Promise<UnifiedSearchResult[]> {
  const sp = new URLSearchParams({ q: query, type });
  const res = await fetch(`${apiBase()}/api/tmdb/search?${sp.toString()}`);
  const data = (await res.json().catch(() => ({}))) as {
    results?: Array<Record<string, unknown>>;
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || `TMDB search failed (${res.status})`);
  return (data.results || []).map(mapTmdbItem);
}

export async function matchAnimeWithTmdb(params: {
  title: string;
  englishTitle?: string;
  originalTitle?: string;
  altTitles?: string[];
  year?: string;
  type?: string;
  season?: string;
}): Promise<{
  autoConfirmed: boolean;
  bestMatch: TmdbMatchCandidate | null;
  candidates: TmdbMatchCandidate[];
}> {
  const res = await fetch(`${apiBase()}/api/tmdb/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json().catch(() => ({}))) as {
    autoConfirmed?: boolean;
    bestMatch?: TmdbMatchCandidate | null;
    candidates?: TmdbMatchCandidate[];
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || 'TMDB match failed');
  return {
    autoConfirmed: Boolean(data.autoConfirmed),
    bestMatch: data.bestMatch || null,
    candidates: data.candidates || [],
  };
}

export async function fetchTmdbDetails(type: 'movie' | 'tv', id: number) {
  const res = await fetch(`${apiBase()}/api/tmdb/${type}/${id}`);
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: string };
  if (!res.ok) throw new Error(data.error || 'Failed to load TMDB details');
  return data;
}

export async function fetchTmdbImages(
  type: 'movie' | 'tv',
  id: number
): Promise<{
  posters: TmdbImageItem[];
  backdrops: TmdbImageItem[];
  logos: TmdbImageItem[];
}> {
  const res = await fetch(`${apiBase()}/api/tmdb/${type}/${id}/images`);
  const data = (await res.json().catch(() => ({}))) as {
    posters?: TmdbImageItem[];
    backdrops?: TmdbImageItem[];
    logos?: TmdbImageItem[];
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || 'Failed to load TMDB images');
  return {
    posters: data.posters || [],
    backdrops: data.backdrops || [],
    logos: data.logos || [],
  };
}

export async function testTelegramConnection(payload: {
  botToken?: string;
  channelId?: string;
}) {
  const res = await fetch(`${apiBase()}/api/telegram/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    bot?: { id: number; username: string; first_name: string };
    channel?: { id: number | string; title?: string; username?: string; type?: string } | null;
    channelError?: string | null;
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || 'Telegram connection test failed');
  return data;
}

export async function sendTelegramPost(payload: {
  blob: Blob;
  filename: string;
  channelId: string;
  caption: string;
  mode: 'photo' | 'document';
  buttons: Array<{ text: string; url: string }>;
  botToken?: string;
}) {
  const form = new FormData();
  form.append('file', payload.blob, payload.filename);
  form.append('channelId', payload.channelId);
  form.append('caption', payload.caption);
  form.append('mode', payload.mode);
  form.append('filename', payload.filename);
  form.append('buttons', JSON.stringify(payload.buttons));
  if (payload.botToken) form.append('botToken', payload.botToken);

  const res = await fetch(`${apiBase()}/api/telegram/send`, {
    method: 'POST',
    body: form,
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    messageId?: number;
    mode?: string;
    chat?: { id?: number | string; title?: string; username?: string };
    error?: string;
    details?: string[];
  };
  if (!res.ok) {
    throw new Error(
      data.details?.length
        ? `${data.error}: ${data.details.join('; ')}`
        : data.error || 'Failed to send post to Telegram'
    );
  }
  return data;
}
