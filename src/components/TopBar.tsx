import {
  Undo2,
  Redo2,
  Download,
  Save,
  Sparkles,
  PanelRight,
  ChevronDown,
  Loader2,
  Send,
  Menu,
} from 'lucide-react';
import { useState } from 'react';
import { RESOLUTIONS, type NavSection } from '../types/studio';

export function TopBar({
  projectName,
  onRenameProject,
  activeSection,
  onNavigate,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onExport,
  exporting,
  resolution,
  format,
  onChangeResolution,
  onChangeFormat,
  onAutoColor,
  onToggleRightPanel,
  showEditorControls,
}: {
  projectName: string;
  onRenameProject: (name: string) => void;
  activeSection: NavSection;
  onNavigate: (s: NavSection) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onExport: () => void;
  exporting: boolean;
  resolution: '1280x720' | '1920x1080' | '2560x1440' | '3840x2160';
  format: 'png' | 'jpg';
  onChangeResolution: (r: '1280x720' | '1920x1080' | '2560x1440' | '3840x2160') => void;
  onChangeFormat: (f: 'png' | 'jpg') => void;
  onAutoColor: () => void;
  onToggleRightPanel: () => void;
  showEditorControls: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-studio-900/90 px-3 backdrop-blur-xl sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        {/* Mobile menu button for extra sections */}
        <div className="relative lg:hidden">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="studio-btn-ghost p-2"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div
              className="absolute left-0 top-12 z-50 w-48 rounded-2xl border border-white/10 bg-studio-900 p-1.5 shadow-panel"
              onMouseLeave={() => setMenuOpen(false)}
            >
              {(
                [
                  ['caption', 'Caption HTML'],
                  ['projects', 'Saved Projects'],
                  ['exports', 'Export History'],
                  ['settings', 'Settings'],
                ] as Array<[NavSection, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    onNavigate(id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full rounded-xl px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/[0.06]"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <input
          value={projectName}
          onChange={(e) => onRenameProject(e.target.value)}
          className="min-w-0 max-w-[200px] rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-white outline-none transition hover:border-white/10 focus:border-cyan-400/60 focus:bg-studio-850 sm:max-w-[260px]"
          title="Click to rename project"
          aria-label="Project name"
        />

        {showEditorControls && (
          <div className="hidden items-center gap-1 rounded-xl border border-white/[0.07] bg-studio-950/60 p-0.5 sm:flex">
            <button
              onClick={onUndo}
              disabled={!canUndo}
              className="studio-btn-ghost rounded-lg p-1.5"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              onClick={onRedo}
              disabled={!canRedo}
              className="studio-btn-ghost rounded-lg p-1.5"
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {showEditorControls && (
          <>
            <button
              onClick={onAutoColor}
              className="studio-btn-secondary hidden px-2.5 py-1.5 text-xs md:inline-flex"
              title="Extract dominant colors from poster/backdrop"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Auto Color
            </button>

            <div className="hidden items-center overflow-hidden rounded-xl border border-white/[0.1] bg-studio-850 xl:flex">
              <div className="relative flex items-center">
                <select
                  value={resolution}
                  onChange={(e) =>
                    onChangeResolution(
                      e.target.value as '1280x720' | '1920x1080' | '2560x1440' | '3840x2160'
                    )
                  }
                  className="appearance-none bg-transparent py-1.5 pl-2.5 pr-6 text-xs font-medium text-slate-200 outline-none"
                  aria-label="Export resolution"
                >
                  {RESOLUTIONS.map((r) => (
                    <option key={r.value} value={r.value} className="bg-studio-900">
                      {r.value.replace('x', '×')}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none right-1.5 absolute h-3.5 w-3.5 text-slate-400" />
              </div>
              <div className="h-4 w-px bg-white/10" />
              <select
                value={format}
                onChange={(e) => onChangeFormat(e.target.value as 'png' | 'jpg')}
                className="appearance-none bg-transparent px-2.5 py-1.5 text-xs font-semibold uppercase text-cyan-300 outline-none"
                aria-label="Export format"
              >
                <option value="png" className="bg-studio-900">PNG</option>
                <option value="jpg" className="bg-studio-900">JPG</option>
              </select>
            </div>
          </>
        )}

        <button
          onClick={onSave}
          className="studio-btn-secondary px-2.5 py-1.5 text-xs sm:text-sm"
          title="Save project locally"
        >
          <Save className="h-4 w-4" />
          <span className="hidden sm:inline">Save</span>
        </button>

        {activeSection !== 'telegram' && (
          <button
            onClick={() => onNavigate('telegram')}
            className="studio-btn-secondary hidden px-2.5 py-1.5 text-xs sm:inline-flex sm:text-sm"
            title="Send to Telegram"
          >
            <Send className="h-4 w-4 text-sky-400" />
            <span className="hidden md:inline">Post</span>
          </button>
        )}

        <button
          id="export-btn"
          onClick={onExport}
          disabled={exporting}
          className="studio-btn-primary px-3 py-1.5 text-xs sm:text-sm"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span>Export</span>
        </button>

        {showEditorControls && (
          <button
            onClick={onToggleRightPanel}
            className="studio-btn-ghost p-2 xl:hidden"
            title="Toggle inspector panel"
            aria-label="Toggle inspector"
          >
            <PanelRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
