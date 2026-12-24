import { useMemo, useState } from 'react';
import {
  Copy,
  RotateCcw,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import {
  CAPTION_VARIABLES,
  DEFAULT_CAPTION_TEMPLATE,
  renderCaption,
  sanitizePreviewHtml,
  validateTelegramCaption,
} from '../../lib/caption';
import type { CaptionTemplateItem, ProjectState } from '../../types/studio';

export function CaptionEditorView({
  project,
  templates,
  onChangeTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  onNotify,
}: {
  project: ProjectState;
  templates: CaptionTemplateItem[];
  onChangeTemplate: (content: string) => void;
  onSaveTemplate: (name: string, content: string, existingId?: string) => void;
  onDeleteTemplate: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [saveName, setSaveName] = useState('');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);

  const rendered = useMemo(
    () => renderCaption(project.captionTemplate, project.media),
    [project.captionTemplate, project.media]
  );

  const validation = useMemo(() => validateTelegramCaption(rendered, 1024), [rendered]);

  const insertVar = (token: string) => {
    onChangeTemplate(`${project.captionTemplate}${token}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rendered);
      onNotify('success', 'Formatted HTML caption copied to clipboard.');
    } catch {
      onNotify('error', 'Clipboard copy failed.');
    }
  };

  const handleSave = () => {
    const name = saveName.trim() || `Template ${templates.length + 1}`;
    onSaveTemplate(name, project.captionTemplate, editingId);
    setSaveName('');
    setEditingId(undefined);
    onNotify('success', `Saved caption template "${name}".`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 pb-24 sm:p-6 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
            TELEGRAM HTML CAPTION EDITOR
          </h1>
          <p className="text-sm text-slate-400">
            Dynamic variables are automatically HTML-escaped and validated against Telegram Bot API rules.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              onChangeTemplate(DEFAULT_CAPTION_TEMPLATE);
              onNotify('info', 'Caption reset to default template.');
            }}
            className="studio-btn-secondary py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button onClick={handleCopy} className="studio-btn-primary py-2 text-xs">
            <Copy className="h-3.5 w-3.5" />
            Copy HTML
          </button>
        </div>
      </div>

      {/* Variables bar */}
      <div className="studio-card p-3.5">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Click To Insert Dynamic Variable
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CAPTION_VARIABLES.map((v) => (
            <button
              key={v.key}
              onClick={() => insertVar(v.key)}
              className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-300 transition hover:bg-cyan-500/20"
              title={v.label}
            >
              {v.key}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Source editor */}
        <div className="studio-card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              HTML Source Template
            </span>
            <span
              className={`font-mono text-xs ${
                validation.plainLength > 1024 ? 'text-rose-400' : 'text-slate-400'
              }`}
            >
              {validation.plainLength} / 1024 chars
            </span>
          </div>

          <textarea
            value={project.captionTemplate}
            onChange={(e) => onChangeTemplate(e.target.value)}
            rows={14}
            className="studio-input flex-1 resize-none font-mono text-xs leading-relaxed"
            spellCheck={false}
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={editingId ? 'Rename template…' : 'Template name (e.g. Hindi Dub Post)'}
              className="studio-input flex-1 text-xs"
            />
            <button onClick={handleSave} className="studio-btn-secondary text-xs">
              <Save className="h-3.5 w-3.5" />
              {editingId ? 'Update Template' : 'Save Template'}
            </button>
          </div>
        </div>

        {/* Live formatted preview */}
        <div className="studio-card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Telegram Live Preview
            </span>
            {validation.valid ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Valid HTML
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Needs Fix
              </span>
            )}
          </div>

          {!validation.valid && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-2.5 text-xs text-rose-200">
              {validation.errors.map((e) => (
                <div key={e}>• {e}</div>
              ))}
            </div>
          )}

          {/* Telegram message bubble mockup */}
          <div className="flex-1 overflow-auto rounded-2xl border border-white/[0.06] bg-[#0e1621] p-4">
            <div className="max-w-lg overflow-hidden rounded-2xl border border-white/[0.08] bg-[#17212b] shadow-lg">
              <div className="px-4 py-3 text-sm leading-relaxed text-slate-100 [&_a]:text-sky-400 [&_a]:underline [&_b]:font-bold [&_code]:rounded [&_code]:bg-black/30 [&_code]:px-1 [&_code]:font-mono [&_i]:italic">
                <div dangerouslySetInnerHTML={{ __html: sanitizePreviewHtml(rendered) }} />
              </div>
              {project.telegramButtons.length > 0 && (
                <div className="space-y-1 border-t border-white/[0.06] p-2">
                  {project.telegramButtons.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-lg bg-white/[0.07] py-1.5 text-center text-xs font-semibold text-sky-300"
                    >
                      {b.text} ↗
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Saved caption templates */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Saved Caption Templates</h2>
          <button
            onClick={() => {
              setEditingId(undefined);
              setSaveName('');
              onChangeTemplate(DEFAULT_CAPTION_TEMPLATE);
            }}
            className="studio-btn-ghost text-xs text-cyan-300"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        </div>
        {templates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-studio-900/40 p-6 text-center text-xs text-slate-400">
            Save your favorite post captions above to reuse them in one click.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => (
              <div key={t.id} className="studio-card flex flex-col justify-between gap-2 p-3.5">
                <div>
                  <div className="font-semibold text-white">{t.name}</div>
                  <pre className="mt-1.5 line-clamp-3 whitespace-pre-wrap font-mono text-[10px] text-slate-400">
                    {t.content}
                  </pre>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      onChangeTemplate(t.content);
                      setSaveName(t.name);
                      setEditingId(t.id);
                    }}
                    className="studio-btn-secondary flex-1 py-1.5 text-xs"
                  >
                    Load / Edit
                  </button>
                  <button
                    onClick={() => onDeleteTemplate(t.id)}
                    className="studio-btn-secondary p-1.5 text-rose-400 hover:bg-rose-500/15"
                    aria-label="Delete template"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
