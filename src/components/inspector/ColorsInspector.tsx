import { Sparkles, RefreshCw } from 'lucide-react';
import type { ProjectState, ThemeColors } from '../../types/studio';

const COLOR_FIELDS: Array<{ key: keyof ThemeColors; label: string }> = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'background', label: 'Background' },
  { key: 'text', label: 'Text' },
  { key: 'buttonBg', label: 'Button Fill' },
  { key: 'buttonText', label: 'Button Text' },
  { key: 'border', label: 'Border' },
  { key: 'glow', label: 'Glow Color' },
];

export function ColorsInspector({
  project,
  onChange,
  swatches,
  onReExtractColors,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  swatches: string[];
  onReExtractColors: () => void;
}) {
  const { theme } = project;
  const setTheme = (patch: Partial<ThemeColors>) =>
    onChange((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Sparkles className="h-3.5 w-3.5" />
            Auto Color Engine
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={theme.autoColor}
              onChange={(e) => setTheme({ autoColor: e.target.checked })}
              className="peer sr-only"
            />
            <div className="h-5 w-9 rounded-full bg-slate-700 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:bg-cyan-500 peer-checked:after:translate-x-4" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(['poster', 'backdrop'] as const).map((src) => (
            <button
              key={src}
              onClick={() => setTheme({ extractSource: src, autoColor: true })}
              className={`rounded-xl border py-1.5 text-xs font-semibold capitalize transition ${
                theme.extractSource === src
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                  : 'border-white/[0.08] bg-studio-900 text-slate-400 hover:text-white'
              }`}
            >
              From {src}
            </button>
          ))}
        </div>

        <button onClick={onReExtractColors} className="studio-btn-secondary w-full py-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Re-extract Dominant Colors
        </button>

        {swatches.length > 0 && (
          <div>
            <div className="studio-label">Detected Swatches</div>
            <div className="flex gap-2">
              {swatches.map((hex, i) => (
                <button
                  key={`${hex}_${i}`}
                  onClick={() => setTheme({ autoColor: false, primary: hex, glow: hex, border: hex, buttonBg: hex, accent: hex })}
                  style={{ backgroundColor: hex }}
                  className="h-7 flex-1 rounded-lg border border-white/20 shadow transition hover:scale-105"
                  title={`Apply ${hex}`}
                />
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="studio-label">Quick Movie / Anime Color Themes</div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { name: 'Rose Pink', hex: '#f05172', bg: '#0c090e' },
              { name: 'Sky Cyan', hex: '#4cc3f0', bg: '#081219' },
              { name: 'Crimson', hex: '#ef4444', bg: '#12080a' },
              { name: 'Purple', hex: '#a855f7', bg: '#0c0814' },
              { name: 'Emerald', hex: '#22c55e', bg: '#07120c' },
              { name: 'Orange', hex: '#f97316', bg: '#130b06' },
              { name: 'Gold', hex: '#eab308', bg: '#121006' },
              { name: 'Indigo', hex: '#6366f1', bg: '#080914' },
            ].map((p) => (
              <button
                key={p.name}
                onClick={() =>
                  setTheme({
                    autoColor: false,
                    primary: p.hex,
                    secondary: p.hex,
                    accent: p.hex,
                    border: p.hex,
                    glow: p.hex,
                    buttonBg: p.hex,
                    background: p.bg,
                  })
                }
                className="flex flex-col items-center gap-1 rounded-xl border border-white/[0.08] bg-studio-900/70 p-1.5 text-[9px] font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
              >
                <span
                  className="h-4 w-full rounded-md"
                  style={{ backgroundColor: p.hex }}
                />
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Manual Palette
        </div>
        <div className="grid grid-cols-2 gap-2">
          {COLOR_FIELDS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-studio-900/70 px-2.5 py-1.5 text-[11px] text-slate-300"
            >
              <span className="truncate">{label}</span>
              <input
                type="color"
                value={String(theme[key])}
                onChange={(e) => setTheme({ [key]: e.target.value, autoColor: false } as Partial<ThemeColors>)}
                className="h-5 w-7 cursor-pointer rounded border border-white/15 bg-transparent"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Glow &amp; Gradient
        </div>
        <Range label="Glow Intensity" value={theme.glowIntensity} min={0} max={100} unit="%" onChange={(v) => setTheme({ glowIntensity: v })} />
        <Range label="Glow Blur" value={theme.glowBlur} min={0} max={120} unit="px" onChange={(v) => setTheme({ glowBlur: v })} />
        <Range label="Gradient Intensity" value={theme.gradientIntensity} min={0} max={100} unit="%" onChange={(v) => setTheme({ gradientIntensity: v })} />
      </div>
    </div>
  );
}

function Range({
  label, value, min, max, unit = '', onChange,
}: {
  label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
