import {
  LayoutDashboard,
  Search,
  LayoutTemplate,
  SlidersHorizontal,
  Code2,
  Send,
  FolderKanban,
  History,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { NavSection, ServerStatus } from '../types/studio';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'search', label: 'Anime Search', icon: Search },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'editor', label: 'Studio Editor', icon: SlidersHorizontal },
  { id: 'caption', label: 'Caption HTML', icon: Code2 },
  { id: 'telegram', label: 'Telegram Post', icon: Send },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'exports', label: 'Exports', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  active,
  onSelect,
  serverStatus,
}: {
  active: NavSection;
  onSelect: (s: NavSection) => void;
  serverStatus: ServerStatus | null;
}) {
  return (
    <aside className="hidden w-[228px] shrink-0 flex-col border-r border-white/[0.08] bg-studio-900/95 lg:flex">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-rose-500 shadow-glow">
          <Sparkles className="h-5 w-5 text-slate-950" />
        </div>
        <div className="min-w-0">
          <div className="truncate font-display text-lg font-bold tracking-wide text-white">
            TOONFLIX
          </div>
          <div className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Thumbnail Studio
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              id={`nav-${id}`}
              onClick={() => onSelect(id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition ${
                  isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-200'
                }`}
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Live API status footer */}
      <div className="border-t border-white/[0.06] p-3">
        <div className="rounded-xl border border-white/[0.06] bg-studio-950/70 p-2.5 text-[11px]">
          <div className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500">
            Services
          </div>
          <div className="space-y-1">
            <StatusRow label="Jikan Anime API" ok={true} />
            <StatusRow
              label="TMDB Images"
              ok={Boolean(serverStatus?.tmdbConfigured)}
              warn={!serverStatus?.tmdbConfigured}
            />
            <StatusRow
              label="Telegram Bot"
              ok={Boolean(serverStatus?.telegramConfigured)}
              warn={!serverStatus?.telegramConfigured}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

function StatusRow({
  label,
  ok,
  warn,
}: {
  label: string;
  ok: boolean;
  warn?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-slate-300">
      <span className="truncate">{label}</span>
      <span
        className={`h-2 w-2 rounded-full ${
          ok ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : warn ? 'bg-amber-400' : 'bg-slate-600'
        }`}
        title={ok ? 'Connected' : 'Configure in .env or Settings'}
      />
    </div>
  );
}
