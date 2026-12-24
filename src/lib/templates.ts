import { DEFAULT_CAPTION_TEMPLATE } from './caption';
import type {
  LayerId,
  LayerState,
  MediaData,
  ProjectState,
  TemplateId,
} from '../types/studio';

export const DEFAULT_MEDIA: MediaData = {
  source: 'manual',
  malId: null,
  tmdbId: null,
  tmdbType: null,
  title: 'CRIMSON BLADE CHRONICLES',
  englishTitle: 'Crimson Blade Chronicles',
  japaneseTitle: '紅刃クロニクル',
  originalTitle: 'Koujin Chronicles',
  altTitles: [],
  type: 'ANIME SERIES',
  season: '01',
  episode: '01',
  episodeTitle: 'Awakening at Neon Shrine',
  totalEpisodes: '12',
  year: '2026',
  status: 'NEW EPISODE',
  rating: '8.9',
  rank: null,
  runtime: '24 MIN',
  language: 'Hindi Dub • Dual Audio',
  genres: ['Action', 'Fantasy', 'Supernatural', 'Sci-Fi'],
  themes: ['Samurai', 'Neon'],
  studios: ['ToonFlix Original Preview'],
  description:
    'When a cyber-forged shrine gate fractures the sky above Neo-Tokyo, a lone silver-haired swordsman awakens an ancient neon blade to protect the mortal realm from emerging shadows.',
  channelUsername: '@ToonFlix_Hindi',
  buttonText: 'DOWNLOAD NOW',
  downloadUrl: 'https://t.me/ToonFlix_Hindi',
  posterUrl: '/assets/starter-poster.jpg',
  backdropUrl: '/assets/starter-backdrop.jpg',
  animeLogoUrl: '',
  channelLogoUrl: '',
  watermarkText: '',
};

