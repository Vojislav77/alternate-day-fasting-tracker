import { FastingSession, GoalSettings, ThemeMode, TrackerStoragePayload } from '../types';
import { calculateBMI, getDayName, parseDateDMY, sortSessions } from './fasting';

// Keep v1 STORAGE_KEY & DATA_VERSION = 1 for seamless backwards compatibility
export const STORAGE_KEY = 'fastingTrackerData';
export const THEME_KEY = 'adfTrackerTheme';
export const DATA_VERSION = 1;

export const DEFAULT_SETTINGS: GoalSettings = {
  startWeight: 80,
  targetWeight: 70,
  height: 1.75,
};

export function loadTrackerData(): { sessions: FastingSession[]; settings: GoalSettings } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { sessions: [], settings: { ...DEFAULT_SETTINGS } };
    }
    const parsed = JSON.parse(raw) as Partial<TrackerStoragePayload>;
    const settings: GoalSettings = {
      startWeight:
        typeof parsed.startWeight === 'number' && parsed.startWeight > 0
          ? parsed.startWeight
          : DEFAULT_SETTINGS.startWeight,
      targetWeight:
        typeof parsed.targetWeight === 'number' && parsed.targetWeight > 0
          ? parsed.targetWeight
          : DEFAULT_SETTINGS.targetWeight,
      height:
        typeof parsed.height === 'number' && parsed.height > 0 && parsed.height <= 3
          ? parsed.height
          : DEFAULT_SETTINGS.height,
    };
    const sessions = sanitizeSessions(parsed.sessions, settings.height);
    return { sessions, settings };
  } catch {
    return { sessions: [], settings: { ...DEFAULT_SETTINGS } };
  }
}

export function saveTrackerData(sessions: FastingSession[], settings: GoalSettings): void {
  const payload: TrackerStoragePayload = {
    version: DATA_VERSION,
    sessions,
    startWeight: settings.startWeight,
    targetWeight: settings.targetWeight,
    height: settings.height,
    savedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearTrackerStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function buildExportPayload(sessions: FastingSession[], settings: GoalSettings): string {
  const payload: TrackerStoragePayload = {
    version: DATA_VERSION,
    sessions,
    startWeight: settings.startWeight,
    targetWeight: settings.targetWeight,
    height: settings.height,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportPayload(jsonText: string): {
  sessions: FastingSession[];
  settings: GoalSettings;
  versionMismatch: boolean;
  importedVersion?: number;
} {
  const data = JSON.parse(jsonText) as Partial<TrackerStoragePayload>;
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid JSON structure');
  }
  const settings: GoalSettings = {
    startWeight:
      typeof data.startWeight === 'number' && data.startWeight > 0
        ? data.startWeight
        : DEFAULT_SETTINGS.startWeight,
    targetWeight:
      typeof data.targetWeight === 'number' && data.targetWeight > 0
        ? data.targetWeight
        : DEFAULT_SETTINGS.targetWeight,
    height:
      typeof data.height === 'number' && data.height > 0 && data.height <= 3
        ? data.height
        : DEFAULT_SETTINGS.height,
  };
  const sessions = sortSessions(sanitizeSessions(data.sessions, settings.height));
  const versionMismatch = data.version !== undefined && data.version !== DATA_VERSION;
  return {
    sessions,
    settings,
    versionMismatch,
    importedVersion: data.version,
  };
}

function sanitizeSessions(raw: unknown, height: number): FastingSession[] {
  if (!Array.isArray(raw)) return [];
  const clean: FastingSession[] = [];
  raw.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const s = item as Partial<FastingSession>;
    const dateStart = typeof s.dateStart === 'string' ? s.dateStart : '';
    const timeStart = typeof s.timeStart === 'string' ? s.timeStart : '';
    const dateEnd = typeof s.dateEnd === 'string' ? s.dateEnd : '';
    const timeEnd = typeof s.timeEnd === 'string' ? s.timeEnd : '';
    const weight = Number(s.weight);
    const duration = Number(s.duration);
    if (!dateStart || !timeStart || !dateEnd || !timeEnd || !(weight > 0) || !(duration >= 0)) {
      return;
    }
    const iso = parseDateDMY(dateStart);
    clean.push({
      id: typeof s.id === 'number' ? s.id : Date.now() + idx,
      dateStart,
      timeStart,
      dateEnd,
      timeEnd,
      day: typeof s.day === 'string' && s.day ? s.day : iso ? getDayName(iso) : '—',
      duration: parseFloat(duration.toFixed(1)),
      weight: parseFloat(weight.toFixed(1)),
      bmi: s.bmi ? String(s.bmi) : calculateBMI(weight, height),
      note: typeof s.note === 'string' ? s.note : undefined,
    });
  });
  return sortSessions(clean);
}

export function loadTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}
