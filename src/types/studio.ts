export type TemplateId = 'template1' | 'template2';

export type NavSection =
  | 'dashboard'
  | 'search'
  | 'templates'
  | 'editor'
  | 'caption'
  | 'telegram'
  | 'projects'
  | 'exports'
  | 'settings';

export type LayerId =
  | 'background'
  | 'gradientOverlay'
  | 'glow'
  | 'poster'
  | 'username'
  | 'metadata'
  | 'title'
  | 'logo'
  | 'infoCard'
  | 'language'
  | 'genres'
  | 'description'
  | 'downloadButton'
  | 'channelLogo'
  | 'watermark';

export interface MediaData {
  source: 'jikan' | 'tmdb' | 'manual';
  malId?: number | null;
  tmdbId?: number | null;
  tmdbType?: 'movie' | 'tv' | null;
  title: string;
  englishTitle: string;
  japaneseTitle: string;
  originalTitle: string;
  altTitles: string[];
  type: string; // TV, Movie, OVA, Special, Series
  season: string; // "1", "02"
  episode: string; // "01", "05-06", ""
  episodeTitle: string;
  totalEpisodes: string;
  year: string;
  status: string; // Airing, Finished, New Episode, Season Finale, Upcoming, Released
  rating: string; // "8.9"
  rank?: number | null;
  runtime: string; // "24 min", "2h 06m"
  language: string; // "Hindi Dub", "Dual Audio", "Japanese Audio", "English Dub", "Subbed"
  genres: string[];
  themes: string[];
  studios: string[];
  description: string;
  trailerUrl?: string;
  channelUsername: string;
  buttonText: string;
  downloadUrl: string;
  posterUrl: string;
  backdropUrl: string;
  animeLogoUrl: string;
  channelLogoUrl: string;
  watermarkText: string;
}

export interface ThemeColors {
  autoColor: boolean;
  extractSource: 'poster' | 'backdrop';
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  mutedText: string;
  buttonBg: string;
  buttonText: string;
  border: string;
  glow: string;
  glowIntensity: number; // 0..100
  glowBlur: number; // 0..120
  gradientIntensity: number; // 0..100
}

export interface TextStyleConfig {
  fontFamily: string;
  fontSize: number; // in 1920x1080 reference pixels
  fontWeight: number;
  color: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  uppercase: boolean;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  glowEnabled: boolean;
  glowColor: string;
  glowBlur: number;
  maxLines?: number;
}

export interface PosterConfig {
  scale: number; // multiplier around default size
  borderRadius: number;
  borderThickness: number;
  borderColor: string;
  useThemeBorder: boolean;
  shadowEnabled: boolean;
  shadowBlur: number;
  glowEnabled: boolean;
  useThemeGlow: boolean;
  glowColor: string;
  glowIntensity: number; // 0..100
  glowBlur: number; // 0..120
  opacity: number; // 0..1
  fit: 'cover' | 'contain';
}

export interface BackgroundConfig {
  blur: number; // 0..30
  brightness: number; // 20..180 (%)
  darkness: number; // 0..95 (%)
  zoom: number; // 1..2.2
  offsetX: number; // -400..400
  offsetY: number; // -300..300
  gradientOverlay: boolean;
  colorOverlayOpacity: number; // 0..80
  glowEffect: boolean;
  opacity: number; // 0..1
}

export interface LogoConfig {
  animeLogoWidth: number;
  animeLogoOpacity: number;
  animeLogoRotation: number;
  useLogoInsteadOfTitle: boolean;
  channelLogoSize: number;
  channelLogoOpacity: number;
  channelLogoRotation: number;
  watermarkOpacity: number;
  watermarkPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  watermarkSize: number;
}

export interface SeasonBadgeFlags {
  showType: boolean;
  showSeason: boolean;
  showEpisode: boolean;
  showEpisodeTitle: boolean;
  showTotalEpisodes: boolean;
  showYear: boolean;
  showStatus: boolean;
  showLanguageBadge: boolean;
  seasonStyle: 'short' | 'full' | 'hindi'; // "S01 • E01" | "Season 1 Episode 12" | "Hindi Dub Episode 05"
}

export interface LayerState {
  id: LayerId;
  name: string;
  visible: boolean;
  locked: boolean;
  x: number; // 1920x1080 space
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0..1
  zIndex: number;
}

