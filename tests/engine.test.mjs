import test from 'node:test';
import assert from 'node:assert/strict';
import {searchPlaces,comparePlaces,auditPlaces,validateDataset} from '../engine.js';
import {places} from '../data.js';
test('matches required features before incomplete records',()=>{
 const r=searchPlaces({needs:['hearing-loop']});
 assert.equal(r[0].verified,true);
 assert.ok(r.filter(p=>p.verified).every(p=>p.features.includes('hearing-loop')));
});
test('walking limit and type are enforced',()=>{
 assert.ok(searchPlaces({type:'Teaching',maxMinutes:4}).every(p=>p.type==='Teaching'&&p.minutes<=4));
 assert.equal(searchPlaces({type:'Teaching',maxMinutes:1}).length,0);
});
test('unknown features are disclosed',()=>{
 const p=searchPlaces({needs:['step-free']}).find(p=>p.id==='annex');
 assert.deepEqual(p.missing,['step-free']);assert.equal(p.verified,false);
});
test('comparison validates selection and returns evidence',()=>{
 assert.equal(comparePlaces(['library']).ok,false);
 assert.equal(comparePlaces(['library','bad']).ok,false);
 const r=comparePlaces(['library','lab']);assert.equal(r.ok,true);
 assert.equal(r.items.length,2);assert.ok(r.items.every(p=>p.source&&p.checked));
});
test('audit returns only requested records',()=>{
 assert.deepEqual(auditPlaces(['lab']).map(p=>p.id),['lab']);
});
test('dataset validation rejects duplicates and invalid dates',()=>{
 assert.equal(validateDataset(places).ok,true);
 assert.equal(validateDataset([places[0],places[0]]).ok,false);
 assert.equal(validateDataset([{...places[0],checked:'2025-02-31'}]).ok,false);
 assert.equal(validateDataset([{...places[0],features:['unknown']}]).ok,false);
});
