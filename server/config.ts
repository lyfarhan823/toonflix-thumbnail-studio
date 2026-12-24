import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  tmdbApiKey: (process.env.TMDB_API_KEY || '').trim(),
  tmdbReadAccessToken: (process.env.TMDB_READ_ACCESS_TOKEN || '').trim(),
  telegramBotToken: (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
  telegramChannelId: (process.env.TELEGRAM_CHANNEL_ID || '').trim(),
};

export const isTmdbConfigured = () =>
  Boolean(config.tmdbReadAccessToken || config.tmdbApiKey);

export const isTelegramConfigured = () =>
  Boolean(config.telegramBotToken);
