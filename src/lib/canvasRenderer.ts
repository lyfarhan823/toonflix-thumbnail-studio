import { hexToRgba, getContrastText } from './colorExtractor';
import { getSavedBackendUrl } from './storage';
import type { LayerId, ProjectState, TextStyleConfig } from '../types/studio';

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

// CORS-safe image proxy resolver
export function resolveRenderableUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('/')) {
    return url;
  }
  try {
    const parsed = new URL(url);
    const sameOrigin = typeof window !== 'undefined' && parsed.origin === window.location.origin;
    if (sameOrigin) return url;
    const base = getSavedBackendUrl();
    return `${base}/api/image-proxy?url=${encodeURIComponent(url)}`;
  } catch {
    return url;
  }
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadImage(url: string, useProxy = true): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const finalUrl = useProxy ? resolveRenderableUrl(url) : url;
  const cached = imageCache.get(finalUrl);
  if (cached) return cached;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      // If proxy failed (e.g., offline APK without backend), fallback to direct URL (may still render)
      if (finalUrl !== url) {
        const direct = new Image();
        direct.crossOrigin = 'anonymous';
        direct.onload = () => resolve(direct);
        direct.onerror = () => resolve(null);
        direct.src = url;
      } else {
        resolve(null);
      }
    };
    img.src = finalUrl;
  });

  if (imageCache.size > 80) {
    const first = imageCache.keys().next().value;
    if (first) imageCache.delete(first);
  }
  imageCache.set(finalUrl, p);
  return p;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
  const tr = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  if (ir > tr) {
    dh = h * zoom;
    dw = dh * ir;
  } else {
    dw = w * zoom;
    dh = dw / ir;
  }
  const dx = x + (w - dw) / 2 + offsetX;
  const dy = y + (h - dh) / 2 + offsetY;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawContainImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
  const tr = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  if (ir > tr) {
    dw = w;
    dh = w / ir;
  } else {
    dh = h;
    dw = h * ir;
  }
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: CanvasTextAlign
) {
  if (!letterSpacing || Math.abs(letterSpacing) < 0.05) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }
  const chars = Array.from(text);
  const totalWidth =
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    letterSpacing * Math.max(0, chars.length - 1);

  let cursor = x;
  if (align === 'center') cursor = x - totalWidth / 2;
  else if (align === 'right') cursor = x - totalWidth;

  ctx.textAlign = 'left';
  for (const ch of chars) {
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + letterSpacing;
  }
}

