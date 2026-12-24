import { Upload, Images, Trash2 } from 'lucide-react';
import { fileToDataUrl } from '../../lib/fonts';
import type { ProjectState } from '../../types/studio';

export function LogoInspector({
  project,
  onChange,
  onOpenGallery,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  onOpenGallery: () => void;
}) {
  const { logo, media } = project;
  const setLogo = (patch: Partial<ProjectState['logo']>) =>
    onChange((prev) => ({ ...prev, logo: { ...prev.logo, ...patch } }));
  const setMedia = (patch: Partial<ProjectState['media']>) =>
    onChange((prev) => ({ ...prev, media: { ...prev.media, ...patch } }));

  const upload = async (field: 'animeLogoUrl' | 'channelLogoUrl', file?: File) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setMedia({ [field]: dataUrl } as Partial<ProjectState['media']>);
    if (field === 'animeLogoUrl') setLogo({ useLogoInsteadOfTitle: true });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Anime Title Logo
        </div>
        {media.animeLogoUrl ? (
          <div className="relative rounded-xl border border-white/10 bg-studio-900 p-3">
            <img src={media.animeLogoUrl} alt="Anime Logo" className="mx-auto max-h-20 object-contain" />
            <button
              onClick={() => {
                setMedia({ animeLogoUrl: '' });
                setLogo({ useLogoInsteadOfTitle: false });
              }}
              className="absolute right-2 top-2 rounded-lg bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-500/35"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400">
            Upload a transparent PNG or pick an official logo from TMDB Gallery.
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="studio-btn-secondary cursor-pointer py-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Upload PNG
            <input type="file" accept="image/*" className="hidden" onChange={(e) => upload('animeLogoUrl', e.target.files?.[0])} />
          </label>
          <button onClick={onOpenGallery} className="studio-btn-secondary py-1.5 text-xs">
            <Images className="h-3.5 w-3.5 text-cyan-400" />
            TMDB Logos
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={logo.useLogoInsteadOfTitle}
            onChange={(e) => setLogo({ useLogoInsteadOfTitle: e.target.checked })}
            className="accent-cyan-400"
          />
          Use logo instead of title text
        </label>
        <Range label="Logo Width" value={logo.animeLogoWidth} min={220} max={900} unit="px" onChange={(v) => setLogo({ animeLogoWidth: v })} />
        <Range label="Opacity" value={Math.round(logo.animeLogoOpacity * 100)} min={10} max={100} unit="%" onChange={(v) => setLogo({ animeLogoOpacity: v / 100 })} />
      </div>

      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Channel Logo
        </div>
        {media.channelLogoUrl && (
          <div className="relative rounded-xl border border-white/10 bg-studio-900 p-2">
            <img src={media.channelLogoUrl} alt="Channel Logo" className="mx-auto h-14 object-contain" />
            <button
              onClick={() => setMedia({ channelLogoUrl: '' })}
              className="absolute right-2 top-2 rounded-lg bg-rose-500/20 p-1 text-rose-300 hover:bg-rose-500/35"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <label className="studio-btn-secondary w-full cursor-pointer py-1.5 text-xs">
          <Upload className="h-3.5 w-3.5" />
          Upload Channel Logo
          <input type="file" accept="image/*" className="hidden" onChange={(e) => upload('channelLogoUrl', e.target.files?.[0])} />
        </label>
        <Range label="Size" value={logo.channelLogoSize} min={28} max={140} unit="px" onChange={(v) => setLogo({ channelLogoSize: v })} />
        <Range label="Opacity" value={Math.round(logo.channelLogoOpacity * 100)} min={10} max={100} unit="%" onChange={(v) => setLogo({ channelLogoOpacity: v / 100 })} />
      </div>

      <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-studio-950/60 p-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Watermark
        </div>
        <input
          className="studio-input text-xs"
          value={media.watermarkText}
          onChange={(e) => setMedia({ watermarkText: e.target.value })}
          placeholder="Optional watermark text (e.g. TOONFLIX HD)"
        />
        <select
          className="studio-input py-1.5 text-xs"
          value={logo.watermarkPosition}
          onChange={(e) => setLogo({ watermarkPosition: e.target.value as ProjectState['logo']['watermarkPosition'] })}
        >
          <option value="top-left">Top Left</option>
          <option value="top-right">Top Right</option>
          <option value="bottom-left">Bottom Left</option>
          <option value="bottom-right">Bottom Right</option>
        </select>
        <Range label="Opacity" value={Math.round(logo.watermarkOpacity * 100)} min={5} max={100} unit="%" onChange={(v) => setLogo({ watermarkOpacity: v / 100 })} />
        <Range label="Size" value={logo.watermarkSize} min={14} max={44} unit="px" onChange={(v) => setLogo({ watermarkSize: v })} />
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
