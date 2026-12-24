# ToonFlix Thumbnail Studio

A modern, full-stack **Anime & Movie Thumbnail Generator** built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, HTML5 Canvas 2D layer rendering, and Capacitor Android APK packaging.

## Features

- **Dual Cinematic 16:9 Templates (1920 × 1080 base, exports up to 4K)**
  - **Template 1 — Cinematic Anime Banner**: Right glowing vertical poster, top-left channel username pill, metadata badges (type/season/episode/year/status), auto-resizing bold uppercase title, language tag, rounded genre pills, synopsis, and glowing Download Now button.
  - **Template 2 — Cinematic Movie Banner**: Slightly tilted left glowing vertical poster, top-right channel username, badges, bold title, horizontal Rating/Runtime/Language info card, genre pills, description, and wide glowing Download Now button.
- **Automatic Dominant Color Extraction**: Extracts rich accent hues from the selected poster or backdrop and dynamically re-themes gradients, poster glow, borders, badges, accent bars, and buttons while maintaining readable dark contrast. Includes full manual color overrides and swatches.
- **Live Jikan / MyAnimeList + TMDB Integration**:
  - Debounced search across anime, movies, TV series, OVAs, and specials.
  - Smart Jikan → TMDB fuzzy matching engine with confidence scoring and manual confirmation modal so the wrong poster is never applied automatically.
  - Artwork Gallery modal for choosing between multiple TMDB posters, backdrops, and official title logos.
  - CORS-safe backend image proxy so canvas exports (PNG/JPG) never fail due to tainted images.
- **Full Interactive Studio Editor**:
  - Click-to-select & drag-to-move layers directly on the 16:9 live canvas.
  - 15 editable layers with visibility, lock, z-order, rotation, opacity, and reset.
  - Complete typography controls + custom `.ttf` / `.otf` / `.woff` font upload.
  - Poster & background editors (drag-and-drop upload, blur, darkness, zoom, glow, borders).
  - Anime logo, channel logo, and watermark branding tools.
  - Season/Episode/Dub/Status badge system (`S01 • E01`, `Season 1 Episode 12`, `Hindi Dub Episode 05`).
  - Undo / Redo (`Ctrl+Z` / `Ctrl+Y`).
- **Telegram HTML Caption Editor & Direct Posting**:
  - HTML source editor with clickable dynamic variables (`{title}`, `{year}`, `{rating}`, `{genres}`, `{description}`, etc.).
  - Automatic HTML escaping, supported-tag validation, 1024-character limit check, and live Telegram bubble preview.
  - Multiple saved channels, connection testing, Send as Photo / Send as Document (HD), and custom inline URL buttons.
- **IndexedDB Persistence**: Save, open, rename, duplicate, and delete projects; save reusable style presets; save caption templates; log export history.
- **GitHub Actions Android APK Builds**: Builds a ready-to-install Android APK via Capacitor on every release / `v*` tag / manual dispatch.

## Project Structure

```
toonflix-thumbnail-studio/
├── server/                 # Express backend (Jikan, TMDB, Matcher, Image Proxy, Telegram)
├── src/
│   ├── components/         # Sidebar, TopBar, MobileNav, CanvasPreview, RightPanel, Modals
│   │   ├── inspector/      # Text, Season, Color, Poster, Background, Logo, Layers inspectors
│   │   └── pages/          # Dashboard, Search, Templates, Caption, Telegram, Projects, Exports, Settings
│   ├── lib/                # Canvas renderer, color extractor, templates, fonts, caption, storage, API
│   └── types/              # TypeScript interfaces
├── public/assets/          # Default text-free studio starter artwork
├── android/                # Capacitor Android wrapper for APK builds
├── .github/workflows/      # GitHub Actions APK release builder
├── render.yaml             # Render.com deployment blueprint
└── .env.example            # Environment variable template
```

## Environment Variables

Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):

```env
TMDB_API_KEY=your_tmdb_api_key
TMDB_READ_ACCESS_TOKEN=your_tmdb_bearer_token
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHANNEL_ID=@ToonFlix_Hindi
PORT=3000
```

- `TMDB_API_KEY` or `TMDB_READ_ACCESS_TOKEN`: Required for TMDB search, high-res backdrops, and logos.
- `TELEGRAM_BOT_TOKEN`: Kept strictly on the backend for posting thumbnails.
- **Jikan API** works out of the box with no API key required.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

- Frontend Vite dev server: `http://localhost:5173`
- Backend Express API server: `http://localhost:3000`

## Production Build

```bash
npm run build
npm start
```

The Express server serves both `/api/*` and the built Vite frontend from `dist/` on `process.env.PORT`.

## Deploy to Render

1. Push this repository to GitHub.
2. Go to [Render](https://render.com) → **New +** → **Blueprint** (uses `render.yaml`) or **Web Service**.
3. Configure:
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add environment variables in the Render dashboard:
   - `TMDB_API_KEY` (or `TMDB_READ_ACCESS_TOKEN`)
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHANNEL_ID`
5. Deploy!

## Android APK via GitHub Actions Releases

1. Pushing a tag like `v1.0.0` (or creating a GitHub **Release**, or manually running the **Build & Release Android APK** workflow) automatically:
   - Builds the React/Vite app.
   - Syncs Capacitor Android (`npx cap sync android`).
   - Compiles the Android APK (`./gradlew assembleDebug`).
   - Uploads the APK as a workflow artifact and attaches it directly to the GitHub Release.
2. On Android, install the APK. To connect TMDB and Telegram securely, open **Settings** inside the app and paste your deployed Render server URL (e.g. `https://toonflix-thumbnail-studio.onrender.com`).

## License

MIT
