export interface FastingSession {
  id: number;
  dateStart: string; // dd/mm/yyyy
  timeStart: string; // HH:MM
  dateEnd: string;   // dd/mm/yyyy
  timeEnd: string;   // HH:MM
  day: string;       // Weekday name (e.g. Monday)
  duration: number;  // hours (1 decimal)
  weight: number;    // kg
  bmi: string;       // 1 decimal string (backwards compatible with v1)
  note?: string;     // optional v2 note
}

export interface GoalSettings {
  startWeight: number;
  targetWeight: number;
  height: number; // meters
}

export interface TrackerStoragePayload {
  version: number;
  sessions: FastingSession[];
  startWeight: number;
  targetWeight: number;
  height: number;
  savedAt?: string;
  exportedAt?: string;
}

export type ThemeMode = 'light' | 'dark';

export type NavSection = 'overview' | 'log' | 'history' | 'analytics' | 'settings';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

declare global {
  interface Window {
    adfTrackerApi?: {
      isElectron: boolean;
      exportJson: (
        jsonContent: string,
        defaultName: string
      ) => Promise<{ saved: boolean; filePath?: string }>;
      importJson: () => Promise<{ canceled: boolean; content?: string; filePath?: string }>;
      setThemeBackground: (theme: ThemeMode) => Promise<void>;
    };
  }
}
