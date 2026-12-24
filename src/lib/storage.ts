import type {
  AppSettings,
  CaptionTemplateItem,
  ExportHistoryItem,
  ProjectState,
  TelegramChannel,
  TemplatePreset,
} from '../types/studio';

const DB_NAME = 'toonflix_studio_db';
const DB_VERSION = 1;

const STORES = [
  'projects',
  'presets',
  'captions',
  'exports',
  'channels',
  'meta',
] as const;

type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of STORES) {
        if (!db.objectStoreNames.contains(s)) {
          db.createObjectStore(s, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function getAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve((req.result || []) as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function putItem<T extends { id: string }>(storeName: StoreName, item: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteItem(storeName: StoreName, id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Projects
export const listProjects = async (): Promise<ProjectState[]> =>
  (await getAll<ProjectState>('projects')).sort((a, b) => b.updatedAt - a.updatedAt);

export const saveProject = (project: ProjectState) => putItem('projects', project);
export const removeProject = (id: string) => deleteItem('projects', id);

// Template presets
export const listPresets = async (): Promise<TemplatePreset[]> =>
  (await getAll<TemplatePreset>('presets')).sort((a, b) => b.createdAt - a.createdAt);

export const savePreset = (preset: TemplatePreset) => putItem('presets', preset);
export const removePreset = (id: string) => deleteItem('presets', id);

// Caption templates
export const listCaptionTemplates = async (): Promise<CaptionTemplateItem[]> =>
  (await getAll<CaptionTemplateItem>('captions')).sort((a, b) => b.updatedAt - a.updatedAt);

export const saveCaptionTemplate = (item: CaptionTemplateItem) => putItem('captions', item);
export const removeCaptionTemplate = (id: string) => deleteItem('captions', id);

// Export history
export const listExportHistory = async (): Promise<ExportHistoryItem[]> =>
  (await getAll<ExportHistoryItem>('exports')).sort((a, b) => b.createdAt - a.createdAt);

export const saveExportHistory = (item: ExportHistoryItem) => putItem('exports', item);
export const removeExportHistory = (id: string) => deleteItem('exports', id);

// Telegram channels
export const listChannels = async (): Promise<TelegramChannel[]> =>
  getAll<TelegramChannel>('channels');

export const saveChannel = (channel: TelegramChannel) => putItem('channels', channel);
export const removeChannel = (id: string) => deleteItem('channels', id);

// Settings
export const DEFAULT_SETTINGS: AppSettings = {
  backendUrl: '',
  defaultChannelUsername: '@ToonFlix_Hindi',
  defaultExportFormat: 'png',
  defaultResolution: '1920x1080',
  autoExtractOnSelect: true,
  customFonts: [],
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const db = await openDb();
    const record = await new Promise<{ id: string; value: Partial<AppSettings> } | undefined>(
      (resolve, reject) => {
        const tx = db.transaction('meta', 'readonly');
        const req = tx.objectStore('meta').get('settings');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }
    );
    return { ...DEFAULT_SETTINGS, ...(record?.value || {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await putItem('meta', { id: 'settings', value: settings } as unknown as { id: string });
  try {
    localStorage.setItem('toonflix_backend_url', settings.backendUrl || '');
  } catch {
    // ignore storage errors
  }
}

export function getSavedBackendUrl(): string {
  try {
    return (localStorage.getItem('toonflix_backend_url') || '').replace(/\/+$/, '');
  } catch {
    return '';
  }
}