export function createTemplateLayers(templateId: TemplateId): Record<LayerId, LayerState> {
  if (templateId === 'template1') {
    // Template 1 — Cinematic Anime Banner (matches attached Reference Image 1)
    return {
      background: {
        id: 'background', name: 'Background', visible: true, locked: false,
        x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 1,
      },
      gradientOverlay: {
        id: 'gradientOverlay', name: 'Gradient Overlay', visible: true, locked: true,
        x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 2,
      },
      glow: {
        id: 'glow', name: 'Ambient Glow', visible: true, locked: true,
        x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 3,
      },
      poster: {
        id: 'poster', name: 'Vertical Poster', visible: true, locked: false,
        x: 1312, y: 186, width: 444, height: 660, rotation: 0, opacity: 1, zIndex: 6,
      },
      username: {
        id: 'username', name: 'Channel Username', visible: true, locked: false,
        x: 112, y: 74, width: 520, height: 52, rotation: 0, opacity: 1, zIndex: 10,
      },
      metadata: {
        id: 'metadata', name: 'Eyebrow Metadata', visible: true, locked: false,
        x: 112, y: 196, width: 920, height: 42, rotation: 0, opacity: 1, zIndex: 11,
      },
      title: {
        id: 'title', name: 'Anime Title', visible: true, locked: false,
        x: 112, y: 256, width: 960, height: 320, rotation: 0, opacity: 1, zIndex: 12,
      },
      logo: {
        id: 'logo', name: 'Anime Title Logo', visible: true, locked: false,
        x: 112, y: 248, width: 640, height: 220, rotation: 0, opacity: 1, zIndex: 13,
      },
      language: {
        id: 'language', name: 'Language', visible: true, locked: false,
        x: 112, y: 556, width: 620, height: 44, rotation: 0, opacity: 1, zIndex: 14,
      },
      genres: {
        id: 'genres', name: 'Genre Pills', visible: true, locked: false,
        x: 112, y: 618, width: 880, height: 56, rotation: 0, opacity: 1, zIndex: 15,
      },
      description: {
        id: 'description', name: 'Synopsis', visible: true, locked: false,
        x: 112, y: 704, width: 860, height: 116, rotation: 0, opacity: 1, zIndex: 16,
      },
      infoCard: {
        id: 'infoCard', name: 'Info Card', visible: false, locked: false,
        x: 112, y: 540, width: 800, height: 108, rotation: 0, opacity: 1, zIndex: 14,
      },
      downloadButton: {
        id: 'downloadButton', name: 'Download Button', visible: true, locked: false,
        x: 112, y: 896, width: 404, height: 84, rotation: 0, opacity: 1, zIndex: 18,
      },
      channelLogo: {
        id: 'channelLogo', name: 'Channel Logo', visible: true, locked: false,
        x: 112, y: 62, width: 58, height: 58, rotation: 0, opacity: 1, zIndex: 19,
      },
      watermark: {
        id: 'watermark', name: 'Watermark', visible: true, locked: false,
        x: 1500, y: 1012, width: 340, height: 40, rotation: 0, opacity: 0.45, zIndex: 20,
      },
    };
  }

  // Template 2 — Cinematic Movie Banner (matches attached Reference Image 2)
  return {
    background: {
      id: 'background', name: 'Background', visible: true, locked: false,
      x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 1,
    },
    gradientOverlay: {
      id: 'gradientOverlay', name: 'Gradient Overlay', visible: true, locked: true,
      x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 2,
    },
    glow: {
      id: 'glow', name: 'Ambient Glow', visible: true, locked: true,
      x: 0, y: 0, width: 1920, height: 1080, rotation: 0, opacity: 1, zIndex: 3,
    },
    poster: {
      id: 'poster', name: 'Tilted Poster', visible: true, locked: false,
      x: 146, y: 164, width: 516, height: 746, rotation: -3.5, opacity: 1, zIndex: 6,
    },
    username: {
      id: 'username', name: 'Channel Username', visible: true, locked: false,
      x: 1324, y: 60, width: 496, height: 48, rotation: 0, opacity: 1, zIndex: 10,
    },
    metadata: {
      id: 'metadata', name: 'Status Badges', visible: true, locked: false,
      x: 928, y: 152, width: 892, height: 48, rotation: 0, opacity: 1, zIndex: 11,
    },
    title: {
      id: 'title', name: 'Movie / Anime Title', visible: true, locked: false,
      x: 928, y: 228, width: 892, height: 244, rotation: 0, opacity: 1, zIndex: 12,
    },
    logo: {
      id: 'logo', name: 'Anime Title Logo', visible: true, locked: false,
      x: 928, y: 220, width: 650, height: 215, rotation: 0, opacity: 1, zIndex: 13,
    },
    infoCard: {
      id: 'infoCard', name: 'Horizontal Info Card', visible: true, locked: false,
      x: 928, y: 478, width: 892, height: 114, rotation: 0, opacity: 1, zIndex: 14,
    },
    language: {
      id: 'language', name: 'Language Tag', visible: false, locked: false,
      x: 928, y: 612, width: 700, height: 42, rotation: 0, opacity: 1, zIndex: 14,
    },
    genres: {
      id: 'genres', name: 'Genre Pills', visible: true, locked: false,
      x: 928, y: 620, width: 892, height: 52, rotation: 0, opacity: 1, zIndex: 15,
    },
    description: {
      id: 'description', name: 'Description', visible: true, locked: false,
      x: 928, y: 700, width: 892, height: 126, rotation: 0, opacity: 1, zIndex: 16,
    },
    downloadButton: {
      id: 'downloadButton', name: 'Wide Download Button', visible: true, locked: false,
      x: 928, y: 926, width: 892, height: 92, rotation: 0, opacity: 1, zIndex: 18,
    },
    channelLogo: {
      id: 'channelLogo', name: 'Channel Logo', visible: true, locked: false,
      x: 1756, y: 48, width: 58, height: 58, rotation: 0, opacity: 1, zIndex: 19,
    },
    watermark: {
      id: 'watermark', name: 'Watermark', visible: true, locked: false,
      x: 96, y: 1012, width: 340, height: 40, rotation: 0, opacity: 0.45, zIndex: 20,
    },
  };
}

