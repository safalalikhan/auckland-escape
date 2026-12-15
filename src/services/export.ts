import type { Plan } from '../types';
import { selected } from './scheduler';
import { shortDate, timeLabel } from './time';
export function planText(plan: Plan): string {
  return [
    'Auckland Escape ’26 ,  my draft group plan',
    'All times Pacific/Auckland. Visitor information reviewed where linked; recheck current conditions and access.',
    '',
    ...plan.items
      .filter(selected)
      .map(
        (i) =>
          `${shortDate(i.activity.date)} · ${timeLabel(i.start!)}-${timeLabel(i.end!)} · ${i.activity.name}${i.status === 'partial' ? ' (partial attendance)' : ''}`
      ),
    '',
    'Travel estimates are provisional. Food, fuel and parking are extra.',
  ].join('\n');
}
const escapeICS = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
const utc = (minutes: number) =>
  new Date(minutes * 60000)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
// RFC 5545: fold at 75 UTF-8 octets, not 75 JavaScript characters.
function fold(line: string): string {
  let out = '',
    chunk = '';
  for (const char of line) {
    if (new TextEncoder().encode(chunk + char).length > 75) {
      out += chunk + '\r\n';
      chunk = ' ';
    }
    chunk += char;
  }
  return out + chunk;
}
export function calendarExport(plan: Plan, now = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Auckland Escape//Group Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  for (const item of plan.items.filter(selected))
    lines.push(
      'BEGIN:VEVENT',
      `UID:${item.activity.id}-${item.start}@auckland-escape.local`,
      `DTSTAMP:${utc(now.getTime() / 60000)}`,
      `DTSTART:${utc(item.start!)}`,
      `DTEND:${utc(item.end!)}`,
      `SUMMARY:${escapeICS('[DRAFT] ' + item.activity.name)}`,
      `LOCATION:${escapeICS(item.activity.location)}`,
      `DESCRIPTION:${escapeICS(item.reason + ' Check current access and conditions before travelling.')}`,
      'STATUS:TENTATIVE',
      'END:VEVENT'
    );
  return [...lines, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export function downloadCalendar(plan: Plan): void {
  const url = URL.createObjectURL(
    new Blob([calendarExport(plan)], { type: 'text/calendar;charset=utf-8' })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'auckland-escape-2026.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
