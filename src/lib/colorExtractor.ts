import type { ThemeColors } from '../types/studio';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function rgbToHsl(r: number, g: number, b: number): Hsl {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export function getContrastText(hex: string): string {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const toLin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const r = toLin(parseInt(full.slice(0, 2), 16));
  const g = toLin(parseInt(full.slice(2, 4), 16));
  const b = toLin(parseInt(full.slice(4, 6), 16));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.36 ? '#071018' : '#ffffff';
}

export interface ExtractedPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  glow: string;
  buttonBg: string;
  buttonText: string;
  border: string;
  swatches: string[];
}

export function extractPaletteFromImage(img: HTMLImageElement): ExtractedPalette {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return fallbackPalette();
  }

  ctx.drawImage(img, 0, 0, size, size);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, size, size).data;
  } catch {
    return fallbackPalette();
  }

  // Bucket saturated colors into 24 hue bins (15deg each)
  const bins = Array.from({ length: 24 }, () => ({
    weight: 0,
    r: 0,
    g: 0,
    b: 0,
    hSum: 0,
    sSum: 0,
    lSum: 0,
  }));

  let avgR = 0, avgG = 0, avgB = 0, count = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    avgR += r;
    avgG += g;
    avgB += b;
    count++;

    const hsl = rgbToHsl(r, g, b);
    // Ignore near-black, near-white, and desaturated grays for accent picking
    if (hsl.l < 0.14 || hsl.l > 0.9 || hsl.s < 0.18) continue;

    // Favor rich, vivid mid-tone pixels
    const vibrancy = Math.pow(hsl.s, 1.35) * (1 - Math.abs(hsl.l - 0.54) * 1.4);
    const binIdx = Math.floor(hsl.h / 15) % 24;
    const bin = bins[binIdx];
    bin.weight += Math.max(0.05, vibrancy);
    bin.r += r * vibrancy;
    bin.g += g * vibrancy;
    bin.b += b * vibrancy;
    bin.hSum += hsl.h * vibrancy;
    bin.sSum += hsl.s * vibrancy;
    bin.lSum += hsl.l * vibrancy;
  }

  const ranked = bins
    .filter((b) => b.weight > 0.5)
    .sort((a, b) => b.weight - a.weight);

  if (ranked.length === 0) {
    if (count === 0) return fallbackPalette();
    const avg = rgbToHsl(avgR / count, avgG / count, avgB / count);
    const primary = hslToHex(avg.h, Math.max(0.65, avg.s), 0.58);
    const secondary = hslToHex(avg.h + 35, 0.72, 0.48);
    return buildFromHues(primary, secondary, avg.h, [primary, secondary]);
  }

  const top = ranked[0];
  const primaryH = top.hSum / top.weight;
  const primaryS = Math.max(0.72, Math.min(0.95, top.sSum / top.weight));
  const primaryL = Math.max(0.54, Math.min(0.64, top.lSum / top.weight));
  const primary = hslToHex(primaryH, primaryS, primaryL);

  // Pick a distinct secondary hue (at least 35 degrees away if possible)
  const distinct = ranked.find((b) => {
    const h = b.hSum / b.weight;
    const diff = Math.min(Math.abs(h - primaryH), 360 - Math.abs(h - primaryH));
    return diff >= 35;
  });

  const secondaryH = distinct ? distinct.hSum / distinct.weight : (primaryH + 42) % 360;
  const secondaryS = distinct
    ? Math.max(0.65, Math.min(0.92, distinct.sSum / distinct.weight))
    : 0.75;
  const secondary = hslToHex(secondaryH, secondaryS, 0.52);

  const swatches = ranked.slice(0, 5).map((b) =>
    hslToHex(b.hSum / b.weight, Math.max(0.6, b.sSum / b.weight), Math.max(0.45, Math.min(0.65, b.lSum / b.weight)))
  );

  return buildFromHues(primary, secondary, primaryH, swatches);
}

function buildFromHues(
  primary: string,
  secondary: string,
  primaryH: number,
  swatches: string[]
): ExtractedPalette {
  const accent = hslToHex(primaryH, 0.92, 0.68);
  const glow = hslToHex(primaryH, 0.95, 0.6);
  const border = hslToHex(primaryH, 0.88, 0.62);
  // Deep cinematic dark background tinted slightly with dominant hue
  const background = hslToHex(primaryH, 0.42, 0.06);
  const buttonBg = primary;
  const buttonText = getContrastText(buttonBg);

  return {
    primary,
    secondary,
    accent,
    background,
    glow,
    buttonBg,
    buttonText,
    border,
    swatches,
  };
}

function fallbackPalette(): ExtractedPalette {
  return buildFromHues('#06b6d4', '#f43f5e', 190, ['#06b6d4', '#f43f5e', '#38bdf8']);
}

export function applyPaletteToTheme(
  current: ThemeColors,
  palette: ExtractedPalette
): ThemeColors {
  return {
    ...current,
    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,
    background: palette.background,
    buttonBg: palette.buttonBg,
    buttonText: palette.buttonText,
    border: palette.border,
    glow: palette.glow,
  };
}
