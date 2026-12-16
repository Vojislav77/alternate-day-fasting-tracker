import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2, Upload } from 'lucide-react';
import { FastingSession } from '../types';

interface HistoryViewProps {
  sessions: FastingSession[];
  onDeleteSession: (id: number) => void;
  onExport: () => void;
  onImport: () => void;
  onRequestClearAll: () => void;
}

type FilterMode = 'all' | '40plus';

export const HistoryView: React.FC<HistoryViewProps> = ({
  sessions,
  onDeleteSession,
  onExport,
  onImport,
  onRequestClearAll,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...sessions]
      .reverse()
      .filter((s) => {
        if (filter === '40plus' && s.duration < 40) return false;
        if (!q) return true;
        return (
          s.dateStart.toLowerCase().includes(q) ||
          s.dateEnd.toLowerCase().includes(q) ||
          s.day.toLowerCase().includes(q) ||
          (s.note && s.note.toLowerCase().includes(q))
        );
      });
  }, [sessions, filter, query]);

  return (
    <div className="workspace-inner">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Sessions log</h1>
          <p className="page-subtitle">
            Review, filter, or back up your recorded alternate-day fasting history
          </p>
        </div>
      </div>

      <section className="surface">
        <div className="toolbar-row">
          <div className="toolbar-group">
            <div className="segmented" role="group" aria-label="Filter sessions">
              <button
                type="button"
                className={`segmented-item ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({sessions.length})
              </button>
              <button
                type="button"
                className={`segmented-item ${filter === '40plus' ? 'active' : ''}`}
                onClick={() => setFilter('40plus')}
              >
                40h+ ({sessions.filter((s) => s.duration >= 40).length})
              </button>
            </div>

            <div className="search-wrap">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                className="input-box search-input"
                placeholder="Filter by date, day, or note"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="toolbar-group">
            <button type="button" className="btn" onClick={onExport}>
              <Download size={15} />
              Export JSON
            </button>
            <button type="button" className="btn" onClick={onImport}>
              <Upload size={15} />
              Import JSON
            </button>
            {sessions.length > 0 && (
              <button type="button" className="btn btn-danger" onClick={onRequestClearAll}>
                <Trash2 size={15} />
                Clear all
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date start</th>
                  <th>Day</th>
                  <th>Start</th>
                  <th>Date end</th>
                  <th>End</th>
                  <th>Duration</th>
                  <th>Weight</th>
                  <th>BMI</th>
                  <th>Note</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>{s.dateStart}</td>
                    <td>{s.day}</td>
                    <td>{s.timeStart}</td>
                    <td>{s.dateEnd}</td>
                    <td>{s.timeEnd}</td>
                    <td className={s.duration >= 40 ? 'cell-duration-40' : 'cell-duration-std'}>
                      {s.duration.toFixed(1)} hrs
                    </td>
                    <td className="cell-strong">{s.weight.toFixed(1)} kg</td>
                    <td className="cell-strong">{s.bmi}</td>
                    <td className="cell-note" title={s.note || ''}>
                      {s.note || '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-icon btn-danger"
                        onClick={() => onDeleteSession(s.id)}
                        title="Delete session"
                        aria-label={`Delete session from ${s.dateStart}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-title">
              {sessions.length === 0 ? 'No fasting sessions recorded' : 'No matching sessions'}
            </div>
            <p className="empty-state-desc">
              {sessions.length === 0
                ? 'Log a session or import an existing JSON backup to populate your history.'
                : 'Try clearing your search term or switching back to all sessions.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
