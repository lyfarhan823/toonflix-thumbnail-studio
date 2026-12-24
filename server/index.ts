import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { createRateLimiter } from './rateLimiter.js';
import { statusRouter } from './routes/status.js';
import { jikanRouter } from './routes/jikan.js';
import { tmdbRouter } from './routes/tmdb.js';
import { proxyRouter } from './routes/proxy.js';
import { telegramRouter } from './routes/telegram.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Global API rate limit (generous for interactive editing)
app.use('/api', createRateLimiter(240, 60 * 1000));

// Routes
app.use('/api', statusRouter);
app.use('/api/jikan', jikanRouter);
app.use('/api/tmdb', tmdbRouter);
app.use('/api', proxyRouter);
app.use('/api/telegram', telegramRouter);

// Serve production Vite build when present
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// API 404
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`ToonFlix Thumbnail Studio server running on http://localhost:${config.port}`);
});