export function createTemplateTextStyles(templateId: TemplateId): ProjectState['textStyles'] {
  if (templateId === 'template1') {
    return {
      username: {
        fontFamily: 'Poppins', fontSize: 34, fontWeight: 700, color: '#ffffff',
        align: 'left', letterSpacing: 0.4, lineHeight: 1.2, uppercase: false,
        shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.6)', shadowBlur: 10,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0,
      },
      metadata: {
        fontFamily: 'Montserrat', fontSize: 22, fontWeight: 800, color: '#f05172',
        align: 'left', letterSpacing: 3.4, lineHeight: 1.2, uppercase: true,
        shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.6)', shadowBlur: 8,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0,
      },
      title: {
        fontFamily: 'Montserrat', fontSize: 96, fontWeight: 900, color: '#ffffff',
        align: 'left', letterSpacing: 0.5, lineHeight: 1.0, uppercase: true,
        shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.75)', shadowBlur: 24,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0, maxLines: 3,
      },
      language: {
        fontFamily: 'Poppins', fontSize: 28, fontWeight: 600, color: '#f8fafc',
        align: 'left', letterSpacing: 0.2, lineHeight: 1.2, uppercase: false,
        shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.65)', shadowBlur: 10,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0,
      },
      genres: {
        fontFamily: 'Poppins', fontSize: 22, fontWeight: 600, color: '#f8fafc',
        align: 'left', letterSpacing: 0.2, lineHeight: 1.2, uppercase: false,
        shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.4)', shadowBlur: 6,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0,
      },
      description: {
        fontFamily: 'Inter', fontSize: 27, fontWeight: 400, color: '#cbd5e1',
        align: 'left', letterSpacing: 0.1, lineHeight: 1.5, uppercase: false,
        shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.65)', shadowBlur: 10,
        glowEnabled: false, glowColor: '#000000', glowBlur: 0, maxLines: 2,
      },
      infoCard: {
        fontFamily: 'Montserrat', fontSize: 26, fontWeight: 800, color: '#ffffff',
        align: 'center', letterSpacing: 0.5, lineHeight: 1.2, uppercase: false,
        shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.4)', shadowBlur: 8,
        glowEnabled: false, glowColor: '#f05172', glowBlur: 0,
      },
      downloadButton: {
        fontFamily: 'Montserrat', fontSize: 26, fontWeight: 800, color: '#ffffff',
        align: 'center', letterSpacing: 1.6, lineHeight: 1.1, uppercase: true,
        shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.35)', shadowBlur: 6,
        glowEnabled: false, glowColor: '#ffffff', glowBlur: 0,
      },
    };
  }

  return {
    username: {
      fontFamily: 'Poppins', fontSize: 30, fontWeight: 800, color: '#ffffff',
      align: 'right', letterSpacing: 0.4, lineHeight: 1.2, uppercase: false,
      shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.65)', shadowBlur: 10,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0,
    },
    metadata: {
      fontFamily: 'Montserrat', fontSize: 21, fontWeight: 800, color: '#ffffff',
      align: 'left', letterSpacing: 1.8, lineHeight: 1.2, uppercase: true,
      shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.5)', shadowBlur: 6,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0,
    },
    title: {
      fontFamily: 'Montserrat', fontSize: 84, fontWeight: 900, color: '#ffffff',
      align: 'left', letterSpacing: 0.4, lineHeight: 1.0, uppercase: true,
      shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.72)', shadowBlur: 20,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0, maxLines: 3,
    },
    language: {
      fontFamily: 'Poppins', fontSize: 26, fontWeight: 600, color: '#f1f5f9',
      align: 'left', letterSpacing: 0.2, lineHeight: 1.2, uppercase: false,
      shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.65)', shadowBlur: 10,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0,
    },
    genres: {
      fontFamily: 'Poppins', fontSize: 22, fontWeight: 600, color: '#f8fafc',
      align: 'left', letterSpacing: 0.2, lineHeight: 1.2, uppercase: false,
      shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.4)', shadowBlur: 6,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0,
    },
    description: {
      fontFamily: 'Inter', fontSize: 26, fontWeight: 400, color: '#cbd5e1',
      align: 'left', letterSpacing: 0.1, lineHeight: 1.48, uppercase: false,
      shadowEnabled: true, shadowColor: 'rgba(0,0,0,0.6)', shadowBlur: 10,
      glowEnabled: false, glowColor: '#000000', glowBlur: 0, maxLines: 3,
    },
    infoCard: {
      fontFamily: 'Poppins', fontSize: 32, fontWeight: 800, color: '#ffffff',
      align: 'center', letterSpacing: 0.3, lineHeight: 1.2, uppercase: false,
      shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.4)', shadowBlur: 6,
      glowEnabled: false, glowColor: '#4cc3f0', glowBlur: 0,
    },
    downloadButton: {
      fontFamily: 'Montserrat', fontSize: 27, fontWeight: 800, color: '#071018',
      align: 'center', letterSpacing: 1.8, lineHeight: 1.1, uppercase: true,
      shadowEnabled: false, shadowColor: 'rgba(0,0,0,0.3)', shadowBlur: 6,
      glowEnabled: false, glowColor: '#ffffff', glowBlur: 0,
    },
  };
}

