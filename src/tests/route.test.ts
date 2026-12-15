import { describe, expect, it } from 'vitest';
import { activities, dates, days } from '../data/trip';
import { initialState } from '../services/availability';
import { generatePlan, selected } from '../services/scheduler';
import { GROUP_PREFERENCES, travel } from '../services/travel';
import { instant } from '../services/time';
describe('revised route from New Lynn',()=>{
 it('has a feasible padded transfer between every consecutive stop and a matching return allowance',()=>{
  for(const day of days){
    const stops=activities.filter(a=>a.date===day.date);
    const firstOut=stops.find(a=>a.region!=='newlynn')!;
    expect(instant(firstOut.start)-instant(day.departure)).toBeGreaterThanOrEqual(travel('newlynn',firstOut.region,GROUP_PREFERENCES)!.minutes);
    for(let i=1;i<stops.length;i++){
      const prev=stops[i-1],next=stops[i];
      const allowance=prev.location===next.location?0:travel(prev.region,next.region,GROUP_PREFERENCES)!.minutes;
      expect(instant(next.start)-instant(prev.end),`${prev.name} → ${next.name}`).toBeGreaterThanOrEqual(allowance);
    }
    if(day.returnBy){const last=stops.at(-1)!;expect(instant(day.returnBy)-instant(last.end)).toBeGreaterThanOrEqual(travel(last.region,'newlynn',GROUP_PREFERENCES)!.minutes);}
  }
 });
 it('lets a completely free participant attend every revised group stop fully',()=>{
  const state=initialState();for(const d of dates)state.days[d]={mode:'available',confirmed:true};
  const plan=generatePlan(state);
  expect(plan.items.filter(i=>!selected(i)).map(i=>i.activity.name)).toEqual([]);
  expect(plan.items.filter(i=>i.status==='partial')).toHaveLength(0);
 });
 it('reserves meals, rest and beginner walking time instead of adding extra summits',()=>{
  expect(activities.find(a=>a.id==='kitekite')!.end).toContain('12:30');
  expect(activities.find(a=>a.id==='kitekite')!.partial).toBe(false);
  for(const d of [dates[1],dates[2],dates[3]]){
    expect(activities.some(a=>a.date===d&&a.kind==='meal')).toBe(true);
    expect(activities.some(a=>a.date===d&&a.kind==='rest')).toBe(true);
  }
  expect(activities.some(a=>/Ōtara|Mercer|Victoria|Avondale|sunrise/i.test(a.name))).toBe(false);
  expect(activities.filter(a=>a.date===dates[4]).every(a=>instant(a.end)<=instant('2026-12-27T11:30'))).toBe(true);
 });
});
