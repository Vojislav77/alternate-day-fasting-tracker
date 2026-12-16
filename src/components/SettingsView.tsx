import React, { useEffect, useState } from 'react';
import { Database, Download, Save, Target, Trash2, Upload } from 'lucide-react';
import { GoalSettings } from '../types';
import { calculateBMI, getBmiCategory } from '../utils/fasting';

interface SettingsViewProps {
  settings: GoalSettings;
  sessionCount: number;
  onSaveSettings: (next: GoalSettings) => void;
  onExport: () => void;
  onImport: () => void;
  onRequestClearAll: () => void;
  onNotify: (text: string, tone: 'success' | 'info' | 'warning' | 'error') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  sessionCount,
  onSaveSettings,
  onExport,
  onImport,
  onRequestClearAll,
  onNotify,
}) => {
  const [startWeight, setStartWeight] = useState<string>(String(settings.startWeight));
  const [targetWeight, setTargetWeight] = useState<string>(String(settings.targetWeight));
  const [height, setHeight] = useState<string>(String(settings.height));

  useEffect(() => {
    setStartWeight(String(settings.startWeight));
    setTargetWeight(String(settings.targetWeight));
    setHeight(String(settings.height));
  }, [settings]);

  const parsedTarget = parseFloat(targetWeight);
  const parsedHeight = parseFloat(height);
  const validPreview = parsedTarget > 0 && parsedHeight >= 1 && parsedHeight <= 3;
  const targetBmi = validPreview ? calculateBMI(parsedTarget, parsedHeight) : '--';
  const targetBmiCat = validPreview ? getBmiCategory(parseFloat(targetBmi)) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sw = parseFloat(startWeight);
    const tw = parseFloat(targetWeight);
    const h = parseFloat(height);

    if (!(sw > 0) || !(tw > 0) || !(h >= 1) || !(h <= 3)) {
      onNotify('Enter valid start weight, target weight (kg), and height (1.0 - 3.0 m).', 'warning');
      return;
    }

    onSaveSettings({
      startWeight: parseFloat(sw.toFixed(1)),
      targetWeight: parseFloat(tw.toFixed(1)),
      height: parseFloat(h.toFixed(2)),
    });
  };

  return (
    <div className="workspace-inner">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Goals and data</h1>
          <p className="page-subtitle">
            Configure your weight targets, recalculate BMI, and manage local JSON backups
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <form className="surface" onSubmit={handleSubmit}>
          <div className="surface-header">
            <h2 className="surface-title">
              <Target size={18} />
              Goal settings
            </h2>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="goalStartWeight">
                Start weight (kg)
              </label>
              <input
                id="goalStartWeight"
                type="number"
                step="0.1"
                min="20"
                max="500"
                className="input-box"
                value={startWeight}
                onChange={(e) => setStartWeight(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="goalTargetWeight">
                Target weight (kg)
              </label>
              <input
                id="goalTargetWeight"
                type="number"
                step="0.1"
                min="20"
                max="500"
                className="input-box"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
              />
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="goalHeight">
                Height (m)
              </label>
              <input
                id="goalHeight"
                type="number"
                step="0.01"
                min="1"
                max="3"
                className="input-box"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>

          <div className="preview-kv-list" style={{ marginTop: 14 }}>
            <div className="preview-kv">
              <span>Target BMI</span>
              <strong>
                {targetBmi} {targetBmiCat ? `(${targetBmiCat.label})` : ''}
              </strong>
            </div>
            <div className="preview-kv">
              <span>Recalculation scope</span>
              <strong>{sessionCount} existing sessions</strong>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              <Save size={15} />
              Save goals
            </button>
          </div>
        </form>

        <section className="surface">
          <div className="surface-header">
            <h2 className="surface-title">
              <Database size={18} />
              Local data and backups
            </h2>
          </div>

          <div className="data-action-list">
            <div className="data-action-row">
              <div className="data-action-info">
                <span className="data-action-title">Export JSON backup</span>
                <span className="data-action-desc">
                  Save all sessions and goals locally in v1-compatible JSON format.
                </span>
              </div>
              <button type="button" className="btn" onClick={onExport}>
                <Download size={15} />
                Export
              </button>
            </div>

            <div className="data-action-row">
              <div className="data-action-info">
                <span className="data-action-title">Import JSON backup</span>
                <span className="data-action-desc">
                  Restore data from another device, web browser, or Linux AppImage.
                </span>
              </div>
              <button type="button" className="btn" onClick={onImport}>
                <Upload size={15} />
                Import
              </button>
            </div>

            <div className="data-action-row">
              <div className="data-action-info">
                <span className="data-action-title">Clear all local data</span>
                <span className="data-action-desc">
                  Permanently remove all logged fasting sessions from this device.
                </span>
              </div>
              <button type="button" className="btn btn-danger" onClick={onRequestClearAll}>
                <Trash2 size={15} />
                Clear all
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
