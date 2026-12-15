// This release intentionally supports only the December 2026 trip, when Auckland is NZDT.
// Extend with a zoned conversion library before supporting dates across DST transitions.
export function instant(local: string): number {
  if (!/^2026-12-(2[3-8])T([01]\d|2[0-3]):[0-5]\d$/.test(local))
    throw new Error('Use a valid trip date and time.');
  return Date.parse(`${local}:00+13:00`) / 60000;
}
export function timeLabel(value: string | number): string {
  return new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(typeof value === 'number' ? value * 60000 : instant(value) * 60000));
}
export const shortDate = (date: string) =>
  new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date}T12:00:00+13:00`));
export function nextDate(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
}
export const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) =>
  a.start < b.end && b.start < a.end;
