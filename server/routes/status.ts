import { Router } from 'express';
import { config, isTelegramConfigured, isTmdbConfigured } from '../config.js';

export const statusRouter = Router();

statusRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'toonflix-thumbnail-studio', timestamp: Date.now() });
});

statusRouter.get('/status', (_req, res) => {
  res.json({
    ok: true,
    tmdbConfigured: isTmdbConfigured(),
    tmdbAuthMode: config.tmdbReadAccessToken
      ? 'bearer'
      : config.tmdbApiKey
      ? 'apikey'
      : 'none',
    telegramConfigured: isTelegramConfigured(),
    defaultChannelId: config.telegramChannelId || '',
    jikanAvailable: true,
  });
});
