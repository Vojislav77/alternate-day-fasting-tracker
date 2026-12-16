import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatDateDMY, parseDateDMY } from '../utils/fasting';

interface DatePickerModalProps {
  open: boolean;
  initialValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DOW_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  open,
  initialValue,
  onSelect,
  onClose,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!open) return;
    const iso = parseDateDMY(initialValue);
    if (iso) {
      const [y, m, d] = iso.split('-').map(Number);
      const parsed = new Date(y, m - 1, d);
      setViewDate(parsed);
      setSelectedDate(parsed);
    } else {
      const now = new Date();
      setViewDate(now);
      setSelectedDate(now);
    }
  }, [open, initialValue]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const today = new Date();

  const cells: { label: number; date: Date; otherMonth: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    cells.push({ label: d, date: new Date(year, month - 1, d), otherMonth: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ label: d, date: new Date(year, month, d), otherMonth: false });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ label: d, date: new Date(year, month + 1, d), otherMonth: true });
  }

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-label="Select date">
        <div className="modal-header">
          <span className="modal-title">Select date</span>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="calendar-nav">
          <button
            type="button"
            className="btn btn-icon"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="calendar-month">
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            className="btn btn-icon"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="calendar-grid">
          {DOW_LABELS.map((d) => (
            <div key={d} className="calendar-dow">
              {d}
            </div>
          ))}
          {cells.map((cell, idx) => {
            const selected = isSameDay(cell.date, selectedDate);
            const isToday = isSameDay(cell.date, today);
            return (
              <button
                key={idx}
                type="button"
                className={[
                  'calendar-day',
                  cell.otherMonth ? 'other' : '',
                  isToday ? 'today' : '',
                  selected ? 'selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  setSelectedDate(cell.date);
                  if (cell.otherMonth) {
                    setViewDate(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
                  }
                }}
              >
                {cell.label}
              </button>
            );
          })}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSelect(formatDateDMY(selectedDate));
              onClose();
            }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

interface TimePickerModalProps {
  open: boolean;
  initialValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

export const TimePickerModal: React.FC<TimePickerModalProps> = ({
  open,
  initialValue,
  onSelect,
  onClose,
}) => {
  const [hour, setHour] = useState<number>(18);
  const [minute, setMinute] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    if (initialValue && initialValue.includes(':')) {
      const [hStr, mStr] = initialValue.split(':');
      const h = parseInt(hStr, 10);
      const m = parseInt(mStr, 10);
      if (!isNaN(h) && h >= 0 && h <= 23) setHour(h);
      if (!isNaN(m) && m >= 0 && m <= 59) setMinute(Math.round(m / 5) * 5 % 60);
    } else {
      setHour(new Date().getHours());
      setMinute(0);
    }
  }, [open, initialValue]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-label="Select time">
        <div className="modal-header">
          <span className="modal-title">Select time (24h)</span>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="time-columns">
          <div className="time-col" aria-label="Hours">
            {HOURS.map((h) => (
              <button
                key={h}
                type="button"
                className={`time-opt ${h === hour ? 'selected' : ''}`}
                onClick={() => setHour(h)}
              >
                {String(h).padStart(2, '0')}
              </button>
            ))}
          </div>
          <span className="time-colon">:</span>
          <div className="time-col" aria-label="Minutes">
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                className={`time-opt ${m === minute ? 'selected' : ''}`}
                onClick={() => setMinute(m)}
              >
                {String(m).padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSelect(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
              onClose();
            }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
