/* Allocation-light, order-preserving queries. Candidate membership is reconciled
 * against live zones/properties on EVERY lookup; eligibility is never cached. */
(function(){
 'use strict';
 const settings=globalThis.NRQueryOptimizationSettings??{},references={InstalledCards,AllCards,ChoicesActiveTriggers};
 const enabled=settings!==false,traversal=enabled&&settings.traversal!==false,triggers=enabled&&settings.triggers!==false;
 function installed(player,emit){
  const filter=globalThis.NRInstalledCardsFilterUninstalled;
  const zone=cards=>{for(let i=0;i<cards.length;i++){const card=cards[i];if((player==null||card.player==player)&&(!filter||!card.notInstalled))emit(card);if(card.hostedCards)for(let j=0;j<card.hostedCards.length;j++){const hosted=card.hostedCards[j];if((player==null||hosted.player==player)&&(!filter||!hosted.notInstalled))emit(hosted);}}};
  zone(corp.RnD.root);zone(corp.RnD.ice);zone(corp.HQ.root);zone(corp.HQ.ice);zone(corp.archives.root);zone(corp.archives.ice);
  for(let i=0;i<corp.remoteServers.length;i++){zone(corp.remoteServers[i].root);zone(corp.remoteServers[i].ice);}
  zone(runner.rig.programs);zone(runner.rig.hardware);zone(runner.rig.resources);
 }
 function baseAll(player,emit){
  const zone=cards=>{for(let i=0;i<cards.length;i++)emit(cards[i]);};
  if(player==corp||player==null){installed(corp,emit);zone(corp.scoreArea);zone(runner.scoreArea);emit(corp.identityCard);zone(corp.resolvingCards);zone(corp.installingCards);zone(corp.HQ.cards);zone(corp.RnD.cards);zone(corp.archives.cards);}
  if(player==runner||player==null){installed(runner,emit);emit(runner.identityCard);zone(runner.resolvingCards);zone(runner.installingCards);zone(runner.grip);zone(runner.stack);zone(runner.heap);}
 }
 function all(player,emit){
  if(globalThis.NRCoreRulesVersion==='26.03-core-2'&&globalThis.NRAppendPrivateCards){const result=[];baseAll(player,c=>result.push(c));NRAppendPrivateCards(result,player);for(let i=0;i<result.length;i++)emit(result[i]);}
  else baseAll(player,emit);
 }
 if(traversal){InstalledCards=function(player=null){const result=[];installed(player,c=>result.push(c));return result;};AllCards=function(player){const result=[];all(player,c=>result.push(c));return result;};}
 const indices=new WeakMap(),stats={queries:0,rebuilds:0,candidateChecks:0};
 function candidates(name,player){
  let index=indices.get(player);if(!index){index=new Map();indices.set(player,index);}const old=index.get(name)||[];let count=0,next=null;
  const visit=card=>{if(typeof card[name]==='undefined')return;if(!next&&old[count]!==card)next=old.slice(0,count);if(next)next.push(card);count++;};
  // A native run-search frame already maintains an invalidated canonical list.
  // Reuse that traversal, but read every callback property and eligibility live.
  if(!globalThis.NRSimulationSearch?.visitCards(player,visit))all(player,visit);
  if(!next&&count!==old.length)next=old.slice(0,count);if(next){index.set(name,next);stats.rebuilds++;return next;}if(!index.has(name))index.set(name,old);return old;
 }
 if(triggers)ChoicesActiveTriggers=function(name,player=null){
  stats.queries++;if(globalThis.NRCallbackPossible&&!NRCallbackPossible(name))return [];
  // Ability-suppression modifiers can execute arbitrary rule callbacks during
  // eligibility checks. Preserve the native mid-scan mutation semantics there.
  if(name!=='modifyHasAbilities'&&NRCallbackPresent('modifyHasAbilities'))return references.ChoicesActiveTriggers(name,player);
  const result=[];
  const side=p=>{const list=candidates(name,p);for(let i=0;i<list.length;i++){const card=list[i];stats.candidateChecks++;if(CheckCallback(card,name)){const choice={card};if(typeof card[name].text!=='undefined')choice.label=card[name].text;result.push(choice);}}};
  if(player!==runner)side(corp);if(player!==corp)side(runner);
  for(let i=0;i<lingeringEffects.length;i++){const card=lingeringEffects[i];if(typeof card[name]!=='undefined'){const choice={card};if(typeof card[name].text!=='undefined')choice.label=card[name].text;result.push(choice);}}
  return result;
 };
 globalThis.NRQueryPerformance={references,settings:{traversal,triggers},stats:()=>({...stats})};
})();
