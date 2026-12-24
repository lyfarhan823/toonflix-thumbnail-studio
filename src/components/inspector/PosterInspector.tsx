import { Upload, Images } from 'lucide-react';
import { fileToDataUrl } from '../../lib/fonts';
import type { ProjectState } from '../../types/studio';

export function PosterInspector({
  project,
  onChange,
  onOpenGallery,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  onOpenGallery: () => void;
}) {
  const { poster, layers } = project;
  const posterLayer = layers.poster;

  const setPoster = (patch: Partial<ProjectState['poster']>) =>
    onChange((prev) => ({ ...prev, poster: { ...prev.poster, ...patch } }));

  const setLayer = (patch: Partial<ProjectState['layers']['poster']>) =>
    onChange((prev) => ({
      ...prev,
      layers: { ...prev.layers, poster: { ...prev.layers.poster, ...patch } },
    }));

  const handleUpload = async (file?: File) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    onChange((prev) => ({ ...prev, media: { ...prev.media, posterUrl: dataUrl } }));
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleUpload(e.dataTransfer.files?.[0]);
        }}
        className="space-y-2.5 rounded-2xl border border-dashed border-cyan-400/35 bg-studio-950/70 p-3 text-center"
      >
        {project.media.posterUrl && (
          <img
            src={project.media.posterUrl}
            alt="Poster preview"
            className="mx-auto h-36 rounded-xl border border-white/10 object-cover shadow"
          />
        )}
        <p className="text-[11px] text-slate-400">Drag &amp; drop a custom poster here</p>
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-btn-secondary cursor-pointer py-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Upload
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>
          <button onClick={onOpenGallery} className="studio-btn-secondary py-1.5 text-xs">
            <Images className="h-3.5 w-3.5 text-cyan-400" />
            TMDB Gallery
          </button>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Transform &amp; Frame
        </div>
        <Range label="Scale" value={poster.scale} min={0.6} max={1.4} step={0.02} unit="×" onChange={(v) => setPoster({ scale: v })} />
        <Range label="Position X" value={posterLayer.x} min={-100} max={1500} unit="px" onChange={(v) => setLayer({ x: v })} />
        <Range label="Position Y" value={posterLayer.y} min={-100} max={600} unit="px" onChange={(v) => setLayer({ y: v })} />
        <Range label="Rotation" value={posterLayer.rotation} min={-18} max={18} step={0.2} unit="°" onChange={(v) => setLayer({ rotation: v })} />
        <Range label="Border Radius" value={poster.borderRadius} min={0} max={70} unit="px" onChange={(v) => setPoster({ borderRadius: v })} />
        <Range label="Border Thickness" value={poster.borderThickness} min={0} max={16} unit="px" onChange={(v) => setPoster({ borderThickness: v })} />
        <Range label="Opacity" value={Math.round(poster.opacity * 100)} min={10} max={100} unit="%" onChange={(v) => setPoster({ opacity: v / 100 })} />

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <button
            onClick={() => setPoster({ fit: 'cover' })}
            className={`rounded-lg py-1.5 font-semibold ${poster.fit === 'cover' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/[0.05] text-slate-400'}`}
          >
            Cover
          </button>
          <button
            onClick={() => setPoster({ fit: 'contain' })}
            className={`rounded-lg py-1.5 font-semibold ${poster.fit === 'contain' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/[0.05] text-slate-400'}`}
          >
            Contain
          </button>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Glow &amp; Shadow
        </div>
        <div className="flex items-center justify-between text-xs text-slate-300">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={poster.glowEnabled} onChange={(e) => setPoster({ glowEnabled: e.target.checked })} className="accent-cyan-400" />
            Poster Glow
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={poster.useThemeGlow} onChange={(e) => setPoster({ useThemeGlow: e.target.checked })} className="accent-cyan-400" />
            Match Theme
          </label>
        </div>
        {!poster.useThemeGlow && (
          <label className="flex items-center justify-between text-xs text-slate-300">
            <span>Custom Glow Color</span>
            <input type="color" value={poster.glowColor} onChange={(e) => setPoster({ glowColor: e.target.value })} className="h-6 w-8 rounded bg-transparent" />
          </label>
        )}
        <Range label="Glow Intensity" value={poster.glowIntensity} min={0} max={100} unit="%" onChange={(v) => setPoster({ glowIntensity: v })} />
        <Range label="Glow Blur" value={poster.glowBlur} min={0} max={120} unit="px" onChange={(v) => setPoster({ glowBlur: v })} />
        <div className="flex items-center justify-between text-xs text-slate-300">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={poster.shadowEnabled} onChange={(e) => setPoster({ shadowEnabled: e.target.checked })} className="accent-cyan-400" />
            Drop Shadow
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={poster.useThemeBorder} onChange={(e) => setPoster({ useThemeBorder: e.target.checked })} className="accent-cyan-400" />
            Auto Border
          </label>
        </div>
        {!poster.useThemeBorder && (
          <label className="flex items-center justify-between text-xs text-slate-300">
            <span>Border Color</span>
            <input type="color" value={poster.borderColor} onChange={(e) => setPoster({ borderColor: e.target.value })} className="h-6 w-8 rounded bg-transparent" />
          </label>
        )}
      </div>
    </div>
  );
}

function Range({
  label, value, min, max, step = 1, unit = '', onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200">{Number.isInteger(step) ? value : value.toFixed(1)}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
