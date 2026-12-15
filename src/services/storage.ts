import { dates, regions } from '../data/trip';
import { initialState, validateCommitment } from './availability';
import type { PlannerState } from '../types';
export const STORAGE_KEY = 'auckland-escape-v1';
export interface Saved {
  state: PlannerState;
  generatedFingerprint: string | null;
}
export function decode(raw: string): Saved {
  const parsed = JSON.parse(raw);
  if (parsed.version !== 1 || !parsed.state || typeof parsed.state !== 'object')
    throw new Error('Unsupported saved data.');
  const s = parsed.state;
  if (!s.days || !Array.isArray(s.commitments) || !s.preferences)
    throw new Error('Incomplete saved data.');
  for (const d of dates)
    if (
      !s.days[d] ||
      !['unreviewed', 'available', 'unavailable', 'custom'].includes(s.days[d].mode) ||
      typeof s.days[d].confirmed !== 'boolean'
    )
      throw new Error('Invalid day.');
  for (const c of s.commitments)
    if (
      !c ||
      typeof c.id !== 'string' ||
      typeof c.start !== 'string' ||
      typeof c.end !== 'string' ||
      typeof c.location !== 'string' ||
      typeof c.label !== 'string' ||
      validateCommitment(c)
    )
      throw new Error('Invalid commitment.');
  const p = s.preferences;
  if (
    typeof p.name !== 'string' ||
    p.name.length > 60 ||
    typeof p.base !== 'string' ||
    (p.base && !Object.hasOwn(regions, p.base)) ||
    !['car', 'public'].includes(p.transport) ||
    !Number.isFinite(p.buffer) ||
    p.buffer < 0 ||
    p.buffer > 60 ||
    typeof p.early !== 'boolean' ||
    typeof p.late !== 'boolean' ||
    !['Moderate', 'Easy'].includes(p.maxDifficulty)
  )
    throw new Error('Invalid preferences.');
  return {
    state: s,
    generatedFingerprint:
      typeof parsed.generatedFingerprint === 'string' ? parsed.generatedFingerprint : null,
  };
}
export function load(storage: Pick<Storage, 'getItem'>): Saved & { error: string } {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return {
      ...(raw ? decode(raw) : { state: initialState(), generatedFingerprint: null }),
      error: '',
    };
  } catch {
    return {
      state: initialState(),
      generatedFingerprint: null,
      error:
        'Saved data could not be restored. A fresh draft is open; your old data is not overwritten until you edit.',
    };
  }
}
export function save(
  storage: Pick<Storage, 'setItem'>,
  state: PlannerState,
  generatedFingerprint: string | null
): string {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state, generatedFingerprint }));
    return '';
  } catch {
    return 'Your browser could not save this draft. Keep this tab open and export your plan before leaving.';
  }
}
