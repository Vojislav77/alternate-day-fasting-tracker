import React from 'react';
import { Activity, BarChart3, TrendingDown } from 'lucide-react';
import { FastingSession, GoalSettings, ThemeMode } from '../types';
import { computeProgressStats } from '../utils/fasting';
import { BmiTrendChart, DurationBarChart, WeightTrendChart } from './ChartsPanel';

interface AnalyticsViewProps {
  sessions: FastingSession[];
  settings: GoalSettings;
  theme: ThemeMode;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  sessions,
  settings,
  theme,
}) => {
  const stats = computeProgressStats(sessions, settings);

  return (
    <div className="workspace-inner">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">
            Weight trajectory, BMI progression, and fasting duration consistency over time
          </p>
        </div>
      </div>

      <section className="metrics-row" aria-label="Analytics summary">
        <div className="metric-tile">
          <span className="metric-label">Total hours fasted</span>
          <div className="metric-value">
            {stats.totalHours.toFixed(1)}
            <span className="metric-unit">hrs</span>
          </div>
          <span className="metric-note">Across {stats.totalSessions} sessions</span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">Longest fast</span>
          <div className="metric-value">
            {stats.longestFast > 0 ? stats.longestFast.toFixed(1) : '--'}
            <span className="metric-unit">hrs</span>
          </div>
          <span className="metric-note amber">Personal best</span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">Average duration</span>
          <div className="metric-value">
            {stats.avgDuration > 0 ? stats.avgDuration.toFixed(1) : '--'}
            <span className="metric-unit">hrs</span>
          </div>
          <span className="metric-note">{stats.adf40PlusCount} sessions at 40h+</span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">Weight change</span>
          <div className="metric-value">
            {stats.lostSoFarKg !== null
              ? `${stats.lostSoFarKg > 0 ? '-' : stats.lostSoFarKg < 0 ? '+' : ''}${Math.abs(stats.lostSoFarKg).toFixed(1)}`
              : '--'}
            <span className="metric-unit">kg</span>
          </div>
          <span className="metric-note accent">Since {settings.startWeight.toFixed(1)} kg start</span>
        </div>
      </section>

      {sessions.length > 0 ? (
        <>
          <section className="surface">
            <div className="surface-header">
              <h2 className="surface-title">
                <TrendingDown size={18} />
                Weight trend vs target
              </h2>
            </div>
            <WeightTrendChart
              sessions={sessions}
              theme={theme}
              targetWeight={settings.targetWeight}
              tall
            />
          </section>

          <div className="analytics-grid-2">
            <section className="surface">
              <div className="surface-header">
                <h2 className="surface-title">
                  <Activity size={18} />
                  BMI progression
                </h2>
              </div>
              <BmiTrendChart sessions={sessions} theme={theme} />
            </section>

            <section className="surface">
              <div className="surface-header">
                <h2 className="surface-title">
                  <BarChart3 size={18} />
                  Fasting duration per session
                </h2>
              </div>
              <DurationBarChart sessions={sessions} theme={theme} />
            </section>
          </div>
        </>
      ) : (
        <section className="surface">
          <div className="empty-state">
            <div className="empty-state-title">Add sessions to unlock charts</div>
            <p className="empty-state-desc">
              Weight, BMI, and fasting duration charts update automatically as soon as your first session is logged.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
