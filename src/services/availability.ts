import { GROUP_PREFERENCES } from './travel';
import { dates, regions } from '../data/trip';
import type { Commitment, DateKey, Interval, PlannerState } from '../types';
import { instant, nextDate, overlaps } from './time';
export const initialState = (): PlannerState => ({
  days: Object.fromEntries(
    dates.map((d) => [d, { mode: 'unreviewed', confirmed: false }])
  ) as PlannerState['days'],
  commitments: [],
  preferences: { ...GROUP_PREFERENCES },
});
export function validateCommitment(c: Commitment): string | null {
  try {
    if (!c.id || c.label.length > 80 || (c.location && !Object.hasOwn(regions, c.location)))
      return 'Please check this commitment’s details.';
    const start = instant(c.start),
      end = instant(c.end);
    if (end <= start)
      return 'End must be after start. For an overnight shift, choose the following end date.';
    if (start < instant('2026-12-23T00:00') || end > instant('2026-12-28T00:00'))
      return 'Keep commitments within 23-27 December (ending by midnight).';
    return null;
  } catch {
    return 'Enter a valid start and end date and time.';
  }
}
export function touchedDates(c: Commitment): DateKey[] {
  return dates.filter((d) =>
    overlaps(
      { start: instant(c.start), end: instant(c.end) },
      { start: instant(`${d}T00:00`), end: instant(`${nextDate(d)}T00:00`) }
    )
  );
}
export function mergeIntervals(input: Interval[]): Interval[] {
  const merged: Interval[] = [];
  for (const item of [...input].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && item.start <= last.end) {
      last.end = Math.max(last.end, item.end);
      if (last.location !== item.location) last.location = '';
    } else merged.push({ ...item });
  }
  return merged;
}
export function busyIntervals(state: PlannerState): Interval[] {
  return mergeIntervals([
    ...state.commitments.map((c) => ({
      start: instant(c.start),
      end: instant(c.end),
      location: c.location,
    })),
    ...dates
      .filter((d) => state.days[d].mode === 'unavailable')
      .map((d) => ({
        start: instant(`${d}T00:00`),
        end: instant(`${nextDate(d)}T00:00`),
        location: '' as const,
      })),
  ]);
}
export function validateState(state: PlannerState, requireComplete = true): string | null {
  for (const c of state.commitments) {
    const error = validateCommitment(c);
    if (error) return error;
  }
  if (new Set(state.commitments.map((c) => c.id)).size !== state.commitments.length)
    return 'Duplicate commitment IDs.';
  for (const d of dates) {
    const day = state.days[d];
    if (!day || (requireComplete && (!day.confirmed || day.mode === 'unreviewed')))
      return 'Review and complete all five days before generating your plan.';
    const hasCommitment = state.commitments.some((c) => touchedDates(c).includes(d));
    if (day.mode === 'available' && hasCommitment)
      return 'A day marked fully available still has commitments. Review that day.';
    if (day.mode === 'custom' && !hasCommitment)
      return 'Add a commitment or explicitly mark the day fully available.';
  }
  if (
    !Number.isFinite(state.preferences.buffer) ||
    state.preferences.buffer < 0 ||
    state.preferences.buffer > 60
  )
    return 'Travel buffer must be between 0 and 60 minutes.';
  return null;
}
export function changeCommitment(
  state: PlannerState,
  commitment: Commitment,
  remove = false
): PlannerState {
  const old = state.commitments.find((c) => c.id === commitment.id);
  const affected = new Set([...touchedDates(commitment), ...(old ? touchedDates(old) : [])]);
  const next = {
    ...state,
    days: { ...state.days },
    commitments: state.commitments.filter((c) => c.id !== commitment.id),
  };
  if (!remove) next.commitments.push(commitment);
  for (const d of affected) next.days[d] = { mode: 'custom', confirmed: false };
  return next;
}
