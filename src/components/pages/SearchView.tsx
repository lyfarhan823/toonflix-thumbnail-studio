import { useEffect, useState } from 'react';
import {
  Search,
  Loader2,
  Star,
  AlertCircle,
  Sparkles,
  Film,
  Tv,
} from 'lucide-react';
import { searchJikan, searchTmdb } from '../../lib/api';
import type { ServerStatus, UnifiedSearchResult } from '../../types/studio';

export function SearchView({
  serverStatus,
  onSelectMedia,
}: {
  serverStatus: ServerStatus | null;
  onSelectMedia: (item: UnifiedSearchResult) => void;
}) {
  const [source, setSource] = useState<'jikan' | 'tmdb'>('jikan');
  const [query, setQuery] = useState('');
  const [mediaType, setMediaType] = useState('');
  const [results, setResults] = useState<UnifiedSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Debounced search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError('');
      setSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      setSearched(true);
      try {
        if (source === 'jikan') {
          const data = await searchJikan(trimmed, mediaType);
          setResults(data);
        } else {
          const tmdbType =
            mediaType === 'movie' ? 'movie' : mediaType === 'tv' ? 'tv' : 'multi';
          const data = await searchTmdb(trimmed, tmdbType);
          setResults(data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [query, source, mediaType]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 pb-24 sm:p-6 lg:pb-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          ANIME &amp; MOVIE SEARCH
        </h1>
        <p className="text-sm text-slate-400">
          Fetch real metadata from Jikan / MyAnimeList or high-res movies &amp; series from TMDB.
          Selecting an anime automatically verifies the best TMDB artwork match.
        </p>
      </div>

      {/* Search bar & filters */}
      <div className="studio-card space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="media-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                source === 'jikan'
                  ? 'Search anime (e.g. Solo Leveling, Demon Slayer, Jujutsu Kaisen)…'
                  : 'Search movie or TV series on TMDB…'
              }
              className="studio-input py-2.5 pl-10 pr-4 text-sm"
              autoFocus
            />
          </div>

          <div className="flex rounded-xl border border-white/10 bg-studio-950 p-1">
            <button
              onClick={() => {
                setSource('jikan');
                setMediaType('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                source === 'jikan'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Tv className="h-3.5 w-3.5" />
              Jikan (Anime)
            </button>
            <button
              onClick={() => {
                setSource('tmdb');
                setMediaType('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                source === 'tmdb'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              TMDB (Movies/TV)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Type:
          </span>
          {(source === 'jikan'
            ? [
                ['', 'All'],
                ['tv', 'TV Series'],
                ['movie', 'Anime Movie'],
                ['ova', 'OVA'],
                ['special', 'Special'],
              ]
            : [
                ['', 'All'],
                ['movie', 'Movie'],
                ['tv', 'TV Series'],
              ]
          ).map(([val, label]) => (
            <button
              key={val || 'all'}
              onClick={() => setMediaType(val)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                mediaType === val
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/35'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}

          {source === 'tmdb' && !serverStatus?.tmdbConfigured && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Add TMDB_API_KEY in .env to enable TMDB
            </span>
          )}
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
          Searching {source === 'jikan' ? 'MyAnimeList / Jikan' : 'TMDB'}…
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-950/40 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>{error}</div>
        </div>
      )}

      {!loading && !error && searched && results.length === 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-studio-900/60 py-14 text-center text-sm text-slate-400">
          No results found for &ldquo;{query}&rdquo;. Try an alternative title or switch source.
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <div
              key={item.key}
              className="group flex gap-3.5 rounded-2xl border border-white/[0.08] bg-studio-900/90 p-3 transition hover:border-cyan-400/45 hover:bg-studio-850"
            >
              <div className="h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-studio-950">
                {item.posterUrl ? (
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-slate-500">
                    No Image
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                      {item.type}
                    </span>
                    {item.year && (
                      <span className="text-[11px] font-medium text-slate-400">{item.year}</span>
                    )}
                    {item.rating && (
                      <span className="ml-auto inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-300">
                        <Star className="h-3 w-3 fill-amber-300" />
                        {item.rating}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-white">
                    {item.title}
                  </h3>
                  {(item.originalTitle && item.originalTitle !== item.title) && (
                    <div className="truncate text-[11px] text-slate-400">
                      {item.originalTitle}
                    </div>
                  )}
                  {item.japaneseTitle && (
                    <div className="truncate text-[11px] text-slate-500">
                      {item.japaneseTitle}
                    </div>
                  )}
                  <div className="mt-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                    {item.status} {item.episodes ? `• ${item.episodes} eps` : ''}
                  </div>
                </div>

                <button
                  onClick={() => onSelectMedia(item)}
                  className="studio-btn-primary mt-2 w-full py-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Use In Studio
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!searched && !loading && (
        <div className="rounded-2xl border border-dashed border-white/10 bg-studio-900/40 py-14 text-center">
          <Search className="mx-auto mb-2 h-8 w-8 text-slate-600" />
          <p className="text-sm font-medium text-slate-300">
            Type at least 2 characters to search
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try popular titles: &ldquo;Solo Leveling&rdquo;, &ldquo;Jujutsu Kaisen&rdquo;, &ldquo;Demon Slayer&rdquo;, &ldquo;One Piece&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}
