import { Check, Sparkles, Trash2 } from 'lucide-react';
import { TEMPLATE_META, createTemplateLayers, createTemplateTextStyles } from '../../lib/templates';
import { CanvasPreview } from '../CanvasPreview';
import type { ProjectState, TemplateId, TemplatePreset } from '../../types/studio';

export function TemplatesView({
  project,
  presets,
  onSelectTemplate,
  onApplyPreset,
  onDeletePreset,
}: {
  project: ProjectState;
  presets: TemplatePreset[];
  onSelectTemplate: (id: TemplateId) => void;
  onApplyPreset: (preset: TemplatePreset) => void;
  onDeletePreset: (id: string) => void;
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6 lg:pb-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          TEMPLATE SELECTION
        </h1>
        <p className="text-sm text-slate-400">
          Both templates render dynamically with your current anime, poster, backdrop, metadata, and extracted color theme.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {TEMPLATE_META.map((tpl) => {
          const isActive = project.templateId === tpl.id;
          const previewAccent = tpl.id === 'template1' ? '#f05172' : '#4cc3f0';
          const previewProject: ProjectState = {
            ...project,
            templateId: tpl.id,
            layers: createTemplateLayers(tpl.id),
            textStyles: createTemplateTextStyles(tpl.id),
            theme: {
              ...project.theme,
              primary: previewAccent,
              secondary: previewAccent,
              accent: previewAccent,
              border: previewAccent,
              glow: previewAccent,
              buttonBg: previewAccent,
              buttonText: tpl.id === 'template1' ? '#ffffff' : '#071018',
              background: tpl.id === 'template1' ? '#0b0a0e' : '#091118',
            },
            poster: {
              ...project.poster,
              borderRadius: tpl.id === 'template1' ? 24 : 26,
              borderThickness: tpl.id === 'template1' ? 2 : 4,
              useThemeBorder: tpl.id !== 'template1',
            },
          };
          return (
            <div
              key={tpl.id}
              className={`studio-card overflow-hidden p-4 transition ${
                isActive ? 'border-cyan-400/60 ring-1 ring-cyan-400/35' : 'hover:border-white/20'
              }`}
            >
              <div className="mb-3 overflow-hidden rounded-xl">
                <CanvasPreview project={previewProject} selectedLayerId={null} compact />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                      {tpl.badge}
                    </span>
                    <h2 className="text-lg font-bold text-white">{tpl.name}</h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{tpl.subtitle}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tpl.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-lg border border-white/[0.08] bg-studio-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectTemplate(tpl.id)}
                className={`mt-4 w-full py-2.5 text-sm ${
                  isActive ? 'studio-btn-secondary border-cyan-400/40 text-cyan-300' : 'studio-btn-primary'
                }`}
              >
                {isActive ? (
                  <>
                    <Check className="h-4 w-4" />
                    Active — Open Editor
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Use {tpl.badge}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom saved presets */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-white">Saved Custom Presets</h2>
        {presets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-studio-900/40 p-8 text-center text-sm text-slate-400">
            No custom presets yet. Open Projects &rarr; &ldquo;Save Current Style as Preset&rdquo; to reuse your favorite glow, font, and color combos.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {presets.map((p) => (
              <div
                key={p.id}
                className="studio-card flex flex-col justify-between gap-3 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{p.name}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase text-slate-300">
                      {p.templateId}
                    </span>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    {[p.theme.primary, p.theme.secondary, p.theme.accent, p.theme.background].map((c, idx) => (
                      <div
                        key={idx}
                        style={{ backgroundColor: c }}
                        className="h-6 flex-1 rounded-md border border-white/15"
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onApplyPreset(p)}
                    className="studio-btn-primary flex-1 py-1.5 text-xs"
                  >
                    Apply Preset
                  </button>
                  <button
                    onClick={() => onDeletePreset(p.id)}
                    className="studio-btn-secondary p-1.5 text-rose-400 hover:bg-rose-500/15"
                    aria-label="Delete preset"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
