import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  LayoutDashboard,
  ListChecks,
  Moon,
  PlusCircle,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { FastingSession, GoalSettings, NavSection, ThemeMode, ToastMessage } from './types';
import { calculateBMI, computeProgressStats, sortSessions } from './utils/fasting';
import {
  buildExportPayload,
  clearTrackerStorage,
  loadTheme,
  loadTrackerData,
  parseImportPayload,
  saveTheme,
  saveTrackerData,
} from './utils/storage';
import { OverviewView } from './components/OverviewView';
import { LogSessionView } from './components/LogSessionView';
import { HistoryView } from './components/HistoryView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';

export const App: React.FC = () => {
  const initial = useRef(loadTrackerData());
  const [sessions, setSessions] = useState<FastingSession[]>(initial.current.sessions);
  const [settings, setSettings] = useState<GoalSettings>(initial.current.settings);
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    window.adfTrackerApi?.setThemeBackground(theme).catch(() => {});
  }, [theme]);

  useEffect(() => {
    saveTrackerData(sessions, settings);
  }, [sessions, settings]);

  const handleAddSession = (session: FastingSession) => {
    setSessions((prev) => sortSessions([...prev, session]));
    pushToast(`Logged ${session.duration.toFixed(1)}h fast at ${session.weight.toFixed(1)} kg.`, 'success');
    setActiveNav('overview');
  };

  const handleDeleteSession = (id: number) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    pushToast('Session deleted.', 'info');
  };

  const handleSaveSettings = (next: GoalSettings) => {
    setSettings(next);
    setSessions((prev) =>
      prev.map((s) => ({
        ...s,
        bmi: calculateBMI(s.weight, next.height),
      }))
    );
    pushToast('Goal settings saved and BMI values recalculated.', 'success');
  };

  const handleExport = async () => {
    const json = buildExportPayload(sessions, settings);
    const filename = `fasting-tracker-data-${new Date().toISOString().slice(0, 10)}.json`;

    if (window.adfTrackerApi?.isElectron) {
      const res = await window.adfTrackerApi.exportJson(json, filename);
      if (res.saved) {
        pushToast('Backup saved successfully.', 'success');
      }
      return;
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('JSON backup downloaded.', 'success');
  };

  const applyImportedJson = (rawText: string) => {
    try {
      const result = parseImportPayload(rawText);
      setSettings(result.settings);
      setSessions(result.sessions);
      if (result.versionMismatch) {
        pushToast(
          `Imported version ${result.importedVersion} data (${result.sessions.length} sessions).`,
          'warning'
        );
      } else {
        pushToast(`Imported ${result.sessions.length} fasting sessions.`, 'success');
      }
    } catch {
      pushToast('Invalid JSON file. Please choose a valid ADF Tracker export.', 'error');
    }
  };

  const handleImport = async () => {
    if (window.adfTrackerApi?.isElectron) {
      const res = await window.adfTrackerApi.importJson();
      if (!res.canceled && res.content) {
        applyImportedJson(res.content);
      }
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        applyImportedJson(ev.target.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmClearAll = () => {
    setSessions([]);
    clearTrackerStorage();
    setConfirmClearOpen(false);
    pushToast('All fasting sessions cleared.', 'info');
  };

  const stats = computeProgressStats(sessions, settings);
  const lastSession = sessions.length > 0 ? sessions[sessions.length - 1] : null;

  const navItems: { id: NavSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
    { id: 'log', label: 'Log session', icon: <PlusCircle size={17} /> },
    { id: 'history', label: 'Sessions log', icon: <ListChecks size={17} />, count: sessions.length },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={17} /> },
    { id: 'settings', label: 'Goals and data', icon: <SlidersHorizontal size={17} /> },
  ];

  return (
    <div className="app-shell">
      <aside className="nav-rail" aria-label="Primary navigation">
        <div className="brand-block">
          <img src="./favicon.png" alt="" className="brand-icon" />
          <div className="brand-text">
            <span className="brand-name">ADF Tracker</span>
            <span className="brand-sub">Alternate-day fasting</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => setActiveNav(item.id)}
              aria-current={activeNav === item.id ? 'page' : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span className="nav-item-count">{item.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="rail-footer">
          <div className="rail-goal-box">
            <div className="rail-goal-top">
              <span className="rail-goal-label">Goal progress</span>
              <span className="rail-goal-pct">{stats.progressPct.toFixed(0)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${stats.progressPct}%` }} />
            </div>
            <div className="rail-goal-weights">
              {stats.currentWeight !== null ? `${stats.currentWeight.toFixed(1)} kg` : '-- kg'} to{' '}
              {settings.targetWeight.toFixed(1)} kg
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label="Toggle color theme"
          >
            <span className="theme-toggle-left">
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span className="theme-label-text">
                {theme === 'light' ? 'Dark mode' : 'Light mode'}
              </span>
            </span>
          </button>
        </div>
      </aside>

      <main className="workspace">
        {activeNav === 'overview' && (
          <OverviewView
            sessions={sessions}
            settings={settings}
            theme={theme}
            onNavigate={setActiveNav}
          />
        )}
        {activeNav === 'log' && (
          <LogSessionView
            settings={settings}
            lastSession={lastSession}
            onAddSession={handleAddSession}
            onNotify={pushToast}
          />
        )}
        {activeNav === 'history' && (
          <HistoryView
            sessions={sessions}
            onDeleteSession={handleDeleteSession}
            onExport={handleExport}
            onImport={handleImport}
            onRequestClearAll={() => setConfirmClearOpen(true)}
          />
        )}
        {activeNav === 'analytics' && (
          <AnalyticsView sessions={sessions} settings={settings} theme={theme} />
        )}
        {activeNav === 'settings' && (
          <SettingsView
            settings={settings}
            sessionCount={sessions.length}
            onSaveSettings={handleSaveSettings}
            onExport={handleExport}
            onImport={handleImport}
            onRequestClearAll={() => setConfirmClearOpen(true)}
            onNotify={pushToast}
          />
        )}
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {confirmClearOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmClearOpen(false);
          }}
        >
          <div className="modal-box" role="dialog" aria-modal="true" aria-label="Confirm clear data">
            <div className="modal-header">
              <span className="modal-title">Clear all sessions?</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body)' }}>
              This permanently removes all logged fasting sessions from local storage. Export a JSON
              backup first if you want to keep a copy.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn" onClick={() => setConfirmClearOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger-solid" onClick={handleConfirmClearAll}>
                Clear all
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
