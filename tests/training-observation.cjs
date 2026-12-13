'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{createGame}=require('../engine/runtime.cjs'),f=require('../experiments/self-play/features.cjs');
const plain=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 let checked=0;
 const corpus=require('./fixtures/selfplay-observation-corpus.json').games;
 for(const row of corpus){const g=createGame();try{g.api.boot({side:'runner',control:'scripted',iceInstallVersion:1,simulationFast:true,seed:row.seed,rulesVersion:'26.03-local-2',deckIds:{runner:'zahya-v2',corp:'precision-design-v2'}});
  for(const choice of row.trace){await g.api.advance(300,null,true);const a=plain(g.api.snapshot()),b=plain(g.api.trainingObservation());assert.equal(a.active,b.active);assert.equal(a.version,b.version);assert.deepEqual(f.stateFeatures(a),f.stateFeatures(b));const aa=f.actions(a),bb=f.actions(b);assert.deepEqual(aa.map(({option,...handle})=>handle),bb.map(({option,...handle})=>handle));assert.deepEqual(aa.map(x=>f.actionFeatures(a,x)),bb.map(x=>f.actionFeatures(b,x)));assert(!('seed' in b));assert(!('history' in b));assert(!('assistance' in b));for(const side of ['corp','runner'])for(const card of b[side].hand)if(card.hidden){assert(!('number' in card));assert(!('type' in card));assert(!('strength' in card));}g.api.choose(choice);checked++;}
  await g.api.advance(300,null,true);assert.equal(g.api.trainingObservation().terminal.winner,row.terminal.winner);
 }finally{g.close();}}
 // Separate visibility/cost boundaries for all pools, independent of the corpus.
 for(const mode of ['core-v1','vantage-preview-v1']){const g=createGame({core:mode==='core-v1',vantage:mode==='vantage-preview-v1'});try{const profiles=require('../engine/deck-profiles.cjs').forPool(mode),base=require('../engine/deck-catalog.js');g.api.boot({side:'corp',control:'scripted',iceInstallVersion:1,seed:'compact-'+mode,rulesVersion:profiles.rulesVersion,cardPool:mode,deckDocuments:Object.fromEntries(['runner','corp'].map(side=>[side,profiles.documents.normalize({...base.catalog.find(d=>d.id===base.defaults[side]),pool:mode})]))});await g.api.advance(300,null,true);const a=plain(g.api.snapshot()),b=plain(g.api.trainingObservation());assert.deepEqual(f.stateFeatures(a),f.stateFeatures(b));assert.deepEqual(f.actions(a).map(x=>f.actionFeatures(a,x)),f.actions(b).map(x=>f.actionFeatures(b,x)));}finally{g.close();}}
 const wrong=createGame();try{wrong.api.boot({side:'runner',seed:'wrong-view'});assert.throws(()=>wrong.api.trainingObservation(),/acting-player control/);}finally{wrong.close();}
 console.log('PASS compact actor observations: '+checked+' decision states match full-view model vectors and action handles; hidden cards filtered, no seed/log/helper payload, terminal and expansion boundaries.');
})().catch(e=>{console.error(e);process.exitCode=1;});
