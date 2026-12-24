import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  RotateCcw,
} from 'lucide-react';
import type { LayerId, ProjectState } from '../../types/studio';

export function LayersInspector({
  project,
  selectedLayerId,
  onSelectLayer,
  onChange,
  onResetLayout,
}: {
  project: ProjectState;
  selectedLayerId: LayerId | null;
  onSelectLayer: (id: LayerId | null) => void;
  onChange: (updater: (prev: ProjectState) => ProjectState) => void;
  onResetLayout: () => void;
}) {
  const ordered = Object.values(project.layers).sort((a, b) => b.zIndex - a.zIndex);

  const updateLayer = (id: LayerId, patch: Partial<ProjectState['layers'][LayerId]>) =>
    onChange((prev) => ({
      ...prev,
      layers: { ...prev.layers, [id]: { ...prev.layers[id], ...patch } },
    }));

  const shiftZ = (id: LayerId, delta: number) =>
    onChange((prev) => {
      const target = prev.layers[id];
      return {
        ...prev,
        layers: { ...prev.layers, [id]: { ...target, zIndex: target.zIndex + delta } },
      };
    });

  const selected = selectedLayerId ? project.layers[selectedLayerId] : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Layer Stack ({ordered.length})
        </span>
        <button onClick={onResetLayout} className="studio-btn-ghost px-2 py-1 text-[11px]">
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {selected && (
        <div className="space-y-2.5 rounded-2xl border border-cyan-400/30 bg-cyan-500/[0.06] p-3">
          <div className="text-xs font-semibold text-cyan-200">{selected.name}</div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <label className="text-slate-400">
              X
              <input
                type="number"
                value={selected.x}
                onChange={(e) => updateLayer(selected.id, { x: Number(e.target.value) })}
                className="studio-input mt-0.5 py-1 text-xs"
              />
            </label>
            <label className="text-slate-400">
              Y
              <input
                type="number"
                value={selected.y}
                onChange={(e) => updateLayer(selected.id, { y: Number(e.target.value) })}
                className="studio-input mt-0.5 py-1 text-xs"
              />
            </label>
            <label className="text-slate-400">
              Width
              <input
                type="number"
                value={selected.width}
                onChange={(e) => updateLayer(selected.id, { width: Number(e.target.value) })}
                className="studio-input mt-0.5 py-1 text-xs"
              />
            </label>
            <label className="text-slate-400">
              Height
              <input
                type="number"
                value={selected.height}
                onChange={(e) => updateLayer(selected.id, { height: Number(e.target.value) })}
                className="studio-input mt-0.5 py-1 text-xs"
              />
            </label>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>Rotation</span>
              <span className="font-mono text-slate-200">{selected.rotation.toFixed(1)}°</span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              step={0.5}
              value={selected.rotation}
              onChange={(e) => updateLayer(selected.id, { rotation: Number(e.target.value) })}
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>Opacity</span>
              <span className="font-mono text-slate-200">{Math.round(selected.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(selected.opacity * 100)}
              onChange={(e) => updateLayer(selected.id, { opacity: Number(e.target.value) / 100 })}
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {ordered.map((layer) => {
          const active = selectedLayerId === layer.id;
          return (
            <div
              key={layer.id}
              onClick={() => onSelectLayer(layer.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs transition ${
                active
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/[0.06] bg-studio-950/60 text-slate-300 hover:border-white/15'
              }`}
            >
              <span className="flex-1 truncate font-medium">{layer.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  shiftZ(layer.id, 1);
                }}
                className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                title="Bring forward"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  shiftZ(layer.id, -1);
                }}
                className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                title="Send backward"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(layer.id, { locked: !layer.locked });
                }}
                className={`rounded p-1 hover:bg-white/10 ${layer.locked ? 'text-amber-400' : 'text-slate-500'}`}
                title={layer.locked ? 'Unlock layer' : 'Lock layer'}
              >
                {layer.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(layer.id, { visible: !layer.visible });
                }}
                className={`rounded p-1 hover:bg-white/10 ${layer.visible ? 'text-cyan-400' : 'text-slate-600'}`}
                title={layer.visible ? 'Hide layer' : 'Show layer'}
              >
                {layer.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
