import { DATA_VERSION, activities, dates, days } from '../data/trip';
import type { Activity, Interval, Plan, PlanItem, PlannerState, Region } from '../types';
import { busyIntervals, validateState } from './availability';
import { instant, overlaps } from './time';
import { travel } from './travel';
export const fingerprint = (state: PlannerState) => JSON.stringify([DATA_VERSION, state]);
export const selected = (item: PlanItem) => ['fits', 'tight', 'partial'].includes(item.status);
export function generatePlan(state: PlannerState, group: Activity[] = activities): Plan {
  const error = validateState(state);
  if (error) throw new Error(error);
  const busy = busyIntervals(state);
  const items: PlanItem[] = [];
  let previous: { end: number; region: Region; location: string } | undefined;
  for (const date of dates) {
    const dayStart = instant(`${date}T00:00`);
    if (previous && previous.end <= dayStart) previous = undefined;
    for (const activity of group
      .filter((a) => a.date === date)
      .sort((a, b) => instant(a.start) - instant(b.start))) {
      const start = instant(activity.start),
        end = instant(activity.end);
      if (end <= start) throw new Error('An activity has an invalid time range.');
      const windowEnd = instant('2026-12-27T12:00');
      const item: PlanItem = {
        activity,
        status: 'busy',
        reason: 'This activity overlaps a commitment or an unavailable day.',
        warnings: [],
      };
      if (activity.verification !== 'confirmed')
        item.warnings.push(activity.verification === 'reviewed'
          ? 'Published visitor information reviewed; check live conditions and access before travelling.'
          : 'Current access is unverified; check before travelling.');
      if (
        (!state.preferences.early && start < dayStart + 420) ||
        (!state.preferences.late && end > dayStart + 1260) ||
        (state.preferences.maxDifficulty === 'Easy' && activity.difficulty === 'Moderate')
      ) {
        item.status = 'preference';
        item.reason = 'Outside your selected time or walking preferences.';
        items.push(item);
        continue;
      }
      if (state.days[date].mode === 'unavailable') {
        items.push(item);
        continue;
      }
      if (state.preferences.transport === 'public') {
        item.status = 'unconfirmed';
        item.reason =
          'Public transport routes and holiday timetables must be checked before feasibility can be calculated.';
        items.push(item);
        continue;
      }
      const windows: Interval[] = [];
      let cursor = dayStart;
      for (const b of busy.filter((b) => b.end > dayStart && b.start < windowEnd)) {
        if (b.start > cursor)
          windows.push({ start: cursor, end: Math.min(b.start, windowEnd), location: '' });
        cursor = Math.max(cursor, b.end);
      }
      if (cursor < windowEnd) windows.push({ start: cursor, end: windowEnd, location: '' });
      let best:
        | {
            start: number;
            end: number;
            depart: number;
            inbound: number;
            outbound: number;
            slack: number;
            warnings: string[];
          }
        | undefined;
      let overlapsBusy = false;
      for (const window of windows) {
        if (!overlaps(window, { start, end })) continue;
        const prior = busy.filter((b) => b.end <= window.start).at(-1);
        const origin: Region | '' =
          previous && (!prior || previous.end >= prior.end)
            ? previous.region
            : prior && prior.end >= dayStart
              ? prior.location
              : state.preferences.base;
        const earliest = Math.max(window.start, previous?.end ?? dayStart);
        const inbound =
          (previous && previous.location === activity.location && (!prior || previous.end >= prior.end)) ||
          (!previous && !prior && origin === 'newlynn' && activity.location === 'New Lynn base')
            ? {
                minutes: 0,
                warning: 'Same meeting location as your previous group stop; no transfer assumed.',
              }
            : travel(origin, activity.region, state.preferences)!;
        const nextBusy = busy.find((b) => b.start >= window.end);
        const outbound =
          nextBusy && nextBusy.start === window.end
            ? travel(activity.region, nextBusy.location, state.preferences)!
            : { minutes: 0, warning: '' };
        const feasibleStart = Math.max(start, earliest + inbound.minutes);
        const feasibleEnd = Math.min(end, window.end - outbound.minutes);
        const full = feasibleStart === start && feasibleEnd === end;
        const partial = activity.partial && feasibleEnd - feasibleStart >= activity.minimumMinutes;
        if (!full && !partial) continue;
        const candidate = {
          start: feasibleStart,
          end: feasibleEnd,
          depart: feasibleStart - inbound.minutes,
          inbound: inbound.minutes,
          outbound: outbound.minutes,
          slack: Math.min(
            feasibleStart - (earliest + inbound.minutes),
            window.end - outbound.minutes - feasibleEnd
          ),
          warnings: [inbound.warning, outbound.warning].filter(Boolean),
        };
        if (!best || candidate.end - candidate.start > best.end - best.start) best = candidate;
      }
      overlapsBusy = busy.some((b) => overlaps(b, { start, end }));
      if (best) {
        item.status =
          best.start !== start || best.end !== end
            ? 'partial'
            : best.slack <= 15
              ? 'tight'
              : 'fits';
        item.reason =
          item.status === 'partial'
            ? 'Join only for the times shown; the group keeps its original schedule.'
            : item.status === 'tight'
              ? 'The estimated journey fits with 15 minutes or less to spare.'
              : 'Fits your availability and the estimated journeys.';
        Object.assign(item, {
          start: best.start,
          end: best.end,
          depart: best.depart,
          travelMinutes: best.inbound,
          outboundMinutes: best.outbound,
        });
        item.warnings.push(...best.warnings);
        previous = { end: best.end, region: activity.region, location: activity.location };
      } else if (!overlapsBusy) {
        item.status = 'travel';
        item.reason =
          'Not enough time for travel from your previous stop or to your next commitment. The group’s time stays fixed.';
      }
      items.push(item);
    }
    const dayPlan = days.find(d => d.date === date);
    if (previous && dayPlan?.returnBy && state.preferences.base) {
      const homeTravel = travel(previous.region, state.preferences.base, state.preferences);
      if (homeTravel) {
        const homeArrival = previous.end + homeTravel.minutes;
        if (!busy.some(b => overlaps(b, {start: previous!.end, end: homeArrival}))) {
          previous = {end: homeArrival, region: state.preferences.base, location: state.preferences.base === 'newlynn' ? 'New Lynn base' : 'Overnight base'};
        }
      }
    }
  }
  const included = items.filter(selected);
  // A reserved return journey is only taken after the last selected stop before that commitment.
  for (let i = 0; i < included.length; i++) {
    const item = included[i],
      next = included[i + 1];
    const commitment = busy.find((b) => b.start >= item.end!);
    if (next && commitment && next.start! < commitment.start) item.outboundMinutes = 0;
  }
  return {
    items,
    fingerprint: fingerprint(state),
    knownCost: included.reduce((sum, i) => sum + (i.activity.cost ?? 0), 0),
    unknownCosts: included.filter((i) => i.activity.cost === null).length,
    travelMinutes: included.reduce(
      (sum, i) => sum + (i.travelMinutes ?? 0) + (i.outboundMinutes ?? 0),
      0
    ),
  };
}
