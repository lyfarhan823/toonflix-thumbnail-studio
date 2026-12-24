import { Router } from 'express';
import { fetchWithRetry } from '../cache.js';

export const proxyRouter = Router();

const ALLOWED_HOSTS = new Set([
  'image.tmdb.org',
  'cdn.myanimelist.net',
  'myanimelist.net',
  's4.anilist.co',
  'media.kitsu.app',
  'media.kitsu.io',
  'artworks.thetvdb.com',
]);

proxyRouter.get('/image-proxy', async (req, res) => {
  try {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({ error: 'Missing "url" query parameter.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      res.status(400).json({ error: 'Unsupported URL protocol.' });
      return;
    }

    if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
      res.status(403).json({
        error: `Image host "${parsed.hostname}" is not in the allowed media proxy list.`,
      });
      return;
    }

    const upstream = await fetchWithRetry(parsed.toString(), {
      headers: {
        'User-Agent': 'ToonFlixThumbnailStudio/1.0',
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
      },
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: `Failed to fetch upstream image (${upstream.status}).` });
      return;
    }

    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      res.status(415).json({ error: 'Upstream URL did not return an image.' });
      return;
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.send(buf);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Image proxy request failed.',
    });
  }
});
