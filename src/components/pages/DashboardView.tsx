import { useEffect, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Send,
  LayoutTemplate,
  Sparkles,
  Star,
  FolderKanban,
  History,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { fetchTrendingAnime } from '../../lib/api';
import { CanvasPreview } from '../CanvasPreview';
import type {
  ExportHistoryItem,
  NavSection,
  ProjectState,
  UnifiedSearchResult,
} from '../../types/studio';

export function DashboardView({
  project,
  projectsCount,
  exportsCount,
  onNavigate,
  onSelectMedia,
}: {
  project: ProjectState;
  projectsCount: number;
  exportsCount: number;
  onNavigate: (s: NavSection) => void;
  onSelectMedia: (item: UnifiedSearchResult) => void;
}) {
  const [trending, setTrending] = useState<UnifiedSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchTrendingAnime(8)
      .then((res) => {
        if (active) setTrending(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load trending anime');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6 lg:pb-8">
      {/* Hero section */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="studio-card flex flex-col justify-between p-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              ToonFlix Thumbnail Studio
            </div>
            <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-4xl">
              CREATE CINEMATIC ANIME &amp; MOVIE THUMBNAILS
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Search live anime &amp; movies via Jikan and TMDB, auto-extract poster colors into
              glowing gradients, customize every layer, export up to 4K, and publish straight to
              your Telegram channel with validated HTML captions.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button onClick={() => onNavigate('search')} className="studio-btn-primary py-2.5 text-xs">
              <Search className="h-4 w-4" />
              Search
            </button>
            <button onClick={() => onNavigate('templates')} className="studio-btn-secondary py-2.5 text-xs">
              <LayoutTemplate className="h-4 w-4 text-cyan-400" />
              Templates
            </button>
            <button onClick={() => onNavigate('editor')} className="studio-btn-secondary py-2.5 text-xs">
              <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
              Editor
            </button>
            <button onClick={() => onNavigate('telegram')} className="studio-btn-secondary py-2.5 text-xs">
              <Send className="h-4 w-4 text-sky-400" />
              Telegram
            </button>
          </div>
        </div>

        <div className="studio-card overflow-hidden p-3 lg:col-span-6">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Studio Canvas
            </span>
            <button
              onClick={() => onNavigate('editor')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Open Editor <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-hidden rounded-xl">
            <CanvasPreview project={project} selectedLayerId={null} compact />
          </div>
        </div>
      </section>

      {/* Quick stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Saved Projects"
          value={String(projectsCount)}
          icon={FolderKanban}
          onClick={() => onNavigate('projects')}
        />
        <StatCard
          label="Exports Logged"
          value={String(exportsCount)}
          icon={History}
          onClick={() => onNavigate('exports')}
        />
        <StatCard
          label="Active Template"
          value={project.templateId === 'template1' ? 'Anime Banner' : 'Movie Banner'}
          icon={LayoutTemplate}
          onClick={() => onNavigate('templates')}
        />
        <StatCard
          label="Channel"
          value={project.media.channelUsername || '@ToonFlix_Hindi'}
          icon={Send}
          onClick={() => onNavigate('telegram')}
        />
      </section>

      {/* Live Trending Anime from Jikan */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Trending Airing Anime</h2>
            <p className="text-xs text-slate-400">Live from Jikan / MyAnimeList API — click any card to load into the studio</p>
          </div>
          <button onClick={() => onNavigate('search')} className="studio-btn-ghost text-xs text-cyan-300">
            Search All <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.06] bg-studio-900/60 py-14 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
            Fetching live trending anime…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/30 p-4 text-sm text-amber-200">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {trending.map((item) => (
              <button
                key={item.key}
                onClick={() => onSelectMedia(item)}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-studio-900/90 text-left transition hover:border-cyan-400/45 hover:bg-studio-850"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-studio-950">
                  {item.posterUrl && (
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute left-2 top-2 rounded-lg bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300 backdrop-blur">
                    {item.type}
                  </div>
                  {item.rating && (
                    <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
                      <Star className="h-3 w-3 fill-amber-300" />
                      {item.rating}
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <div className="line-clamp-2 text-sm font-bold leading-tight text-white">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-300">
                      {item.year || 'TBA'} • {item.episodes ? `${item.episodes} eps` : item.status}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: string;
  icon: typeof FolderKanban;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="studio-card flex items-center gap-3 p-4 text-left transition hover:border-cyan-400/35 hover:bg-studio-850"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/12 text-cyan-400">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="truncate text-base font-bold text-white">{value}</div>
        <div className="text-[11px] font-medium text-slate-400">{label}</div>
      </div>
    </button>
  );
}
