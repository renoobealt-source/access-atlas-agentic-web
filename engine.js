import {places,labels} from './data.js';
export function searchPlaces({needs=[],type='All spaces',maxMinutes=15,asOf=new Date().toISOString().slice(0,10)}={}) {
  const valid=needs.filter(n=>Object.hasOwn(labels,n));
  const date=Date.parse(asOf);
  return places.filter(p=>(type==='All spaces'||p.type===type)&&p.minutes<=maxMinutes).map(p=>{
    const matched=valid.filter(n=>p.features.includes(n));
    const missing=valid.filter(n=>!p.features.includes(n));
    const ageDays=Math.max(0,Math.floor((date-Date.parse(p.checked))/86400000));
    return {...p,matched,missing,ageDays,verified:missing.length===0,fresh:ageDays<=90};
  }).sort((a,b)=>Number(b.verified)-Number(a.verified)||b.matched.length-a.matched.length||Number(b.fresh)-Number(a.fresh)||a.minutes-b.minutes||a.name.localeCompare(b.name));
}
export function validateDataset(value) {
  if(!Array.isArray(value)||!value.length||value.length>100) return {ok:false,reason:'Provide an array of 1–100 spaces.'};
  const ids=new Set(), clean=[];
  for(const p of value){
    if(!p||typeof p!=='object'||Array.isArray(p))return {ok:false,reason:'Each space must be an object.'};
    for(const k of ['id','name','type','zone','hours','checked','source','notes','caution']){
      if(typeof p[k]!=='string'||!p[k].trim()||p[k].length>500)return {ok:false,reason:'Missing or invalid field: '+k};
    }
    if(!/^[a-z0-9_-]{1,60}$/i.test(p.id)||ids.has(p.id))return {ok:false,reason:'Space IDs must be unique and contain only letters, numbers, _ or -.'};
    if(!/^\d{4}-\d{2}-\d{2}$/.test(p.checked)||!Number.isFinite(Date.parse(p.checked))||new Date(p.checked).toISOString().slice(0,10)!==p.checked||Date.parse(p.checked)>Date.now())return {ok:false,reason:'Use a valid past review date (YYYY-MM-DD).'};
    if(!Number.isFinite(p.minutes)||p.minutes<0||p.minutes>60||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<5||p.x>95||p.y<5||p.y>95)return {ok:false,reason:'Minutes must be 0–60 and map coordinates 5–95.'};
    if(!Array.isArray(p.features)||p.features.some(f=>!Object.hasOwn(labels,f)))return {ok:false,reason:'Unknown access feature.'};
    ids.add(p.id);
    clean.push(Object.fromEntries(['id','name','type','zone','hours','checked','source','notes','caution','minutes','x','y','features'].map(k=>[k,k==='features'?[...new Set(p.features)]:p[k]])));
  }
  return {ok:true,places:clean};
}
export function comparePlaces(ids, options={}) {
  const unique=[...new Set(ids)];
  if(unique.length<2||unique.length>3) return {ok:false,reason:'Select two or three spaces.'};
  const ranked=searchPlaces({...options,type:'All spaces',maxMinutes:60});
  const items=unique.map(id=>ranked.find(p=>p.id===id));
  if(items.some(p=>!p)) return {ok:false,reason:'Unknown space.'};
  return {ok:true,items};
}
export function auditPlaces(ids) {
  return places.filter(p=>ids.includes(p.id)).map(({id,checked,source,caution,notes})=>({id,checked,source,caution,notes}));
}
