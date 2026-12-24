import { useState } from 'react';
import {
  Save,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Server,
} from 'lucide-react';
import { RESOLUTIONS, type AppSettings, type ServerStatus } from '../../types/studio';

export function SettingsView({
  settings,
  serverStatus,
  onSaveSettings,
  onRefreshStatus,
}: {
  settings: AppSettings;
  serverStatus: ServerStatus | null;
  onSaveSettings: (s: AppSettings) => void;
  onRefreshStatus: () => void;
}) {
  const [draft, setDraft] = useState<AppSettings>(settings);

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 pb-24 sm:p-6 lg:pb-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          STUDIO SETTINGS
        </h1>
        <p className="text-sm text-slate-400">
          Configure defaults, Android APK backend endpoint, and verify environment integrations.
        </p>
      </div>

      {/* Environment Status */}
      <div className="studio-card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Server className="h-4 w-4 text-cyan-400" />
            Backend API Health &amp; Credentials
          </div>
          <button onClick={onRefreshStatus} className="studio-btn-secondary py-1.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Re-check
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatusTile
            title="Jikan Anime API"
            ok={true}
            detail="Public v4 • Active"
          />
          <StatusTile
            title="TMDB API"
            ok={Boolean(serverStatus?.tmdbConfigured)}
            detail={
              serverStatus?.tmdbConfigured
                ? `Configured (${serverStatus.tmdbAuthMode})`
                : 'Add TMDB_API_KEY in .env'
            }
          />
          <StatusTile
            title="Telegram Bot"
            ok={Boolean(serverStatus?.telegramConfigured)}
            detail={
              serverStatus?.telegramConfigured
                ? 'TELEGRAM_BOT_TOKEN loaded'
                : 'Add token in .env'
            }
          />
        </div>
      </div>

      {/* General & APK settings */}
      <div className="studio-card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="studio-label">Default Channel Username</label>
            <input
              className="studio-input"
              value={draft.defaultChannelUsername}
              onChange={(e) => setDraft({ ...draft, defaultChannelUsername: e.target.value })}
              placeholder="@ToonFlix_Hindi"
            />
          </div>

          <div>
            <label className="studio-label">Default Export Format</label>
            <select
              className="studio-input"
              value={draft.defaultExportFormat}
              onChange={(e) =>
                setDraft({ ...draft, defaultExportFormat: e.target.value as 'png' | 'jpg' })
              }
            >
              <option value="png">PNG (Lossless Sharp)</option>
              <option value="jpg">JPG (Smaller for Telegram Photo)</option>
            </select>
          </div>

          <div>
            <label className="studio-label">Default Export Resolution</label>
            <select
              className="studio-input"
              value={draft.defaultResolution}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  defaultResolution: e.target.value as AppSettings['defaultResolution'],
                })
              }
            >
              {RESOLUTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 self-end rounded-xl border border-white/[0.08] bg-studio-950/60 px-3.5 py-2.5 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={draft.autoExtractOnSelect}
              onChange={(e) => setDraft({ ...draft, autoExtractOnSelect: e.target.checked })}
              className="accent-cyan-400"
            />
            Auto-extract colors when media changes
          </label>
        </div>

        <div className="border-t border-white/[0.07] pt-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
            <Smartphone className="h-4 w-4 text-cyan-400" />
            Backend Server URL (For Android APK / Remote Deploy)
          </div>
          <input
            className="studio-input"
            value={draft.backendUrl}
            onChange={(e) => setDraft({ ...draft, backendUrl: e.target.value })}
            placeholder="Leave empty for same origin, or paste https://your-app.onrender.com"
          />
          <p className="mt-1.5 text-xs text-slate-400">
            When using the Android APK built by GitHub Actions, enter your deployed Render backend URL here so TMDB, image proxy, and Telegram posting work securely without bundling API keys inside the APK.
          </p>
        </div>

        <button onClick={() => onSaveSettings(draft)} className="studio-btn-primary text-sm">
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>
    </div>
  );
}

function StatusTile({
  title,
  ok,
  detail,
}: {
  title: string;
  ok: boolean;
  detail: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-3.5 ${
        ok ? 'border-emerald-400/25 bg-emerald-500/[0.06]' : 'border-amber-400/25 bg-amber-500/[0.06]'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">{title}</span>
        {ok ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-amber-400" />
        )}
      </div>
      <div className="mt-1 text-[11px] text-slate-300">{detail}</div>
    </div>
  );
}
