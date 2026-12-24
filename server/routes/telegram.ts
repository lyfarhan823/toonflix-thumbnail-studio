import { Router } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { validateTelegramHtml } from '../utils/html.js';

export const telegramRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

function resolveToken(override?: string): string {
  const token = (override || config.telegramBotToken || '').trim();
  return token;
}

function normalizeButtons(raw: unknown): Array<{ text: string; url: string }> {
  if (!raw) return [];
  let arr: unknown[] = [];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) arr = parsed;
    } catch {
      return [];
    }
  } else if (Array.isArray(raw)) {
    arr = raw;
  }
  return arr
    .filter((b): b is { text: string; url: string } => {
      if (!b || typeof b !== 'object') return false;
      const obj = b as { text?: unknown; url?: unknown };
      return (
        typeof obj.text === 'string' &&
        obj.text.trim().length > 0 &&
        typeof obj.url === 'string' &&
        /^https?:\/\/\S+/i.test(obj.url.trim())
      );
    })
    .map((b) => ({ text: b.text.trim(), url: b.url.trim() }));
}

telegramRouter.post('/test', async (req, res) => {
  try {
    const botToken = resolveToken(req.body?.botToken);
    const channelId = String(req.body?.channelId || config.telegramChannelId || '').trim();

    if (!botToken) {
      res.status(400).json({
        error: 'Telegram Bot Token is missing. Set TELEGRAM_BOT_TOKEN in .env or provide it in settings.',
      });
      return;
    }

    const meRes = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
    const meData = (await meRes.json()) as {
      ok: boolean;
      description?: string;
      result?: { id: number; username: string; first_name: string };
    };

    if (!meData.ok) {
      res.status(401).json({ error: meData.description || 'Invalid Telegram Bot Token.' });
      return;
    }

    let chatInfo: { id: number | string; title?: string; username?: string; type?: string } | null = null;
    let chatError: string | null = null;

    if (channelId) {
      const chatRes = await fetch(
        `https://api.telegram.org/bot${botToken}/getChat?chat_id=${encodeURIComponent(channelId)}`
      );
      const chatData = (await chatRes.json()) as {
        ok: boolean;
        description?: string;
        result?: { id: number; title?: string; username?: string; type?: string };
      };
      if (chatData.ok && chatData.result) {
        chatInfo = chatData.result;
      } else {
        chatError = chatData.description || 'Could not access channel. Ensure the bot is an admin.';
      }
    }

    res.json({
      ok: true,
      bot: meData.result,
      channel: chatInfo,
      channelError: chatError,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Telegram connection test failed.',
    });
  }
});

telegramRouter.post('/validate-caption', (req, res) => {
  const caption = String(req.body?.caption || '');
  const maxLength = req.body?.mode === 'document' ? 1024 : 1024;
  res.json(validateTelegramHtml(caption, maxLength));
});

telegramRouter.post('/send', upload.single('file'), async (req, res) => {
  try {
    const botToken = resolveToken(req.body?.botToken);
    const channelId = String(req.body?.channelId || config.telegramChannelId || '').trim();
    const caption = String(req.body?.caption || '');
    const mode = req.body?.mode === 'document' ? 'document' : 'photo';
    const filename = String(req.body?.filename || (mode === 'document' ? 'thumbnail.png' : 'thumbnail.jpg'));
    const buttons = normalizeButtons(req.body?.buttons);

    if (!botToken) {
      res.status(400).json({
        error: 'Telegram Bot Token is missing. Configure TELEGRAM_BOT_TOKEN in .env.',
      });
      return;
    }
    if (!channelId) {
      res.status(400).json({
        error: 'Target Telegram Channel ID is required (e.g. @ToonFlix_Hindi or -100...).',
      });
      return;
    }

    const validation = validateTelegramHtml(caption, 1024);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Caption validation failed before sending.',
        details: validation.errors,
      });
      return;
    }

    let fileBuffer: Buffer | null = null;
    let mimeType = filename.toLowerCase().endsWith('.jpg') || filename.toLowerCase().endsWith('.jpeg')
      ? 'image/jpeg'
      : 'image/png';

    if (req.file) {
      fileBuffer = req.file.buffer;
      mimeType = req.file.mimetype || mimeType;
    } else if (typeof req.body?.imageBase64 === 'string' && req.body.imageBase64.startsWith('data:image/')) {
      const m = req.body.imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (m) {
        mimeType = m[1];
        fileBuffer = Buffer.from(m[2], 'base64');
      }
    }

    if (!fileBuffer) {
      res.status(400).json({ error: 'Thumbnail image file is required.' });
      return;
    }

    const form = new FormData();
    form.append('chat_id', channelId);
    if (caption.trim()) {
      form.append('caption', caption);
      form.append('parse_mode', 'HTML');
    }

    if (buttons.length > 0) {
      const inlineKeyboard = buttons.map((b) => [{ text: b.text, url: b.url }]);
      form.append('reply_markup', JSON.stringify({ inline_keyboard: inlineKeyboard }));
    }

    const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
    const fieldName = mode === 'document' ? 'document' : 'photo';
    const method = mode === 'document' ? 'sendDocument' : 'sendPhoto';
    form.append(fieldName, blob, filename);

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: 'POST',
      body: form,
    });
    const tgData = (await tgRes.json()) as {
      ok: boolean;
      description?: string;
      result?: { message_id?: number; chat?: { id?: number | string; title?: string; username?: string } };
    };

    if (!tgData.ok) {
      res.status(400).json({
        error: tgData.description || 'Telegram Bot API rejected the post.',
      });
      return;
    }

    res.json({
      ok: true,
      mode,
      messageId: tgData.result?.message_id,
      chat: tgData.result?.chat,
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Failed to post to Telegram.',
    });
  }
});
