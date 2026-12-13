/* Versioned ice movement/install correction. Enabled only by iceInstallVersion:1.
 * Legacy saved profiles retain their original transitions. */
(function(){
 'use strict';
 const enabled=()=>globalThis.NRRunPositionVersion===1;
 const previousVacated=globalThis.NRCoreVacatedApproach;
 let approached=null,vacated=null;
 const change=ChangePhase,move=MoveCardByIndex,automatic=AutomaticTriggers,getIce=GetApproachEncounterIce,install=Install;
 const pending=new Map();
 Install=function(card,destination,ignoreAllCosts=false,position=null){
  pending.delete(card);
  if(enabled()&&Number.isInteger(position)&&destination?.ice)pending.set(card,{ice:destination.ice,position});
  return install.apply(this,arguments);
 };
 AutomaticTriggers=function(name,...args){if(name==='automaticOnRunBegins'){approached=null;vacated=null;}return automatic.call(this,name,...args);};
 MoveCardByIndex=function(index,from,to,position=null){
  if(!enabled())return move.call(this,index,from,to,position);
  const card=from[index];
  for(const record of pending.values())if(from===record.ice&&from!==to&&index>=0&&index<from.length&&index<record.position)record.position--;
  const placement=pending.get(card);
  if(placement&&from===corp.installingCards&&to!==placement.ice)pending.delete(card);
  if(placement&&to===placement.ice){position=Math.max(0,Math.min(placement.position,to.length));pending.delete(card);}
  if(attackedServer&&from===attackedServer.ice&&from!==to&&index>=0&&index<from.length){
   if(index<approachIce)approachIce--;
   else if(index===approachIce&&from[index]===approached)vacated=attackedServer;
  }
  return move.call(this,index,from,to,position);
 };
 ChangePhase=function(next,skipInit=false){
  if(!enabled())return change.apply(this,arguments);
  if(next===phases.runApproachIce){
   if(skipInit&&vacated&&vacated===attackedServer){encountering=false;subroutine=-1;return change.call(this,phases.runDecideContinue);}
   if(!skipInit){approached=attackedServer?.ice[approachIce]||null;vacated=null;}
  }else if(next===phases.runDecideContinue)approached=null;
  // Retain the approached card throughout its encounter: removal must not
  // silently substitute an already-passed outer ice now occupying its index.
  return change.apply(this,arguments);
 };
 GetApproachEncounterIce=function(){return enabled()&&vacated&&vacated===attackedServer?null:getIce.apply(this,arguments);};
 globalThis.NRRunPositionVacated=()=>enabled()&&!!vacated&&vacated===attackedServer;
 globalThis.NRCoreVacatedApproach=()=>enabled()?NRRunPositionVacated():!!previousVacated?.();
})();
