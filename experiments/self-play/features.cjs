'use strict';
// Only rule-visible facts. No preferences, tactical scores, outcome predictions,
// native-policy advice, hidden card faces, seed, history strings or raw IDs.
const catalogue=require('../../assets/card-data.json');
const commands=['n','m','gain','draw','install','play','trigger','run','advance','score','rez','trash','remove','purge','jack','continue','discard','steal','access','pay','trace','expose','choose','cancel'];
const types=['event','program','hardware','resource','ice','agenda','asset','upgrade'];
const scale=(v,n=10)=>Math.max(-2,Math.min(2,(Number.isFinite(v)?v:0)/n));
function visible(c){return c&&!c.hidden?c:null;}
function stateFeatures(s){
 if(s.side!==s.active)throw Error('Observation must belong to the acting player');
 const x=Array(64).fill(0),side=s.side,other=side==='runner'?'corp':'runner',own=s[side],opp=s[other],rig=Object.values(s.runner.rig||{}).flat(),servers=s.corp.servers||[],ice=servers.flatMap(v=>v.ice),roots=servers.flatMap(v=>v.root);
 const values=[1,Number(side==='corp'),s.turn/80,own.credits/20,opp.credits/20,own.clicks/4,opp.clicks/4,own.points/7,opp.points/7,own.hand.length/8,opp.hand.length/8,own.deck/40,opp.deck/40,own.discard.length/20,opp.discard.length/20,s.runner.tags/4,s.corp.badPublicity/4,s.runner.coreDamage/4,(s.runner.memory-s.runner.memoryUsed)/8,rig.length/10,ice.length/10,roots.length/10,Number(!!s.run),Number(!!s.run?.encountering),Number(!!s.run?.movement),Number(s.playerTurn===side)];
 values.forEach((v,i)=>x[i]=scale(v,1));
 types.forEach((t,i)=>{x[26+i]=scale(own.hand.filter(c=>visible(c)?.type===t).length,5);x[34+i]=scale([...rig,...ice,...roots].filter(c=>visible(c)?.type===t).length,8);});
 servers.slice(0,3).forEach((v,i)=>{x[42+i*3]=scale(v.ice.length,5);x[43+i*3]=scale(v.ice.filter(c=>c.rezzed).length,5);x[44+i*3]=scale(v.root.length,5);});
 x[51]=scale(servers.length-3,5);x[52]=scale(Math.max(0,...roots.map(c=>c.advancement||0)),5);x[53]=scale(visible(s.run?.card)?.strength,10);x[54]=scale(visible(s.run?.card)?.subroutines?.filter(v=>!v.broken).length,5);x[55]=scale(s.runner.temporaryCredits,5);
 // Phase category is observable; no text strings or privileged helper outputs.
 ['Corp 2.2','Runner 1.3','Run 2.1','Run 3.1','Run Accessing'].forEach((phase,i)=>x[56+i]=Number(s.phase.identifier===phase));
 x[61]=Number(s.phase.identifier.includes('Mulligan'));x[62]=scale(ice.filter(c=>c.rezzed).length,10);x[63]=scale(own.maxHand,10);return x;
}
function actions(s){
 const out=[];
 for(const group of s.decision?.commands||[]){const candidates=[...new Set(group.options.filter(o=>o.card).map(o=>o.card.id))];
  for(const option of group.options){
   if(option.multi&&!option.multi.button)continue;
   if(!option.multi){out.push({command:group.command,index:option.index,option});continue;}
   // Bounded expansion preserves all subsets in the supported Gateway pilot.
   let count=0;function visit(start,chosen,n){if(chosen.length===n){if(++count>256)throw Error('Unsupported multiselect width');out.push({command:group.command,index:option.index,cards:chosen.slice(),option});return;}for(let i=start;i<candidates.length;i++)visit(i+1,[...chosen,candidates[i]],n);}
   for(let n=option.multi.optional?0:option.multi.max;n<=option.multi.max;n++)visit(0,[],n);
  }
 }
 if(!out.length&&!s.terminal)throw Error('No representable legal actions');return out;
}
function actionFeatures(s,a){
 const x=Array(64).fill(0),o=a.option||{},c=visible(o.card),meta=c?catalogue[c.number]||{}:{},server=s.corp.servers.find(v=>v.name===o.server);
 const index=commands.indexOf(a.command);if(index>=0)x[index]=1;
 types.forEach((type,i)=>x[24+i]=Number(c?.type===type));
 x[32]=scale(o.cost?.credits,10);x[33]=scale(o.cost?.clicks,4);x[34]=scale(c?.strength,10);x[35]=scale(meta.cost,10);x[36]=scale(meta.agenda_points,3);x[37]=scale(c?.advancement,5);x[38]=scale(c?.advancementRequirement,5);x[39]=scale(meta.memory_cost,3);
 ['HQ','R&D','Archives'].forEach((v,i)=>x[40+i]=Number(o.server===v));x[43]=Number(!!server&&!['HQ','R&D','Archives'].includes(o.server));x[44]=scale(server?.ice.length,5);x[45]=scale(server?.root.length,5);x[46]=scale(server?.ice.filter(v=>v.rezzed).length,5);
 x[47]=Number(o.abilityKind==='break');x[48]=Number(o.abilityKind==='boost');x[49]=scale(o.subroutine,5);x[50]=scale(o.payment?.amount,5);x[51]=scale(a.cards?.length,5);x[52]=Number(!!c?.rezzed);
 if(c&&Number.isFinite(Number(c.number)))x[53+Number(c.number)%8]=1;
 x[61]=scale(c?.subroutines?.length,5);x[62]=scale(c?.counters?.virus,5);x[63]=scale(c?.counters?.credits,10);return x;
}
module.exports={stateFeatures,actions,actionFeatures};
