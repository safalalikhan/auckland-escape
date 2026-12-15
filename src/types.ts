export type DateKey = '2026-12-23' | '2026-12-24' | '2026-12-25' | '2026-12-26' | '2026-12-27';
export type Region =
  | 'newlynn'
  | 'cbd'
  | 'ponsonby'
  | 'westhaven'
  | 'mission'
  | 'eden'
  | 'cornwall'
  | 'piha'
  | 'karekare'
  | 'mercer'
  | 'devonport'
  | 'takapuna'
  | 'otara'
  | 'avondale'
  | 'gardens';
export interface TripDay {
  date: DateKey;
  weekday: string;
  title: string;
  subtitle: string;
  region: string;
  image: string;
  departure: string;
  returnBy?: string;
  routeNote: string;
}
export interface Activity {
  id: string;
  date: DateKey;
  name: string;
  start: string;
  end: string;
  region: Region;
  location: string;
  category: string;
  description: string;
  cost: number | null;
  difficulty: 'Easy' | 'Moderate' | 'None';
  distance?: string;
  partial: boolean;
  minimumMinutes: number;
  kind: 'activity' | 'meal' | 'rest';
  verification: 'unverified' | 'reviewed' | 'confirmed';
  sourceUrl?: string;
  sourceLabel?: string;
  reviewedAt?: string;
  beginnerNote?: string;
  accessNote: string;
  equipment: string[];
  daylight: boolean;
}
export interface Commitment {
  id: string;
  start: string;
  end: string;
  location: Region | '';
  label: string;
}
export interface DayAvailability {
  mode: 'unreviewed' | 'available' | 'unavailable' | 'custom';
  confirmed: boolean;
}
export interface Preferences {
  name: string;
  base: Region | '';
  transport: 'car' | 'public';
  buffer: number;
  early: boolean;
  late: boolean;
  maxDifficulty: 'Moderate' | 'Easy';
}
export interface PlannerState {
  days: Record<DateKey, DayAvailability>;
  commitments: Commitment[];
  preferences: Preferences;
}
export interface Interval {
  start: number;
  end: number;
  location: Region | '';
}
export type AttendanceStatus =
  'fits' | 'tight' | 'partial' | 'busy' | 'travel' | 'preference' | 'unconfirmed';
export interface PlanItem {
  activity: Activity;
  status: AttendanceStatus;
  reason: string;
  warnings: string[];
  start?: number;
  end?: number;
  depart?: number;
  travelMinutes?: number;
  outboundMinutes?: number;
}
export interface Plan {
  items: PlanItem[];
  fingerprint: string;
  knownCost: number;
  unknownCosts: number;
  travelMinutes: number;
}
