import { useState } from 'react';
import { Upload, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { AVAILABLE_FONTS } from '../../lib/fonts';
import type { ProjectState } from '../../types/studio';

type StyleTarget = keyof ProjectState['textStyles'];

const STYLE_TARGETS: Array<{ id: StyleTarget; label: string }> = [
  { id: 'title', label: 'Title' },
  { id: 'username', label: 'Username' },
  { id: 'metadata', label: 'Badges' },
  { id: 'language', label: 'Language' },
  { id: 'genres', label: 'Genres' },
  { id: 'description', label: 'Synopsis' },
  { id: 'infoCard', label: 'Info Card' },
  { id: 'downloadButton', label: 'Button' },
];

export function TextInspector({
  project,
  onChange,
  customFonts,
  onUploadFont,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  customFonts: Array<{ name: string; dataUrl: string }>;
  onUploadFont: (file: File) => void;
}) {
  const [target, setTarget] = useState<StyleTarget>('title');
  const style = project.textStyles[target];

  const updateMedia = (patch: Partial<ProjectState['media']>) =>
    onChange((prev) => ({ ...prev, media: { ...prev.media, ...patch } }));

  const updateStyle = (patch: Partial<ProjectState['textStyles'][StyleTarget]>) =>
    onChange((prev) => ({
      ...prev,
      textStyles: {
        ...prev.textStyles,
        [target]: { ...prev.textStyles[target], ...patch },
      },
    }));

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Dynamic Content
        </div>

        <div>
          <label className="studio-label">Title</label>
          <input
            className="studio-input"
            value={project.media.title}
            onChange={(e) => updateMedia({ title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">Channel Username</label>
            <input
              className="studio-input"
              value={project.media.channelUsername}
              onChange={(e) => updateMedia({ channelUsername: e.target.value })}
            />
          </div>
          <div>
            <label className="studio-label">Button Text</label>
            <input
              className="studio-input"
              value={project.media.buttonText}
              onChange={(e) => updateMedia({ buttonText: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="studio-label">Year</label>
            <input
              className="studio-input"
              value={project.media.year}
              onChange={(e) => updateMedia({ year: e.target.value })}
            />
          </div>
          <div>
            <label className="studio-label">Rating</label>
            <input
              className="studio-input"
              value={project.media.rating}
              onChange={(e) => updateMedia({ rating: e.target.value })}
            />
          </div>
          <div>
            <label className="studio-label">Runtime</label>
            <input
              className="studio-input"
              value={project.media.runtime}
              onChange={(e) => updateMedia({ runtime: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="studio-label">Genres (comma separated)</label>
          <input
            className="studio-input"
            value={project.media.genres.join(', ')}
            onChange={(e) =>
              updateMedia({
                genres: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>

        <div>
          <label className="studio-label">Synopsis / Description</label>
          <textarea
            rows={3}
            className="studio-input resize-none text-xs leading-relaxed"
            value={project.media.description}
            onChange={(e) => updateMedia({ description: e.target.value })}
          />
        </div>

        <div>
          <label className="studio-label">Download URL</label>
          <input
            className="studio-input text-xs"
            value={project.media.downloadUrl}
            onChange={(e) => updateMedia({ downloadUrl: e.target.value })}
            placeholder="https://t.me/..."
          />
        </div>
      </div>

      {/* Typography Styling */}
      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Typography Style
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-studio-850 px-2 py-1 text-[10px] font-semibold text-cyan-300 hover:bg-studio-800">
            <Upload className="h-3 w-3" />
            Font
            <input
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadFont(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1">
          {STYLE_TARGETS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTarget(t.id)}
              className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                target === t.id
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/35'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="studio-label">Font Family</label>
            <select
              className="studio-input py-1.5 text-xs"
              value={style.fontFamily}
              onChange={(e) => updateStyle({ fontFamily: e.target.value })}
            >
              {customFonts.length > 0 && (
                <optgroup label="Custom Fonts">
                  {customFonts.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Studio Fonts">
                {AVAILABLE_FONTS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="studio-label">Weight</label>
            <select
              className="studio-input py-1.5 text-xs"
              value={style.fontWeight}
              onChange={(e) => updateStyle({ fontWeight: Number(e.target.value) })}
            >
              {[400, 500, 600, 700, 800, 900].map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        </div>

        <SliderRow
          label="Font Size"
          value={style.fontSize}
          min={14}
          max={170}
          unit="px"
          onChange={(v) => updateStyle({ fontSize: v })}
        />
        <SliderRow
          label="Letter Spacing"
          value={style.letterSpacing}
          min={-2}
          max={12}
          step={0.2}
          unit="px"
          onChange={(v) => updateStyle({ letterSpacing: v })}
        />
        <SliderRow
          label="Line Height"
          value={style.lineHeight}
          min={0.8}
          max={2}
          step={0.04}
          onChange={(v) => updateStyle({ lineHeight: v })}
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(['left', 'center', 'right'] as const).map((a) => {
              const Icon = a === 'left' ? AlignLeft : a === 'center' ? AlignCenter : AlignRight;
              return (
                <button
                  key={a}
                  onClick={() => updateStyle({ align: a })}
                  className={`rounded-lg p-1.5 ${
                    style.align === a
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-white/[0.04] text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={style.uppercase}
              onChange={(e) => updateStyle({ uppercase: e.target.checked })}
              className="accent-cyan-400"
            />
            UPPER
          </label>
          <input
            type="color"
            value={style.color}
            onChange={(e) => updateStyle({ color: e.target.value })}
            className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
            title="Text color"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-slate-300">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={style.shadowEnabled}
              onChange={(e) => updateStyle({ shadowEnabled: e.target.checked })}
              className="accent-cyan-400"
            />
            Shadow
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={style.glowEnabled}
              onChange={(e) => updateStyle({ glowEnabled: e.target.checked })}
              className="accent-cyan-400"
            />
            Neon Glow
          </label>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200">
          {Number.isInteger(step) ? value : value.toFixed(1)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
