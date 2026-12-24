const ALLOWED_TAGS = new Set([
  'b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del',
  'span', 'tg-spoiler', 'a', 'code', 'pre', 'blockquote',
]);

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface HtmlValidationResult {
  valid: boolean;
  errors: string[];
  plainLength: number;
  rawLength: number;
}

export function validateTelegramHtml(
  html: string,
  maxLength = 1024
): HtmlValidationResult {
  const errors: string[] = [];
  const stack: string[] = [];
  const tagRegex = /<\/?([a-zA-Z0-9-]+)(?:\s+[^>]*)?>/g;

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(html)) !== null) {
    const full = match[0];
    const tag = match[1].toLowerCase();
    const isClosing = full.startsWith('</');
    const isSelfClosing = full.endsWith('/>');

    if (!ALLOWED_TAGS.has(tag)) {
      errors.push(`Unsupported Telegram HTML tag: <${tag}>`);
      continue;
    }
    if (isSelfClosing) continue;

    if (isClosing) {
      const top = stack.pop();
      if (top !== tag) {
        errors.push(`Mismatched closing tag </${tag}>${top ? ` (expected </${top}>)` : ''}`);
      }
    } else {
      if (tag === 'a' && !/href\s*=\s*["']https?:\/\/[^"']+["']/i.test(full)) {
        errors.push('<a> tag must include a valid http(s) href attribute.');
      }
      stack.push(tag);
    }
  }

  if (stack.length > 0) {
    errors.push(`Unclosed tag(s): ${stack.map((t) => `<${t}>`).join(', ')}`);
  }

  const plainText = html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

  if (plainText.length > maxLength) {
    errors.push(
      `Caption length (${plainText.length}) exceeds Telegram limit of ${maxLength} characters.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    plainLength: plainText.length,
    rawLength: html.length,
  };
}
