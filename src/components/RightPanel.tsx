import { useState } from 'react';
import {
  Type,
  Palette,
  Image as ImageIcon,
  Wallpaper,
  Layers,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import type { LayerId, ProjectState } from '../types/studio';
import { TextInspector } from './inspector/TextInspector';
import { PosterInspector } from './inspector/PosterInspector';
import { BackgroundInspector } from './inspector/BackgroundInspector';
import { ColorsInspector } from './inspector/ColorsInspector';
import { LogoInspector } from './inspector/LogoInspector';
import { SeasonInspector } from './inspector/SeasonInspector';
import { LayersInspector } from './inspector/LayersInspector';

type InspectorTab = 'text' | 'season' | 'colors' | 'poster' | 'bg' | 'logo' | 'layers';

const TABS: Array<{ id: InspectorTab; label: string; icon: typeof Type }> = [
  { id: 'text', label: 'Text', icon: Type },
  { id: 'season', label: 'Ep/Szn', icon: Tv },
  { id: 'colors', label: 'Color', icon: Palette },
  { id: 'poster', label: 'Poster', icon: ImageIcon },
  { id: 'bg', label: 'BG', icon: Wallpaper },
  { id: 'logo', label: 'Logos', icon: Sparkles },
  { id: 'layers', label: 'Layers', icon: Layers },
];

export function RightPanel({
  project,
  onChange,
  selectedLayerId,
  onSelectLayer,
  onOpenGallery,
  onReExtractColors,
  swatches,
  customFonts,
  onUploadFont,
  onResetLayout,
  onCloseMobile,
}: {
  project: ProjectState;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  selectedLayerId: LayerId | null;
  onSelectLayer: (id: LayerId | null) => void;
  onOpenGallery: () => void;
  onReExtractColors: () => void;
  swatches: string[];
  customFonts: Array<{ name: string; dataUrl: string }>;
  onUploadFont: (file: File) => void;
  onResetLayout: () => void;
  onCloseMobile?: () => void;
}) {
  const [tab, setTab] = useState<InspectorTab>('text');

  return (
    <div className="flex h-full w-full flex-col border-l border-white/[0.08] bg-studio-900/95">
      {/* Header tabs */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-2 pt-2">
        <div className="flex flex-1 gap-0.5 overflow-x-auto pb-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition ${
                tab === id
                  ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="mb-2 ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white xl:hidden"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Inspector content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5 pb-20 lg:pb-6">
        {tab === 'text' && (
          <TextInspector
            project={project}
            onChange={onChange}
            customFonts={customFonts}
            onUploadFont={onUploadFont}
          />
        )}
        {tab === 'season' && <SeasonInspector project={project} onChange={onChange} />}
        {tab === 'colors' && (
          <ColorsInspector
            project={project}
            onChange={onChange}
            swatches={swatches}
            onReExtractColors={onReExtractColors}
          />
        )}
        {tab === 'poster' && (
          <PosterInspector
            project={project}
            onChange={onChange}
            onOpenGallery={onOpenGallery}
          />
        )}
        {tab === 'bg' && (
          <BackgroundInspector
            project={project}
            onChange={onChange}
            onOpenGallery={onOpenGallery}
          />
        )}
        {tab === 'logo' && (
          <LogoInspector
            project={project}
            onChange={onChange}
            onOpenGallery={onOpenGallery}
          />
        )}
        {tab === 'layers' && (
          <LayersInspector
            project={project}
            selectedLayerId={selectedLayerId}
            onSelectLayer={onSelectLayer}
            onChange={onChange}
            onResetLayout={onResetLayout}
          />
        )}
      </div>
    </div>
  );
}