function measureSpacedText(ctx: CanvasRenderingContext2D, text: string, letterSpacing: number) {
  if (!letterSpacing || Math.abs(letterSpacing) < 0.05) return ctx.measureText(text).width;
  const chars = Array.from(text);
  return (
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    letterSpacing * Math.max(0, chars.length - 1)
  );
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  letterSpacing = 0
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (measureSpacedText(ctx, candidate, letterSpacing) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) {
    let last = lines[maxLines - 1];
    while (last.length > 3 && measureSpacedText(ctx, `${last}…`, letterSpacing) > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

function applyTextStyle(ctx: CanvasRenderingContext2D, style: TextStyleConfig, fontSize = style.fontSize) {
  ctx.font = `${style.fontWeight} ${fontSize}px "${style.fontFamily}", "Poppins", sans-serif`;
  ctx.fillStyle = style.color;
  ctx.textBaseline = 'top';
}

export function buildSeasonString(project: ProjectState): string {
  const { media, seasonFlags } = project;
  const sNum = media.season ? String(media.season).replace(/^0+/, '') || '1' : '';
  const sPad = sNum ? sNum.padStart(2, '0') : '';
  const eRaw = media.episode ? media.episode.trim() : '';
  const ePad = eRaw && /^\d+$/.test(eRaw) ? eRaw.padStart(2, '0') : eRaw;

  const hasS = seasonFlags.showSeason && Boolean(sPad);
  const hasE = seasonFlags.showEpisode && Boolean(ePad);

  if (!hasS && !hasE) return '';
  if (seasonFlags.seasonStyle === 'full') {
    const parts: string[] = [];
    if (hasS) parts.push(`Season ${sNum}`);
    if (hasE) parts.push(`Episode ${ePad}`);
    return parts.join(' ');
  }
  if (seasonFlags.seasonStyle === 'hindi') {
    if (hasE) return `${media.language.split('•')[0].trim()} Episode ${ePad}`;
    return `${media.language.split('•')[0].trim()} Season ${sNum}`;
  }
  // short
  if (hasS && hasE) return `S${sPad} • E${ePad}`;
  if (hasS) return `SEASON ${sPad}`;
  return `EP ${ePad}`;
}

export function buildMetadataItems(project: ProjectState): string[] {
  const { media, seasonFlags } = project;
  const items: string[] = [];
  if (seasonFlags.showType && media.type) items.push(media.type.toUpperCase());
  const se = buildSeasonString(project);
  if (se) items.push(se.toUpperCase());
  if (seasonFlags.showTotalEpisodes && media.totalEpisodes) {
    items.push(`${media.totalEpisodes} EPS`);
  }
  if (seasonFlags.showYear && media.year) items.push(media.year);
  if (seasonFlags.showStatus && media.status) items.push(media.status.toUpperCase());
  if (seasonFlags.showLanguageBadge && media.language) {
    items.push(media.language.split('•')[0].trim().toUpperCase());
  }
  return items;
}

export interface RenderOptions {
  selectedLayerId?: LayerId | null;
  showGuides?: boolean;
  scale?: number; // 1 = 1920x1080
  images?: {
    poster?: HTMLImageElement | null;
    backdrop?: HTMLImageElement | null;
    animeLogo?: HTMLImageElement | null;
    channelLogo?: HTMLImageElement | null;
  };
}

export async function preloadProjectImages(project: ProjectState) {
  const [poster, backdrop, animeLogo, channelLogo] = await Promise.all([
    project.media.posterUrl ? loadImage(project.media.posterUrl) : Promise.resolve(null),
    project.media.backdropUrl ? loadImage(project.media.backdropUrl) : Promise.resolve(null),
    project.media.animeLogoUrl ? loadImage(project.media.animeLogoUrl) : Promise.resolve(null),
    project.media.channelLogoUrl ? loadImage(project.media.channelLogoUrl) : Promise.resolve(null),
  ]);
  return { poster, backdrop, animeLogo, channelLogo };
}

export function renderProjectToCanvas(
  ctx: CanvasRenderingContext2D,
  project: ProjectState,
  options: RenderOptions = {}
) {
  const scale = options.scale ?? 1;
  const images = options.images || {};
  const { theme, poster, background, logo, media, layers, textStyles, templateId } = project;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Base cinematic dark fill
  ctx.fillStyle = theme.background || '#060a12';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const orderedLayers = Object.values(layers).sort((a, b) => a.zIndex - b.zIndex);

  const withLayerTransform = (layerId: LayerId, drawFn: () => void) => {
    const l = layers[layerId];
    if (!l || !l.visible) return;
    const cx = l.x + l.width / 2;
    const cy = l.y + l.height / 2;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, l.opacity));
    if (l.rotation) {
      ctx.translate(cx, cy);
      ctx.rotate((l.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }
    drawFn();
    ctx.restore();
  };

  for (const layer of orderedLayers) {
    if (!layer.visible) continue;

    switch (layer.id) {
      case 'background': {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, background.opacity * layer.opacity));
        const bgImg = images.backdrop || images.poster;
        if (bgImg) {
          const filters: string[] = [];
          if (background.blur > 0) filters.push(`blur(${background.blur}px)`);
          filters.push(`brightness(${background.brightness}%)`);
          filters.push('saturate(118%)');
          ctx.filter = filters.join(' ');
          drawCoverImage(
            ctx,
            bgImg,
            -40,
            -40,
            CANVAS_W + 80,
            CANVAS_H + 80,
            background.zoom,
            background.offsetX,
            background.offsetY
          );
          ctx.filter = 'none';
        }
        // Subtle darkness overlay
        if (background.darkness > 0) {
          ctx.fillStyle = `rgba(3, 5, 10, ${background.darkness / 100})`;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }
        // Color tint overlay
        if (background.colorOverlayOpacity > 0) {
          ctx.fillStyle = hexToRgba(theme.primary, background.colorOverlayOpacity / 100);
          ctx.globalCompositeOperation = 'color';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
        break;
      }

      case 'gradientOverlay': {
        if (!background.gradientOverlay) break;
        const gi = theme.gradientIntensity / 100;
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        if (templateId === 'template1') {
          // Reference 1: matte dark obsidian left fading softly into dimmed artwork on center-right
          const horiz = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
          horiz.addColorStop(0, hexToRgba('#09090d', 0.96 * gi));
          horiz.addColorStop(0.32, hexToRgba('#0a0a10', 0.92 * gi));
          horiz.addColorStop(0.58, hexToRgba('#0c0b12', 0.56 * gi));
          horiz.addColorStop(1, hexToRgba('#0a0910', 0.68 * gi));
          ctx.fillStyle = horiz;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        } else {
          // Reference 2: dark cinematic obsidian base with subtle diagonal light rays behind left poster
          const bgGrad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
          bgGrad.addColorStop(0, hexToRgba(theme.background, 0.88 * gi));
          bgGrad.addColorStop(0.52, hexToRgba('#0b0e14', 0.93 * gi));
          bgGrad.addColorStop(1, hexToRgba('#090b10', 0.98 * gi));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Subtle diagonal cinematic light beams behind left poster
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(220, 0);
          ctx.lineTo(440, 0);
          ctx.lineTo(940, CANVAS_H);
          ctx.lineTo(660, CANVAS_H);
          ctx.closePath();
          const ray1 = ctx.createLinearGradient(220, 0, 900, CANVAS_H);
          ray1.addColorStop(0, hexToRgba(theme.primary, 0.1));
          ray1.addColorStop(0.5, 'rgba(255,255,255,0.04)');
          ray1.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ray1;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(520, 0);
          ctx.lineTo(610, 0);
          ctx.lineTo(1160, CANVAS_H);
          ctx.lineTo(1010, CANVAS_H);
          ctx.closePath();
          const ray2 = ctx.createLinearGradient(520, 0, 1120, CANVAS_H);
          ray2.addColorStop(0, hexToRgba(theme.primary, 0.08));
          ray2.addColorStop(0.6, 'rgba(255,255,255,0.025)');
          ray2.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ray2;
          ctx.fill();
          ctx.restore();
        }

        // Soft bottom/top matte vignette
        const vert = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        vert.addColorStop(0, 'rgba(0,0,0,0.42)');
        vert.addColorStop(0.22, 'rgba(0,0,0,0)');
        vert.addColorStop(0.8, 'rgba(0,0,0,0)');
        vert.addColorStop(1, 'rgba(0,0,0,0.58)');
        ctx.fillStyle = vert;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Delicate matte grain dots (deterministic, zero cost)
        ctx.fillStyle = 'rgba(255,255,255,0.018)';
        for (let gy = 0; gy < CANVAS_H; gy += 16) {
          for (let gx = (gy % 32 === 0 ? 0 : 8); gx < CANVAS_W; gx += 16) {
            ctx.fillRect(gx, gy, 1.5, 1.5);
          }
        }
        ctx.restore();
        break;
      }

      case 'glow': {
        if (!background.glowEffect || theme.glowIntensity <= 0) break;
        const gAlpha = (theme.glowIntensity / 100) * 0.34;
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        if (templateId === 'template1') {
          // Soft subtle theme aura behind right poster
          const pGlow = ctx.createRadialGradient(1534, 516, 40, 1534, 516, 620);
          pGlow.addColorStop(0, hexToRgba(theme.glow, gAlpha * 0.7));
          pGlow.addColorStop(0.5, hexToRgba(theme.primary, gAlpha * 0.25));
          pGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pGlow;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Soft ambient blush behind bottom-left CTA pill
          const sGlow = ctx.createRadialGradient(314, 938, 20, 314, 938, 360);
          sGlow.addColorStop(0, hexToRgba(theme.primary, gAlpha * 0.55));
          sGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sGlow;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        } else {
          // Soft cinematic glow behind tilted left poster
          const pGlow = ctx.createRadialGradient(404, 537, 60, 404, 537, 640);
          pGlow.addColorStop(0, hexToRgba(theme.glow, gAlpha * 1.05));
          pGlow.addColorStop(0.45, hexToRgba(theme.primary, gAlpha * 0.38));
          pGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pGlow;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Soft halo behind bottom-right wide CTA button
          const sGlow = ctx.createRadialGradient(1374, 972, 40, 1374, 972, 480);
          sGlow.addColorStop(0, hexToRgba(theme.primary, gAlpha * 0.35));
          sGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sGlow;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }
        ctx.restore();
        break;
      }

      case 'poster': {
        withLayerTransform('poster', () => {
          const cx = layer.x + layer.width / 2;
          const cy = layer.y + layer.height / 2;
          const pw = layer.width * poster.scale;
          const ph = layer.height * poster.scale;
          const px = cx - pw / 2;
          const py = cy - ph / 2;
          const r = poster.borderRadius;
          const borderCol = poster.useThemeBorder ? theme.border : poster.borderColor;
          const glowCol = poster.useThemeGlow ? theme.glow : poster.glowColor;
          const glowStr = poster.glowIntensity / 100;

          ctx.save();
          ctx.globalAlpha = layer.opacity * poster.opacity;

          // Template 1 Reference: Subtle frosted OUTER halo frame wrapping the poster
          if (templateId === 'template1') {
            const pad = 22;
            ctx.save();
            roundedRectPath(ctx, px - pad, py - pad, pw + pad * 2, ph + pad * 2, r + 16);
            ctx.fillStyle = 'rgba(255,255,255,0.03)';
            ctx.fill();
            ctx.strokeStyle = hexToRgba(borderCol, 0.28);
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
          }

          // Deep drop shadow
          if (poster.shadowEnabled) {
            ctx.save();
            roundedRectPath(ctx, px, py, pw, ph, r);
            ctx.shadowColor = 'rgba(0,0,0,0.85)';
            ctx.shadowBlur = poster.shadowBlur;
            ctx.shadowOffsetY = 24;
            ctx.fillStyle = '#070a10';
            ctx.fill();
            ctx.restore();
          }

          // Diffused outer theme glow
          if (poster.glowEnabled && glowStr > 0) {
            ctx.save();
            roundedRectPath(ctx, px, py, pw, ph, r);
            const gMult = templateId === 'template2' ? 0.85 : 0.45;
            ctx.shadowColor = hexToRgba(glowCol, Math.min(1, glowStr * gMult));
            ctx.shadowBlur = poster.glowBlur;
            ctx.strokeStyle = hexToRgba(glowCol, Math.min(1, glowStr * gMult));
            ctx.lineWidth = Math.max(3, poster.borderThickness + 1);
            ctx.stroke();
            ctx.restore();
          }

          // Clipped poster image
          ctx.save();
          roundedRectPath(ctx, px, py, pw, ph, r);
          ctx.clip();
          ctx.fillStyle = '#0e1420';
          ctx.fillRect(px, py, pw, ph);
          if (images.poster) {
            if (poster.fit === 'contain') {
              drawContainImage(ctx, images.poster, px, py, pw, ph);
            } else {
              drawCoverImage(ctx, images.poster, px, py, pw, ph);
            }
          }
          // Subtle bottom glossy shadow
          const sheen = ctx.createLinearGradient(px, py, px, py + ph);
          sheen.addColorStop(0, 'rgba(255,255,255,0.06)');
          sheen.addColorStop(0.28, 'rgba(255,255,255,0)');
          sheen.addColorStop(0.84, 'rgba(0,0,0,0)');
          sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
          ctx.fillStyle = sheen;
          ctx.fillRect(px, py, pw, ph);
          ctx.restore();

          // Crisp border stroke
          if (poster.borderThickness > 0) {
            ctx.save();
            roundedRectPath(ctx, px, py, pw, ph, r);
            ctx.strokeStyle =
              templateId === 'template1'
                ? hexToRgba('#ffffff', 0.82)
                : borderCol;
            ctx.lineWidth =
              templateId === 'template1'
                ? Math.max(2, Math.min(3, poster.borderThickness))
                : Math.max(3, poster.borderThickness);
            ctx.stroke();
            if (templateId === 'template2') {
              roundedRectPath(
                ctx,
                px + poster.borderThickness,
                py + poster.borderThickness,
                pw - poster.borderThickness * 2,
                ph - poster.borderThickness * 2,
                Math.max(4, r - poster.borderThickness)
              );
              ctx.strokeStyle = 'rgba(255,255,255,0.22)';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
            ctx.restore();
          }

          ctx.restore();
        });
        break;
      }

      case 'channelLogo': {
        if (!images.channelLogo) break;
        withLayerTransform('channelLogo', () => {
          const s = logo.channelLogoSize;
          ctx.save();
          ctx.globalAlpha = layer.opacity * logo.channelLogoOpacity;
          drawContainImage(ctx, images.channelLogo!, layer.x, layer.y, s, s);
          ctx.restore();
        });
        break;
      }

      case 'username': {
        const text = (media.channelUsername || '').trim();
        if (!text) break;
        withLayerTransform('username', () => {
          const st = textStyles.username;
          const display = st.uppercase ? text.toUpperCase() : text;
          const offsetLeft =
            images.channelLogo && layers.channelLogo.visible && templateId === 'template1'
              ? logo.channelLogoSize + 14
              : 0;
          const offsetRight =
            images.channelLogo && layers.channelLogo.visible && templateId === 'template2'
              ? logo.channelLogoSize + 14
              : 0;

          ctx.save();
          applyTextStyle(ctx, st);
          if (st.shadowEnabled) {
            ctx.shadowColor = st.shadowColor;
            ctx.shadowBlur = st.shadowBlur;
          }
          ctx.fillStyle = st.color;
          ctx.textBaseline = 'middle';
          const tx =
            st.align === 'right'
              ? layer.x + layer.width - offsetRight
              : layer.x + offsetLeft;
          drawSpacedText(ctx, display, tx, layer.y + layer.height / 2, st.letterSpacing, st.align);
          ctx.restore();
        });
        break;
      }

      case 'metadata': {
        const items = buildMetadataItems(project);
        if (items.length === 0) break;
        withLayerTransform('metadata', () => {
          const st = textStyles.metadata;
          ctx.save();
          ctx.font = `${st.fontWeight} ${st.fontSize}px "${st.fontFamily}", sans-serif`;
          ctx.textBaseline = 'middle';

          if (templateId === 'template1') {
            // Reference 1: horizontal accent dash + dot-separated uppercase theme-colored eyebrow
            const midY = layer.y + layer.height / 2;
            const dashW = 46;
            roundedRectPath(ctx, layer.x, midY - 2, dashW, 4, 2);
            ctx.fillStyle = theme.primary;
            ctx.fill();

            const eyebrow = items
              .map((s) => (st.uppercase ? s.toUpperCase() : s))
              .join('  •  ');
            ctx.fillStyle = theme.primary;
            drawSpacedText(ctx, eyebrow, layer.x + dashW + 20, midY + 1, st.letterSpacing, 'left');
          } else {
            // Reference 2: rounded pill row (1st pill solid theme.primary, rest outlined dark glass)
            let cursorX = layer.x;
            const y = layer.y;
            const h = st.fontSize + 24;

            items.forEach((raw, idx) => {
              const label = st.uppercase ? raw.toUpperCase() : raw;
              const tw = measureSpacedText(ctx, label, st.letterSpacing);
              const bw = tw + 38;
              if (cursorX + bw > layer.x + layer.width + 20 && idx > 0) return;

              roundedRectPath(ctx, cursorX, y, bw, h, h / 2);
              if (idx === 0) {
                ctx.fillStyle = theme.primary;
                ctx.fill();
                ctx.fillStyle = getContrastText(theme.primary);
              } else {
                ctx.fillStyle = 'rgba(255,255,255,0.06)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.34)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.fillStyle = '#ffffff';
              }

              drawSpacedText(ctx, label, cursorX + bw / 2, y + h / 2 + 1, st.letterSpacing, 'center');
              cursorX += bw + 14;
            });
          }
          ctx.restore();
        });
        break;
      }

      case 'logo': {
        if (!images.animeLogo || !logo.useLogoInsteadOfTitle) break;
        withLayerTransform('logo', () => {
          ctx.save();
          ctx.globalAlpha = layer.opacity * logo.animeLogoOpacity;
          const targetW = logo.animeLogoWidth;
          const ratio = images.animeLogo!.naturalHeight / Math.max(1, images.animeLogo!.naturalWidth);
          const targetH = Math.min(layer.height, targetW * ratio);
          ctx.shadowColor = hexToRgba(theme.glow, 0.55);
          ctx.shadowBlur = 24;
          drawContainImage(ctx, images.animeLogo!, layer.x, layer.y, targetW, targetH);
          ctx.restore();
        });
        break;
      }

      case 'title': {
        if (images.animeLogo && logo.useLogoInsteadOfTitle && layers.logo.visible) break;
        const rawTitle = (media.title || 'UNTITLED').trim();
        if (!rawTitle) break;
        withLayerTransform('title', () => {
          const st = textStyles.title;
          const text = st.uppercase ? rawTitle.toUpperCase() : rawTitle;
          const maxLines = st.maxLines || 2;
          let fontSize = st.fontSize;
          let lines: string[] = [];

          // Auto font resizing so long titles never truncate or overlap the poster
          while (fontSize >= 42) {
            ctx.font = `${st.fontWeight} ${fontSize}px "${st.fontFamily}", sans-serif`;
            lines = wrapText(ctx, text, layer.width, maxLines, st.letterSpacing);
            const totalH = lines.length * fontSize * st.lineHeight;
            const widest = Math.max(
              ...lines.map((ln) => measureSpacedText(ctx, ln, st.letterSpacing))
            );
            const truncated = lines.some((ln) => ln.endsWith('…'));
            if (!truncated && widest <= layer.width && totalH <= layer.height + 16) break;
            fontSize -= 4;
          }

          ctx.save();
          applyTextStyle(ctx, st, fontSize);
          const lineStep = fontSize * st.lineHeight;
          const tx =
            st.align === 'center'
              ? layer.x + layer.width / 2
              : st.align === 'right'
              ? layer.x + layer.width
              : layer.x;

          lines.forEach((line, i) => {
            const ly = layer.y + i * lineStep;
            if (st.glowEnabled) {
              ctx.save();
              ctx.shadowColor = hexToRgba(theme.glow, 0.55);
              ctx.shadowBlur = st.glowBlur;
              ctx.fillStyle = st.color;
              drawSpacedText(ctx, line, tx, ly, st.letterSpacing, st.align);
              ctx.restore();
            }
            if (st.shadowEnabled) {
              ctx.shadowColor = st.shadowColor;
              ctx.shadowBlur = st.shadowBlur;
              ctx.shadowOffsetY = 8;
            }
            ctx.fillStyle = st.color;
            drawSpacedText(ctx, line, tx, ly, st.letterSpacing, st.align);
          });
          ctx.restore();
        });
        break;
      }

      case 'infoCard': {
        // Reference 2: Horizontal sleek glass info card (RATING ★ 8.2 | RUNTIME 1h 36m | LANGUAGE Chinese)
        withLayerTransform('infoCard', () => {
          const st = textStyles.infoCard;
          const x = layer.x;
          const y = layer.y;
          const w = layer.width;
          const h = layer.height;

          ctx.save();
          roundedRectPath(ctx, x, y, w, h, 24);
          ctx.fillStyle = 'rgba(255,255,255,0.055)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.8;
          ctx.stroke();

          const rawLang = (media.language || 'Hindi Dub').split('•')[0].trim();
          const cols = [
            { label: 'RATING', value: media.rating ? media.rating.replace(/\/10$/, '') : 'N/A', star: true },
            { label: 'RUNTIME', value: (media.runtime || '24 min').replace(/\bMIN\b/, 'min'), star: false },
            { label: 'LANGUAGE', value: rawLang, star: false },
          ];
          const colW = w / cols.length;

          cols.forEach((col, i) => {
            const cx = x + i * colW + colW / 2;
            if (i > 0) {
              ctx.fillStyle = 'rgba(255,255,255,0.42)';
              ctx.fillRect(x + i * colW, y + 26, 2, h - 52);
            }
            ctx.font = `600 15px "Montserrat", sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,0.68)';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            drawSpacedText(ctx, col.label, cx, y + 36, 1.8, 'center');

            ctx.font = `800 ${st.fontSize}px "${st.fontFamily}", sans-serif`;
            if (col.star) {
              const valText = col.value;
              const tw = measureSpacedText(ctx, valText, st.letterSpacing);
              const starSize = 26;
              const totalW = starSize + 10 + tw;
              const startX = cx - totalW / 2;
              const sy = y + 73;

              // Crisp 5-point golden star
              ctx.save();
              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              for (let p = 0; p < 10; p++) {
                const rad = p % 2 === 0 ? starSize / 2 : starSize / 4.4;
                const ang = (Math.PI / 5) * p - Math.PI / 2;
                const px = startX + starSize / 2 + Math.cos(ang) * rad;
                const py = sy + Math.sin(ang) * rad;
                if (p === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
              ctx.restore();

              ctx.fillStyle = '#ffffff';
              drawSpacedText(ctx, valText, startX + starSize + 10, sy + 1, st.letterSpacing, 'left');
            } else {
              ctx.fillStyle = '#ffffff';
              drawSpacedText(ctx, col.value, cx, y + 74, st.letterSpacing, 'center');
            }
          });
          ctx.restore();
        });
        break;
      }

      case 'language': {
        const text = (media.language || '').trim();
        if (!text) break;
        withLayerTransform('language', () => {
          const st = textStyles.language;
          ctx.save();
          applyTextStyle(ctx, st);
          const display = st.uppercase ? text.toUpperCase() : text;
          if (st.shadowEnabled) {
            ctx.shadowColor = st.shadowColor;
            ctx.shadowBlur = st.shadowBlur;
          }
          ctx.fillStyle = st.color;
          drawSpacedText(ctx, display, layer.x, layer.y + 2, st.letterSpacing, 'left');
          ctx.restore();
        });
        break;
      }

      case 'genres': {
        const tags = (media.genres || []).filter(Boolean).slice(0, 5);
        if (tags.length === 0) break;
        withLayerTransform('genres', () => {
          const st = textStyles.genres;
          ctx.save();
          ctx.font = `${st.fontWeight} ${st.fontSize}px "${st.fontFamily}", sans-serif`;
          ctx.textBaseline = 'middle';

          let cx = layer.x;
          const cy = layer.y;
          const pillH = st.fontSize + 24;

          for (const g of tags) {
            const label = st.uppercase ? g.toUpperCase() : g;
            const tw = measureSpacedText(ctx, label, st.letterSpacing);
            const pw = tw + 40;
            if (cx + pw > layer.x + layer.width + 16) break;

            roundedRectPath(ctx, cx, cy, pw, pillH, pillH / 2);
            if (templateId === 'template1') {
              // Reference 1: translucent dark pill with crisp subtle white/gray border
              ctx.fillStyle = 'rgba(255,255,255,0.06)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.34)';
              ctx.lineWidth = 1.6;
              ctx.stroke();
            } else {
              // Reference 2: translucent dark pill with crisp theme-colored border
              ctx.fillStyle = 'rgba(255,255,255,0.04)';
              ctx.fill();
              ctx.strokeStyle = theme.primary;
              ctx.lineWidth = 2;
              ctx.stroke();
            }

            ctx.fillStyle = st.color;
            drawSpacedText(ctx, label, cx + pw / 2, cy + pillH / 2 + 1, st.letterSpacing, 'center');
            cx += pw + 14;
          }
          ctx.restore();
        });
        break;
      }

      case 'description': {
        const desc = (media.description || '').trim();
        if (!desc) break;
        withLayerTransform('description', () => {
          const st = textStyles.description;
          ctx.save();
          applyTextStyle(ctx, st);
          if (st.shadowEnabled) {
            ctx.shadowColor = st.shadowColor;
            ctx.shadowBlur = st.shadowBlur;
          }
          const lines = wrapText(ctx, desc, layer.width, st.maxLines || 3, st.letterSpacing);
          const step = st.fontSize * st.lineHeight;
          const tx =
            st.align === 'center'
              ? layer.x + layer.width / 2
              : st.align === 'right'
              ? layer.x + layer.width
              : layer.x;
          lines.forEach((ln, i) => {
            drawSpacedText(ctx, ln, tx, layer.y + i * step, st.letterSpacing, st.align);
          });
          ctx.restore();
        });
        break;
      }

      case 'downloadButton': {
        const label = (media.buttonText || 'DOWNLOAD NOW').trim();
        if (!label) break;
        withLayerTransform('downloadButton', () => {
          const st = textStyles.downloadButton;
          const x = layer.x;
          const y = layer.y;
          const w = layer.width;
          const h = layer.height;
          // Reference 1: full pill | Reference 2: sleek wide rounded rectangle
          const r = templateId === 'template1' ? h / 2 : 22;

          ctx.save();
          const btnFill = theme.buttonBg || theme.primary;
          const gStr = theme.glowIntensity / 100;
          if (gStr > 0) {
            roundedRectPath(ctx, x, y, w, h, r);
            ctx.shadowColor = hexToRgba(theme.glow || btnFill, Math.min(0.85, gStr * 0.72));
            ctx.shadowBlur = Math.max(22, theme.glowBlur * 0.9);
            ctx.fillStyle = btnFill;
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Solid theme button fill (clean, bold editorial match to both references)
          roundedRectPath(ctx, x, y, w, h, r);
          ctx.fillStyle = btnFill;
          ctx.fill();

          // Play triangle icon + bold text centered
          const text = st.uppercase ? label.toUpperCase() : label;
          ctx.font = `${st.fontWeight} ${st.fontSize}px "${st.fontFamily}", sans-serif`;
          ctx.textBaseline = 'middle';
          const tw = measureSpacedText(ctx, text, st.letterSpacing);
          const iconSize = 20;
          const totalW = iconSize + 18 + tw;
          const startX = x + (w - totalW) / 2;
          const cy = y + h / 2;
          const txtColor = getContrastText(btnFill);

          // Solid Play triangle (▶) matching both attached references
          ctx.fillStyle = txtColor;
          ctx.beginPath();
          ctx.moveTo(startX, cy - 12);
          ctx.lineTo(startX + iconSize, cy);
          ctx.lineTo(startX, cy + 12);
          ctx.closePath();
          ctx.fill();

          drawSpacedText(ctx, text, startX + iconSize + 18, cy + 1, st.letterSpacing, 'left');
          ctx.restore();
        });
        break;
      }

      case 'watermark': {
        const wm = (media.watermarkText || '').trim();
        if (!wm) break;
        withLayerTransform('watermark', () => {
          let x = 96;
          let y = CANVAS_H - 56;
          let align: CanvasTextAlign = 'left';
          if (logo.watermarkPosition === 'top-left') {
            x = 48; y = 34; align = 'left';
          } else if (logo.watermarkPosition === 'top-right') {
            x = CANVAS_W - 48; y = 34; align = 'right';
          } else if (logo.watermarkPosition === 'bottom-right') {
            x = CANVAS_W - 48; y = CANVAS_H - 42; align = 'right';
          } else {
            x = 48; y = CANVAS_H - 42; align = 'left';
          }
          ctx.save();
          ctx.globalAlpha = layer.opacity * logo.watermarkOpacity;
          ctx.font = `700 ${logo.watermarkSize}px "Montserrat", sans-serif`;
          ctx.fillStyle = '#e2e8f0';
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 10;
          ctx.textBaseline = 'middle';
          drawSpacedText(ctx, wm, x, y, 1.8, align);
          ctx.restore();
        });
        break;
      }
    }
  }

  // Selection outline (editor overlay only, never on export!)
  if (options.showGuides && options.selectedLayerId) {
    const sel = layers[options.selectedLayerId];
    if (sel && sel.visible && sel.id !== 'gradientOverlay' && sel.id !== 'glow') {
      const cx = sel.x + sel.width / 2;
      const cy = sel.y + sel.height / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((sel.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(sel.x, sel.y, sel.width, sel.height);
      ctx.setLineDash([]);

      // Corner resize handles
      const handles = [
        [sel.x, sel.y],
        [sel.x + sel.width, sel.y],
        [sel.x, sel.y + sel.height],
        [sel.x + sel.width, sel.y + sel.height],
      ];
      for (const [hx, hy] of handles) {
        ctx.fillStyle = '#07090e';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hx, hy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

export function hitTestLayer(
  project: ProjectState,
  canvasX: number,
  canvasY: number
): LayerId | null {
  const interactiveOrder = Object.values(project.layers)
    .filter(
      (l) =>
        l.visible &&
        !l.locked &&
        l.id !== 'background' &&
        l.id !== 'gradientOverlay' &&
        l.id !== 'glow'
    )
    .sort((a, b) => b.zIndex - a.zIndex);

  for (const l of interactiveOrder) {
    if (
      canvasX >= l.x &&
      canvasX <= l.x + l.width &&
      canvasY >= l.y &&
      canvasY <= l.y + l.height
    ) {
      return l.id;
    }
  }
  return null;
}
