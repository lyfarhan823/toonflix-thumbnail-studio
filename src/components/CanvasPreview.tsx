import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Eye, EyeOff } from 'lucide-react';
import {
  CANVAS_H,
  CANVAS_W,
  hitTestLayer,
  loadImage,
  renderProjectToCanvas,
} from '../lib/canvasRenderer';
import { applyPaletteToTheme, extractPaletteFromImage } from '../lib/colorExtractor';
import type { LayerId, ProjectState, ThemeColors } from '../types/studio';

export function CanvasPreview({
  project,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  onAutoTheme,
  extractNonce,
  compact = false,
}: {
  project: ProjectState;
  selectedLayerId: LayerId | null;
  onSelectLayer?: (id: LayerId | null) => void;
  onMoveLayer?: (id: LayerId, x: number, y: number) => void;
  onAutoTheme?: (theme: ThemeColors, swatches: string[]) => void;
  extractNonce?: number;
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showGuides, setShowGuides] = useState(true);
  const [images, setImages] = useState<{
    poster: HTMLImageElement | null;
    backdrop: HTMLImageElement | null;
    animeLogo: HTMLImageElement | null;
    channelLogo: HTMLImageElement | null;
  }>({
    poster: null,
    backdrop: null,
    animeLogo: null,
    channelLogo: null,
  });

  const dragRef = useRef<{
    layerId: LayerId;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const lastAutoKeyRef = useRef<string>('');

  // Load poster / backdrop / logo images whenever URLs change
  useEffect(() => {
    let active = true;
    (async () => {
      const [poster, backdrop, animeLogo, channelLogo] = await Promise.all([
        project.media.posterUrl ? loadImage(project.media.posterUrl) : Promise.resolve(null),
        project.media.backdropUrl ? loadImage(project.media.backdropUrl) : Promise.resolve(null),
        project.media.animeLogoUrl ? loadImage(project.media.animeLogoUrl) : Promise.resolve(null),
        project.media.channelLogoUrl ? loadImage(project.media.channelLogoUrl) : Promise.resolve(null),
      ]);
      if (!active) return;
      setImages({ poster, backdrop, animeLogo, channelLogo });
    })();
    return () => {
      active = false;
    };
  }, [
    project.media.posterUrl,
    project.media.backdropUrl,
    project.media.animeLogoUrl,
    project.media.channelLogoUrl,
  ]);

  // Automatic dominant color extraction from poster or backdrop
  useEffect(() => {
    if (!onAutoTheme || !project.theme.autoColor) return;
    const sourceUrl =
      project.theme.extractSource === 'backdrop'
        ? project.media.backdropUrl || project.media.posterUrl
        : project.media.posterUrl || project.media.backdropUrl;
    const targetImg =
      project.theme.extractSource === 'backdrop'
        ? images.backdrop || images.poster
        : images.poster || images.backdrop;
    if (!targetImg || !sourceUrl) return;

    const key = `${sourceUrl}|${project.theme.extractSource}|${extractNonce || 0}`;
    if (lastAutoKeyRef.current === key) return;
    lastAutoKeyRef.current = key;

    const palette = extractPaletteFromImage(targetImg);
    onAutoTheme(applyPaletteToTheme(project.theme, palette), palette.swatches);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    images.poster,
    images.backdrop,
    project.theme.autoColor,
    project.theme.extractSource,
    extractNonce,
  ]);

  // Render live canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderProjectToCanvas(ctx, project, {
      scale: 1,
      images,
      selectedLayerId: compact ? null : selectedLayerId,
      showGuides: !compact && showGuides,
    });
  }, [project, images, selectedLayerId, showGuides, compact]);

  // Re-render once Google Fonts finish loading
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (!active || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      renderProjectToCanvas(ctx, project, {
        scale: 1,
        images,
        selectedLayerId: compact ? null : selectedLayerId,
        showGuides: !compact && showGuides,
      });
    });
    return () => {
      active = false;
    };
  }, [
    project.textStyles.title.fontFamily,
    project.textStyles.username.fontFamily,
    project.textStyles.description.fontFamily,
    project.textStyles.downloadButton.fontFamily,
    project,
    images,
    selectedLayerId,
    showGuides,
    compact,
  ]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (compact || !onSelectLayer) return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    const hit = hitTestLayer(project, pt.x, pt.y);
    onSelectLayer(hit);
    if (hit && onMoveLayer) {
      const layer = project.layers[hit];
      if (!layer.locked) {
        dragRef.current = {
          layerId: hit,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origX: layer.x,
          origY: layer.y,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !onMoveLayer || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragRef.current.startClientX) / rect.width) * CANVAS_W;
    const dy = ((e.clientY - dragRef.current.startClientY) / rect.height) * CANVAS_H;
    onMoveLayer(
      dragRef.current.layerId,
      Math.round(dragRef.current.origX + dx),
      Math.round(dragRef.current.origY + dy)
    );
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div className="canvas-stage-bg flex flex-1 items-center justify-center overflow-auto p-3 sm:p-6">
        <div
          className="relative w-full transition-transform duration-150 ease-out"
          style={{
            maxWidth: compact ? '100%' : '1200px',
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`block aspect-video w-full touch-none select-none ${
                compact ? '' : 'cursor-grab active:cursor-grabbing'
              }`}
            />
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] bg-studio-900/80 px-3 py-1.5 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-slate-300">
              1920 × 1080
            </span>
            <span className="hidden sm:inline">
              {selectedLayerId
                ? `Selected: ${project.layers[selectedLayerId]?.name} (drag to move)`
                : 'Click any layer on canvas to select & drag'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowGuides((s) => !s)}
              className="rounded-lg p-1 hover:bg-white/[0.06] hover:text-white"
              title={showGuides ? 'Hide selection guides' : 'Show selection guides'}
            >
              {showGuides ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
              className="rounded-lg p-1 hover:bg-white/[0.06] hover:text-white"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
              className="rounded-lg p-1 hover:bg-white/[0.06] hover:text-white"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="rounded-lg p-1 hover:bg-white/[0.06] hover:text-white"
              title="Fit canvas"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
