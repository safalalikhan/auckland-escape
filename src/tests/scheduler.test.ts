import { describe, expect, it } from 'vitest';
import { activities, dates } from '../data/trip';
import type { Activity, Commitment, PlannerState } from '../types';
import {
  changeCommitment,
  initialState,
  mergeIntervals,
  validateCommitment,
} from '../services/availability';
import { generatePlan, selected } from '../services/scheduler';
import { instant } from '../services/time';
function ready(): PlannerState {
  const state = initialState();
  for (const d of dates) state.days[d] = { mode: 'available', confirmed: true };
  state.preferences.base = 'cbd';
  state.preferences.buffer = 15;
  return state;
}
function activity(overrides: Partial<Activity> = {}): Activity {
  return {
    ...activities[0],
    verification: 'unverified',
    id: 'test',
    date: dates[1],
    name: 'Test walk',
    start: dates[1] + 'T16:30',
    end: dates[1] + 'T17:45',
    region: 'mercer',
    location: 'Mercer Bay Loop',
    partial: false,
    ...overrides,
  };
}
function busy(
  state: PlannerState,
  start: string,
  end: string,
  location: Commitment['location'] = 'cbd'
) {
  const c = { id: String(state.commitments.length), start, end, location, label: '' };
  state.commitments.push(c);
  for (const d of dates)
    if (instant(d + 'T00:00') < instant(end) && instant(d + 'T23:59') >= instant(start))
      state.days[d] = { mode: 'custom', confirmed: true };
  return state;
}
describe('completion and interval validation', () => {
  it('blocks any missing day, even when no activity uses that date', () => {
    const s = ready();
    s.days[dates[4]].confirmed = false;
    expect(() => generatePlan(s, [activity()])).toThrow(/all five/);
  });
  it('blocks confirmed but unreviewed days', () => {
    const s = ready();
    s.days[dates[2]].mode = 'unreviewed';
    expect(() => generatePlan(s)).toThrow();
  });
  it('rejects reversed, invalid and out-of-trip commitments', () => {
    for (const [start, end] of [
      [dates[1] + 'T17:00', dates[1] + 'T09:00'],
      [dates[1] + 'T25:00', dates[1] + 'T26:00'],
      ['2026-12-28T00:00', '2026-12-28T01:00'],
    ])
      expect(validateCommitment({ id: 'a', start, end, label: '', location: '' })).toBeTruthy();
  });
  it('merges overlapping periods and handles conflicting locations conservatively', () => {
    expect(
      mergeIntervals([
        { start: 1, end: 4, location: 'cbd' },
        { start: 3, end: 6, location: 'piha' },
        { start: 8, end: 9, location: 'cbd' },
      ])
    ).toEqual([
      { start: 1, end: 6, location: '' },
      { start: 8, end: 9, location: 'cbd' },
    ]);
  });
  it('reopens both dates after an overnight edit without deleting other shifts', () => {
    const s = ready();
    const c = {
      id: 'night',
      start: dates[1] + 'T22:00',
      end: dates[2] + 'T06:00',
      location: '' as const,
      label: '',
    };
    const next = changeCommitment(s, c);
    expect(next.days[dates[1]].confirmed).toBe(false);
    expect(next.days[dates[2]].confirmed).toBe(false);
    expect(next.days[dates[0]].confirmed).toBe(true);
  });
});
describe('group attendance', () => {
  it('is deterministic and never changes fixed group times', () => {
    const s = ready();
    const a = activity();
    const p = generatePlan(s, [a]);
    expect(p).toEqual(generatePlan(s, [a]));
    expect(p.items[0].start).toBe(instant(a.start));
    expect(p.items[0].warnings.join(' ')).toMatch(/unverified/);
  });
  it('includes available activities but excludes an unavailable whole day', () => {
    const s = ready();
    expect(selected(generatePlan(s, [activity()]).items[0])).toBe(true);
    s.days[dates[1]] = { mode: 'unavailable', confirmed: true };
    expect(generatePlan(s, [activity()]).items[0].status).toBe('busy');
  });
  it('supports multiple busy periods with a free window between', () => {
    const s = busy(
      busy(ready(), dates[1] + 'T09:00', dates[1] + 'T14:00'),
      dates[1] + 'T19:00',
      dates[1] + 'T21:00'
    );
    const a = activity({
      region: 'cbd',
      location: 'CBD',
      start: dates[1] + 'T15:00',
      end: dates[1] + 'T18:00',
    });
    expect(selected(generatePlan(s, [a]).items[0])).toBe(true);
  });
  it('excludes a hike if travel after work arrives too late', () => {
    const s = busy(ready(), dates[1] + 'T09:00', dates[1] + 'T15:30');
    expect(generatePlan(s, [activity()]).items[0].status).toBe('travel');
  });
  it('marks a 3pm CBD departure for a 4:30pm Mercer walk as tight', () => {
    const s = busy(ready(), dates[1] + 'T09:00', dates[1] + 'T15:00');
    const p = generatePlan(s, [activity()]);
    expect(p.items[0].status).toBe('tight');
    expect(p.items[0].travelMinutes).toBe(75);
  });
  it('reserves outbound travel to the next commitment', () => {
    const s = busy(ready(), dates[1] + 'T18:00', dates[1] + 'T20:00', 'cbd');
    expect(generatePlan(s, [activity()]).items[0].status).toBe('travel');
  });
  it('never partially joins hikes, but permits a useful beach visit', () => {
    const s = busy(ready(), dates[1] + 'T09:00', dates[1] + 'T17:00');
    const a = activity({
      start: dates[1] + 'T18:00',
      end: dates[1] + 'T21:00',
      region: 'piha',
      partial: true,
    });
    const result = generatePlan(s, [a]).items[0];
    expect(result.status).toBe('partial');
    expect(result.start).toBe(instant(dates[1] + 'T18:15'));
    expect(generatePlan(s, [{ ...a, partial: false }]).items[0].status).toBe('travel');
  });
  it('does not create overlapping selected visits or transfers', () => {
    const a = activity(),
      b = activity({ id: 'b', start: dates[1] + 'T17:00', end: dates[1] + 'T18:00' });
    const p = generatePlan(ready(), [a, b]);
    expect(p.items.filter(selected)).toHaveLength(1);
  });
  it('allows adjacent meal and activity at the identical meeting location', () => {
    const a = activity({
      region: 'mission',
      location: 'Mission Bay Beach',
      start: dates[1] + 'T06:00',
      end: dates[1] + 'T06:30',
    });
    const b = activity({
      id: 'breakfast',
      region: 'mission',
      location: 'Mission Bay Beach',
      start: dates[1] + 'T06:30',
      end: dates[1] + 'T07:00',
    });
    expect(generatePlan(ready(), [a, b]).items.filter(selected)).toHaveLength(2);
  });
  it('does not claim feasibility for unverified public transport', () => {
    const s = ready();
    s.preferences.transport = 'public';
    expect(generatePlan(s, [activity()]).items[0].status).toBe('unconfirmed');
  });
  it('warns and reserves conservative travel for unknown starting locations', () => {
    const s = ready();
    s.preferences.base = '';
    const result = generatePlan(s, [activity()]).items[0];
    expect(result.travelMinutes).toBe(105);
    expect(result.warnings.join(' ')).toMatch(/Location unknown/);
  });
  it('handles overnight activities and next-day commitments', () => {
    const a = activity({ start: dates[1] + 'T23:00', end: dates[2] + 'T01:00', region: 'cbd' });
    expect(selected(generatePlan(ready(), [a]).items[0])).toBe(true);
    const s = busy(ready(), dates[2] + 'T00:30', dates[2] + 'T02:00');
    expect(generatePlan(s, [a]).items[0].status).toBe('busy');
  });
  it('honours overnight shifts and preference exclusions', () => {
    const s = busy(ready(), dates[1] + 'T22:00', dates[2] + 'T07:00');
    const a = activity({ date: dates[2], start: dates[2] + 'T06:00', end: dates[2] + 'T07:00' });
    expect(generatePlan(s, [a]).items[0].status).toBe('busy');
    const p = ready();
    p.preferences.early = false;
    expect(generatePlan(p, [a]).items[0].status).toBe('preference');
  });
  it('counts return travel only after the last stop before a commitment', () => {
    const s = busy(ready(), dates[1] + 'T20:00', dates[1] + 'T21:00', 'cbd');
    const a = activity({
      region: 'piha',
      location: 'Piha',
      start: dates[1] + 'T14:00',
      end: dates[1] + 'T15:00',
    });
    const b = { ...a, id: 'b', start: dates[1] + 'T16:00', end: dates[1] + 'T17:00' };
    const p = generatePlan(s, [a, b]);
    expect(p.items[0].outboundMinutes).toBe(0);
    expect(p.items[1].outboundMinutes).toBe(75);
    expect(p.travelMinutes).toBe(150);
  });
  it('reserves travel to a commitment just after midnight', () => {
    const s = busy(ready(), dates[2] + 'T00:15', dates[2] + 'T02:00', 'cbd');
    const a = activity({ start: dates[1] + 'T22:00', end: dates[1] + 'T23:45' });
    expect(generatePlan(s, [a]).items[0].status).toBe('travel');
  });
  it('respects noon departure on the last day', () => {
    const a = activity({ date: dates[4], start: dates[4] + 'T11:30', end: dates[4] + 'T13:00' });
    expect(selected(generatePlan(ready(), [a]).items[0])).toBe(false);
  });
});
