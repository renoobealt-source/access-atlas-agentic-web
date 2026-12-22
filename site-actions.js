import {searchPlaces,comparePlaces,auditPlaces} from './engine.js';
const needs={type:'array',items:{type:'string',enum:['step-free','lift','quiet','accessible-wc','assistive-tech','hearing-loop']},maxItems:6};
const ids={type:'array',items:{type:'string'},maxItems:3};
export function registerActions(registry){
  for(const [name,description,properties,required,execute] of [
    ['search_spaces','Rank illustrative campus spaces by requested access features.',{needs,type:{type:'string'},maxMinutes:{type:'integer',minimum:0,maximum:60}},[],searchPlaces],
    ['compare_spaces','Compare two or three spaces using their recorded features and evidence.',{ids,needs},['ids'],a=>comparePlaces(a.ids,a)],
    ['audit_evidence','Read source notes and limitations for selected spaces.',{ids},['ids'],a=>auditPlaces(a.ids)]
  ]) registry.register({name,description,effect:'read',inputSchema:{type:'object',properties,required,additionalProperties:false},execute});
}
