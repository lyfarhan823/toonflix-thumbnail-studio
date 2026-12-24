import type { ProjectState } from '../../types/studio';

const AUDIO_PRESETS = [
  'Hindi Dub',
  'Dual Audio',
  'Hindi Dub • Dual Audio',
  'English Dub',
  'Japanese Audio',
  'Subbed',
];

const STATUS_PRESETS = [
  'NEW EPISODE',
  'SEASON FINALE',
  'RELEASED',
  'UPCOMING',
  'AIRING',
  'COMPLETED',
];

export function SeasonInspector({
  project,
  onChange,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
}) {
  const { media, seasonFlags } = project;
  const setMedia = (patch: Partial<ProjectState['media']>) =>
    onChange((prev) => ({ ...prev, media: { ...prev.media, ...patch } }));
  const setFlags = (patch: Partial<ProjectState['seasonFlags']>) =>
    onChange((prev) => ({ ...prev, seasonFlags: { ...prev.seasonFlags, ...patch } }));

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Season &amp; Episode
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="studio-label">Season</label>
            <input
              className="studio-input"
              value={media.season}
              onChange={(e) => setMedia({ season: e.target.value })}
              placeholder="01"
            />
          </div>
          <div>
            <label className="studio-label">Ep / Range</label>
            <input
              className="studio-input"
              value={media.episode}
              onChange={(e) => setMedia({ episode: e.target.value })}
              placeholder="05-06"
            />
          </div>
          <div>
            <label className="studio-label">Total Eps</label>
            <input
              className="studio-input"
              value={media.totalEpisodes}
              onChange={(e) => setMedia({ totalEpisodes: e.target.value })}
              placeholder="12"
            />
          </div>
        </div>

        <div>
          <label className="studio-label">Episode Title (Optional)</label>
          <input
            className="studio-input text-xs"
            value={media.episodeTitle}
            onChange={(e) => setMedia({ episodeTitle: e.target.value })}
            placeholder="Awakening"
          />
        </div>

        <div>
          <label className="studio-label">Badge Format Style</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['short', 'S01 • E01'],
                ['full', 'Season 1 Ep 12'],
                ['hindi', 'Hindi Ep 05'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFlags({ seasonStyle: val })}
                className={`rounded-xl border px-1.5 py-2 text-[10px] font-semibold transition ${
                  seasonFlags.seasonStyle === val
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                    : 'border-white/[0.08] bg-studio-900 text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Audio / Language
        </div>
        <input
          className="studio-input text-xs"
          value={media.language}
          onChange={(e) => setMedia({ language: e.target.value })}
        />
        <div className="flex flex-wrap gap-1.5">
          {AUDIO_PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setMedia({ language: p })}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] font-medium text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Release Status
        </div>
        <input
          className="studio-input text-xs"
          value={media.status}
          onChange={(e) => setMedia({ status: e.target.value })}
        />
        <div className="flex flex-wrap gap-1.5">
          {STATUS_PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setMedia({ status: p })}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] font-medium text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Show On Thumbnail
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
          {(
            [
              ['showType', 'Type Badge'],
              ['showSeason', 'Season'],
              ['showEpisode', 'Episode'],
              ['showTotalEpisodes', 'Total Eps'],
              ['showYear', 'Year'],
              ['showStatus', 'Status'],
              ['showLanguageBadge', 'Audio Badge'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={seasonFlags[key]}
                onChange={(e) => setFlags({ [key]: e.target.checked })}
                className="accent-cyan-400"
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
