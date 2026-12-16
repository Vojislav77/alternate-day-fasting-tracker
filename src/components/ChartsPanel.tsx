import React, { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { FastingSession, ThemeMode } from '../types';

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  LineController,
  BarController,
  Filler,
  Tooltip,
  Legend
);

interface ChartProps {
  sessions: FastingSession[];
  theme: ThemeMode;
  targetWeight?: number;
  tall?: boolean;
}

function getPalette(theme: ThemeMode) {
  if (theme === 'dark') {
    return {
      text: '#9aa8a1',
      grid: 'rgba(235, 245, 240, 0.08)',
      tooltipBg: '#1c201e',
      tooltipBorder: 'rgba(235, 245, 240, 0.16)',
      tooltipTitle: '#eef2f0',
      tooltipBody: '#b4bfb9',
      emerald: '#34b38b',
      emeraldFill: 'rgba(52, 179, 139, 0.16)',
      teal: '#52b8c9',
      tealFill: 'rgba(82, 184, 201, 0.15)',
      amber: '#e8a838',
      amberFill: 'rgba(232, 168, 56, 0.78)',
      emeraldBar: 'rgba(52, 179, 139, 0.72)',
      targetLine: 'rgba(232, 168, 56, 0.72)',
    };
  }
  return {
    text: '#5c6862',
    grid: 'rgba(24, 32, 28, 0.07)',
    tooltipBg: '#ffffff',
    tooltipBorder: 'rgba(24, 32, 28, 0.14)',
    tooltipTitle: '#181e1b',
    tooltipBody: '#4e5954',
    emerald: '#11785b',
    emeraldFill: 'rgba(17, 120, 91, 0.12)',
    teal: '#1f7a8c',
    tealFill: 'rgba(31, 122, 140, 0.11)',
    amber: '#c27803',
    amberFill: 'rgba(194, 120, 3, 0.78)',
    emeraldBar: 'rgba(17, 120, 91, 0.72)',
    targetLine: 'rgba(194, 120, 3, 0.65)',
  };
}

function formatShortLabel(s: FastingSession): string {
  const parts = s.dateStart.split('/');
  if (parts.length === 3) {
    return `${parts[0]}/${parts[1]} ${s.timeStart}`;
  }
  return `${s.dateStart} ${s.timeStart}`;
}

export const WeightTrendChart: React.FC<ChartProps> = ({
  sessions,
  theme,
  targetWeight,
  tall,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sessions.length === 0) return;

    const p = getPalette(theme);
    const labels = sessions.map(formatShortLabel);
    const weights = sessions.map((s) => s.weight);

    const datasets: Chart['data']['datasets'] = [
      {
        label: 'Weight (kg)',
        data: weights,
        borderColor: p.emerald,
        backgroundColor: p.emeraldFill,
        borderWidth: 2.2,
        pointRadius: 3.5,
        pointHoverRadius: 5.5,
        pointBackgroundColor: p.emerald,
        tension: 0.28,
        fill: true,
      },
    ];

    if (typeof targetWeight === 'number' && targetWeight > 0) {
      datasets.push({
        label: `Target (${targetWeight} kg)`,
        data: labels.map(() => targetWeight),
        borderColor: p.targetLine,
        borderWidth: 1.5,
        borderDash: [6, 5],
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
      });
    }

    chartRef.current?.destroy();
    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              color: p.text,
              boxWidth: 12,
              boxHeight: 12,
              usePointStyle: true,
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: p.tooltipBg,
            borderColor: p.tooltipBorder,
            borderWidth: 1,
            titleColor: p.tooltipTitle,
            bodyColor: p.tooltipBody,
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: p.text,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 7,
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: false,
            grid: { color: p.grid },
            ticks: { color: p.text, font: { size: 11 } },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [sessions, theme, targetWeight]);

  return (
    <div className={`chart-wrap ${tall ? 'chart-wrap-tall' : ''}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};

export const BmiTrendChart: React.FC<ChartProps> = ({ sessions, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sessions.length === 0) return;

    const p = getPalette(theme);
    const labels = sessions.map(formatShortLabel);
    const bmis = sessions.map((s) => parseFloat(s.bmi));

    chartRef.current?.destroy();
    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'BMI',
            data: bmis,
            borderColor: p.teal,
            backgroundColor: p.tealFill,
            borderWidth: 2.2,
            pointRadius: 3.5,
            pointHoverRadius: 5.5,
            pointBackgroundColor: p.teal,
            tension: 0.28,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              color: p.text,
              boxWidth: 12,
              usePointStyle: true,
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: p.tooltipBg,
            borderColor: p.tooltipBorder,
            borderWidth: 1,
            titleColor: p.tooltipTitle,
            bodyColor: p.tooltipBody,
            padding: 10,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: p.text,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6,
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: false,
            grid: { color: p.grid },
            ticks: { color: p.text, font: { size: 11 } },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [sessions, theme]);

  return (
    <div className="chart-wrap">
      <canvas ref={canvasRef} />
    </div>
  );
};

export const DurationBarChart: React.FC<ChartProps> = ({ sessions, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sessions.length === 0) return;

    const p = getPalette(theme);
    const labels = sessions.map(formatShortLabel);
    const durations = sessions.map((s) => s.duration);
    const barColors = durations.map((d) => (d >= 40 ? p.amberFill : p.emeraldBar));

    chartRef.current?.destroy();
    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Duration (hrs, amber = 40h+)',
            data: durations,
            backgroundColor: barColors,
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 260 },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              color: p.text,
              boxWidth: 12,
              usePointStyle: true,
              font: { size: 12 },
            },
          },
          tooltip: {
            backgroundColor: p.tooltipBg,
            borderColor: p.tooltipBorder,
            borderWidth: 1,
            titleColor: p.tooltipTitle,
            bodyColor: p.tooltipBody,
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y} hrs`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: p.text,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6,
              font: { size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: p.grid },
            ticks: { color: p.text, font: { size: 11 } },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [sessions, theme]);

  return (
    <div className="chart-wrap">
      <canvas ref={canvasRef} />
    </div>
  );
};
