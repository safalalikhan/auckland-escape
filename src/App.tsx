import { useRef, useState } from 'react';
import { TreePine, MapPin, Sparkles } from 'lucide-react';
import { Itinerary } from './components/Itinerary';
import { Availability } from './components/Availability';
import { MyPlan } from './components/MyPlan';
import { initialState } from './services/availability';
import { load, save, STORAGE_KEY } from './services/storage';
import { fingerprint, generatePlan } from './services/scheduler';
import { GROUP_PREFERENCES } from './services/travel';
import type { Plan, PlannerState } from './types';
function restore() {
  try {
    const saved=load(localStorage);
    saved.state.preferences={...GROUP_PREFERENCES,transport:saved.state.preferences.transport};
    return saved;
  } catch { return {state:initialState(),generatedFingerprint:null,error:'Browser saving is unavailable. Keep this tab open while planning.'}; }
}
export default function App() {
 const [loaded]=useState(restore),[state,setState]=useState<PlannerState>(loaded.state);
 const [error,setError]=useState(''),[storageError,setStorageError]=useState(loaded.error);
 const [plannerOpen,setPlannerOpen]=useState(()=>Object.values(loaded.state.days).some(d=>d.confirmed)||loaded.state.commitments.length>0||location.hash==='#availability');
 const [plan,setPlan]=useState<Plan|null>(()=>{try{return loaded.generatedFingerprint===fingerprint(loaded.state)?generatePlan(loaded.state):null;}catch{return null;}});
 const planner=useRef<HTMLDivElement>(null),results=useRef<HTMLDivElement>(null);
 function persist(next:PlannerState,key:string|null){try{setStorageError(save(localStorage,next,key));}catch{setStorageError('Your browser could not save this draft. Keep the tab open.');}}
 function change(next:PlannerState){setState(next);setPlan(null);setError('');persist(next,null);}
 function openPlanner(){setPlannerOpen(true);requestAnimationFrame(()=>planner.current?.scrollIntoView?.({block:'start'}));}
 function generate(){try{const next=generatePlan(state);setPlan(next);persist(state,next.fingerprint);setError('');requestAnimationFrame(()=>{results.current?.scrollIntoView?.({block:'start'});results.current?.focus({preventScroll:true});});}catch(e){setError(e instanceof Error?e.message:'Check your commitments and try again.');}}
 function reset(){if(!window.confirm('Clear your saved commitments and plan on this browser?'))return;try{localStorage.removeItem(STORAGE_KEY);setStorageError('');}catch{setStorageError('Saved data could not be cleared.');}setState(initialState());setPlan(null);setError('');}
 return <><a className="skip-link" href="#itinerary">Skip to itinerary</a><header className="site-header" id="top"><a className="brand" href="#top"><TreePine size={26}/><span>Auckland Escape <small>’26</small></span></a><span className="header-dates">23-27 December</span></header><main><div className="christmas-banner"><Sparkles size={15}/> Christmas in Auckland. Made for good company. <Sparkles size={15}/></div><section className="simple-hero"><img src="/images/auckland.jpg" alt="Auckland skyline across the harbour" fetchPriority="high"/><div className="christmas-lights" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i}/>)}</div><div className="hero-copy"><p className="eyebrow">Christmas edition · 2026</p><h1>Auckland Escape.</h1><p className="holiday-greeting">Merry days. Summer nights.</p><p><MapPin size={17}/> Based in New Lynn · 23-27 December 2026</p></div></section><Itinerary/><section className="planner-invitation"><p className="eyebrow">Can’t make every stop?</p><h2>Find what you can join.</h2><p>Add your busy times. Find your time with the group.</p>{!plannerOpen&&<button className="button" onClick={openPlanner}>Add my commitments</button>}</section><div id="availability" ref={planner}>{plannerOpen&&<Availability state={state} onChange={change} onGenerate={generate}/>}</div>{(error||storageError)&&<p className="global-message" role="alert">{error||storageError}</p>}<div id="my-plan" ref={results} tabIndex={-1}>{plan&&<MyPlan plan={plan}/>}</div></main><footer className="site-footer"><p>All times Pacific/Auckland. Check conditions before setting off.</p><div className="footer-links"><a href="/images/CREDITS.md" target="_blank" rel="noreferrer">Photo credits</a><button onClick={reset}>Reset my saved commitments</button></div></footer></>;
}
