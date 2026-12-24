import { useCallback, useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { TopBar } from './components/TopBar';
import { CanvasPreview } from './components/CanvasPreview';
import { RightPanel } from './components/RightPanel';
import { ToastStack, type ToastMessage } from './components/Toast';
import { ImageGalleryModal, TmdbMatchModal } from './components/ImageGalleryModal';
import { DashboardView } from './components/pages/DashboardView';
import { SearchView } from './components/pages/SearchView';
import { TemplatesView } from './components/pages/TemplatesView';
import { CaptionEditorView } from './components/pages/CaptionEditorView';
import { TelegramView } from './components/pages/TelegramView';
import { ProjectsView } from './components/pages/ProjectsView';
import { ExportsView } from './components/pages/ExportsView';
import { SettingsView } from './components/pages/SettingsView';
import {
  fetchServerStatus,
  fetchTmdbDetails,
  fetchTmdbImages,
  matchAnimeWithTmdb,
} from './lib/api';
import { renderExportBlob, triggerBlobDownload } from './lib/exporter';
import { fileToDataUrl, loadCustomFont } from './lib/fonts';
import {
  DEFAULT_SETTINGS,
  listCaptionTemplates,
  listChannels,
  listExportHistory,
  listPresets,
  listProjects,
  loadSettings,
  removeCaptionTemplate,
  removeChannel,
  removeExportHistory,
  removePreset,
  removeProject,
  saveCaptionTemplate,
  saveChannel,
  saveExportHistory,
  savePreset,
  saveProject,
  saveSettings,
} from './lib/storage';
import {
  createInitialProject,
  createTemplateLayers,
  createTemplateTextStyles,
} from './lib/templates';
import {
  RESOLUTIONS,
  type AppSettings,
  type CaptionTemplateItem,
  type ExportHistoryItem,
  type LayerId,
  type NavSection,
  type ProjectState,
  type ServerStatus,
  type TelegramButton,
  type TelegramChannel,
  type TemplateId,
  type TemplatePreset,
  type ThemeColors,
  type TmdbImageItem,
  type TmdbMatchCandidate,
  type UnifiedSearchResult,
} from './types/studio';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('editor');
  const [project, setProject] = useState<ProjectState>(() =>
    createInitialProject('template1', '@ToonFlix_Hindi')
  );
  const [historyPast, setHistoryPast] = useState<ProjectState[]>([]);
  const [historyFuture, setHistoryFuture] = useState<ProjectState[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<LayerId | null>('poster');
  const [rightPanelOpen, setRightPanelOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [projects, setProjects] = useState<ProjectState[]>([]);
  const [presets, setPresets] = useState<TemplatePreset[]>([]);
  const [captionTemplates, setCaptionTemplates] = useState<CaptionTemplateItem[]>([]);
  const [exportsList, setExportsList] = useState<ExportHistoryItem[]>([]);
  const [channels, setChannels] = useState<TelegramChannel[]>([]);

  const [swatches, setSwatches] = useState<string[]>(['#22d3ee', '#f43f5e', '#38bdf8']);
  const [extractNonce, setExtractNonce] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportRes, setExportRes] = useState<AppSettings['defaultResolution']>('1920x1080');
  const [exportFmt, setExportFmt] = useState<'png' | 'jpg'>('png');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // TMDB Gallery & Match Modal state
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryPosters, setGalleryPosters] = useState<TmdbImageItem[]>([]);
  const [galleryBackdrops, setGalleryBackdrops] = useState<TmdbImageItem[]>([]);
  const [galleryLogos, setGalleryLogos] = useState<TmdbImageItem[]>([]);
  const [matchModalOpen, setMatchModalOpen] = useState(false);
  const [matchCandidates, setMatchCandidates] = useState<TmdbMatchCandidate[]>([]);
  const [pendingMatchTitle, setPendingMatchTitle] = useState('');

  const dragCommitRef = useRef<number | null>(null);

  const notify = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const refreshStatus = useCallback(async () => {
    const st = await fetchServerStatus();
    setServerStatus(st);
  }, []);

  // Hydrate persisted data from IndexedDB
  useEffect(() => {
    (async () => {
      const [s, p, pr, cap, ex, ch] = await Promise.all([
        loadSettings(),
        listProjects(),
        listPresets(),
        listCaptionTemplates(),
        listExportHistory(),
        listChannels(),
      ]);
      setSettings(s);
      setExportRes(s.defaultResolution);
      setExportFmt(s.defaultExportFormat);
      setProjects(p);
      setPresets(pr);
      setCaptionTemplates(cap);
      setExportsList(ex);
      setChannels(ch);

      // Re-register uploaded custom fonts
      for (const f of s.customFonts || []) {
        loadCustomFont(f.name, f.dataUrl).catch(() => {});
      }
      refreshStatus();
    })();
  }, [refreshStatus]);

  // Undo/Redo commit helper
  const updateProject = useCallback(
    (updater: (prev: ProjectState) => ProjectState, recordHistory = true) => {
      setProject((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        if (recordHistory) {
          setHistoryPast((past) => [...past.slice(-29), prev]);
          setHistoryFuture([]);
        }
        return { ...next, updatedAt: Date.now() };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((f) => [project, ...f.slice(0, 29)]);
      setProject(previous);
      return past.slice(0, -1);
    });
  }, [project]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((p) => [...p.slice(-29), project]);
      setProject(next);
      return future.slice(1);
    });
  }, [project]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo]);

  // Load TMDB artwork images for active media
  const openGallery = useCallback(async () => {
    setGalleryOpen(true);
    if (!project.media.tmdbId || !project.media.tmdbType) {
      setGalleryPosters([]);
      setGalleryBackdrops([]);
      setGalleryLogos([]);
      return;
    }
    setGalleryLoading(true);
    try {
      const data = await fetchTmdbImages(project.media.tmdbType, project.media.tmdbId);
      setGalleryPosters(data.posters);
      setGalleryBackdrops(data.backdrops);
      setGalleryLogos(data.logos);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load TMDB gallery');
    } finally {
      setGalleryLoading(false);
    }
  }, [project.media.tmdbId, project.media.tmdbType, notify]);

  const applyTmdbMatch = useCallback(
    async (c: TmdbMatchCandidate) => {
      setMatchModalOpen(false);
      updateProject((prev) => ({
        ...prev,
        media: {
          ...prev.media,
          tmdbId: c.id,
          tmdbType: c.media_type,
          posterUrl: c.poster_original_url || c.poster_url || prev.media.posterUrl,
          backdropUrl: c.backdrop_original_url || c.backdrop_url || prev.media.backdropUrl,
          rating: prev.media.rating || (c.vote_average ? c.vote_average.toFixed(1) : ''),
        },
      }));
      setExtractNonce((n) => n + 1);
      try {
        const imgs = await fetchTmdbImages(c.media_type, c.id);
        setGalleryPosters(imgs.posters);
        setGalleryBackdrops(imgs.backdrops);
        setGalleryLogos(imgs.logos);
        if (imgs.logos[0]?.url) {
          updateProject((prev) => ({
            ...prev,
            media: { ...prev.media, animeLogoUrl: imgs.logos[0].url || '' },
          }), false);
        }
      } catch {
        // Gallery optional
      }
      notify('success', `Matched TMDB artwork for "${c.displayTitle}".`);
    },
    [updateProject, notify]
  );

  // When user picks a search result (Jikan or TMDB)
  const handleSelectMedia = useCallback(
    async (item: UnifiedSearchResult) => {
      const seasonGuess =
        item.title.match(/(?:season|s)\s*(\d+)/i)?.[1] ||
        item.originalTitle.match(/(?:season|s)\s*(\d+)/i)?.[1] ||
        '01';

      updateProject((prev) => ({
        ...prev,
        name: `${item.title} (${prev.templateId === 'template1' ? 'T1' : 'T2'})`,
        media: {
          ...prev.media,
          source: item.source,
          malId: item.malId || null,
          tmdbId: item.tmdbId || null,
          tmdbType: item.tmdbType || null,
          title: item.title,
          englishTitle: item.englishTitle,
          japaneseTitle: item.japaneseTitle,
          originalTitle: item.originalTitle,
          altTitles: item.altTitles,
          type: item.type.toUpperCase(),
          season: seasonGuess.padStart(2, '0'),
          episode: item.type.toLowerCase().includes('movie') ? '' : '01',
          totalEpisodes: item.episodes,
          year: item.year,
          status: item.status.replace(/Currently Airing/i, 'AIRING').replace(/Finished Airing/i, 'COMPLETED').toUpperCase(),
          rating: item.rating,
          rank: item.rank || null,
          runtime: item.runtime,
          language: prev.media.language || item.language,
          genres: item.genres.length > 0 ? item.genres : prev.media.genres,
          themes: item.themes,
          studios: item.studios,
          description: item.description || prev.media.description,
          posterUrl: item.posterUrl || prev.media.posterUrl,
          backdropUrl: item.backdropUrl || item.posterUrl || prev.media.backdropUrl,
          animeLogoUrl: '',
        },
        theme: {
          ...prev.theme,
          autoColor: settings.autoExtractOnSelect,
        },
      }));

      setExtractNonce((n) => n + 1);
      setActiveSection('editor');
      notify('success', `Loaded "${item.title}" into studio.`);

      // Enrich with TMDB high-res posters/backdrops/logos
      if (item.source === 'tmdb' && item.tmdbId && item.tmdbType && serverStatus?.tmdbConfigured) {
        try {
          const details = await fetchTmdbDetails(item.tmdbType, item.tmdbId);
          const imgs = (details.images as {
            posters?: TmdbImageItem[];
            backdrops?: TmdbImageItem[];
            logos?: TmdbImageItem[];
          }) || {};
          setGalleryPosters(imgs.posters || []);
          setGalleryBackdrops(imgs.backdrops || []);
          setGalleryLogos(imgs.logos || []);
          const runtimeVal = Number(
            details.runtime ||
              (Array.isArray(details.episode_run_time) ? details.episode_run_time[0] : 0)
          );
          updateProject((prev) => ({
            ...prev,
            media: {
              ...prev.media,
              runtime: runtimeVal
                ? runtimeVal >= 60
                  ? `${Math.floor(runtimeVal / 60)}h ${runtimeVal % 60}m`
                  : `${runtimeVal} MIN`
                : prev.media.runtime,
              genres: Array.isArray(details.genres)
                ? details.genres.map((g: { name?: string }) => g.name || '').filter(Boolean)
                : prev.media.genres,
              posterUrl: String(details.poster_url || prev.media.posterUrl),
              backdropUrl: String(details.backdrop_url || prev.media.backdropUrl),
              animeLogoUrl: imgs.logos?.[0]?.url || '',
            },
          }), false);
        } catch {
          // keep initial result
        }
      } else if (item.source === 'jikan' && serverStatus?.tmdbConfigured) {
        try {
          const match = await matchAnimeWithTmdb({
            title: item.title,
            englishTitle: item.englishTitle,
            originalTitle: item.originalTitle,
            altTitles: item.altTitles,
            year: item.year,
            type: item.type,
            season: seasonGuess,
          });
          if (match.autoConfirmed && match.bestMatch) {
            await applyTmdbMatch(match.bestMatch);
          } else if (match.candidates.length > 0) {
            setPendingMatchTitle(item.title);
            setMatchCandidates(match.candidates);
            setMatchModalOpen(true);
          }
        } catch {
          // Keep Jikan poster cleanly
        }
      }
    },
    [updateProject, settings.autoExtractOnSelect, serverStatus?.tmdbConfigured, applyTmdbMatch, notify]
  );

  const handleMoveLayer = useCallback((id: LayerId, x: number, y: number) => {
    setProject((prev) => ({
      ...prev,
      layers: { ...prev.layers, [id]: { ...prev.layers[id], x, y } },
    }));
    if (dragCommitRef.current) window.clearTimeout(dragCommitRef.current);
    dragCommitRef.current = window.setTimeout(() => {
      dragCommitRef.current = null;
    }, 250);
  }, []);

  const handleAutoTheme = useCallback((nextTheme: ThemeColors, nextSwatches: string[]) => {
    setSwatches(nextSwatches);
    setProject((prev) => ({ ...prev, theme: nextTheme }));
  }, []);

  const handleSelectTemplate = (templateId: TemplateId) => {
    updateProject((prev) => ({
      ...prev,
      templateId,
      layers: createTemplateLayers(templateId),
      textStyles: createTemplateTextStyles(templateId),
      poster: {
        ...prev.poster,
        borderRadius: templateId === 'template1' ? 24 : 26,
        borderThickness: templateId === 'template1' ? 2 : 4,
        borderColor: templateId === 'template1' ? '#ffffff' : prev.theme.primary,
        useThemeBorder: templateId !== 'template1',
        glowIntensity: templateId === 'template1' ? 50 : 78,
      },
      background: {
        ...prev.background,
        blur: templateId === 'template1' ? 3 : 10,
        brightness: templateId === 'template1' ? 88 : 54,
        darkness: templateId === 'template1' ? 44 : 68,
      },
    }));
    setActiveSection('editor');
    notify('info', `Switched to ${templateId === 'template1' ? 'Template 1 (Anime Banner)' : 'Template 2 (Movie Banner)'}.`);
  };

  const handleSaveProject = async () => {
    try {
      const { previewDataUrl } = await renderExportBlob(project, 640, 360, 'jpg', 0.78);
      const toSave: ProjectState = {
        ...project,
        updatedAt: Date.now(),
        thumbnailPreview: previewDataUrl,
      };
      await saveProject(toSave);
      setProject(toSave);
      setProjects(await listProjects());
      notify('success', `Saved project "${toSave.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save project.');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const resSpec = RESOLUTIONS.find((r) => r.value === exportRes) || RESOLUTIONS[1];
      const { blob, previewDataUrl, filename } = await renderExportBlob(
        project,
        resSpec.width,
        resSpec.height,
        exportFmt,
        0.95
      );
      triggerBlobDownload(blob, filename);
      const histItem: ExportHistoryItem = {
        id: `exp_${Date.now()}`,
        projectName: project.name,
        title: project.media.title,
        templateId: project.templateId,
        format: exportFmt,
        width: resSpec.width,
        height: resSpec.height,
        filename,
        sizeBytes: blob.size,
        previewDataUrl,
        createdAt: Date.now(),
      };
      await saveExportHistory(histItem);
      setExportsList(await listExportHistory());
      notify('success', `Exported ${filename} (${resSpec.width}×${resSpec.height}).`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleUploadFont = async (file: File) => {
    try {
      const dataUrl = await fileToDataUrl(file);
      const fontName = await loadCustomFont(file.name, dataUrl);
      const updatedSettings: AppSettings = {
        ...settings,
        customFonts: [
          ...settings.customFonts.filter((f) => f.name !== fontName),
          { name: fontName, dataUrl },
        ],
      };
      await saveSettings(updatedSettings);
      setSettings(updatedSettings);
      updateProject((prev) => ({
        ...prev,
        textStyles: {
          ...prev.textStyles,
          title: { ...prev.textStyles.title, fontFamily: fontName },
        },
      }));
      notify('success', `Custom font "${fontName}" loaded & applied.`);
    } catch {
      notify('error', 'Could not load font file. Use a valid TTF/OTF/WOFF file.');
    }
  };

  const handleSaveSettings = async (next: AppSettings) => {
    const cleaned = { ...next, backendUrl: next.backendUrl.trim().replace(/\/+$/, '') };
    await saveSettings(cleaned);
    setSettings(cleaned);
    setExportRes(cleaned.defaultResolution);
    setExportFmt(cleaned.defaultExportFormat);
    updateProject((prev) => ({
      ...prev,
      media: { ...prev.media, channelUsername: cleaned.defaultChannelUsername || prev.media.channelUsername },
    }), false);
    refreshStatus();
    notify('success', 'Settings saved.');
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-studio-950 text-slate-100">
      <Sidebar
        active={activeSection}
        onSelect={setActiveSection}
        serverStatus={serverStatus}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          projectName={project.name}
          onRenameProject={(name) => updateProject((prev) => ({ ...prev, name }), false)}
          activeSection={activeSection}
          onNavigate={setActiveSection}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onSave={handleSaveProject}
          onExport={handleExport}
          exporting={exporting}
          resolution={exportRes}
          format={exportFmt}
          onChangeResolution={setExportRes}
          onChangeFormat={setExportFmt}
          onAutoColor={() => {
            updateProject((prev) => ({ ...prev, theme: { ...prev.theme, autoColor: true } }), false);
            setExtractNonce((n) => n + 1);
            notify('info', 'Re-extracted dominant colors from artwork.');
          }}
          onToggleRightPanel={() => setRightPanelOpen((o) => !o)}
          showEditorControls={activeSection === 'editor'}
        />

        <main className="relative flex min-h-0 flex-1 overflow-hidden">
          {activeSection === 'editor' ? (
            <div className="flex h-full w-full overflow-hidden">
              <div className="min-w-0 flex-1 pb-16 lg:pb-0">
                <CanvasPreview
                  project={project}
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={setSelectedLayerId}
                  onMoveLayer={handleMoveLayer}
                  onAutoTheme={handleAutoTheme}
                  extractNonce={extractNonce}
                />
              </div>

              {/* Desktop Right Panel */}
              <div className="hidden w-[336px] shrink-0 xl:block">
                <RightPanel
                  project={project}
                  onChange={(fn) => updateProject(fn)}
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={setSelectedLayerId}
                  onOpenGallery={openGallery}
                  onReExtractColors={() => {
                    updateProject((prev) => ({ ...prev, theme: { ...prev.theme, autoColor: true } }), false);
                    setExtractNonce((n) => n + 1);
                  }}
                  swatches={swatches}
                  customFonts={settings.customFonts}
                  onUploadFont={handleUploadFont}
                  onResetLayout={() =>
                    updateProject((prev) => ({
                      ...prev,
                      layers: createTemplateLayers(prev.templateId),
                      textStyles: createTemplateTextStyles(prev.templateId),
                    }))
                  }
                />
              </div>

              {/* Mobile / Tablet slide-over inspector */}
              {rightPanelOpen && (
                <div className="fixed inset-0 z-40 flex justify-end bg-black/55 xl:hidden">
                  <div className="h-full w-full max-w-[350px] shadow-panel">
                    <RightPanel
                      project={project}
                      onChange={(fn) => updateProject(fn)}
                      selectedLayerId={selectedLayerId}
                      onSelectLayer={setSelectedLayerId}
                      onOpenGallery={openGallery}
                      onReExtractColors={() => {
                        updateProject((prev) => ({ ...prev, theme: { ...prev.theme, autoColor: true } }), false);
                        setExtractNonce((n) => n + 1);
                      }}
                      swatches={swatches}
                      customFonts={settings.customFonts}
                      onUploadFont={handleUploadFont}
                      onResetLayout={() =>
                        updateProject((prev) => ({
                          ...prev,
                          layers: createTemplateLayers(prev.templateId),
                          textStyles: createTemplateTextStyles(prev.templateId),
                        }))
                      }
                      onCloseMobile={() => setRightPanelOpen(false)}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full w-full overflow-y-auto">
              {activeSection === 'dashboard' && (
                <DashboardView
                  project={project}
                  projectsCount={projects.length}
                  exportsCount={exportsList.length}
                  onNavigate={setActiveSection}
                  onSelectMedia={handleSelectMedia}
                />
              )}
              {activeSection === 'search' && (
                <SearchView
                  serverStatus={serverStatus}
                  onSelectMedia={handleSelectMedia}
                />
              )}
              {activeSection === 'templates' && (
                <TemplatesView
                  project={project}
                  presets={presets}
                  onSelectTemplate={handleSelectTemplate}
                  onApplyPreset={(preset) => {
                    updateProject((prev) => ({
                      ...prev,
                      templateId: preset.templateId,
                      theme: preset.theme,
                      poster: preset.poster,
                      background: preset.background,
                      textStyles: preset.textStyles,
                      layers: preset.layers,
                    }));
                    setActiveSection('editor');
                    notify('success', `Applied preset "${preset.name}".`);
                  }}
                  onDeletePreset={async (id) => {
                    await removePreset(id);
                    setPresets(await listPresets());
                  }}
                />
              )}
              {activeSection === 'caption' && (
                <CaptionEditorView
                  project={project}
                  templates={captionTemplates}
                  onChangeTemplate={(content) =>
                    updateProject((prev) => ({ ...prev, captionTemplate: content }), false)
                  }
                  onSaveTemplate={async (name, content, existingId) => {
                    const item: CaptionTemplateItem = {
                      id: existingId || `cap_${Date.now()}`,
                      name,
                      content,
                      updatedAt: Date.now(),
                    };
                    await saveCaptionTemplate(item);
                    setCaptionTemplates(await listCaptionTemplates());
                  }}
                  onDeleteTemplate={async (id) => {
                    await removeCaptionTemplate(id);
                    setCaptionTemplates(await listCaptionTemplates());
                  }}
                  onNotify={notify}
                />
              )}
              {activeSection === 'telegram' && (
                <TelegramView
                  project={project}
                  serverStatus={serverStatus}
                  channels={channels}
                  onAddChannel={async (name, chatId) => {
                    await saveChannel({ id: `ch_${Date.now()}`, name, chatId });
                    setChannels(await listChannels());
                    notify('success', `Saved channel "${name}".`);
                  }}
                  onDeleteChannel={async (id) => {
                    await removeChannel(id);
                    setChannels(await listChannels());
                  }}
                  onChangeButtons={(buttons: TelegramButton[]) =>
                    updateProject((prev) => ({ ...prev, telegramButtons: buttons }), false)
                  }
                  onNotify={notify}
                />
              )}
              {activeSection === 'projects' && (
                <ProjectsView
                  currentProject={project}
                  projects={projects}
                  onSaveCurrent={handleSaveProject}
                  onOpen={(p) => {
                    setProject(p);
                    setActiveSection('editor');
                    notify('info', `Opened "${p.name}".`);
                  }}
                  onDuplicate={async (p) => {
                    const dup: ProjectState = {
                      ...p,
                      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      name: `${p.name} (Copy)`,
                      updatedAt: Date.now(),
                    };
                    await saveProject(dup);
                    setProjects(await listProjects());
                    notify('success', `Duplicated "${p.name}".`);
                  }}
                  onRename={async (id, name) => {
                    const target = projects.find((x) => x.id === id);
                    if (!target) return;
                    const updated = { ...target, name, updatedAt: Date.now() };
                    await saveProject(updated);
                    setProjects(await listProjects());
                  }}
                  onDelete={async (id) => {
                    await removeProject(id);
                    setProjects(await listProjects());
                    notify('info', 'Project deleted.');
                  }}
                  onSaveAsPreset={async (name) => {
                    const preset: TemplatePreset = {
                      id: `pre_${Date.now()}`,
                      name,
                      templateId: project.templateId,
                      theme: project.theme,
                      poster: project.poster,
                      background: project.background,
                      textStyles: project.textStyles,
                      layers: project.layers,
                      createdAt: Date.now(),
                    };
                    await savePreset(preset);
                    setPresets(await listPresets());
                    notify('success', `Saved preset "${name}".`);
                  }}
                />
              )}
              {activeSection === 'exports' && (
                <ExportsView
                  items={exportsList}
                  onDelete={async (id) => {
                    await removeExportHistory(id);
                    setExportsList(await listExportHistory());
                  }}
                />
              )}
              {activeSection === 'settings' && (
                <SettingsView
                  settings={settings}
                  serverStatus={serverStatus}
                  onSaveSettings={handleSaveSettings}
                  onRefreshStatus={refreshStatus}
                />
              )}
            </div>
          )}
        </main>
      </div>

      <MobileNav active={activeSection} onSelect={setActiveSection} />

      <ImageGalleryModal
        open={galleryOpen}
        title={project.media.title}
        loading={galleryLoading}
        posters={galleryPosters}
        backdrops={galleryBackdrops}
        logos={galleryLogos}
        currentPoster={project.media.posterUrl}
        currentBackdrop={project.media.backdropUrl}
        currentLogo={project.media.animeLogoUrl}
        onSelectPoster={(url) => {
          updateProject((prev) => ({ ...prev, media: { ...prev.media, posterUrl: url } }));
          setExtractNonce((n) => n + 1);
          notify('success', 'Poster updated.');
        }}
        onSelectBackdrop={(url) => {
          updateProject((prev) => ({ ...prev, media: { ...prev.media, backdropUrl: url } }));
          if (project.theme.extractSource === 'backdrop') setExtractNonce((n) => n + 1);
          notify('success', 'Backdrop updated.');
        }}
        onSelectLogo={(url) => {
          updateProject((prev) => ({
            ...prev,
            media: { ...prev.media, animeLogoUrl: url },
            logo: { ...prev.logo, useLogoInsteadOfTitle: true },
          }));
          notify('success', 'Anime logo applied.');
        }}
        onClose={() => setGalleryOpen(false)}
      />

      <TmdbMatchModal
        open={matchModalOpen}
        animeTitle={pendingMatchTitle}
        candidates={matchCandidates}
        onPick={applyTmdbMatch}
        onClose={() => setMatchModalOpen(false)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
