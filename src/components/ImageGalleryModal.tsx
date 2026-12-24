import { useState } from 'react';
import { X, Image as ImageIcon, Layers, Sparkles, Check, Loader2 } from 'lucide-react';
import type { TmdbImageItem, TmdbMatchCandidate } from '../types/studio';

export function ImageGalleryModal({
  open,
  title,
  loading,
  posters,
  backdrops,
  logos,
  currentPoster,
  currentBackdrop,
  currentLogo,
  onSelectPoster,
  onSelectBackdrop,
  onSelectLogo,
  onClose,
}: {
  open: boolean;
  title: string;
  loading: boolean;
  posters: TmdbImageItem[];
  backdrops: TmdbImageItem[];
  logos: TmdbImageItem[];
  currentPoster: string;
  currentBackdrop: string;
  currentLogo: string;
  onSelectPoster: (url: string) => void;
  onSelectBackdrop: (url: string) => void;
  onSelectLogo: (url: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'posters' | 'backdrops' | 'logos'>('posters');
  if (!open) return null;

  const list = tab === 'posters' ? posters : tab === 'backdrops' ? backdrops : logos;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-studio-900 shadow-panel">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">TMDB Artwork Gallery</h2>
            <p className="text-xs text-slate-400">{title}</p>
          </div>
          <button onClick={onClose} className="studio-btn-ghost p-2">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-white/[0.06] px-5 py-2.5">
          {(
            [
              ['posters', `Posters (${posters.length})`, ImageIcon],
              ['backdrops', `Backdrops (${backdrops.length})`, Layers],
              ['logos', `Logos (${logos.length})`, Sparkles],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/35'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-20 text-slate-400">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
              <span className="text-sm">Fetching high-resolution artwork from TMDB…</span>
            </div>
          ) : list.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              No {tab} available for this title on TMDB. You can upload a custom image in the editor.
            </div>
          ) : (
            <div
              className={`grid gap-3 ${
                tab === 'posters'
                  ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
                  : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
              }`}
            >
              {list.map((img, i) => {
                const fullUrl = img.url || img.previewUrl || '';
                const isSelected =
                  (tab === 'posters' && currentPoster === fullUrl) ||
                  (tab === 'backdrops' && currentBackdrop === fullUrl) ||
                  (tab === 'logos' && currentLogo === fullUrl);
                return (
                  <button
                    key={`${img.file_path}_${i}`}
                    onClick={() => {
                      if (!fullUrl) return;
                      if (tab === 'posters') onSelectPoster(fullUrl);
                      else if (tab === 'backdrops') onSelectBackdrop(fullUrl);
                      else onSelectLogo(fullUrl);
                    }}
                    className={`group relative overflow-hidden rounded-2xl border transition ${
                      isSelected
                        ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                        : 'border-white/10 hover:border-cyan-400/60'
                    } ${tab === 'logos' ? 'bg-studio-950/90 p-4' : 'bg-studio-950'}`}
                  >
                    <img
                      src={img.previewUrl || fullUrl}
                      alt={`${tab} ${i + 1}`}
                      loading="lazy"
                      className={`w-full object-cover transition group-hover:scale-[1.03] ${
                        tab === 'posters'
                          ? 'aspect-[2/3]'
                          : tab === 'backdrops'
                          ? 'aspect-video'
                          : 'h-24 object-contain'
                      }`}
                    />
                    <div className="flex items-center justify-between px-2 py-1.5 text-[10px] text-slate-400">
                      <span>
                        {img.width}×{img.height}
                      </span>
                      <span className="uppercase">{img.iso_639_1 || 'No text'}</span>
                    </div>
                    {isSelected && (
                      <div className="absolute right-2 top-2 rounded-full bg-cyan-400 p-1 text-slate-950 shadow">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TmdbMatchModal({
  open,
  animeTitle,
  candidates,
  onPick,
  onClose,
}: {
  open: boolean;
  animeTitle: string;
  candidates: TmdbMatchCandidate[];
  onPick: (c: TmdbMatchCandidate) => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-studio-900 shadow-panel">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">Confirm TMDB Match</h2>
            <p className="text-xs text-slate-400">
              Auto-match confidence for &ldquo;{animeTitle}&rdquo; wasn&apos;t high enough. Pick the right entry to avoid the wrong poster.
            </p>
          </div>
          <button onClick={onClose} className="studio-btn-ghost p-2">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {candidates.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No matching TMDB entries found. Keeping Jikan poster for now.
            </div>
          ) : (
            candidates.map((c) => (
              <button
                key={`${c.media_type}:${c.id}`}
                onClick={() => onPick(c)}
                className="flex w-full gap-3.5 rounded-2xl border border-white/[0.08] bg-studio-850/70 p-3 text-left transition hover:border-cyan-400/50 hover:bg-studio-800"
              >
                {c.poster_url ? (
                  <img
                    src={c.poster_url}
                    alt={c.displayTitle}
                    className="h-24 w-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg bg-studio-950 text-[10px] text-slate-500">
                    No Poster
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{c.displayTitle}</span>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                      {c.media_type}
                    </span>
                    {c.year && (
                      <span className="text-xs text-slate-400">{c.year}</span>
                    )}
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        c.confidence >= 80
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : c.confidence >= 55
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {c.confidence}% match
                    </span>
                  </div>
                  {c.reasons.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {c.reasons.map((r) => (
                        <span
                          key={r}
                          className="rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[10px] text-slate-400"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                    {c.overview || 'No overview available.'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
