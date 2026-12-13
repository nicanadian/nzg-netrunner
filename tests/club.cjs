'use strict';
const {makeGame}=require('./engine-smoke.cjs');
const {fixture,choices,assert,vm}=require('./vantage-harness.cjs');

async function choose(g,s,predicate){
  const o=choices(s).find(predicate);
  assert(o,JSON.stringify(choices(s).map(o=>o.label)));
  g.api.choose({version:s.version,command:o.command,index:o.index});
  return g.api.advance();
}

async function policy(target,policy='pressure-v2',advancement=1){
  const g=makeGame();
  try{
    g.api.boot({side:'corp',seed:'club',rulesVersion:'26.03-local-2',aiPolicy:policy,
      deckIds:{corp:'precision-design-v2',runner:'loup-v1'}});
    const result=await vm.runInContext(`
      playerTurn=runner;runner.creditPool=6;runner.clickTracker=4;corp.creditPool=4;ChangePhase(phases.runnerActionMain);
      var add=(id,zone)=>{var c=InstanceCard(id);c.renderer=runner.identityCard.renderer;c.cardLocation=null;MoveCard(c,zone);return c;};
      add(30067,corp.scoreArea);add(30069,corp.scoreArea);
      var remote=NewServer('Remote 0',false);corp.remoteServers.push(remote);
      var target=add(${target},remote.root);target.advancement=${advancement};
      var opts={run:[{server:corp.HQ},{server:remote}]};
      NRPressurePolicy.select(runner.AI,opts,{command:'run',index:0},8)`,g.context);
    return result.index;
  }finally{g.close();}
}

(async()=>{
  const {iceRezWarning}=await import('../app/rez-warning.mjs');
  const {assistedChoice}=await import('../app/interaction.mjs');
  const {agendaEffect,accessLabel}=await import('../app/presentation.mjs');
  const {nextChallenge,clubReview}=await import('../app/club.mjs');
  assert.equal(await policy(30069,'pressure-v1'),0);
  assert.equal(await policy(30069),1);
  assert.equal(await policy(30045),1,'An equally advanced hidden trap must look as tempting as an agenda');
  assert.equal(await policy(30067,'pressure-v2',0),1);
  const g=fixture('attackedServer=remote();root(30042,attackedServer,false);ice(30038,attackedServer,false);approachIce=0;ChangePhase(phases.runApproachIce)');
  try{
    let s=await g.api.advance();
    assert.equal(iceRezWarning(s).card.number,30038);
    s=await choose(g,s,o=>o.command==='rez'&&o.card?.number===30038);
    const warning=iceRezWarning(s);
    assert.equal(warning.card.number,30042);
    assert.equal(warning.confirm,false);
    assert.equal(assistedChoice(s),null);
    assert.equal(iceRezWarning({...s,run:{...s.run,server:'HQ'}}),null);
    assert.equal(iceRezWarning({...s,side:'runner'}),null);
  }finally{g.close();}
  const cards=fixture(`attackedServer=corp.RnD;card(30067,corp.RnD.cards);card(30067,corp.RnD.cards);
    var old=ModifyingTriggers;ModifyingTriggers=function(name,...args){return name==='modifyBreachAccess'?1:old(name,...args)};
    ChangePhase(phases.runBreachServer)`);
  try{
    let s=await cards.api.advance();
    s=await choose(cards,s,o=>o.command==='access');
    assert.equal(accessLabel(s),'Access 1 of 2');
    const first=s.access.id;
    assert.equal(s.accessProgress.previous,null);
    s=await choose(cards,s,o=>o.command==='steal');
    s=await choose(cards,s,o=>o.command==='access');
    assert.equal(accessLabel(s),'Access 2 of 2');
    assert.notEqual(s.access.id,first);
    assert.equal(s.accessProgress.previous.title,s.access.title);
    assert.equal(s.accessProgress.previous.outcome,'stolen');
    assert.match(agendaEffect(s,{...s.access,number:30069},3),/Corp may rez/);
    assert.match(agendaEffect({...s,runner:{points:5}},s.access,2),/winning score/);
    s=await choose(cards,s,o=>o.command==='steal');
    assert(!s.accessProgress);
  }finally{cards.close();}
  assert.equal(nextChallenge('barrier',['barrier']).id,'botulus');
  assert.equal(nextChallenge('barrier',['barrier','botulus']).id,'finish');
  const review=clubReview({side:'corp',terminal:{winner:'runner'},turn:8,
    corp:{identity:{title:'HB'}},history:[{turn:8,text:'Run initiated attacking HQ'},{turn:8,text:'Offworld Office stolen'}]},
    [{turn:4,index:12,defense:'Manegarm Skunkworks'},{turn:4,index:13,command:'gain'}]);
  assert.match(review.question,/Offworld Office .* HQ/);
  assert.equal(review.pivot.index,12);
  assert.match(review.tactic,/Manegarm/);
  console.log('PASS match-point pressure, facedown parity, Ansel rez timing, duplicate accesses, club prompts and lesson suggestions');
})().catch(e=>{console.error(e);process.exitCode=1;});
