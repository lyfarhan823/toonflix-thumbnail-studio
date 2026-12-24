import type { MediaData } from '../types/studio';

export const DEFAULT_CAPTION_TEMPLATE = `<b>🎬 {title}</b>

<b>📺 Type:</b> {type}
<b>📅 Year:</b> {year}
<b>⭐ Rating:</b> {rating}
<b>🎭 Genre:</b> {genres}
<b>🌐 Language:</b> {language}
<b>📢 Status:</b> {status}

<b>📝 Description:</b>
<i>{description}</i>

<b>📥 Download:</b> {download_url}`;

export const CAPTION_VARIABLES: Array<{ key: string; label: string }> = [
  { key: '{title}', label: 'Title' },
  { key: '{original_title}', label: 'Original Title' },
  { key: '{japanese_title}', label: 'Japanese Title' },
  { key: '{year}', label: 'Release Year' },
  { key: '{rating}', label: 'Rating' },
  { key: '{type}', label: 'Media Type' },
  { key: '{status}', label: 'Release Status' },
  { key: '{season}', label: 'Season' },
  { key: '{episode}', label: 'Episode' },
  { key: '{episodes}', label: 'Total Episodes' },
  { key: '{runtime}', label: 'Runtime' },
  { key: '{language}', label: 'Language' },
  { key: '{genres}', label: 'Genres' },
  { key: '{description}', label: 'Description' },
  { key: '{channel_username}', label: 'Channel Username' },
  { key: '{download_url}', label: 'Download URL' },
];

export function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCaption(template: string, media: MediaData): string {
  const shortDesc =
    media.description.length > 320
      ? `${media.description.slice(0, 317).trim()}...`
      : media.description;

  const map: Record<string, string> = {
    '{title}': escapeHtml(media.title),
    '{original_title}': escapeHtml(media.originalTitle || media.title),
    '{japanese_title}': escapeHtml(media.japaneseTitle || media.originalTitle || media.title),
    '{year}': escapeHtml(media.year || 'N/A'),
    '{rating}': escapeHtml(media.rating ? `${media.rating}/10` : 'N/A'),
    '{type}': escapeHtml(media.type || 'Anime'),
    '{status}': escapeHtml(media.status || 'Released'),
    '{season}': escapeHtml(media.season ? String(media.season).padStart(2, '0') : ''),
    '{episode}': escapeHtml(media.episode || ''),
    '{episodes}': escapeHtml(media.totalEpisodes || 'TBA'),
    '{runtime}': escapeHtml(media.runtime || '24 min'),
    '{language}': escapeHtml(media.language || 'Dual Audio'),
    '{genres}': escapeHtml(media.genres.join(', ') || 'Anime'),
    '{description}': escapeHtml(shortDesc),
    '{channel_username}': escapeHtml(media.channelUsername || '@ToonFlix_Hindi'),
    '{download_url}': escapeHtml(media.downloadUrl || 'https://t.me/ToonFlix_Hindi'),
  };

  let out = template;
  for (const [token, val] of Object.entries(map)) {
    out = out.split(token).join(val);
  }
  return out;
}

const ALLOWED_TAGS = new Set([
  'b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del',
  'span', 'tg-spoiler', 'a', 'code', 'pre', 'blockquote',
]);

export function validateTelegramCaption(html: string, maxLength = 1024) {
  const errors: string[] = [];
  const stack: string[] = [];
  const regex = /<\/?([a-zA-Z0-9-]+)(?:\s+[^>]*)?>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null) {
    const full = m[0];
    const tag = m[1].toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      errors.push(`Unsupported tag <${tag}>`);
      continue;
    }
    if (full.endsWith('/>')) continue;
    if (full.startsWith('</')) {
      const top = stack.pop();
      if (top !== tag) errors.push(`Mismatched </${tag}>`);
    } else {
      if (tag === 'a' && !/href\s*=\s*["']https?:\/\/[^"']+["']/i.test(full)) {
        errors.push('<a> tag requires a valid http(s) href');
      }
      stack.push(tag);
    }
  }
  if (stack.length) {
    errors.push(`Unclosed: ${stack.map((t) => `<${t}>`).join(', ')}`);
  }

  const plain = html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

  if (plain.length > maxLength) {
    errors.push(`Caption too long (${plain.length}/${maxLength} chars)`);
  }
  return {
    valid: errors.length === 0,
    errors,
    plainLength: plain.length,
    rawLength: html.length,
  };
}

// Convert Telegram HTML safely into React-friendly preview HTML (stripping dangerous attrs/tags)
export function sanitizePreviewHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/\n/g, '<br/>')
    .replace(/<tg-spoiler>/gi, '<span class="rounded bg-white/15 px-1 text-slate-300">')
    .replace(/<\/tg-spoiler>/gi, '</span>');
}
