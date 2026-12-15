import { useState } from 'react';
import { Check, Plus, Trash2, Pencil, CheckCircle2 } from 'lucide-react';
import { dates, days, regions } from '../data/trip';
import type { Commitment, DateKey, PlannerState, Region } from '../types';
import {
  changeCommitment,
  touchedDates,
  validateCommitment,
  validateState,
} from '../services/availability';
import { instant, nextDate, shortDate, timeLabel } from '../services/time';
import { DayTabs } from './Itinerary';
export function LocationSelect({
  value,
  onChange,
  label = 'Location (optional)',
}: {
  value: Region | '';
  onChange: (value: Region | '') => void;
  label?: string;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as Region | '')}>
        <option value="">Not sure yet</option>
        {Object.entries(regions).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Availability({
  state,
  onChange,
  onGenerate,
}: {
  state: PlannerState;
  onChange: (state: PlannerState) => void;
  onGenerate: () => void;
}) {
  const [date, setDate] = useState<DateKey>(dates[0]);
  const [editing, setEditing] = useState<Commitment | null>(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const day = state.days[date],
    completed = dates.filter((d) => state.days[d].confirmed);
  const commitments = state.commitments
    .filter((c) => touchedDates(c).includes(date))
    .sort((a, b) => a.start.localeCompare(b.start));
  const ready = completed.length === 5 && !validateState(state);
  const update = (next: PlannerState) => {
    onChange(next);
    setMessage('');
    setError('');
  };
  function mode(value: 'available' | 'unavailable' | 'custom') {
    if (value === 'available' && commitments.length) {
      setError('Remove the commitments listed below before marking this whole day available.');
      return;
    }
    update({ ...state, days: { ...state.days, [date]: { mode: value, confirmed: false } } });
  }
  function saveCommitment() {
    if (!editing) return;
    const error = validateCommitment(editing);
    if (error) {
      setError(error);
      return;
    }
    update(changeCommitment(state, editing));
    setEditing(null);
  }
  function complete() {
    if (editing) {
      setError('Save or cancel the open commitment first.');
      return;
    }
    if (day.mode === 'unreviewed') {
      setError('Choose how your day looks before completing it.');
      return;
    }
    if (day.mode === 'custom' && !commitments.length) {
      setError('Add a commitment or choose fully available.');
      return;
    }
    const next = { ...state, days: { ...state.days, [date]: { ...day, confirmed: true } } };
    const error = validateState(next, false);
    if (error) {
      setError(error);
      return;
    }
    update(next);
    setMessage(`${shortDate(date)} completed.`);
    const nextDay = dates.find((d) => !next.days[d].confirmed);
    if (nextDay) setDate(nextDay);
  }
  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your availability</p>
          <h2>Add your daily commitments.</h2>
        </div>
        <p>
          Add every shift or commitment.
          <br />
          We’ll find where you can join the group.
        </p>
      </div>
      <div className="availability-layout">
        <div className="availability-main">
          <div className="progress-header">
            <span>
              <strong>{completed.length} of 5</strong> days reviewed
            </span>
            <span>23-27 December 2026</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${completed.length * 20}%` }} />
          </div>
          <DayTabs
            value={date}
            onChange={(d) => {
              if (editing) {
                setError('Save or cancel your open commitment before changing days.');
                return;
              }
              setDate(d);
              setError('');
              setMessage('');
            }}
            completed={completed}
          />
          <div className="availability-editor">
            <p className="eyebrow">
              {days.find((d) => d.date === date)?.weekday} · {shortDate(date)}
            </p>
            <h2>What does your day look like?</h2>
            <p>Add every busy period, or mark the day free. All times are Auckland time.</p>
            <div className="day-modes">
              {(
                [
                  ['available', 'Fully available'],
                  ['custom', 'I have commitments'],
                  ['unavailable', 'Unavailable all day'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={day.mode === value}
                  className={day.mode === value ? 'selected' : ''}
                  onClick={() => mode(value)}
                >
                  <span className="radio-mark">{day.mode === value && <Check size={12} />}</span>
                  {label}
                </button>
              ))}
            </div>
            <div className="daily-visual" aria-label={`Busy periods for ${shortDate(date)}`}>
              <div className="hours">
                <span>12 am</span>
                <span>6 am</span>
                <span>12 pm</span>
                <span>6 pm</span>
                <span>12 am</span>
              </div>
              <div className={`day-bar ${day.mode === 'unavailable' ? 'all-busy' : ''}`}>
                {day.mode !== 'unavailable' &&
                  commitments.map((c) => {
                    const start = Math.max(0, instant(c.start) - instant(date + 'T00:00'));
                    const end = Math.min(1440, instant(c.end) - instant(date + 'T00:00'));
                    return (
                      <span
                        key={c.id}
                        style={{ left: `${start / 14.4}%`, width: `${(end - start) / 14.4}%` }}
                        title={`${timeLabel(c.start)}-${timeLabel(c.end)}`}
                      />
                    );
                  })}
              </div>
              <div className="legend">
                <span>
                  <i />
                  Free time
                </span>
                <span>
                  <i />
                  Busy
                </span>
                <span>{day.confirmed ? 'Reviewed' : 'Not yet reviewed'}</span>
              </div>
            </div>
            <div className="commitment-heading">
              <h3>
                Your commitments <span>({commitments.length})</span>
              </h3>
              <button
                className="text-link"
                disabled={!!editing}
                onClick={() => {
                  setEditing({
                    id: crypto.randomUUID(),
                    start: `${date}T09:00`,
                    end: `${date}T17:00`,
                    location: '',
                    label: '',
                  });
                  setError('');
                }}
              >
                <Plus size={16} />
                Add commitment
              </button>
            </div>
            {!commitments.length && !editing && (
              <div className="empty-commitments">
                <p>No commitments added for this date.</p>
                <span>Have more than one shift? Add each one separately.</span>
              </div>
            )}
            {commitments.map((c) => (
              <div className="commitment" key={c.id}>
                <div>
                  <strong>{c.label || 'Busy period'}</strong>
                  <p>
                    {shortDate(c.start.slice(0, 10))} · {timeLabel(c.start)}-
                    {c.end.slice(0, 10) !== c.start.slice(0, 10)
                      ? shortDate(c.end.slice(0, 10)) + ' · '
                      : ''}
                    {timeLabel(c.end)}
                  </p>
                  <span>{c.location ? regions[c.location] : 'Location not specified'}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    className="icon-button"
                    disabled={!!editing}
                    aria-label={`Edit ${c.label || 'busy period'} at ${timeLabel(c.start)}`}
                    onClick={() => {
                      setEditing({ ...c });
                      setError('');
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    disabled={!!editing}
                    aria-label={`Delete ${c.label || 'busy period'} at ${timeLabel(c.start)}`}
                    onClick={() => update(changeCommitment(state, c, true))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {editing && (
              <form
                className="commitment-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveCommitment();
                }}
              >
                <h3>
                  {state.commitments.some((c) => c.id === editing.id)
                    ? 'Edit commitment'
                    : 'Add a commitment'}
                </h3>
                <label>
                  Label (optional)
                  <input
                    autoFocus
                    maxLength={80}
                    placeholder="Work, family plans, or just busy"
                    value={editing.label}
                    onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  />
                </label>
                <div className="form-grid">
                  <label>
                    Start date
                    <select
                      value={editing.start.slice(0, 10)}
                      onChange={(e) =>
                        setEditing({ ...editing, start: e.target.value + editing.start.slice(10) })
                      }
                    >
                      {dates.map((d) => (
                        <option key={d} value={d}>
                          {shortDate(d)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Start time
                    <input
                      required
                      type="time"
                      value={editing.start.slice(11)}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          start: editing.start.slice(0, 11) + e.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    End date
                    <select
                      value={editing.end.slice(0, 10)}
                      onChange={(e) =>
                        setEditing({ ...editing, end: e.target.value + editing.end.slice(10) })
                      }
                    >
                      {[...dates, nextDate(dates[4])].map((d) => (
                        <option key={d} value={d}>
                          {shortDate(d)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    End time
                    <input
                      required
                      type="time"
                      value={editing.end.slice(11)}
                      onChange={(e) =>
                        setEditing({ ...editing, end: editing.end.slice(0, 11) + e.target.value })
                      }
                    />
                  </label>
                </div>
                <LocationSelect
                  value={editing.location}
                  onChange={(location) => setEditing({ ...editing, location })}
                />
                <p className="form-hint">
                  For overnight shifts, choose the next end date. We’ll account for travel to and
                  from this location.
                </p>
                <div className="button-row">
                  <button className="button" type="submit">
                    Save commitment
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => {
                      setEditing(null);
                      setError('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="success-message" role="status">
                {message}
              </p>
            )}
            <div className="complete-day">
              <span>
                {day.confirmed ? (
                  <>
                    <CheckCircle2 size={17} /> Day reviewed
                  </>
                ) : (
                  'Review this date, even if you’re free all day.'
                )}
              </span>
              <button className="button" disabled={!!editing} onClick={complete}>
                {day.confirmed ? 'Keep day completed' : 'Save & complete day'}
              </button>
            </div>
          </div>
        </div>
        <div className="generate-panel">
          <p>Starting from New Lynn. Early starts and late finishes are fine; the group route includes meals and rest.</p>
          <label>Travel for this plan
            <select value={state.preferences.transport} onChange={e=>update({...state,preferences:{...state.preferences,transport:e.target.value as 'car'|'public'}})}>
              <option value="car">Car / arranged shared ride</option>
              <option value="public">Public transport ,  check routes separately</option>
            </select>
          </label>
          <p>{ready ? 'All five days reviewed. See what you can attend.' : `Review ${5-completed.length} remaining ${5-completed.length===1?'day':'days'} before planning.`}</p>
          <button className="button" disabled={!ready || !!editing} onClick={onGenerate}>Plan</button>
          <p className="form-hint">Saved on this browser only. Your commitments are not shared.</p>
        </div>
      </div>
    </section>
  );
}
