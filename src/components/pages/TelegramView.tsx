import { useMemo, useState } from 'react';
import {
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  PlugZap,
  Image as ImageIcon,
  FileImage,
} from 'lucide-react';
import { sendTelegramPost, testTelegramConnection } from '../../lib/api';
import {
  renderCaption,
  sanitizePreviewHtml,
  validateTelegramCaption,
} from '../../lib/caption';
import { renderExportBlob } from '../../lib/exporter';
import { CanvasPreview } from '../CanvasPreview';
import type {
  ProjectState,
  ServerStatus,
  TelegramButton,
  TelegramChannel,
} from '../../types/studio';

const BUTTON_PRESETS = ['Download Now', 'Watch Now', 'Join Channel', 'More Anime'];

export function TelegramView({
  project,
  serverStatus,
  channels,
  onAddChannel,
  onDeleteChannel,
  onChangeButtons,
  onNotify,
}: {
  project: ProjectState;
  serverStatus: ServerStatus | null;
  channels: TelegramChannel[];
  onAddChannel: (name: string, chatId: string) => void;
  onDeleteChannel: (id: string) => void;
  onChangeButtons: (buttons: TelegramButton[]) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}) {
  const [selectedChatId, setSelectedChatId] = useState(
    channels[0]?.chatId || serverStatus?.defaultChannelId || project.media.channelUsername || ''
  );
  const [sessionBotToken, setSessionBotToken] = useState('');
  const [mode, setMode] = useState<'photo' | 'document'>('photo');
  const [newChName, setNewChName] = useState('');
  const [newChId, setNewChId] = useState('');
  const [testing, setTesting] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const captionHtml = useMemo(
    () => renderCaption(project.captionTemplate, project.media),
    [project.captionTemplate, project.media]
  );
  const validation = useMemo(() => validateTelegramCaption(captionHtml, 1024), [captionHtml]);

  const handleTest = async () => {
    setTesting(true);
    setStatusMsg(null);
    try {
      const res = await testTelegramConnection({
        botToken: sessionBotToken.trim() || undefined,
        channelId: selectedChatId.trim() || undefined,
      });
      const botName = res.bot?.username ? `@${res.bot.username}` : 'Bot';
      if (res.channelError) {
        setStatusMsg({ ok: false, text: `Connected to ${botName}, but channel check failed: ${res.channelError}` });
      } else {
        setStatusMsg({
          ok: true,
          text: `Connected to ${botName}${res.channel?.title ? ` • Channel: ${res.channel.title}` : ''}`,
        });
      }
    } catch (err) {
      setStatusMsg({ ok: false, text: err instanceof Error ? err.message : 'Test failed' });
    } finally {
      setTesting(false);
    }
  };

  const handleSend = async () => {
    if (!selectedChatId.trim()) {
      onNotify('error', 'Enter or select a target Telegram channel ID (e.g. @ToonFlix_Hindi).');
      return;
    }
    if (!validation.valid) {
      onNotify('error', 'Fix HTML caption errors before posting.');
      return;
    }

    setSending(true);
    setStatusMsg(null);
    try {
      const format = mode === 'document' ? 'png' : 'jpg';
      const { blob, filename } = await renderExportBlob(project, 1920, 1080, format, 0.92);
      const validButtons = project.telegramButtons
        .filter((b) => b.text.trim() && /^https?:\/\/\S+/i.test(b.url.trim()))
        .map((b) => ({ text: b.text.trim(), url: b.url.trim() }));

      const res = await sendTelegramPost({
        blob,
        filename,
        channelId: selectedChatId.trim(),
        caption: captionHtml,
        mode,
        buttons: validButtons,
        botToken: sessionBotToken.trim() || undefined,
      });

      const msg = `Posted successfully as ${mode} (Message #${res.messageId || 'OK'}) to ${selectedChatId}.`;
      setStatusMsg({ ok: true, text: msg });
      onNotify('success', msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Telegram post failed';
      setStatusMsg({ ok: false, text: msg });
      onNotify('error', msg);
    } finally {
      setSending(false);
    }
  };

  const addButton = (label = 'Download Now') => {
    onChangeButtons([
      ...project.telegramButtons,
      {
        id: `btn_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        text: label,
        url: project.media.downloadUrl || 'https://t.me/ToonFlix_Hindi',
      },
    ]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 pb-24 sm:p-6 lg:pb-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl">
          TELEGRAM DIRECT POSTING
        </h1>
        <p className="text-sm text-slate-400">
          Bot tokens stay on your backend environment (<code className="text-cyan-300">TELEGRAM_BOT_TOKEN</code>). Never exposed in public frontend builds.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left config */}
        <div className="space-y-4 lg:col-span-6">
          <div className="studio-card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Bot &amp; Channel Config
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  serverStatus?.telegramConfigured
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {serverStatus?.telegramConfigured ? 'ENV Token Loaded' : 'Token Required'}
              </span>
            </div>

            <div>
              <label className="studio-label">Target Channel ID / Username</label>
              <input
                className="studio-input"
                value={selectedChatId}
                onChange={(e) => setSelectedChatId(e.target.value)}
                placeholder="@ToonFlix_Hindi or -1001234567890"
              />
            </div>

            <div>
              <label className="studio-label">Optional Bot Token Override (Session Only)</label>
              <input
                type="password"
                className="studio-input"
                value={sessionBotToken}
                onChange={(e) => setSessionBotToken(e.target.value)}
                placeholder="Leave blank to use backend .env TELEGRAM_BOT_TOKEN"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode('photo')}
                className={`studio-btn border text-xs ${
                  mode === 'photo'
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                    : 'border-white/10 bg-studio-950 text-slate-400'
                }`}
              >
                <ImageIcon className="h-4 w-4" />
                Send as Photo
              </button>
              <button
                onClick={() => setMode('document')}
                className={`studio-btn border text-xs ${
                  mode === 'document'
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                    : 'border-white/10 bg-studio-950 text-slate-400'
                }`}
              >
                <FileImage className="h-4 w-4" />
                Send as Document (HD)
              </button>
            </div>

            <div className="flex gap-2">
              <button onClick={handleTest} disabled={testing} className="studio-btn-secondary flex-1 text-xs">
                {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4 text-cyan-400" />}
                Test Connection
              </button>
              <button
                onClick={handleSend}
                disabled={sending || !validation.valid}
                className="studio-btn-primary flex-1 text-xs"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Publish Now
              </button>
            </div>

            {statusMsg && (
              <div
                className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  statusMsg.ok
                    ? 'border-emerald-400/30 bg-emerald-950/40 text-emerald-200'
                    : 'border-rose-400/30 bg-rose-950/40 text-rose-200'
                }`}
              >
                {statusMsg.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}
          </div>

          {/* Saved channels */}
          <div className="studio-card space-y-3 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Multiple Saved Channels
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                className="studio-input text-xs"
                value={newChName}
                onChange={(e) => setNewChName(e.target.value)}
                placeholder="Label (e.g. Main Hindi)"
              />
              <div className="flex gap-2">
                <input
                  className="studio-input flex-1 text-xs"
                  value={newChId}
                  onChange={(e) => setNewChId(e.target.value)}
                  placeholder="@channel or -100..."
                />
                <button
                  onClick={() => {
                    if (!newChId.trim()) return;
                    onAddChannel(newChName.trim() || newChId.trim(), newChId.trim());
                    setSelectedChatId(newChId.trim());
                    setNewChName('');
                    setNewChId('');
                  }}
                  className="studio-btn-secondary px-3"
                  title="Add channel"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {channels.length > 0 && (
              <div className="space-y-1.5">
                {channels.map((ch) => (
                  <div
                    key={ch.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                      selectedChatId === ch.chatId
                        ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                        : 'border-white/[0.06] bg-studio-950/60 text-slate-300'
                    }`}
                  >
                    <button
                      onClick={() => setSelectedChatId(ch.chatId)}
                      className="flex-1 text-left"
                    >
                      <span className="font-semibold">{ch.name}</span>{' '}
                      <span className="font-mono text-[11px] text-slate-400">{ch.chatId}</span>
                    </button>
                    <button
                      onClick={() => onDeleteChannel(ch.id)}
                      className="rounded p-1 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inline URL buttons */}
          <div className="studio-card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Inline URL Buttons
              </span>
              <button onClick={() => addButton('Download Now')} className="studio-btn-ghost px-2 py-1 text-xs text-cyan-300">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BUTTON_PRESETS.map((label) => (
                <button
                  key={label}
                  onClick={() => addButton(label)}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                >
                  + {label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {project.telegramButtons.map((btn) => (
                <div key={btn.id} className="flex gap-2">
                  <input
                    className="studio-input w-1/3 text-xs"
                    value={btn.text}
                    onChange={(e) =>
                      onChangeButtons(
                        project.telegramButtons.map((b) =>
                          b.id === btn.id ? { ...b, text: e.target.value } : b
                        )
                      )
                    }
                    placeholder="Button text"
                  />
                  <input
                    className="studio-input flex-1 text-xs"
                    value={btn.url}
                    onChange={(e) =>
                      onChangeButtons(
                        project.telegramButtons.map((b) =>
                          b.id === btn.id ? { ...b, url: e.target.value } : b
                        )
                      )
                    }
                    placeholder="https://..."
                  />
                  <button
                    onClick={() =>
                      onChangeButtons(project.telegramButtons.filter((b) => b.id !== btn.id))
                    }
                    className="studio-btn-secondary px-2.5 text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right live post preview */}
        <div className="lg:col-span-6">
          <div className="studio-card sticky top-4 space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Channel Post Preview
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {validation.plainLength}/1024 chars
              </span>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-[#0e1621] p-4">
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#17212b] shadow-xl">
                <CanvasPreview project={project} selectedLayerId={null} compact />
                <div className="px-4 py-3 text-sm leading-relaxed text-slate-100 [&_a]:text-sky-400 [&_a]:underline [&_b]:font-bold [&_code]:rounded [&_code]:bg-black/30 [&_code]:px-1 [&_code]:font-mono [&_i]:italic">
                  <div dangerouslySetInnerHTML={{ __html: sanitizePreviewHtml(captionHtml) }} />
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
      </div>
    </div>
  );
}
