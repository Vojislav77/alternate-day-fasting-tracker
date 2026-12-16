import React from 'react';
import { ArrowRight, CalendarClock, Plus, TrendingDown } from 'lucide-react';
import { FastingSession, GoalSettings, NavSection, ThemeMode } from '../types';
import { computeProgressStats, getBmiCategory } from '../utils/fasting';
import { WeightTrendChart } from './ChartsPanel';

interface OverviewViewProps {
  sessions: FastingSession[];
  settings: GoalSettings;
  theme: ThemeMode;
  onNavigate: (section: NavSection) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  sessions,
  settings,
  theme,
  onNavigate,
}) => {
  const stats = computeProgressStats(sessions, settings);
  const bmiInfo = stats.currentBmi !== null ? getBmiCategory(stats.currentBmi) : null;
  const recent = [...sessions].reverse().slice(0, 5);

  return (
    <div className="workspace-inner">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">
            Alternate-day fasting progress, weight trajectory, and recent sessions
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('log')}>
          <Plus size={16} />
          Log fasting session
        </button>
      </div>

      {/* Goal Progress Ribbon */}
      <section className="surface goal-ribbon" aria-label="Goal progress">
        <div className="goal-ribbon-top">
          <div className="goal-ribbon-numbers">
            <span className="goal-big-pct">{stats.progressPct.toFixed(1)}%</span>
            <span className="goal-ribbon-summary">
              {stats.currentWeight !== null ? (
                <>
                  Current <strong>{stats.currentWeight.toFixed(1)} kg</strong>
                  {stats.lostSoFarKg !== null && stats.lostSoFarKg > 0
                    ? ` (${stats.lostSoFarKg.toFixed(1)} kg lost`
                    : ' (Starting point'}
                  {stats.remainingKg !== null && stats.remainingKg > 0
                    ? `, ${stats.remainingKg.toFixed(1)} kg to target)`
                    : ', target reached)'}
                </>
              ) : (
                <>Log your first fasting session to start tracking progress toward {settings.targetWeight} kg.</>
              )}
            </span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => onNavigate('settings')}>
            Adjust goals
          </button>
        </div>

        <div className="progress-track progress-track-lg" role="progressbar" aria-valuenow={stats.progressPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${stats.progressPct}%` }} />
        </div>

        <div className="goal-endpoints">
          <span>Start: {settings.startWeight.toFixed(1)} kg</span>
          <span>Target: {settings.targetWeight.toFixed(1)} kg</span>
        </div>
      </section>

      {/* 4 Key Metrics */}
      <section className="metrics-row" aria-label="Key fasting metrics">
        <div className="metric-tile">
          <span className="metric-label">Current weight</span>
          <div className="metric-value">
            {stats.currentWeight !== null ? stats.currentWeight.toFixed(1) : '--'}
            <span className="metric-unit">kg</span>
          </div>
          <span className="metric-note">
            Goal {settings.targetWeight.toFixed(1)} kg
          </span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">Current BMI</span>
          <div className="metric-value">
            {stats.currentBmi !== null ? stats.currentBmi.toFixed(1) : '--'}
          </div>
          <span className={`metric-note ${bmiInfo?.tone === 'good' ? 'accent' : ''}`}>
            {bmiInfo ? bmiInfo.label : `Height ${settings.height.toFixed(2)} m`}
          </span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">Average fast</span>
          <div className="metric-value">
            {stats.totalSessions > 0 ? stats.avgDuration.toFixed(1) : '--'}
            <span className="metric-unit">hrs</span>
          </div>
          <span className="metric-note">
            {stats.totalSessions > 0 ? `Longest ${stats.longestFast.toFixed(1)} hrs` : 'No sessions yet'}
          </span>
        </div>

        <div className="metric-tile">
          <span className="metric-label">40h+ ADF sessions</span>
          <div className="metric-value">
            {stats.adf40PlusCount}
            <span className="metric-unit">/ {stats.totalSessions}</span>
          </div>
          <span className="metric-note amber">
            {stats.totalHours > 0 ? `${stats.totalHours.toFixed(0)} total hrs fasted` : 'Built for 40h+ fasts'}
          </span>
        </div>
      </section>

      {/* Asymmetric Split: Weight Trajectory + Recent Sessions */}
      <section className="overview-split">
        <div className="surface">
          <div className="surface-header">
            <h2 className="surface-title">
              <TrendingDown size={18} />
              Weight trajectory
            </h2>
            {sessions.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => onNavigate('analytics')}>
                All charts
                <ArrowRight size={15} />
              </button>
            )}
          </div>

          {sessions.length > 0 ? (
            <WeightTrendChart
              sessions={sessions}
              theme={theme}
              targetWeight={settings.targetWeight}
            />
          ) : (
            <div className="empty-state">
              <div className="empty-state-title">No trend data yet</div>
              <p className="empty-state-desc">
                Once you log fasting sessions, your weight trajectory and target line appear here.
              </p>
            </div>
          )}
        </div>

        <div className="surface">
          <div className="surface-header">
            <h2 className="surface-title">
              <CalendarClock size={18} />
              Recent sessions
            </h2>
            {sessions.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => onNavigate('history')}>
                View log
                <ArrowRight size={15} />
              </button>
            )}
          </div>

          {recent.length > 0 ? (
            <div className="recent-list">
              {recent.map((s) => (
                <div key={s.id} className="recent-row">
                  <div className="recent-left">
                    <span className="recent-date">
                      {s.dateStart} ({s.day.slice(0, 3)})
                    </span>
                    <span className="recent-sub">
                      {s.timeStart} to {s.dateEnd} {s.timeEnd}
                    </span>
                  </div>
                  <div className="recent-right">
                    <span
                      className={`recent-duration ${s.duration >= 40 ? 'milestone' : ''}`}
                    >
                      {s.duration.toFixed(1)}h
                    </span>
                    <span className="recent-weight">{s.weight.toFixed(1)} kg</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-title">No sessions logged</div>
              <p className="empty-state-desc">
                Record your start and end times along with your post-fast weight.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
