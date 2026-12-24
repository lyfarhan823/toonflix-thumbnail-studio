import { Upload, Images } from 'lucide-react';
import { fileToDataUrl } from '../../lib/fonts';
import type { ProjectState } from '../../types/studio';

export function BackgroundInspector({
  project,
  onChange,
  onOpenGallery,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  onOpenGallery: () => void;
}) {
  const { background } = project;
  const setBg = (patch: Partial<ProjectState['background']>) =>
    onChange((prev) => ({ ...prev, background: { ...prev.background, ...patch } }));

  const handleUpload = async (file?: File) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    onChange((prev) => ({ ...prev, media: { ...prev.media, backdropUrl: dataUrl } }));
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
        {project.media.backdropUrl && (
          <img
            src={project.media.backdropUrl}
            alt="Backdrop preview"
            className="aspect-video w-full rounded-xl border border-white/10 object-cover"
          />
        )}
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
          Atmosphere &amp; Adjustments
        </div>
        <Range label="Blur" value={background.blur} min={0} max={30} unit="px" onChange={(v) => setBg({ blur: v })} />
        <Range label="Brightness" value={background.brightness} min={20} max={180} unit="%" onChange={(v) => setBg({ brightness: v })} />
        <Range label="Darkness Overlay" value={background.darkness} min={0} max={92} unit="%" onChange={(v) => setBg({ darkness: v })} />
        <Range label="Color Tint" value={background.colorOverlayOpacity} min={0} max={80} unit="%" onChange={(v) => setBg({ colorOverlayOpacity: v })} />
        <Range label="Zoom" value={background.zoom} min={1} max={2.2} step={0.02} unit="×" onChange={(v) => setBg({ zoom: v })} />
        <Range label="Pan X" value={background.offsetX} min={-400} max={400} unit="px" onChange={(v) => setBg({ offsetX: v })} />
        <Range label="Pan Y" value={background.offsetY} min={-300} max={300} unit="px" onChange={(v) => setBg({ offsetY: v })} />
        <Range label="Opacity" value={Math.round(background.opacity * 100)} min={0} max={100} unit="%" onChange={(v) => setBg({ opacity: v / 100 })} />

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-slate-300">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={background.gradientOverlay} onChange={(e) => setBg({ gradientOverlay: e.target.checked })} className="accent-cyan-400" />
            Gradient
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={background.glowEffect} onChange={(e) => setBg({ glowEffect: e.target.checked })} className="accent-cyan-400" />
            Ambient Glow
          </label>
        </div>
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
        <span className="font-mono text-slate-200">{Number.isInteger(step) ? value : value.toFixed(2)}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
