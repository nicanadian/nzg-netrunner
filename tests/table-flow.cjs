'use strict';
const {fixture,choices,assert}=require('./vantage-harness.cjs');
(async()=>{
  const {clickBreakBatch,clickBreakPlan}=await import('../app/playtest-polish.mjs');
  const {showOpponentBeat,playbackDelay}=await import('../app/opponent.mjs');
  const {matchEvent}=await import('../app/activity.mjs');
  const {virusBreakTarget}=await import('../app/interaction.mjs');
  const ordinary={kind:'draw'};
  assert(playbackDelay('quick',ordinary)<playbackDelay('normal',ordinary));
  assert(!showOpponentBeat('decisions',ordinary,false));
  assert(showOpponentBeat('decisions',{requiresRezReview:true},false));
  assert(showOpponentBeat('decisions',{pauseForReview:true},true));
  const before={historyCount:10,runner:{points:1,score:[]},corp:{points:2,score:[]}};
  const hit={...before,historyCount:11,history:[{damage:{card:{title:'Tithe'},amount:1,type:'net',gripBefore:3}}]};
  assert.equal(matchEvent(before,hit).detail,'Tithe · Grip 3 → 2');
  assert.equal(matchEvent(hit,hit),null);
  const scored={...before,corp:{points:4,score:[{id:'a',title:'Offworld Office'}]}};
  assert.match(matchEvent(before,scored).title,/Corp scores.*2/);
  const quote={ice:'i',source:'v',subroutine:1,text:'End the run.'};
  const option={sourceId:'v',targetId:'i',index:0,cost:{virus:1},subroutine:1};
  const state={active:'runner',side:'runner',run:{encountering:true,card:{id:'i',subroutines:[{text:quote.text}]}},
    decision:{commands:[{command:'continue',options:[option]}]}};
  assert.equal(virusBreakTarget(state,quote).index,0);
  option.cost.virus=2;
  assert.equal(virusBreakTarget(state,quote),null);
  const g=fixture('var bran=ice(30039);runner.clickTracker=2;attackedServer=corp.HQ;approachIce=0;encountering=true;ChangePhase(phases.runEncounterIce);');
  try{
    let s=await g.api.advance();
    const trigger=choices(s).find(o=>o.card?.number===30039);
    g.api.choose({version:s.version,command:trigger.command,index:trigger.index});
    s=await g.api.advance();
    assert.equal(clickBreakBatch(s),null);
    const plan=clickBreakBatch(s,true);
    assert.equal(plan.ceiling,2);
    for(let i=0;i<5;i++){
      const step=clickBreakPlan(s,plan);
      if(step.status==='waiting'&&s.active==='corp')break;      if(step.status==='complete')break;
      assert(step.next,JSON.stringify(step));
      g.api.choose({version:s.version,command:step.next.command,index:step.next.index});
      s=await g.api.advance();
    }
    assert.equal(g.context.runner.clickTracker,0);
    assert.deepEqual(Array.from(g.context.bran.subroutines,o=>!!o.broken),[false,true,true]);
  } finally {g.close();}
  console.log('PASS selective Brân break, changed cost guard, mandatory reviews, damage and scoring');
})().catch(e=>{console.error(e);process.exitCode=1;});
