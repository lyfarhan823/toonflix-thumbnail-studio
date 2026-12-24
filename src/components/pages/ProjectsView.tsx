import { useState } from 'react';
import {
  FolderOpen,
  Copy,
  Trash2,
  Save,
  Sparkles,
  BookmarkPlus,
} from 'lucide-react';
import type { ProjectState } from '../../types/studio';

export function ProjectsView({
  currentProject,
  projects,
  onSaveCurrent,
  onOpen,
  onDuplicate,
  onRename,
  onDelete,
  onSaveAsPreset,
}: {
  currentProject: ProjectState;
  projects: ProjectState[];
  onSaveCurrent: () => void;
  onOpen: (p: ProjectState) => void;
  onDuplicate: (p: ProjectState) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onSaveAsPreset: (name: string) => void;
}) {
  const [presetName, setPresetName] = useState('');

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
            SAVED PROJECTS
          </h1>
          <p className="text-sm text-slate-400">
            Stored locally in IndexedDB with posters, backdrops, colors, fonts, layers, captions, and buttons.
          </p>
        </div>

        <button onClick={onSaveCurrent} className="studio-btn-primary text-xs">
          <Save className="h-4 w-4" />
          Save Current Project
        </button>
      </div>

      {/* Save as preset */}
      <div className="studio-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <BookmarkPlus className="h-4 w-4 text-cyan-400" />
          Save Current Style as Reusable Preset
        </div>
        <div className="flex flex-1 gap-2 sm:justify-end">
          <input
            className="studio-input max-w-xs text-xs"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="e.g. Neon Cyan Shonen"
          />
          <button
            onClick={() => {
              onSaveAsPreset(presetName.trim() || `${currentProject.name} Preset`);
              setPresetName('');
            }}
            className="studio-btn-secondary text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Save Preset
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-studio-900/40 py-16 text-center text-sm text-slate-400">
          No saved projects yet. Click &ldquo;Save Current Project&rdquo; to store your first thumbnail.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="studio-card overflow-hidden p-3">
              {p.thumbnailPreview ? (
                <img
                  src={p.thumbnailPreview}
                  alt={p.name}
                  className="mb-3 aspect-video w-full rounded-xl border border-white/10 object-cover"
                />
              ) : (
                <div className="mb-3 flex aspect-video items-center justify-center rounded-xl border border-white/[0.08] bg-studio-950 text-xs text-slate-500">
                  {p.media.title}
                </div>
              )}

              <input
                value={p.name}
                onChange={(e) => onRename(p.id, e.target.value)}
                className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm font-bold text-white outline-none hover:border-white/10 focus:border-cyan-400/50 focus:bg-studio-850"
              />
              <div className="mt-1 px-1 text-[11px] text-slate-400">
                {p.templateId === 'template1' ? 'Anime Banner' : 'Movie Banner'} •{' '}
                {new Date(p.updatedAt).toLocaleString()}
              </div>

              <div className="mt-3 flex gap-1.5">
                <button onClick={() => onOpen(p)} className="studio-btn-primary flex-1 py-1.5 text-xs">
                  <FolderOpen className="h-3.5 w-3.5" />
                  Open
                </button>
                <button
                  onClick={() => onDuplicate(p)}
                  className="studio-btn-secondary p-1.5"
                  title="Duplicate project"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDelete(p.id)}
                  className="studio-btn-secondary p-1.5 text-rose-400 hover:bg-rose-500/15"
                  title="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
