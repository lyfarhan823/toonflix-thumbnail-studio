import { Trash2, FileImage } from 'lucide-react';
import type { ExportHistoryItem } from '../../types/studio';

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ExportsView({
  items,
  onDelete,
}: {
  items: ExportHistoryItem[];
  onDelete: (id: string) => void;
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 pb-24 sm:p-6 lg:pb-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          EXPORT HISTORY
        </h1>
        <p className="text-sm text-slate-400">
          Every exported PNG/JPG thumbnail is logged locally with resolution, size, and filename.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-studio-900/40 py-16 text-center text-sm text-slate-400">
          <FileImage className="mx-auto mb-2 h-8 w-8 text-slate-600" />
          No exports yet. Click the Export button in the top bar to download a thumbnail.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="studio-card overflow-hidden p-3">
              <img
                src={item.previewDataUrl}
                alt={item.filename}
                className="mb-3 aspect-video w-full rounded-xl border border-white/10 object-cover"
              />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold text-white">
                    {item.filename}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {item.width}×{item.height} • {item.format.toUpperCase()} • {formatBytes(item.sizeBytes)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => onDelete(item.id)}
                  className="studio-btn-secondary p-1.5 text-rose-400 hover:bg-rose-500/15"
                  title="Remove from history"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
