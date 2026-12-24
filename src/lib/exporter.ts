import { CANVAS_W, preloadProjectImages, renderProjectToCanvas } from './canvasRenderer';
import { ensureFontReady } from './fonts';
import type { ProjectState } from '../types/studio';

export function buildExportFilename(
  project: ProjectState,
  format: 'png' | 'jpg'
): string {
  const cleanTitle = (project.media.title || 'Thumbnail')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .slice(0, 36) || 'Thumbnail';
  const s = project.media.season ? `_S${project.media.season.padStart(2, '0')}` : '';
  const e = project.media.episode ? `_E${project.media.episode.replace(/[^0-9-]/g, '')}` : '';
  const tpl = project.templateId === 'template1' ? 'Template1' : 'Template2';
  return `${cleanTitle}${s}${e}_${tpl}.${format}`;
}

export async function renderExportBlob(
  project: ProjectState,
  width: number,
  height: number,
  format: 'png' | 'jpg',
  quality = 0.94
): Promise<{ blob: Blob; previewDataUrl: string; filename: string }> {
  // Ensure all active fonts are ready before exporting
  await Promise.all([
    ensureFontReady(project.textStyles.title.fontFamily, project.textStyles.title.fontWeight),
    ensureFontReady(project.textStyles.username.fontFamily, project.textStyles.username.fontWeight),
    ensureFontReady(project.textStyles.metadata.fontFamily, project.textStyles.metadata.fontWeight),
    ensureFontReady(project.textStyles.description.fontFamily, project.textStyles.description.fontWeight),
    ensureFontReady(project.textStyles.downloadButton.fontFamily, project.textStyles.downloadButton.fontWeight),
    ensureFontReady(project.textStyles.genres.fontFamily, project.textStyles.genres.fontWeight),
  ]);

  const images = await preloadProjectImages(project);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize export canvas');

  const scale = width / CANVAS_W;
  renderProjectToCanvas(ctx, project, {
    scale,
    images,
    showGuides: false,
  });

  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Export failed (possibly due to a cross-origin image)'))),
      mime,
      format === 'jpg' ? quality : undefined
    );
  });

  // Compact preview for IndexedDB export history
  const prevCanvas = document.createElement('canvas');
  prevCanvas.width = 480;
  prevCanvas.height = 270;
  const pCtx = prevCanvas.getContext('2d');
  pCtx?.drawImage(canvas, 0, 0, 480, 270);
  const previewDataUrl = prevCanvas.toDataURL('image/jpeg', 0.78);

  return {
    blob,
    previewDataUrl,
    filename: buildExportFilename(project, format),
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
