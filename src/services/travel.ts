import type { Preferences, Region } from '../types';
// Draft driving minutes. Missing direct pairs route via CBD: conservative, not live routing.
const cbd: Record<Region, number> = {
  newlynn: 35,
  cbd: 0,
  ponsonby: 10,
  westhaven: 10,
  mission: 20,
  eden: 15,
  cornwall: 25,
  piha: 60,
  karekare: 65,
  mercer: 60,
  devonport: 35,
  takapuna: 25,
  otara: 30,
  avondale: 25,
  gardens: 35,
};
const direct: Record<string, number> = {
  'karekare:piha': 20,
  'mercer:piha': 15,
  'karekare:mercer': 20,
  'devonport:takapuna': 30,
  'cornwall:eden': 15,
  'eden:mission': 25,
  'gardens:otara': 15,
  'avondale:gardens': 35,
  'ponsonby:westhaven': 10,
  'newlynn:piha': 60,
  'newlynn:ponsonby': 45,
  'cbd:newlynn': 45,
  'eden:newlynn': 30,
  'cornwall:newlynn': 30,
  'newlynn:westhaven': 30,
  'devonport:newlynn': 60,
  'newlynn:takapuna': 60,
  'gardens:newlynn': 60,
  'cbd:ponsonby': 30,
};
export function travel(
  from: Region | '',
  to: Region | '',
  preferences: Preferences
): { minutes: number; warning: string } | null {
  if (preferences.transport !== 'car') return null;
  if (!from || !to)
    return {
      minutes: 90 + preferences.buffer,
      warning: 'Location unknown: allowing 90 minutes plus your buffer. Check the actual route.',
    };
  if (from === to)
    return {
      minutes: Math.max(10, preferences.buffer),
      warning: `Allowing ${Math.max(10, preferences.buffer)} minutes within the same area, including walking/parking.`,
    };
  const key = [from, to].sort().join(':');
  const minutes = direct[key] ?? cbd[from] + cbd[to];
  return {
    minutes: minutes + preferences.buffer,
    warning: `Draft driving estimate includes a ${preferences.buffer}-minute parking/traffic buffer; check live directions.`,
  };
}

// Fixed assumptions for this small group trip; not configurable in the main flow.
export const GROUP_PREFERENCES: Preferences = {name:'',base:'newlynn',transport:'car',buffer:30,early:true,late:true,maxDifficulty:'Moderate'};
