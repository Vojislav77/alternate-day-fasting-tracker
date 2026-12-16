import { FastingSession, GoalSettings } from '../types';

export function calculateBMI(weight: number, height: number): string {
  if (!(weight > 0) || !(height > 0)) return '0.0';
  return (weight / (height * height)).toFixed(1);
}

export function getBmiCategory(bmiVal: number): { label: string; tone: 'good' | 'warn' | 'neutral' } {
  if (!isFinite(bmiVal) || bmiVal <= 0) return { label: '—', tone: 'neutral' };
  if (bmiVal < 18.5) return { label: 'Underweight', tone: 'warn' };
  if (bmiVal < 25) return { label: 'Healthy range', tone: 'good' };
  if (bmiVal < 30) return { label: 'Overweight', tone: 'warn' };
  return { label: 'Obese range', tone: 'warn' };
}

export function parseDateDMY(dateStr: string): string | null {
  const parts = dateStr.trim().split('/');
  if (parts.length !== 3) return null;
  const [dd, mm, yyyy] = parts;
  if (dd.length !== 2 || mm.length !== 2 || yyyy.length !== 4) return null;
  const d = Number(dd);
  const m = Number(mm);
  const y = Number(yyyy);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return null;
  const check = new Date(y, m - 1, d);
  if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
    return null;
  }
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDateDMY(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatTimeHM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

export function isValidTimeHM(timeStr: string): boolean {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
  return Boolean(match);
}

export function calculateDuration(
  dateStartDMY: string,
  timeStart: string,
  dateEndDMY: string,
  timeEnd: string
): number | null {
  const startISO = parseDateDMY(dateStartDMY);
  const endISO = parseDateDMY(dateEndDMY);
  if (!startISO || !endISO || !isValidTimeHM(timeStart) || !isValidTimeHM(timeEnd)) {
    return null;
  }
  const start = new Date(`${startISO}T${timeStart}:00`);
  const end = new Date(`${endISO}T${timeEnd}:00`);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  if (hours <= 0) return null;
  return parseFloat(hours.toFixed(1));
}

export function addHoursToDateTime(
  dateStartDMY: string,
  timeStart: string,
  hoursToAdd: number
): { dateEnd: string; timeEnd: string } | null {
  const startISO = parseDateDMY(dateStartDMY);
  if (!startISO || !isValidTimeHM(timeStart)) return null;
  const start = new Date(`${startISO}T${timeStart}:00`);
  if (isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + hoursToAdd * 60 * 60 * 1000);
  return {
    dateEnd: formatDateDMY(end),
    timeEnd: formatTimeHM(end),
  };
}

export function getDayName(dateISO: string): string {
  const date = new Date(`${dateISO}T00:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function sortSessions(sessions: FastingSession[]): FastingSession[] {
  return [...sessions].sort((a, b) => {
    const aISO = parseDateDMY(a.dateStart) || '1970-01-01';
    const bISO = parseDateDMY(b.dateStart) || '1970-01-01';
    return (
      new Date(`${aISO}T${a.timeStart || '00:00'}:00`).getTime() -
      new Date(`${bISO}T${b.timeStart || '00:00'}:00`).getTime()
    );
  });
}

export function formatDateInputMask(raw: string): string {
  const val = raw.replace(/\D/g, '').slice(0, 8);
  if (val.length >= 5) {
    return `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4, 8)}`;
  }
  if (val.length >= 3) {
    return `${val.slice(0, 2)}/${val.slice(2)}`;
  }
  return val;
}

export function formatTimeInputMask(raw: string): string {
  const val = raw.replace(/\D/g, '').slice(0, 4);
  if (val.length >= 3) {
    return `${val.slice(0, 2)}:${val.slice(2, 4)}`;
  }
  return val;
}

export function computeProgressStats(sessions: FastingSession[], settings: GoalSettings) {
  const latest = sessions.length > 0 ? sessions[sessions.length - 1] : null;
  const currentWeight = latest ? latest.weight : null;
  const currentBmi = latest ? parseFloat(latest.bmi) : null;
  const totalLossGoal = settings.startWeight - settings.targetWeight;

  let progressPct = 0;
  let remainingKg: number | null = null;
  let lostSoFarKg: number | null = null;

  if (currentWeight !== null) {
    lostSoFarKg = parseFloat((settings.startWeight - currentWeight).toFixed(1));
    remainingKg = parseFloat((currentWeight - settings.targetWeight).toFixed(1));
    if (totalLossGoal !== 0 && isFinite(totalLossGoal)) {
      const rawPct = ((settings.startWeight - currentWeight) / totalLossGoal) * 100;
      progressPct = parseFloat(Math.max(0, Math.min(100, rawPct)).toFixed(1));
    }
  }

  const totalHours = parseFloat(
    sessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0).toFixed(1)
  );
  const avgDuration =
    sessions.length > 0 ? parseFloat((totalHours / sessions.length).toFixed(1)) : 0;
  const longestFast =
    sessions.length > 0 ? Math.max(...sessions.map((s) => Number(s.duration) || 0)) : 0;
  const adf40PlusCount = sessions.filter((s) => Number(s.duration) >= 40).length;

  return {
    currentWeight,
    currentBmi,
    progressPct,
    remainingKg,
    lostSoFarKg,
    totalHours,
    avgDuration,
    longestFast,
    adf40PlusCount,
    totalSessions: sessions.length,
  };
}
