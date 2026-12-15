import { describe, expect, it } from 'vitest';
import { decode, load, save } from '../services/storage';
import { initialState } from '../services/availability';
import { calendarExport, planText } from '../services/export';
import { generatePlan, fingerprint } from '../services/scheduler';
import { activities, dates } from '../data/trip';
import { instant, timeLabel } from '../services/time';
describe('storage', () => {
  it('round trips multiple commitments without exposing them in exports', () => {
    const state = initialState();
    state.commitments = [
      {
        id: 'a',
        start: dates[1] + 'T09:00',
        end: dates[1] + 'T12:00',
        location: 'cbd',
        label: 'Private appointment',
      },
      { id: 'b', start: dates[1] + 'T19:00', end: dates[1] + 'T21:00', location: 'cbd', label: '' },
    ];
    let raw = '';
    expect(save({ setItem: (_key, value) => (raw = value) }, state, null)).toBe('');
    expect(decode(raw).state).toEqual(state);
  });
  it('rejects corrupt data, unsupported versions and malformed preferences', () => {
    for (const raw of [
      '{',
      '{"version":99}',
      JSON.stringify({ version: 1, state: { ...initialState(), preferences: { base: 'bogus' } } }),
    ])
      expect(() => decode(raw)).toThrow();
    expect(load({ getItem: () => '{' }).error).toMatch(/could not be restored/);
  });
  it('reports storage failures', () =>
    expect(
      save(
        {
          setItem: () => {
            throw new Error('quota');
          },
        },
        initialState(),
        null
      )
    ).toMatch(/could not save/));
  it('changes the result fingerprint after any input change', () => {
    const a = initialState(),
      b = initialState();
    b.preferences.buffer = 45;
    expect(fingerprint(a)).not.toBe(fingerprint(b));
  });
});
describe('Auckland times and export', () => {
  it('converts NZDT explicitly regardless of the host timezone', () => {
    expect(new Date(instant('2026-12-24T10:15') * 60000).toISOString()).toBe(
      '2026-12-23T21:15:00.000Z'
    );
    expect(timeLabel('2026-12-24T10:15')).toMatch(/10:15/);
  });
  it('exports selected visits with UTC dates, CRLF and no private details', () => {
    const s = initialState();
    for (const d of dates) s.days[d] = { mode: 'available', confirmed: true };
    const plan = generatePlan(s, [
      {
        ...activities[0],
        name: 'A long title with Ōtara, semicolons; and repeated Māori characters '.repeat(4),
      },
    ]);
    const text = calendarExport(plan, new Date('2026-12-15T00:00:00Z'));
    expect(text).toContain('DTSTART:20261223T080000Z');
    expect(text).toContain('STATUS:TENTATIVE');
    expect(text).toContain('\\,');
    expect(text).toContain('\\;');
    expect(text).not.toContain('Busy period');
    for (const line of text.split('\r\n'))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(planText(plan)).toContain('Pacific/Auckland');
  });
});