export function createInitialProject(
  templateId: TemplateId = 'template1',
  channelUsername = '@ToonFlix_Hindi'
): ProjectState {
  const now = Date.now();
  return {
    id: `proj_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: templateId === 'template1' ? 'Cinematic Anime Banner' : 'Cinematic Movie Banner',
    templateId,
    createdAt: now,
    updatedAt: now,
    media: {
      ...DEFAULT_MEDIA,
      channelUsername,
    },
    theme: {
      autoColor: true,
      extractSource: 'poster',
      primary: templateId === 'template1' ? '#f05172' : '#4cc3f0',
      secondary: templateId === 'template1' ? '#fb7185' : '#38bdf8',
      accent: templateId === 'template1' ? '#f472b6' : '#5fd4ff',
      background: templateId === 'template1' ? '#0b0a0e' : '#091118',
      text: '#f8fafc',
      mutedText: '#cbd5e1',
      buttonBg: templateId === 'template1' ? '#f05172' : '#4cc3f0',
      buttonText: templateId === 'template1' ? '#ffffff' : '#071018',
      border: templateId === 'template1' ? '#f05172' : '#4cc3f0',
      glow: templateId === 'template1' ? '#f05172' : '#4cc3f0',
      glowIntensity: templateId === 'template1' ? 68 : 78,
      glowBlur: templateId === 'template1' ? 40 : 48,
      gradientIntensity: 90,
    },
    poster: {
      scale: 1,
      borderRadius: templateId === 'template1' ? 24 : 26,
      borderThickness: templateId === 'template1' ? 2 : 4,
      borderColor: templateId === 'template1' ? '#ffffff' : '#4cc3f0',
      useThemeBorder: templateId !== 'template1',
      shadowEnabled: true,
      shadowBlur: 52,
      glowEnabled: true,
      useThemeGlow: true,
      glowColor: templateId === 'template1' ? '#f05172' : '#4cc3f0',
      glowIntensity: templateId === 'template1' ? 50 : 78,
      glowBlur: templateId === 'template1' ? 42 : 54,
      opacity: 1,
      fit: 'cover',
    },
    background: {
      blur: templateId === 'template1' ? 3 : 10,
      brightness: templateId === 'template1' ? 88 : 54,
      darkness: templateId === 'template1' ? 44 : 68,
      zoom: templateId === 'template1' ? 1.08 : 1.12,
      offsetX: 0,
      offsetY: 0,
      gradientOverlay: true,
      colorOverlayOpacity: templateId === 'template1' ? 12 : 18,
      glowEffect: true,
      opacity: 1,
    },
    logo: {
      animeLogoWidth: 520,
      animeLogoOpacity: 1,
      animeLogoRotation: 0,
      useLogoInsteadOfTitle: false,
      channelLogoSize: 54,
      channelLogoOpacity: 1,
      channelLogoRotation: 0,
      watermarkOpacity: 0.55,
      watermarkPosition: templateId === 'template1' ? 'bottom-right' : 'bottom-left',
      watermarkSize: 22,
    },
    seasonFlags: {
      showType: true,
      showSeason: true,
      showEpisode: true,
      showEpisodeTitle: false,
      showTotalEpisodes: false,
      showYear: true,
      showStatus: true,
      showLanguageBadge: false,
      seasonStyle: 'short',
    },
    layers: createTemplateLayers(templateId),
    textStyles: createTemplateTextStyles(templateId),
    captionTemplate: DEFAULT_CAPTION_TEMPLATE,
    telegramButtons: [
      { id: 'btn_1', text: 'Download Now', url: 'https://t.me/ToonFlix_Hindi' },
      { id: 'btn_2', text: 'Join Channel', url: 'https://t.me/ToonFlix_Hindi' },
    ],
  };
}

export const TEMPLATE_META: Array<{
  id: TemplateId;
  name: string;
  subtitle: string;
  badge: string;
  highlights: string[];
}> = [
  {
    id: 'template1',
    name: 'Cinematic Anime Banner',
    subtitle: 'Right glowing vertical poster with bold left-aligned title, metadata pills, synopsis, and glowing Download CTA.',
    badge: 'Template 1',
    highlights: ['16:9 • 1920×1080', 'Poster Right + Aura', 'Auto Title Fit', 'Series Metadata'],
  },
  {
    id: 'template2',
    name: 'Cinematic Movie Banner',
    subtitle: 'Left slightly tilted glowing poster with right title, horizontal Rating/Runtime/Language card, tags, and wide Download CTA.',
    badge: 'Template 2',
    highlights: ['16:9 • 1920×1080', 'Tilted Poster Left', 'Stats Info Card', 'Wide CTA Button'],
  },
];