export interface ProjectState {
  id: string;
  name: string;
  templateId: TemplateId;
  updatedAt: number;
  createdAt: number;
  media: MediaData;
  theme: ThemeColors;
  poster: PosterConfig;
  background: BackgroundConfig;
  logo: LogoConfig;
  seasonFlags: SeasonBadgeFlags;
  layers: Record<LayerId, LayerState>;
  textStyles: {
    username: TextStyleConfig;
    metadata: TextStyleConfig;
    title: TextStyleConfig;
    language: TextStyleConfig;
    genres: TextStyleConfig;
    description: TextStyleConfig;
    infoCard: TextStyleConfig;
    downloadButton: TextStyleConfig;
  };
  captionTemplate: string;
  telegramButtons: TelegramButton[];
  thumbnailPreview?: string;
}

export interface TelegramButton {
  id: string;
  text: string;
  url: string;
}

export interface TelegramChannel {
  id: string;
  name: string;
  chatId: string;
  isDefault?: boolean;
}

export interface CaptionTemplateItem {
  id: string;
  name: string;
  content: string;
  updatedAt: number;
}

export interface TemplatePreset {
  id: string;
  name: string;
  templateId: TemplateId;
  theme: ThemeColors;
  poster: PosterConfig;
  background: BackgroundConfig;
  textStyles: ProjectState['textStyles'];
  layers: Record<LayerId, LayerState>;
  createdAt: number;
}

export interface ExportHistoryItem {
  id: string;
  projectName: string;
  title: string;
  templateId: TemplateId;
  format: 'png' | 'jpg';
  width: number;
  height: number;
  filename: string;
  sizeBytes: number;
  previewDataUrl: string;
  createdAt: number;
}

export interface AppSettings {
  backendUrl: string; // Empty = same origin (/api). Set to Render URL inside APK.
  defaultChannelUsername: string;
  defaultExportFormat: 'png' | 'jpg';
  defaultResolution: '1280x720' | '1920x1080' | '2560x1440' | '3840x2160';
  autoExtractOnSelect: boolean;
  customFonts: Array<{ name: string; dataUrl: string }>;
}

export interface ServerStatus {
  ok: boolean;
  tmdbConfigured: boolean;
  tmdbAuthMode: 'bearer' | 'apikey' | 'none';
  telegramConfigured: boolean;
  defaultChannelId: string;
  jikanAvailable: boolean;
  offlineFallback?: boolean;
}

export interface TmdbImageItem {
  file_path: string;
  width: number;
  height: number;
  iso_639_1: string | null;
  vote_average: number;
  previewUrl: string | null;
  url: string | null;
}

export interface TmdbMatchCandidate {
  id: number;
  media_type: 'movie' | 'tv';
  displayTitle: string;
  original_title?: string;
  original_name?: string;
  year: number | null;
  confidence: number;
  reasons: string[];
  vote_average?: number;
  overview?: string;
  poster_url: string | null;
  poster_original_url: string | null;
  backdrop_url: string | null;
  backdrop_original_url: string | null;
}

export interface UnifiedSearchResult {
  key: string;
  source: 'jikan' | 'tmdb';
  malId?: number | null;
  tmdbId?: number | null;
  tmdbType?: 'movie' | 'tv' | null;
  title: string;
  englishTitle: string;
  originalTitle: string;
  japaneseTitle: string;
  altTitles: string[];
  year: string;
  type: string;
  rating: string;
  status: string;
  episodes: string;
  runtime: string;
  language: string;
  genres: string[];
  themes: string[];
  studios: string[];
  description: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  rank?: number | null;
}

export interface CanvasResolution {
  label: string;
  value: '1280x720' | '1920x1080' | '2560x1440' | '3840x2160';
  width: number;
  height: number;
}

export const RESOLUTIONS: CanvasResolution[] = [
  { label: 'HD (1280 × 720)', value: '1280x720', width: 1280, height: 720 },
  { label: 'Full HD (1920 × 1080)', value: '1920x1080', width: 1920, height: 1080 },
  { label: '2K QHD (2560 × 1440)', value: '2560x1440', width: 2560, height: 1440 },
  { label: '4K UHD (3840 × 2160)', value: '3840x2160', width: 3840, height: 2160 },
];
