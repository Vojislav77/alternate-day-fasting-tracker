import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Plus } from 'lucide-react';
import { FastingSession, GoalSettings } from '../types';
import {
  addHoursToDateTime,
  calculateBMI,
  calculateDuration,
  formatDateDMY,
  formatDateInputMask,
  formatTimeInputMask,
  getBmiCategory,
  getDayName,
  parseDateDMY,
} from '../utils/fasting';
import { DatePickerModal, TimePickerModal } from './DateTimePickers';

interface LogSessionViewProps {
  settings: GoalSettings;
  lastSession: FastingSession | null;
  onAddSession: (session: FastingSession) => void;
  onNotify: (text: string, tone: 'success' | 'info' | 'warning' | 'error') => void;
}

const DURATION_PRESETS = [36, 40, 44, 48];

export const LogSessionView: React.FC<LogSessionViewProps> = ({
  settings,
  lastSession,
  onAddSession,
  onNotify,
}) => {
  const [dateStart, setDateStart] = useState<string>(() => formatDateDMY(new Date()));
  const [timeStart, setTimeStart] = useState<string>('19:00');
  const [dateEnd, setDateEnd] = useState<string>(() => {
    const res = addHoursToDateTime(formatDateDMY(new Date()), '19:00', 40);
    return res ? res.dateEnd : '';
  });
  const [timeEnd, setTimeEnd] = useState<string>(() => {
    const res = addHoursToDateTime(formatDateDMY(new Date()), '19:00', 40);
    return res ? res.timeEnd : '11:00';
  });
  const [activePreset, setActivePreset] = useState<number | null>(40);
  const [weight, setWeight] = useState<string>(
    lastSession ? String(lastSession.weight) : String(settings.startWeight)
  );
  const [note, setNote] = useState<string>('');

  const [datePickerTarget, setDatePickerTarget] = useState<'start' | 'end' | null>(null);
  const [timePickerTarget, setTimePickerTarget] = useState<'start' | 'end' | null>(null);

  const previewDuration = useMemo(
    () => calculateDuration(dateStart, timeStart, dateEnd, timeEnd),
    [dateStart, timeStart, dateEnd, timeEnd]
  );

  const parsedWeight = parseFloat(weight);
  const validWeight = !isNaN(parsedWeight) && parsedWeight > 0 && parsedWeight <= 500;
  const previewBmi = validWeight ? calculateBMI(parsedWeight, settings.height) : null;
  const previewBmiCat = previewBmi ? getBmiCategory(parseFloat(previewBmi)) : null;

  const weightDelta =
    validWeight && lastSession
      ? parseFloat((parsedWeight - lastSession.weight).toFixed(1))
      : null;

  const startISO = parseDateDMY(dateStart);
  const previewDay = startISO ? getDayName(startISO) : '--';

  const applyPreset = (hours: number) => {
    const computed = addHoursToDateTime(dateStart, timeStart, hours);
    if (!computed) {
      onNotify('Enter a valid start date and time before applying a preset.', 'warning');
      return;
    }
    setDateEnd(computed.dateEnd);
    setTimeEnd(computed.timeEnd);
    setActivePreset(hours);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!dateStart || !timeStart || !dateEnd || !timeEnd || !weight) {
      onNotify('Please fill in start, end, and weight fields.', 'warning');
      return;
    }

    const isoStart = parseDateDMY(dateStart);
    const isoEnd = parseDateDMY(dateEnd);
    if (!isoStart || !isoEnd) {
      onNotify('Please enter dates in dd/mm/yyyy format.', 'warning');
      return;
    }

    if (!validWeight) {
      onNotify('Please enter a valid weight between 1 and 500 kg.', 'warning');
      return;
    }

    const duration = calculateDuration(dateStart, timeStart, dateEnd, timeEnd);
    if (duration === null) {
      onNotify('End date and time must be after start date and time.', 'warning');
      return;
    }

    const session: FastingSession = {
      id: Date.now(),
      dateStart,
      timeStart,
      dateEnd,
      timeEnd,
      day: getDayName(isoStart),
      duration,
      weight: parseFloat(parsedWeight.toFixed(1)),
      bmi: calculateBMI(parsedWeight, settings.height),
      note: note.trim() ? note.trim() : undefined,
    };

    onAddSession(session);
    setNote('');
  };

  return (
    <div className="workspace-inner">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Log fasting session</h1>
          <p className="page-subtitle">
            Record multi-day alternate-day fasts with calendar pickers or direct keyboard entry
          </p>
        </div>
      </div>

      <div className="log-grid">
        <form className="surface" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="dateStartInput">
                Date start
              </label>
              <div className="input-with-trigger">
                <input
                  id="dateStartInput"
                  type="text"
                  className="input-box"
                  placeholder="dd/mm/yyyy"
                  maxLength={10}
                  value={dateStart}
                  onChange={(e) => {
                    setDateStart(formatDateInputMask(e.target.value));
                    setActivePreset(null);
                  }}
                />
                <button
                  type="button"
                  className="picker-trigger"
                  onClick={() => setDatePickerTarget('start')}
                  title="Open calendar"
                  aria-label="Open start date calendar"
                >
                  <Calendar size={16} />
                </button>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="timeStartInput">
                Time start (24h)
              </label>
              <div className="input-with-trigger">
                <input
                  id="timeStartInput"
                  type="text"
                  className="input-box"
                  placeholder="HH:MM"
                  maxLength={5}
                  value={timeStart}
                  onChange={(e) => {
                    setTimeStart(formatTimeInputMask(e.target.value));
                    setActivePreset(null);
                  }}
                />
                <button
                  type="button"
                  className="picker-trigger"
                  onClick={() => setTimePickerTarget('start')}
                  title="Open time picker"
                  aria-label="Open start time picker"
                >
                  <Clock size={16} />
                </button>
              </div>
            </div>

            <div className="form-field full">
              <div className="preset-row">
                <span className="preset-label">Auto-calculate end time from start</span>
                <div className="segmented" role="group" aria-label="Duration presets">
                  {DURATION_PRESETS.map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      className={`segmented-item ${activePreset === hrs ? 'active' : ''}`}
                      onClick={() => applyPreset(hrs)}
                    >
                      +{hrs}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="dateEndInput">
                Date end
              </label>
              <div className="input-with-trigger">
                <input
                  id="dateEndInput"
                  type="text"
                  className="input-box"
                  placeholder="dd/mm/yyyy"
                  maxLength={10}
                  value={dateEnd}
                  onChange={(e) => {
                    setDateEnd(formatDateInputMask(e.target.value));
                    setActivePreset(null);
                  }}
                />
                <button
                  type="button"
                  className="picker-trigger"
                  onClick={() => setDatePickerTarget('end')}
                  title="Open calendar"
                  aria-label="Open end date calendar"
                >
                  <Calendar size={16} />
                </button>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="timeEndInput">
                Time end (24h)
              </label>
              <div className="input-with-trigger">
                <input
                  id="timeEndInput"
                  type="text"
                  className="input-box"
                  placeholder="HH:MM"
                  maxLength={5}
                  value={timeEnd}
                  onChange={(e) => {
                    setTimeEnd(formatTimeInputMask(e.target.value));
                    setActivePreset(null);
                  }}
                />
                <button
                  type="button"
                  className="picker-trigger"
                  onClick={() => setTimePickerTarget('end')}
                  title="Open time picker"
                  aria-label="Open end time picker"
                >
                  <Clock size={16} />
                </button>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="weightInput">
                End weight (kg)
              </label>
              <input
                id="weightInput"
                type="number"
                step="0.1"
                min="20"
                max="500"
                className="input-box"
                placeholder="e.g. 76.4"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="noteInput">
                Session note (optional)
              </label>
              <input
                id="noteInput"
                type="text"
                maxLength={120}
                className="input-box"
                placeholder="Energy, electrolytes, sleep..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              Add session
            </button>
          </div>
        </form>

        {/* Live Calculation Preview */}
        <aside className="surface preview-stack" aria-label="Session preview">
          <div>
            <div className="metric-label">Calculated duration</div>
            <div
              className={`preview-hero-num ${
                previewDuration !== null && previewDuration >= 40 ? 'milestone' : ''
              }`}
            >
              {previewDuration !== null ? `${previewDuration.toFixed(1)} hrs` : '--'}
            </div>
            <div className="metric-note" style={{ marginTop: 4 }}>
              {previewDuration === null
                ? 'Set valid start and end times'
                : previewDuration >= 40
                  ? 'Extended 40h+ alternate-day fast'
                  : 'Standard fasting session'}
            </div>
          </div>

          <div className="preview-kv-list">
            <div className="preview-kv">
              <span>Start day</span>
              <strong>{previewDay}</strong>
            </div>
            <div className="preview-kv">
              <span>Projected BMI</span>
              <strong>
                {previewBmi ? `${previewBmi} (${previewBmiCat?.label})` : '--'}
              </strong>
            </div>
            <div className="preview-kv">
              <span>Change vs last</span>
              <strong>
                {weightDelta !== null
                  ? `${weightDelta > 0 ? '+' : ''}${weightDelta.toFixed(1)} kg`
                  : '--'}
              </strong>
            </div>
            <div className="preview-kv">
              <span>Height reference</span>
              <strong>{settings.height.toFixed(2)} m</strong>
            </div>
          </div>
        </aside>
      </div>

      <DatePickerModal
        open={datePickerTarget !== null}
        initialValue={datePickerTarget === 'end' ? dateEnd : dateStart}
        onSelect={(val) => {
          if (datePickerTarget === 'start') {
            setDateStart(val);
            setActivePreset(null);
          } else if (datePickerTarget === 'end') {
            setDateEnd(val);
            setActivePreset(null);
          }
        }}
        onClose={() => setDatePickerTarget(null)}
      />

      <TimePickerModal
        open={timePickerTarget !== null}
        initialValue={timePickerTarget === 'end' ? timeEnd : timeStart}
        onSelect={(val) => {
          if (timePickerTarget === 'start') {
            setTimeStart(val);
            setActivePreset(null);
          } else if (timePickerTarget === 'end') {
            setTimeEnd(val);
            setActivePreset(null);
          }
        }}
        onClose={() => setTimePickerTarget(null)}
      />
    </div>
  );
};
